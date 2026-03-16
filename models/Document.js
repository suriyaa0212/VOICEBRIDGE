const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Document = sequelize.define('Document', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  content: { type: DataTypes.TEXT('long') },
  fileName: { type: DataTypes.STRING },
  filePath: { type: DataTypes.STRING },
  fileType: { type: DataTypes.STRING }
});

module.exports = Document;