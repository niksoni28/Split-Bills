const express = require('express');
const auth = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { listUsers } = require('../controllers/userController');

const router = express.Router();

router.use(auth);

router.get('/', asyncHandler(listUsers));

module.exports = router;