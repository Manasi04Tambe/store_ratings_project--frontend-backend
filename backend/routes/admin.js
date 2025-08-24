// routes/admin.js
const express = require('express');
const { addUser, getUsers, getUserById, addStore, getStores, getDashboard, getOwners } = require('../controllers/admin');

const router = express.Router();

router.post('/users', addUser);
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.post('/stores', addStore);
router.get('/stores', getStores);
router.get('/owners', getOwners);
router.get('/dashboard', getDashboard);

module.exports = router;