const express = require("express");
const Parser = require("rss-parser");
const path = require("path");

const app = express();
const parser = new Parser({ timeout: 15000, headers: { "User-Agent": "SWATI-FACTS-Railway-News/1.0" } });
const PORT = process.env.PORT || 3000;

// PIB Press Releases RSS (Government of India). We only keep items matching railway keywords.
const FEEDS = [
  { name: "Google News (Hindi)", url: "https://news.google.com/rss/search?q=Indian+Railways+OR+Vande+Bharat&hl=hi&gl=IN&ceid=IN:hi" },
  { name: "Google News (EN)", url: "https://news.google.com/rss/search?q=Indian+Railways+OR+Vande+Bharat&hl=en-IN&gl=IN&ceid=IN:en" },
  { name: "PIB", url: "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=1" },
  { name: "PIB Hindi", url: "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=9&Regid=1" }
];
const TERMS = /railway|railways|ministry of railways|indian rail|train|vande bharat|bullet train|रेलवे|रेल मंत्रालय|भारतीय रेल|वंदे भारत|बुलेट ट्रेन|रेल गाड़ी|रेलगाड़ी/i;
let cache = { items: [], updatedAt: null, error: null };

function plain(s="") { return String(s).replace(/<[^>]*>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim(); }
function category(s="") {
  if (/vande bharat|वंदे भारत/i.test(s)) return "वंदे भारत";
  if (/bullet train|high.speed rail|बुलेट ट्रेन/i.test(s)) return "बुलेट ट्रेन";
  if (/new train|special train|train service|नई ट्रेन|नई रेलगाड़ी/i.test(s)) return "नई ट्रेन और रूट";
  if (/kavach|signalling|technology|कवच|सिग्नल/i.test(s)) return "रेलवे टेक्नोलॉजी";
  if (/project|corridor|station|track|लाइन|कॉरिडोर|स्टेशन/i.test(s)) return "रेलवे प्रोजेक्ट";
  return "रेलवे न्यूज़";
}
async function refresh() {
  const results = await Promise.allSettled(FEEDS.map(async feed => {
    const parsed = await parser.parseURL(feed.url);
    return (parsed.items || []).map(item => {
      const title = plain(item.title);
      const description = plain(item.contentSnippet || item.content || item.summary || "");
      const haystack = `${title} ${description} ${plain(item.creator || "")}`;
      if (!TERMS.test(haystack)) return null;
      const url = item.link || item.guid;
      if (!url || !/^https?:\/\//i.test(url)) return null;
      return {
        title, description: description.slice(0, 440),
        url, publishedAt: item.isoDate || item.pubDate || null,
        source: feed.name, category: category(`${title} ${description}`)
      };
    }).filter(Boolean);
  }));
  const items = results.flatMap(r => r.status === "fulfilled" ? r.value : []);
  const unique = new Map();
  for (const item of items) unique.set(item.url, item);
  cache.items = [...unique.values()].sort((a,b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0)).slice(0,80);
  cache.updatedAt = new Date().toISOString();
  cache.error = results.every(r => r.status === "rejected") ? "All news feeds are temporarily unavailable" : null;
}
app.use(express.static(__dirname));
app.get("/api/news", async (_req,res) => {
  if (!cache.updatedAt || Date.now() - new Date(cache.updatedAt).getTime() > 10*60*1000) {
    try { await refresh(); } catch(e) { cache.error = "Feed refresh failed"; }
  }
  res.json({ items: cache.items, updatedAt: cache.updatedAt, error: cache.error });
});
app.get("/health", (_req,res) => res.json({ ok:true, service:"SWATI FACTS Railway News" }));
app.listen(PORT, async () => {
  console.log(`SWATI FACTS running on http://localhost:${PORT}`);
  try { await refresh(); console.log(`Loaded ${cache.items.length} railway items`); }
  catch(e) { console.error("Initial RSS refresh failed:", e.message); }
  setInterval(() => refresh().catch(e => console.error("RSS refresh failed:",e.message)), 10*60*1000);
});
