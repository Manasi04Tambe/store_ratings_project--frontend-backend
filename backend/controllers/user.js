// controllers/user.js
const Store = require('../models/store');
const Rating = require('../models/rating');
const { Op, fn, col } = require('sequelize');

exports.getStores = async (req, res) => {
  console.log('=== USER GET STORES REQUEST ===');
  console.log('User:', req.user);
  console.log('Query params:', req.query);

  const { name, address } = req.query;
  const where = {};
  if (name) where.name = { [Op.like]: `%${name}%` };
  if (address) where.address = { [Op.like]: `%${address}%` };

  try {
    const stores = await Store.findAll({
      where,
      attributes: ['id', 'name', 'address'],
      raw: true,
    });

    const storesWithDetails = await Promise.all(stores.map(async (store) => {
      const avg = await Rating.findOne({
        where: { storeId: store.id },
        attributes: [[fn('AVG', col('rating')), 'overallRating']],
        raw: true,
      });
      const myRating = await Rating.findOne({
        where: { storeId: store.id, userId: req.user.id },
        attributes: ['rating'],
        raw: true,
      });
      return {
        ...store,
        overallRating: avg ? parseFloat(avg.overallRating) : null,
        myRating: myRating ? myRating.rating : null,
      };
    }));

    res.json(storesWithDetails);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.submitRating = async (req, res) => {
  const { storeId, rating } = req.body;
  try {
    const store = await Store.findByPk(storeId);
    if (!store) return res.status(404).json({ error: 'Store not found' });

    const [rate, created] = await Rating.upsert({
      userId: req.user.id,
      storeId,
      rating,
    });
    const message = created ? 'Rating submitted' : 'Rating updated';
    res.json({ message });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};