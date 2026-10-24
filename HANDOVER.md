# DELIGHT: pickup letter

Written 24 October 2026, for you, the next time you come back to this project.
Read this top to bottom once. Then follow "How to continue".

If you start a new chat with Claude, paste this whole letter as your first message
and add: "Continue DELIGHT from this letter. Tell me the next step."

---

## 1. What DELIGHT is

A small catalog, built by Bryt Matech UG, of two kinds of products:

- **MCP helpers** give an AI app (Claude Desktop and similar) new abilities, like reading files in one folder or fetching web pages.
- **Ready-made APIs** are back-ends for an app or business: sign-in, payments, uploads and more.

Both are **free for now**. You plan to charge later (see section 6).
Everything currently runs **on the customer's own computer**. Nothing is hosted online yet.

## 2. Where everything lives

| What | Where |
|---|---|
| Live website | https://muhumuza684.github.io/DELIGHT-MCP-SERVERS-/ |
| Site and MCP source (PUBLIC repo) | https://github.com/muhumuza684/DELIGHT-MCP-SERVERS-.git |
| API source (PRIVATE repo, master copy) | https://github.com/muhumuza684/delight-apis-.git |
| Local copy of the site repo | D:\mcp-servers |
| Local copy of the API repo | D:\Downloads\delight-apis |

Check that the API repo still shows "Private" on its GitHub page before you trust it.
This letter lives in the API repo, not the public one.

### Inside the site repo (D:\mcp-servers)

- `index.html` is the whole website, in one file.
- `downloads/` holds what visitors download: six `.mcpb` helper bundles and the finished API zips.
- Ten server folders (`fetch-`, `filesystem-`, `github-`, `google-drive-`, `memory-`, `notion-`, `playwright-`, `postgres-`, `slack-`, `stripe-` + `mcp-server`). Source is in `src\index.ts`; the build goes to `dist\`. `create-mcp-server` is just a scaffold with no build.
- `tests\run-tests.mjs` tests the ten servers. `tests\bundle-test.mjs` tests the six bundles. `tools\` has `rebuild-bundles.ps1` and a copy of `bundle-test.mjs`.

### Inside the API repo (D:\Downloads\delight-apis)

`apis\<name>\` for each API, with `START.bat`, `server.js`, `start-helper.js` and `postman_collection.json`.
Folder names: sign-in, ai-gateway, pay, messages, uploads, email-check, data-builder, bookings, page-data, stats, starter.

IMPORTANT: each bundle's `manifest.json` and libraries exist only inside the `.mcpb` files in `downloads/`.
Never lose those files. Back up the repo's `downloads/` folder.

## 3. The website pages, and how to use them

`index.html` is a single page that draws its own screens with JavaScript.
Open it on your PC by double-clicking to preview. No server is needed.

- **First screen:** two doors, MCP and API.
- **MCP door:** pick your computer (Windows or Mac), then your AI app, then a helper, then the helper page and install steps.
- **API door:** pick your computer, pick an API, then the API page.
- **Other screens:** Help topics (including "Local or hosted?"), "Hosted soon" chips and a "Tell me when it is ready" email button.
- **Where the content is:** inside the script, the helper list is the array `H` and the API list is the array `A`.
- **The key switch:** `const READY_API=['sign','pay','upload'];` near the top of the script. Only APIs listed there show a Download button. All others show "Coming soon".

Contact on the page is by email only. Your phone number, WhatsApp number, source-code link and the "For developers" section were removed on purpose.

To change the page, upload `index.html` to a Claude chat and say what you want changed. Then replace the file and push (section 5).

## 4. State of everything (24 Oct 2026)

### MCP helpers

| Helper | State |
|---|---|
| Files, Web Pages (fetch), Memory, Code (GitHub), Database, Payments | One-click bundles, live on the site |
| Browser, Slack, Drive, Notion | Built and tested, listed as "more setup", no bundle |

Tests, all with the VPN OFF:
- `node tests\run-tests.mjs` gives 89 passed, 0 failed.
- `node tests\bundle-test.mjs D:\mcp-servers\downloads` gives 95 passed, 0 warnings, 0 failed.
- Security checks pass: folder escapes blocked, private addresses refused, write attempts refused, no secrets echoed.

NOT done:
- **Installing a bundle in Claude Desktop has never been tried.** You did not have Claude Desktop installed. Windows showed "Select an app to open this .mcpb file" when you double-clicked, which means no program was linked to it. Never choose Word or Notepad.
- Mac is untested.
- Nothing is hosted, so claude.ai and ChatGPT users cannot use any helper yet.

### APIs

| API | Port | State |
|---|---|---|
| Sign-in | 4001 | Passed in the Postman app, zip live |
| Pay | 4003 | Passed in the Postman app, zip live (test mode: fake Stripe and MTN) |
| Uploads | 4005 | Passed in the Postman app, zip live, Postman picture fix included |
| AI Gateway | 4002 | Passed Newman only, "Coming soon" |
| Messages | 4004 | Passed Newman only, "Coming soon" |
| Email Check | 4006 | Passed Newman only, "Coming soon" |
| Data Builder | 4007 | Passed Newman only, "Coming soon" |
| Bookings | 4008 | Passed Newman only, "Coming soon" |
| Page Data | 4009 | Passed Newman only, "Coming soon" |
| Stats | 4010 | Passed Newman only, "Coming soon" |
| Starter | 4000 | Passed Newman only, "Coming soon" |

API zips are small because they leave out libraries. `START.bat` installs them on first run, so the customer needs internet and Node.js.

### Site

Live and serving the new page. All nine downloads answered HTTP 200 and the bundle sizes matched the rebuilt versions.

## 5. How to continue

### A. Get the code back on any PC

```powershell
git clone https://github.com/muhumuza684/DELIGHT-MCP-SERVERS-.git D:\mcp-servers
git clone https://github.com/muhumuza684/delight-apis-.git D:\Downloads\delight-apis
cd D:\mcp-servers
foreach ($d in Get-ChildItem -Directory -Filter *-mcp-server | Where-Object Name -ne 'create-mcp-server') { Push-Location $d.FullName; npm install; npm run build; Pop-Location }
npx playwright install chromium
```

The private repo asks you to sign in to GitHub. You need Node.js installed.
Turn the VPN OFF before any test. It breaks Node's internet access and makes tests fail.

### B. Re-run the tests

```powershell
cd D:\mcp-servers
node tests\run-tests.mjs
node tests\bundle-test.mjs D:\mcp-servers\downloads
```

### C. Rebuild the bundles after changing server code

`rebuild-bundles.ps1` swaps only the compiled `dist\` folder inside each existing bundle. It reads from a `bundles\` folder that is not in the repo, so create it first:

```powershell
cd D:\mcp-servers
New-Item -ItemType Directory -Force bundles | Out-Null
Copy-Item downloads\*.mcpb bundles\ -Force
powershell -ExecutionPolicy Bypass -File tools\rebuild-bundles.ps1
node tests\bundle-test.mjs D:\mcp-servers\downloads
```

### D. Test one API in the Postman app

```powershell
function Start-Api($name, $port) {
  Copy-Item "D:\Downloads\delight-apis\apis\$name" "D:\test-$name" -Recurse -Force
  Start-Process "D:\test-$name\START.bat"
  Write-Host "Starting $name. First time takes about a minute..." -ForegroundColor Yellow
  for ($i = 0; $i -lt 60; $i++) {
    Start-Sleep 2
    try {
      $r = Invoke-WebRequest "http://localhost:$port/health" -UseBasicParsing -TimeoutSec 2
      if ($r.StatusCode -eq 200) { Write-Host "READY. Import D:\test-$name\postman_collection.json into Postman." -ForegroundColor Green; return }
    } catch {}
  }
  Write-Host "Not ready after 2 minutes. Look at the black window." -ForegroundColor Red
}
Start-Api email-check 4006
```

In Postman: Ctrl+O, import the collection, send the requests top to bottom.
Close each black window when done. Click Cancel on Postman's AI panel, because it asks to read your variables.

### E. Put a passed API on the site

```powershell
Add-Type -AssemblyName System.IO.Compression.FileSystem
function Pack-Api($name, $zipName) {
  $src = "D:\Downloads\delight-apis\apis\$name"
  $tmp = "D:\pack-tmp\$name"
  $zip = "D:\mcp-servers\downloads\$zipName"
  Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
  robocopy $src $tmp /E /XD node_modules .git /XF .env | Out-Null
  Remove-Item $zip -Force -ErrorAction SilentlyContinue
  [System.IO.Compression.ZipFile]::CreateFromDirectory($tmp, $zip, [System.IO.Compression.CompressionLevel]::Optimal, $false)
  Write-Host "Packed $zipName" -ForegroundColor Green
}
Pack-Api "email-check" "delight-api-email-check.zip"
```

Then in `index.html`, add its key to `READY_API`. Keys: sign, aigate, pay, msg, upload, mailcheck, databuild, book, pagedata, stats, starter.
The zip names are `delight-api-<folder-name>.zip`.

### F. Publish the site

```powershell
Copy-Item "D:\Downloads\index.html" "D:\mcp-servers\index.html" -Force
cd D:\mcp-servers
git add index.html downloads
git commit -m "Describe the change"
git push
```

Wait one or two minutes, then open the live site and press Ctrl+F5.

## 6. Decisions you have made

- Everything is **free for now**, and you plan to charge later. Anything already published stays free forever in the copies people hold.
- **You will not give out your source code.** But the site repo is public, so the ten MCP servers' source and old commits (including your phone number in older page versions) are visible. You chose to leave it ("option A"). The API zips and `.mcpb` bundles also contain readable code. Revisit "option B" if this worries you: a new public repo with only `index.html` and `downloads/`, and the current repo made private. The site address would change.
- To charge, **host the paid products on your own server** so the code stays with you. Keep paid code in private repos only, never in the public `downloads/`.
- **Website stays on GitHub Pages**, which serves only fixed files and cannot run APIs.
- Hosting the products is a separate build. Candidates: Netlify Functions for small stateless pieces, a small always-on server for ones that store data. Pilot with Web Pages. Mind the Netlify credit pool, since the free plan pauses a site when credits run out.
- Pick a payment provider when you know your customers' countries. Check what works in Uganda first.

## 7. Next steps, in order

1. Install Claude Desktop (free), drag `delight-filesystem.mcpb` into Settings, then Extensions, and tell Claude exactly what happened. Do the same with `delight-web-fetch.mcpb`.
2. Download `delight-api-uploads.zip` from the live site, unzip it, run `START.bat`, and open http://localhost:4005/health.
3. Test the other eight APIs in Postman, starting with email-check. Pack each one and add its key to `READY_API`.
4. Change the site wording from "Free" to "Free during launch".
5. When you have hosting capacity, pilot Web Pages on a host, then add accounts and keys.

## 8. Traps to avoid

- Do not run `publish-site.ps1`. It is old, lives only in Downloads, and pushes everything.
- In the site repo, do not use `git add -A`. Add files by name. There may be an untracked `bundles\` folder and test reports you do not want public.
- Never put a `.env` file or real keys in a zip or the public repo. The pack function skips `.env`.
- Do not run any test or publish step with the VPN on.
- Do not choose Word, Notepad or "Always" when Windows asks which app opens a `.mcpb` file.
- Real Stripe, MTN, Airtel or SMS accounts are not connected. Pay and Messages are in test mode.

## 9. Before you delete the local copies

You asked to delete the local repos until you have hosting capacity. Everything below must be true first.
`pre-delete-check.ps1` checks all of it for you:

- Nothing uncommitted and nothing unpushed in either repo.
- The `downloads\` folder is pushed. It is the only home of the bundle manifests.
- This letter is committed in the private API repo.
- You have looked at the list of untracked and ignored files the check prints, and none of them matters.

After deleting, restore with section 5A.
