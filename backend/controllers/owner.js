// controllers/owner.js
const Store = require('../models/store');
const Rating = require('../models/rating');
const User = require('../models/user');
const { fn, col } = require('sequelize');

exports.getDashboard = async (req, res) => {
  console.log('=== OWNER DASHBOARD REQUEST ===');
  console.log('User:', req.user);

  try {
    const store = await Store.findOne({ where: { ownerId: req.user.id } });
    console.log('Store found:', store ? `${store.name} (ID: ${store.id})` : 'No store found');

    if (!store) {
      console.log('❌ No store found for owner ID:', req.user.id);
      // Return default data for owners without stores
      return res.json({
        averageRating: null,
        ratings: [],
        hasStore: false,
        message: 'No store assigned to this owner'
      });
    }

    const avgRating = await Rating.findOne({
      where: { storeId: store.id },
      attributes: [[fn('AVG', col('rating')), 'average']],
      raw: true,
    });

    const ratings = await Rating.findAll({
      where: { storeId: store.id },
      include: [{ model: User, attributes: ['name'] }],
      attributes: ['rating'],
      raw: true,
    });

    const formattedRatings = ratings.map(r => ({
      userName: r['User.name'],
      rating: r.rating,
    }));

    res.json({
      averageRating: avgRating ? parseFloat(avgRating.average) : null,
      ratings: formattedRatings,
      hasStore: true,
      storeName: store.name,
      storeId: store.id
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getRatings = async (req, res) => {
  console.log('=== OWNER GET RATINGS REQUEST ===');
  console.log('User:', req.user);

  try {
    const store = await Store.findOne({ where: { ownerId: req.user.id } });
    console.log('Store found:', store ? `${store.name} (ID: ${store.id})` : 'No store found');

    if (!store) {
      console.log('❌ No store found for owner ID:', req.user.id);
      return res.json({
        ratings: [],
        hasStore: false,
        message: 'No store assigned to this owner'
      });
    }

    const ratings = await Rating.findAll({
      where: { storeId: store.id },
      include: [{
        model: User,
        attributes: ['name', 'email']
      }],
      attributes: ['id', 'rating', 'comment', 'createdAt'],
      order: [['createdAt', 'DESC']],
    });

    const formattedRatings = ratings.map(r => ({
      id: r.id,
      userName: r.User ? r.User.name : 'Anonymous',
      userEmail: r.User ? r.User.email : null,
      rating: r.rating,
      comment: r.comment || 'No comment',
      createdAt: r.createdAt
    }));

    console.log(`✅ Found ${formattedRatings.length} ratings for store`);

    res.json({
      ratings: formattedRatings,
      hasStore: true,
      storeName: store.name,
      storeId: store.id,
      totalRatings: formattedRatings.length
    });
  } catch (error) {
    console.error('Error fetching ratings:', error);
    res.status(500).json({ error: error.message });
  }
};