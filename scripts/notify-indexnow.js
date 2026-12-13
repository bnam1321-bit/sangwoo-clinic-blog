// Submits site URLs to IndexNow (Bing, Naver, Yandex, etc.) for rapid search & AI indexing.
// Usage:
//   node scripts/notify-indexnow.js                 -> submits all URLs in sitemap.xml
//   node scripts/notify-indexnow.js <url1> <url2>   -> submits specific URLs + homepage
const fs = require('fs');
const path = require('path');

const HOST = 'www.sanguim.co.kr';
const SITE = `https://${HOST}`;
const KEY = '7b4e9c2a1f8d6035a9e4b2c7d1f0836a';
const KEY_LOCATION = `${SITE}/${KEY}.txt`;

function getUrlsFromSitemap() {
  const sitemapPath = path.join(__dirname, '../sitemap.xml');
  if (!fs.existsSync(sitemapPath)) return [`${SITE}/`];
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const urls = [];
  const re = /<loc>(.*?)<\/loc>/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    urls.push(m[1].trim());
  }
  return urls;
}

async function notifyIndexNow(customUrls) {
  let urlList = customUrls && customUrls.length > 0
    ? Array.from(new Set([`${SITE}/`, ...customUrls]))
    : getUrlsFromSitemap();

  if (urlList.length === 0) {
    console.log('[IndexNow] No URLs to submit.');
    return;
  }

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList
  };

  const endpoints = [
    'https://api.indexnow.org/indexnow',
    'https://searchadvisor.naver.com/indexnow'
  ];

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const bodyText = await res.text();
      console.log(`[IndexNow] ${endpoint} -> HTTP ${res.status} (${urlList.length} URLs)${bodyText ? ` : ${bodyText.slice(0, 120)}` : ''}`);
    } catch (err) {
      console.error(`[IndexNow] Failed for ${endpoint}:`, err.message);
    }
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  notifyIndexNow(args);
}

module.exports = notifyIndexNow;
