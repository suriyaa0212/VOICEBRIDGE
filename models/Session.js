const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Session = sequelize.define('Session', {
  id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId:   { type: DataTypes.INTEGER, allowNull: false },
  command:  { type: DataTypes.STRING },
  response: { type: DataTypes.TEXT },
  duration: { type: DataTypes.INTEGER },
  status:   { type: DataTypes.ENUM('success', 'failed'), defaultValue: 'success' }
});

module.exports = Session;
