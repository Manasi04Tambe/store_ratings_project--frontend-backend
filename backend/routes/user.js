// routes/user.js
const express = require('express');
const { getStores, submitRating } = require('../controllers/user');

const router = express.Router();

router.get('/stores', getStores);
router.post('/ratings', submitRating);

module.exports = router;