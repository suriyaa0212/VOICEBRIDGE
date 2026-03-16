require('dotenv').config();
const jwt  = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'fallback_secret_key_2024';
  const expire = process.env.JWT_EXPIRE  || '7d';
  return jwt.sign({ id }, secret, { expiresIn: expire });
};

exports.register = async (req, res) => {
  console.log('📝 Register attempt:', req.body);
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: 'All fields required' });

    const exists = await User.findOne({ where: { email } });
    if (exists)
      return res.status(400).json({ message: 'Email already exists' });

    const user = await User.create({ name, email, password });
    console.log('✅ User created:', user.id);

    const token = generateToken(user.id);
    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (e) {
    console.error('❌ Register error:', e.message);
    res.status(500).json({ message: e.message });
  }
};

exports.login = async (req, res) => {
  console.log('🔐 Login attempt:', req.body.email);
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'All fields required' });

    const user = await User.findOne({ where: { email } });
    if (!user)
      return res.status(401).json({ message: 'Invalid credentials' });

    const match = await user.matchPassword(password);
    if (!match)
      return res.status(401).json({ message: 'Invalid credentials' });

    console.log('✅ Login success:', user.id);
    const token = generateToken(user.id);
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (e) {
    console.error('❌ Login error:', e.message);
    res.status(500).json({ message: e.message });
  }
};

exports.getMe = async (req, res) => res.json(req.user);