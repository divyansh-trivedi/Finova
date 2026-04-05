const express = require('express');
const {
  getRecords,
  getRecord,
  createRecord,
  updateRecord,
  deleteRecord
} = require('../controllers/recordController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Protect all routes
router.use(protect);

router
  .route('/')
  .get(getRecords)
  .post(authorize('Admin'), createRecord);

router
  .route('/:id')
  .get(getRecord)
  .put(authorize('Admin'), updateRecord)
  .delete(authorize('Admin'), deleteRecord);

module.exports = router;
