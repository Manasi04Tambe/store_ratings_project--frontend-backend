// module.exports = (sequelize, DataTypes) => {
//   const Role = sequelize.define("Role", {
//     name: {
//       type: DataTypes.STRING,
//       allowNull: false,
//     },
//   });
//   return Role;
// };


import { DataTypes } from 'sequelize';


export default (sequelize) => {
const Role = sequelize.define('Role', {
id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
name: { type: DataTypes.STRING(30), allowNull: false, unique: true } // 'ADMIN' | 'NORMAL' | 'OWNER'
}, { timestamps: true, tableName: 'roles' });
return Role;
};