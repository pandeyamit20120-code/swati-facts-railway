# SWATI FACTS – Railway News Website

## What's included
- Mobile-friendly Hindi railway news homepage
- Automatic news aggregation from PIB RSS feeds, filtered for railway-related items
- Automatic refresh every 10 minutes on the server; browser refreshes display every 5 minutes
- Search and category filters
- Source link and publication date on each item
- YouTube video embed section

## Run on your computer
1. Install Node.js 18 or newer.
2. Extract this ZIP.
3. Open a terminal in the extracted folder.
4. Run:
   ```bash
   npm install
   npm start
   ```
5. Open `http://localhost:3000`

## Automatic news source
The first version uses PIB's public press-release RSS feeds (English and Hindi) and filters entries by railway-related terms. Each displayed article links to its original source. This is an official government press-release feed, not a complete feed of every railway story from every news publisher.

PIB RSS directory: https://www.pib.gov.in/ViewRss.aspx?lang=1&reg=1

## Important before public launch
- This is a starter website, not yet hosted publicly.
- Deploy the Node.js app to a hosting provider that supports a persistent Node server.
- Add a custom domain and HTTPS.
- Review feed licensing/terms and verify facts before republishing. Headlines and summaries are automatically collected; the original article remains at its source.
- The current automatic feed is limited to PIB releases. To include wider railway media, add permitted RSS/API feeds in `FEEDS` inside `server.js`.
- No admin login or editorial dashboard is included in this automatic-only version.
