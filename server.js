require('dotenv').config();
const express   = require('express');
const cors      = require('cors');
const path      = require('path');
const sequelize = require('./config/db');

require('./models/User');
try { require('./models/VoiceLog'); } catch(e) {}
try { require('./models/Document'); } catch(e) {}
try { require('./models/Session');  } catch(e) {}

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (_, res) => res.json({ status: 'VoiceBridge API ✅' }));

app.use('/api/auth',   require('./routes/authRoutes'));
app.use('/api/gemini', require('./routes/geminiRoutes'));
app.use('/api/pdf',    require('./routes/pdfRoutes'));
app.use('/api/web',    require('./routes/webRoutes'));

try { app.use('/api/murf', require('./routes/murfRoutes')); } catch(e) { console.log('murf routes skipped'); }

const PORT = process.env.PORT || 5000;

sequelize.sync({ alter: true })
  .then(() => {
    console.log('✅ MySQL connected & synced!');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => console.error('❌ DB Error:', err.message));