const express = require('express');
const { getAllBooks, addBook, updateBook, deleteBook } = require('../controllers/bookController');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', getAllBooks);
router.post('/', verifyToken, verifyAdmin, addBook);
router.put('/:id', verifyToken, verifyAdmin, updateBook);
router.delete('/:id', verifyToken, verifyAdmin, deleteBook);

module.exports = router;
