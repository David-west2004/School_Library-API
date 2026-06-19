const express = require('express');
const {
    createBook,
    getallbooks,
    getbookbyid,
    updateBook,
    deletebook,
    borrowbook,
    returnbook,
    getOverdueBooks
} = require('../controller/bookcontroller');

const router = express.Router();

// Declaring specific paths before parameterized paths to prevent collision
router.post('/', createBook);
router.get('/', getallbooks);
router.get('/overdue', getOverdueBooks);

router.get('/:id', getbookbyid);
router.put('/:id', updateBook);
router.delete('/:id', deletebook);

router.post('/:id/borrow', borrowbook);
router.post('/:id/return', returnbook);

module.exports = router;