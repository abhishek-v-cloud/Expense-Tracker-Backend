const express = require('express');
const router = express.Router();
const {
  addTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getDashboard
} = require('../controllers/transactionController');
const auth = require('../middleware/auth');

// All transaction routes are protected
router.use(auth);

// Transaction routes
router.post('/add', addTransaction);
router.get('/', getTransactions);
router.get('/dashboard', getDashboard);
router.get('/:id', getTransactionById);
router.put('/:id', updateTransaction);
router.delete('/:id', deleteTransaction);

module.exports = router;
