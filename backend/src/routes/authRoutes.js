const express = require('express');
const auth = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { login, getMe } = require('../controllers/authController');

const router = express.Router();

router.post('/login', asyncHandler(login));
router.get('/me', auth, asyncHandler(getMe));

module.exports = router;