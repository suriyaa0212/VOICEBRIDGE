const axios   = require('axios');
const cheerio = require('cheerio');

exports.readWebsite = async (req, res) => {
  const { url } = req.body;
  console.log('🌐 Website fetch:', url);

  if (!url) {
    return res.status(400).json({ message: 'URL is required' });
  }

  // Validate URL
  try { new URL(url); }
  catch(e) { return res.status(400).json({ message: 'Invalid URL format' }); }

  try {
    const { data: html } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
      timeout: 10000,
      maxRedirects: 5
    });

    const $ = cheerio.load(html);

    // Remove unwanted elements
    $('script, style, nav, footer, header, aside, iframe, noscript, svg').remove();
    $('[class*="cookie"], [class*="popup"], [class*="modal"], [id*="cookie"]').remove();

    const title   = $('title').text().trim() || $('h1').first().text().trim() || url;
    const content = $('body').text()
      .replace(/\s+/g, ' ')
      .replace(/\n+/g, ' ')
      .trim()
      .slice(0, 8000);

    console.log('✅ Website fetched:', title, '| chars:', content.length);

    res.json({ title, content, url, chars: content.length });

  } catch(e) {
    console.error('❌ Web error:', e.message);
    if (e.code === 'ECONNREFUSED') {
      return res.status(500).json({ message: 'Could not connect to website' });
    }
    if (e.response?.status === 403) {
      return res.status(500).json({ message: 'Website blocked access (403)' });
    }
    if (e.code === 'ETIMEDOUT' || e.code === 'ECONNABORTED') {
      return res.status(500).json({ message: 'Website took too long to respond' });
    }
    res.status(500).json({ message: 'Failed to fetch website: ' + e.message });
  }
};