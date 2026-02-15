const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

// Add a new transaction
const addTransaction = async (req, res) => {
  try {
    const { title, amount, type, category, date, notes } = req.body;

    if (!title || !amount || !category || !date) {
      return res.status(400).json({ success: false, message: 'Title, amount, category, and date are required' });
    }

    const transaction = new Transaction({
      user: req.userId,
      title,
      amount,
      type: type || 'expense',
      category,
      date: new Date(date),
      notes: notes || ''
    });

    await transaction.save();

    res.status(201).json({
      success: true,
      message: 'Transaction added successfully',
      transaction
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all transactions with pagination, search, and filters
const getTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', type = '', category = '', startDate = '', endDate = '', sortBy = 'date' } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    // Build filter query
    const filter = { user: req.userId };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } }
      ];
    }

    if (type) {
      filter.type = type;
    }

    if (category) {
      filter.category = category;
    }

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) {
        filter.date.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    // Prepare sort object
    let sortObj = {};
    if (sortBy === 'date') sortObj = { date: -1 };
    else if (sortBy === 'amount') sortObj = { amount: -1 };
    else if (sortBy === 'title') sortObj = { title: 1 };

    // Get total count for pagination
    const total = await Transaction.countDocuments(filter);

    const transactions = await Transaction.find(filter)
      .sort(sortObj)
      .limit(limitNum)
      .skip((pageNum - 1) * limitNum)
      .lean();

    res.json({
      success: true,
      transactions,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalItems: total,
        itemsPerPage: limitNum
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get transaction by ID
const getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    res.json({ success: true, transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update transaction
const updateTransaction = async (req, res) => {
  try {
    const { title, amount, category, date, notes } = req.body;

    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    if (title) transaction.title = title;
    if (amount) transaction.amount = amount;
    if (category) transaction.category = category;
    if (date) transaction.date = new Date(date);
    if (notes !== undefined) transaction.notes = notes;

    await transaction.save();

    res.json({
      success: true,
      message: 'Transaction updated successfully',
      transaction
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete transaction
const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    await Transaction.deleteOne({ _id: req.params.id });

    res.json({
      success: true,
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get dashboard data (summary, category breakdown, recent transactions)
const getDashboard = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId);
    const currentDate = new Date();
    const currentMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);

    // Total income (all time)
    const totalIncome = await Transaction.aggregate([
      { $match: { user: userId, type: 'income' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Total expenses (all time)
    const totalExpenses = await Transaction.aggregate([
      { $match: { user: userId, type: 'expense' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Current month income
    const monthIncome = await Transaction.aggregate([
      {
        $match: {
          user: userId,
          type: 'income',
          date: { $gte: currentMonth }
        }
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Current month expenses
    const monthExpenses = await Transaction.aggregate([
      {
        $match: {
          user: userId,
          type: 'expense',
          date: { $gte: currentMonth }
        }
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Category breakdown (current month - expenses only)
    const categoryBreakdown = await Transaction.aggregate([
      {
        $match: {
          user: userId,
          type: 'expense',
          date: { $gte: currentMonth }
        }
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }
    ]);

    // Income category breakdown (current month - income only)
    const incomeBreakdown = await Transaction.aggregate([
      {
        $match: {
          user: userId,
          type: 'income',
          date: { $gte: currentMonth }
        }
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }
    ]);

    // Recent transactions (last 5)
    const recentTransactions = await Transaction.find({ user: req.userId })
      .sort({ date: -1 })
      .limit(5)
      .lean();

    const totalIncomeAmount = totalIncome[0]?.total || 0;
    const totalExpensesAmount = totalExpenses[0]?.total || 0;
    const monthIncomeAmount = monthIncome[0]?.total || 0;
    const monthExpensesAmount = monthExpenses[0]?.total || 0;

    res.json({
      success: true,
      dashboard: {
        totalIncome: totalIncomeAmount,
        totalExpenses: totalExpensesAmount,
        netBalance: totalIncomeAmount - totalExpensesAmount,
        monthIncome: monthIncomeAmount,
        monthExpenses: monthExpensesAmount,
        monthNet: monthIncomeAmount - monthExpensesAmount,
        categoryBreakdown,
        incomeBreakdown,
        recentTransactions
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  addTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getDashboard
};
