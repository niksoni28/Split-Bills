const express = require('express');
const auth = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { createGroup, listGroups } = require('../controllers/groupController');

const router = express.Router();

router.use(auth);

router.post('/', asyncHandler(createGroup));
router.get('/', asyncHandler(listGroups));

module.exports = router;