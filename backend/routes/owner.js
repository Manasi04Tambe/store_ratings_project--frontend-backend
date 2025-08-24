// routes/owner.js
const express = require('express');
const { getDashboard, getRatings } = require('../controllers/owner');

const router = express.Router();

router.get('/dashboard', getDashboard);
router.get('/ratings', getRatings);

module.exports = router;