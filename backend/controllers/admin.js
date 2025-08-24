// controllers/admin.js
const User = require('../models/user');
const Store = require('../models/store');
const Rating = require('../models/rating');
const { Op, fn, col } = require('sequelize');
const bcrypt = require('bcryptjs');

// Validation functions (same as in authController)
const validateName = (name) => {
  if (!name || name.length < 20 || name.length > 60) {
    return 'Name must be between 20 and 60 characters';
  }
  return null;
};

const validateStoreName = (name) => {
  if (!name || name.length < 3 || name.length > 60) {
    return 'Store name must be between 3 and 60 characters';
  }
  return null;
};

const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return 'Please provide a valid email address';
  }
  return null;
};

const validateAddress = (address) => {
  if (!address || address.length > 400) {
    return 'Address is required and must not exceed 400 characters';
  }
  return null;
};

const validatePassword = (password) => {
  if (!password || password.length < 8 || password.length > 16) {
    return 'Password must be between 8 and 16 characters';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return 'Password must contain at least one special character';
  }
  return null;
};

exports.addUser = async (req, res) => {
  const { name, email, address, password, role } = req.body;

  if (!['admin', 'user', 'owner'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }

  // Validate input
  const nameError = validateName(name);
  if (nameError) return res.status(400).json({ error: nameError });

  const emailError = validateEmail(email);
  if (emailError) return res.status(400).json({ error: emailError });

  const addressError = validateAddress(address);
  if (addressError) return res.status(400).json({ error: addressError });

  const passwordError = validatePassword(password);
  if (passwordError) return res.status(400).json({ error: passwordError });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, address, password: hashedPassword, role });
    res.status(201).json({ message: 'User added', userId: user.id });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: error.message });
  }
};

exports.getUsers = async (req, res) => {
  const { name, email, address, role, sortBy = 'name', order = 'ASC' } = req.query;
  const where = {};
  if (name) where.name = { [Op.like]: `%${name}%` };
  if (email) where.email = { [Op.like]: `%${email}%` };
  if (address) where.address = { [Op.like]: `%${address}%` };
  if (role) where.role = role;

  try {
    const users = await User.findAll({
      where,
      attributes: ['id', 'name', 'email', 'address', 'role', 'createdAt'],
      order: [[sortBy, order]],
    });

    // For store owners, include their store rating
    const usersWithRatings = await Promise.all(
      users.map(async (user) => {
        const userData = user.toJSON();

        if (user.role === 'owner') {
          const store = await Store.findOne({ where: { ownerId: user.id } });
          if (store) {
            const avgRating = await Rating.findOne({
              where: { storeId: store.id },
              attributes: [[fn('AVG', col('rating')), 'average']],
            });
            userData.storeRating = avgRating ? parseFloat(avgRating.dataValues.average) : null;
            userData.storeName = store.name;
            userData.storeId = store.id;
          } else {
            userData.storeRating = null;
            userData.storeName = null;
            userData.storeId = null;
          }
        }

        return userData;
      })
    );

    res.json(usersWithRatings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUserById = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.findByPk(id, {
      attributes: ['id', 'name', 'email', 'address', 'role'],
    });
    if (!user) return res.status(404).json({ error: 'User not found' });

    let storeRating = null;
    if (user.role === 'owner') {
      const store = await Store.findOne({ where: { ownerId: id } });
      if (store) {
        const avgRating = await Rating.findOne({
          where: { storeId: store.id },
          attributes: [[fn('AVG', col('rating')), 'average']],
        });
        storeRating = avgRating ? avgRating.dataValues.average : null;
      }
    }
    res.json({ ...user.dataValues, storeRating });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.addStore = async (req, res) => {
  console.log('=== ADD STORE REQUEST ===');
  console.log('Request body:', req.body);
  console.log('User:', req.user);

  const { name, email, address, rating } = req.body;

  // Validate input
  console.log('Validating name:', name);
  const nameError = validateStoreName(name);
  if (nameError) {
    console.log('Name validation failed:', nameError);
    return res.status(400).json({ error: nameError });
  }

  console.log('Validating email:', email);
  const emailError = validateEmail(email);
  if (emailError) {
    console.log('Email validation failed:', emailError);
    return res.status(400).json({ error: emailError });
  }

  console.log('Validating address:', address);
  const addressError = validateAddress(address);
  if (addressError) {
    console.log('Address validation failed:', addressError);
    return res.status(400).json({ error: addressError });
  }

  // Validate rating
  console.log('Validating rating:', rating);
  const ratingNum = parseFloat(rating);
  if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    console.log('Rating validation failed:', ratingNum);
    return res.status(400).json({ error: 'Rating must be a number between 1 and 5' });
  }

  console.log('All validations passed, creating store...');

  try {
    const store = await Store.create({ name, email, address, ownerId: null });

    // Create an initial rating for the store (using the current admin as the rater)
    await Rating.create({
      userId: req.user.id, // Get the current admin user ID from JWT token
      storeId: store.id,
      rating: ratingNum,
      comment: 'Initial rating set by administrator'
    });

    res.status(201).json({ message: 'Store added successfully', storeId: store.id });
  } catch (error) {
    console.error('Store creation error:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ error: 'Store email already exists' });
    }
    res.status(500).json({ error: error.message });
  }
};

exports.getStores = async (req, res) => {
  const { name, email, address, sortBy = 'name', order = 'ASC' } = req.query;
  const where = {};
  if (name) where.name = { [Op.like]: `%${name}%` };
  if (email) where.email = { [Op.like]: `%${email}%` };
  if (address) where.address = { [Op.like]: `%${address}%` };

  try {
    const stores = await Store.findAll({
      where,
      attributes: ['id', 'name', 'email', 'address'],
      include: [{
        model: Rating,
        attributes: [],
      }],
      group: ['Store.id'],
      order: [[sortBy, order]],
      raw: true,
    });

    // Calculate average rating for each store
    const storesWithRating = await Promise.all(stores.map(async (store) => {
      const avg = await Rating.findOne({
        where: { storeId: store.id },
        attributes: [[fn('AVG', col('rating')), 'average']],
        raw: true,
      });
      return { ...store, rating: avg ? parseFloat(avg.average) : null };
    }));

    res.json(storesWithRating);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getDashboard = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();

    // Calculate average rating
    const avgRatingResult = await Rating.findOne({
      attributes: [[fn('AVG', col('rating')), 'average']],
      raw: true,
    });
    const averageRating = avgRatingResult?.average ? parseFloat(avgRatingResult.average) : 0;

    res.json({
      totalUsers,
      totalStores,
      totalRatings,
      averageRating: averageRating.toFixed(1)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all owners for store creation dropdown
exports.getOwners = async (req, res) => {
  try {
    const owners = await User.findAll({
      where: { role: 'owner' },
      attributes: ['id', 'name', 'email'],
    });

    // Get owners who already have stores
    const ownersWithStores = await Store.findAll({
      attributes: ['ownerId'],
      raw: true,
    });

    const ownerIdsWithStores = ownersWithStores.map(store => store.ownerId);

    // Filter out owners who already have a store
    const availableOwners = owners.filter(owner => !ownerIdsWithStores.includes(owner.id));
    res.json(availableOwners);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};