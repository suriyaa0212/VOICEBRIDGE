// backend/controllers/voiceController.js
const Session = require('../models/Session');

exports.logSession = async (req, res) => {
  try {
    const { command, response, duration, status } = req.body;
    const session = await Session.create({
      userId: req.user.id, command, response, duration, status
    });
    res.status(201).json(session);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.getSessions = async (req, res) => {
  const sessions = await Session.findAll({
    where: { userId: req.user.id },
    order: [['createdAt', 'DESC']],
    limit: 50
  });
  res.json(sessions);
};

exports.processCommand = async (req, res) => {
  const { command } = req.body;
  let response = 'Command not recognized';
  if (command.includes('read')) response = 'Opening document reader...';
  else if (command.includes('help')) response = 'Available: read, navigate, search';
  else if (command.includes('navigate')) response = 'Navigation mode activated';
  res.json({ command, response, timestamp: new Date() });
};