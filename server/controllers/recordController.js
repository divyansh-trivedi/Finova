const Record = require('../models/Record');

// @desc    Get all records
// @route   GET /api/records
// @access  Private (All roles)
exports.getRecords = async (req, res) => {
  try {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit', 'search'];

    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);

    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Parse query string and add soft delete filter
    const queryObj = JSON.parse(queryStr);
    queryObj.isDeleted = false;

    // Search functionality (Optional Enhancement)
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      queryObj.$or = [
        { category: searchRegex },
        { notes: searchRegex }
      ];
    }

    // Finding resource
    query = Record.find(queryObj).populate({
        path: 'createdBy',
        select: 'name email'
    });

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-date');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Record.countDocuments(queryObj);

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const records = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: records.length,
      pagination,
      data: records
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get single record
// @route   GET /api/records/:id
// @access  Private (All roles)
exports.getRecord = async (req, res) => {
  try {
    const record = await Record.findOne({ _id: req.params.id, isDeleted: false }).populate({
        path: 'createdBy',
        select: 'name email'
    });

    if (!record) {
      return res.status(404).json({ success: false, error: 'Record not found' });
    }

    res.status(200).json({ success: true, data: record });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Create new record
// @route   POST /api/records
// @access  Private (Admin only)
exports.createRecord = async (req, res) => {
  try {
    // Add user to req.body
    req.body.createdBy = req.user.id;

    const record = await Record.create(req.body);

    res.status(201).json({
      success: true,
      data: record
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Update record
// @route   PUT /api/records/:id
// @access  Private (Admin only)
exports.updateRecord = async (req, res) => {
  try {
    let record = await Record.findOne({ _id: req.params.id, isDeleted: false });

    if (!record) {
      return res.status(404).json({ success: false, error: 'Record not found' });
    }

    record = await Record.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: record });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Delete record (Soft Delete)
// @route   DELETE /api/records/:id
// @access  Private (Admin only)
exports.deleteRecord = async (req, res) => {
  try {
    const record = await Record.findOne({ _id: req.params.id, isDeleted: false });

    if (!record) {
      return res.status(404).json({ success: false, error: 'Record not found' });
    }

    // Soft delete by setting flag
    record.isDeleted = true;
    await record.save();

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
