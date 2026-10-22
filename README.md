# DELIGHT APIs

Eleven ready-made APIs by Bryt Ma Tech UG. Each folder in `apis/` is a complete, working API with its own README, Postman collection and a double-click start file.

| Folder | What it does | Port |
|---|---|---|
| `sign-in` | Sign up, log in, stay logged in | 4001 |
| `ai-gateway` | Give each customer a key to your AI, with limits | 4002 |
| `pay` | Card and mobile money payments, never charged twice | 4003 |
| `messages` | SMS and email from one place | 4004 |
| `uploads` | Upload files, shrink pictures, make PDFs | 4005 |
| `email-check` | Check an email is real, confirm it with a code | 4006 |
| `data-builder` | Describe your data once, get a full API | 4007 |
| `bookings` | Book a time with no double-booking | 4008 |
| `page-data` | Titles, headings and links from web pages | 4009 |
| `stats` | Count what people do, simple reports | 4010 |
| `starter` | A ready base for building any new API | 4000 |

## Run one
Open a folder in `apis/`, then double-click `START.bat` (Windows) or `START.command` (Mac). Needs Node.js 18 or newer. Open `http://localhost:PORT/health` and you should see `ok`.

## Test in Postman
Import `postman_collection.json` from any folder. START fills in that folder's keys, so run the requests top to bottom.

## Check everything at once
```
npm install
npm run verify              # all 11
npm run verify -- pay stats # only some
```
Each API starts in a temporary copy and its Postman collection runs with Newman. Page Data needs internet access to pass fully.

## Build the customer zips
```
npm install
npm run package
```
Zips appear in `dist-zips/`, ready for the website's `downloads/` folder.

## Keep this repository private
It holds the full source code.
