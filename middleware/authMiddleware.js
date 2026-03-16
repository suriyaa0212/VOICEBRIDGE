require('dotenv').config();
const jwt  = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token)
    return res.status(401).json({ message: 'Not authorized' });
  try {
    const secret  = process.env.JWT_SECRET || 'fallback_secret_key_2024';
    const decoded = jwt.verify(token, secret);
    req.user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });
    next();
  } catch (e) {
    res.status(401).json({ message: 'Token invalid' });
  }
};