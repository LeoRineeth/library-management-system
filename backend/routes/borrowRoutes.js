const express = require('express');
const {
    borrowBook,
    returnBook,
    getUserRecords,
    getAllRecords,
    getUserFines,
    getAdminBorrowSummary,
    settleUserPayments
} = require('../controllers/borrowController');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/borrow', verifyToken, borrowBook);
router.post('/return', verifyToken, returnBook);
router.post('/settle/:userId', verifyToken, settleUserPayments);
router.get('/user/:userId', verifyToken, getUserRecords);
router.get('/fines/:userId', verifyToken, getUserFines);
router.get('/all', verifyToken, verifyAdmin, getAllRecords);
router.get('/admin-summary', verifyToken, verifyAdmin, getAdminBorrowSummary);

module.exports = router;
