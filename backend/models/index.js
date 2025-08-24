// models/index.js - Associations (import in app.js if needed)
const User = require('./user');
const Store = require('./store');
const Rating = require('./rating');

// Associations
User.hasOne(Store, { foreignKey: 'ownerId' });
User.hasMany(Rating, { foreignKey: 'userId' });
Store.hasMany(Rating, { foreignKey: 'storeId' });