const Record = require('../models/Record');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard
// @access  Private (Analyst, Admin)
exports.getDashboardStats = async (req, res) => {
  try {
    // 1. Total Income, Total Expenses, Net Balance
    const totals = await Record.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;

    totals.forEach(t => {
      if (t._id === 'income') totalIncome = t.total;
      if (t._id === 'expense') totalExpenses = t.total;
    });

    const netBalance = totalIncome - totalExpenses;

    // 2. Category-wise totals
    const categoryTotals = await Record.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: { type: '$type', category: '$category' },
          total: { $sum: '$amount' }
        }
      },
      {
        $sort: { total: -1 }
      }
    ]);

    // Format category totals
    const incomeByCategory = [];
    const expensesByCategory = [];

    categoryTotals.forEach(c => {
      const item = { name: c._id.category, value: c.total };
      if (c._id.type === 'income') incomeByCategory.push(item);
      if (c._id.type === 'expense') expensesByCategory.push(item);
    });

    // 3. Recent transactions (last 5)
    const recentTransactions = await Record.find({ isDeleted: false })
      .sort('-date')
      .limit(5)
      .populate({
        path: 'createdBy',
        select: 'name'
      });

    // 4. Monthly trends (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrends = await Record.aggregate([
      {
        $match: { date: { $gte: sixMonthsAgo }, isDeleted: false }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type'
          },
          total: { $sum: '$amount' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Format monthly trends
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedTrends = {};

    monthlyTrends.forEach(t => {
      const monthYear = `${months[t._id.month - 1]} ${t._id.year}`;
      if (!formattedTrends[monthYear]) {
        formattedTrends[monthYear] = { name: monthYear, income: 0, expense: 0 };
      }
      formattedTrends[monthYear][t._id.type] = t.total;
    });

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalIncome,
          totalExpenses,
          netBalance
        },
        categoryTotals: {
          income: incomeByCategory,
          expenses: expensesByCategory
        },
        recentTransactions,
        monthlyTrends: Object.values(formattedTrends)
      }
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
