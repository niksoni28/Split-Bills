const express = require('express');
const auth = require('../middleware/auth');
const loadGroup = require('../middleware/loadGroup');
const asyncHandler = require('../utils/asyncHandler');
const { createGroup, listGroups, getGroup } = require('../controllers/groupController');
const { addExpense } = require('../controllers/expenseController');

const router = express.Router();

router.use(auth);

router.post('/', asyncHandler(createGroup));
router.get('/', asyncHandler(listGroups));
router.get('/:id', asyncHandler(loadGroup), asyncHandler(getGroup));
router.post('/:id/expenses', asyncHandler(loadGroup), asyncHandler(addExpense));

module.exports = router;