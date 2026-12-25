# Babulal Ice Cream website

A static site for www.babulalicecream.com (GitHub Pages). It has no build step: upload these files and it's live.

## Put it live (GitHub Pages)
1. In the website repository, delete the old files: `index.html`, the nine `.mp4` files in the top folder, `logo. PNG.png` and `founder.jpg`.
2. Upload everything in this folder, keeping the folders as they are. Keep the `CNAME` file; it holds the domain.
3. Commit. GitHub Pages updates in a minute or two.

## Change things yourself
| What | File |
|---|---|
| Outlets: address, phone numbers, map link | `outlets.js` |
| Live menu link to the POS | `menu-config.js` |
| Menu photos | `assets/menu/` + `assets/menu/photos.json` |
| Text on the page | `index.html` |

### Live menu
The menu reads the outlet's menu and prices straight from Babulal POS (version 0.11.0 or later):
1. In the POS, go to Head Office → Settings → Outlet tools and switch on **Menu on the website** for each outlet.
2. Copy the POS web app link (ends in `/exec`) into `menu-config.js` as `posUrl`.

Until then the site shows item names only (from `assets/menu-fallback.json`) and says prices are at the counter.

### Menu photos
Save a square photo (about 600 × 600) in `assets/menu/`, then add a line to `photos.json`:
```json
"items": { "Royal Falooda": "royal-falooda.jpg" }
```
The name must match the item name on the menu exactly. Items without a photo show a drawing in the flavour's colour.

## What's inside
- `index.html`, `styles.css`, `app.js`: the page, its look and its behaviour (animations use GSAP from cdn.jsdelivr.net).
- `assets/video/`: the nine reels, compressed (33 MB → 15 MB), with poster images.
- `assets/img/`: logo, founder photo, icons, share image.
- `robots.txt`, `sitemap.xml`, `site.webmanifest`: for Google and phones.
