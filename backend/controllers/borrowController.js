const db = require('../config/db');

const BORROW_PERIOD_DAYS = 10;
const CHARGE_PER_TWO_DAYS = 100;
const TAX_RATE = 0.08;
const DAY_MS = 24 * 60 * 60 * 1000;

const round2 = (value) => Number(Number(value).toFixed(2));

async function ensurePaymentColumns(executor) {
    await executor.query(
        'ALTER TABLE BorrowRecords ADD COLUMN IF NOT EXISTS PaymentSettled TINYINT(1) NOT NULL DEFAULT 0'
    );
    await executor.query(
        'ALTER TABLE BorrowRecords ADD COLUMN IF NOT EXISTS PaidAmount DECIMAL(10,2) NOT NULL DEFAULT 0.00'
    );
}

function diffDaysCeil(fromDate, toDate) {
    const diff = new Date(toDate).getTime() - new Date(fromDate).getTime();
    if (diff <= 0) return 0;
    return Math.ceil(diff / DAY_MS);
}

function calculateBilling(issueDate, dueDate, returnDate) {
    const effectiveReturnDate = returnDate ? new Date(returnDate) : new Date();
    const borrowDays = Math.max(1, diffDaysCeil(issueDate, effectiveReturnDate));
    const borrowBlocks = Math.ceil(borrowDays / 2);
    const borrowBase = borrowBlocks * CHARGE_PER_TWO_DAYS;
    const borrowTax = round2(borrowBase * TAX_RATE);

    const overdueDays = diffDaysCeil(dueDate, effectiveReturnDate);
    const fineBlocks = Math.ceil(overdueDays / 2);
    const overdueFine = fineBlocks * CHARGE_PER_TWO_DAYS;

    // Requirement: if returned within due date, user pays only borrow tax.
    const payableAmount = round2(borrowTax + overdueFine);

    return {
        borrowDays,
        borrowBase,
        borrowTax,
        overdueDays,
        overdueFine,
        payableAmount
    };
}

function getComputedStatus(record) {
    if (record.ReturnDate) {
        return record.OverdueDays > 0 ? 'Overdue' : 'Returned';
    }
    return new Date(record.DueDate) < new Date() ? 'Overdue' : 'Issued';
}

exports.borrowBook = async (req, res) => {
    const { userId, bookId } = req.body;

    // Start transaction
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // Check quantity
        const [books] = await connection.query('SELECT Quantity FROM Books WHERE BookID = ?', [bookId]);
        if (books.length === 0 || books[0].Quantity <= 0) {
            await connection.rollback();
            return res.status(400).json({ message: 'Book not available' });
        }

        // Decrease quantity
        await connection.query('UPDATE Books SET Quantity = Quantity - 1 WHERE BookID = ?', [bookId]);

        // Insert record with fixed 10-day borrow period.
        await connection.query(
            'INSERT INTO BorrowRecords (UserID, BookID, DueDate, IssueDate) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY), NOW())',
            [userId, bookId, BORROW_PERIOD_DAYS]
        );

        await connection.commit();
        res.status(201).json({
            message: 'Book borrowed successfully',
            borrowPeriodDays: BORROW_PERIOD_DAYS
        });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: error.message });
    } finally {
        connection.release();
    }
};

exports.returnBook = async (req, res) => {
    const { recordId } = req.body;

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        await ensurePaymentColumns(connection);

        // Get record details.
        const [records] = await connection.query(
            'SELECT BookID, IssueDate, DueDate, ReturnDate FROM BorrowRecords WHERE RecordID = ?',
            [recordId]
        );
        if (records.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Record not found' });
        }
        const record = records[0];

        if (record.ReturnDate) {
            await connection.rollback();
            return res.status(400).json({ message: 'Book already returned' });
        }

        const bookId = record.BookID;
        const billing = calculateBilling(record.IssueDate, record.DueDate, new Date());
        const status = billing.overdueDays > 0 ? 'Overdue' : 'Returned';

        // First update sets ReturnDate; legacy trigger may still run here.
        await connection.query(
            'UPDATE BorrowRecords SET ReturnDate = NOW() WHERE RecordID = ?',
            [recordId]
        );

        // Second update enforces the latest business rules explicitly.
        await connection.query(
            'UPDATE BorrowRecords SET Status = ?, OverdueDays = ?, FineAmount = ?, PaymentSettled = 0, PaidAmount = 0 WHERE RecordID = ?',
            [status, billing.overdueDays, billing.overdueFine, recordId]
        );

        // Increase quantity
        await connection.query('UPDATE Books SET Quantity = Quantity + 1 WHERE BookID = ?', [bookId]);

        await connection.commit();
        res.json({
            message: 'Book returned successfully',
            charges: {
                borrowBase: billing.borrowBase,
                borrowTax: billing.borrowTax,
                overdueFine: billing.overdueFine,
                totalPayable: billing.payableAmount
            }
        });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: error.message });
    } finally {
        connection.release();
    }
};

exports.getUserRecords = async (req, res) => {
    try {
        const { userId } = req.params;
        await ensurePaymentColumns(db);
        // Join with Books to get title
        const [records] = await db.query(
            `SELECT br.*, b.Title 
             FROM BorrowRecords br 
             JOIN Books b ON br.BookID = b.BookID 
             WHERE br.UserID = ?`,
            [userId]
        );
        const enrichedRecords = records.map((record) => {
            const billing = calculateBilling(record.IssueDate, record.DueDate, record.ReturnDate);
            const isSettled = Boolean(record.PaymentSettled);
            return {
                ...record,
                Status: getComputedStatus({
                    ...record,
                    OverdueDays: billing.overdueDays
                }),
                OverdueDays: billing.overdueDays,
                FineAmount: isSettled ? 0 : billing.overdueFine,
                BorrowBaseAmount: billing.borrowBase,
                BorrowTaxAmount: billing.borrowTax,
                PayableAmount: isSettled ? 0 : billing.payableAmount
            };
        });

        res.json(enrichedRecords);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAllRecords = async (req, res) => {
    try {
        const [records] = await db.query(
            `SELECT br.*, u.Name as UserName, b.Title as BookTitle 
             FROM BorrowRecords br 
             JOIN Users u ON br.UserID = u.UserID
             JOIN Books b ON br.BookID = b.BookID`
        );
        res.json(records);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getUserFines = async (req, res) => {
    const { userId } = req.params;
    try {
        await ensurePaymentColumns(db);
        const [records] = await db.query(
            'SELECT IssueDate, DueDate, ReturnDate, PaymentSettled FROM BorrowRecords WHERE UserID = ?',
            [userId]
        );

        let totalFine = 0;
        let totalTax = 0;
        let totalPayable = 0;

        for (const record of records) {
            if (record.PaymentSettled) continue;
            const billing = calculateBilling(record.IssueDate, record.DueDate, record.ReturnDate);
            totalFine += billing.overdueFine;
            totalTax += billing.borrowTax;
            totalPayable += billing.payableAmount;
        }

        res.json({
            totalFine: round2(totalFine),
            totalTax: round2(totalTax),
            totalPayable: round2(totalPayable)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAdminBorrowSummary = async (req, res) => {
    try {
        await ensurePaymentColumns(db);
        const [rows] = await db.query(
            `SELECT 
                u.UserID,
                u.Name,
                u.Email,
                u.Role,
                br.RecordID,
                b.Title,
                br.Status,
                br.IssueDate,
                br.DueDate,
                br.ReturnDate,
                br.FineAmount,
                br.PaymentSettled,
                br.PaidAmount
             FROM Users u
             JOIN BorrowRecords br ON br.UserID = u.UserID
             JOIN Books b ON b.BookID = br.BookID
             ORDER BY u.Name ASC, br.IssueDate DESC`
        );

        const summaryMap = new Map();

        for (const row of rows) {
            if (!summaryMap.has(row.UserID)) {
                summaryMap.set(row.UserID, {
                    userId: row.UserID,
                    name: row.Name,
                    email: row.Email,
                    role: row.Role,
                    totalFine: 0,
                    totalPaid: 0,
                    booksTaken: 0,
                    activeBooks: 0,
                    records: []
                });
            }

            const user = summaryMap.get(row.UserID);
            const billing = calculateBilling(row.IssueDate, row.DueDate, row.ReturnDate);
            const paidAmount = Number(row.PaidAmount || 0);
            const fine = Number(billing.overdueFine || 0);
            const payableAmount = Number(billing.payableAmount || 0);
            user.totalFine += fine;
            user.totalPaid += paidAmount;
            user.booksTaken += 1;
            const computedStatus = row.ReturnDate
                ? (billing.overdueDays > 0 ? 'Overdue' : 'Returned')
                : (new Date(row.DueDate) < new Date() ? 'Overdue' : 'Issued');
            if (computedStatus !== 'Returned') user.activeBooks += 1;
            user.records.push({
                recordId: row.RecordID,
                title: row.Title,
                status: computedStatus,
                issueDate: row.IssueDate,
                dueDate: row.DueDate,
                returnDate: row.ReturnDate,
                fineAmount: fine,
                borrowTaxAmount: billing.borrowTax,
                payableAmount,
                paidAmount
            });
        }

        res.json(Array.from(summaryMap.values()));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.settleUserPayments = async (req, res) => {
    const { userId } = req.params;
    try {
        if (req.userRole !== 'Admin' && Number(req.userId) !== Number(userId)) {
            return res.status(403).json({ message: 'Not authorized to settle this user payments' });
        }

        const connection = await db.getConnection();
        let settledRecords = 0;
        let totalPaid = 0;
        try {
            await connection.beginTransaction();
            await ensurePaymentColumns(connection);

            const [records] = await connection.query(
                'SELECT RecordID, IssueDate, DueDate, ReturnDate FROM BorrowRecords WHERE UserID = ? AND ReturnDate IS NOT NULL AND PaymentSettled = 0',
                [userId]
            );

            for (const record of records) {
                const billing = calculateBilling(record.IssueDate, record.DueDate, record.ReturnDate);
                const paidAmount = round2(billing.payableAmount);
                await connection.query(
                    'UPDATE BorrowRecords SET PaymentSettled = 1, PaidAmount = ? WHERE RecordID = ?',
                    [paidAmount, record.RecordID]
                );
                settledRecords += 1;
                totalPaid += paidAmount;
            }

            await connection.commit();
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }

        res.json({
            message: 'Payment marked as completed',
            settledRecords
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
