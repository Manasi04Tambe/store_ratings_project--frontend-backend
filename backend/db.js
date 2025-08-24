


// const { Sequelize } = require("sequelize");
// require("dotenv").config();

// const sequelize = new Sequelize(
//   process.env.DB_NAME,     // DB name
//   process.env.DB_USER,     // DB user
//   process.env.DB_PASSWORD, // DB password
//   {
//     host: process.env.DB_HOST,
//     dialect: "mysql",
//     logging: false, // disable SQL logs
//   }
// );

// module.exports = sequelize;

// import { Sequelize } from 'sequelize';
// import dotenv from 'dotenv';
// dotenv.config();


// export const sequelize = new Sequelize(
// process.env.DB_NAME,
// process.env.DB_USER,
// process.env.DB_PASS,
// {
// host: process.env.DB_HOST,
// dialect: process.env.DB_DIALECT || 'mysql',
// logging: false,
// }
// );


// export async function connectDB() {
// try {
// await sequelize.authenticate();
// console.log('DB connected');
// } catch (e) {
// console.error('DB connection error:', e.message);
// process.exit(1);
// }
// }



// db.js
const { Sequelize } = require('sequelize');
require('dotenv').config();

// Use MySQL database
const sequelize = new Sequelize(
  process.env.DB_NAME,     // store_ratings_db
  process.env.DB_USER,     // root
  process.env.DB_PASS,     // root
  {
    host: process.env.DB_HOST,
    dialect: 'mysql',
    logging: false, // disable SQL logs
  }
);

module.exports = sequelize;
