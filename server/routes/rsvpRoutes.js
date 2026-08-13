const express = require('express');
const { getMyRsvps } = require('../controllers/rsvpController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/me', protect, getMyRsvps);

module.exports = router;
