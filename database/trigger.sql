DELIMITER //

CREATE TRIGGER before_return_update
BEFORE UPDATE ON BorrowRecords
FOR EACH ROW
BEGIN
    DECLARE days_overdue INT;
    DECLARE overdue_blocks INT;

    IF NEW.ReturnDate IS NOT NULL AND OLD.ReturnDate IS NULL THEN
        SET days_overdue = DATEDIFF(NEW.ReturnDate, NEW.DueDate);

        IF days_overdue > 0 THEN
            SET overdue_blocks = CEIL(days_overdue / 2);
            SET NEW.OverdueDays = days_overdue;
            SET NEW.FineAmount = overdue_blocks * 100; -- Rs 100 per 2 overdue days
            SET NEW.Status = 'Overdue';
        ELSE
            SET NEW.OverdueDays = 0;
            SET NEW.FineAmount = 0;
            SET NEW.Status = 'Returned';
        END IF;
    END IF;
END;
//

DELIMITER ;
