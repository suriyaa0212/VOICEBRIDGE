const pdfParse = require('pdf-parse');
const fs = require('fs');
const path = require('path');

exports.extractText = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No PDF uploaded' });
  try {
    const buffer = fs.readFileSync(path.resolve(req.file.path));
    const parsed = await pdfParse(buffer);
    const text = parsed.text.trim();
    try { fs.unlinkSync(req.file.path); } catch(e) {}
    res.json({ text, pages: parsed.numpages, title: req.file.originalname, chars: text.length });
  } catch(e) {
    res.status(500).json({ message: 'PDF extraction failed: ' + e.message });
  }
};