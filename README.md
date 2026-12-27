# Prathham Library

Official one-page website for **Prathham Library**, a quiet self-study library in Gopalganj, Bihar — a unit of **The Scholars Academy**.

## Tech Stack
- Pure HTML5, CSS3, and vanilla JavaScript (no frameworks, no build step)
- Three.js (`0.160.0` pinned via jsDelivr CDN) for the hero 3D open-book scene
- Typography: `Fraunces` & `Plus Jakarta Sans` (Google Fonts)
- Palette: Espresso (`#1A1612`), Burnished Brass (`#C49B55`), Warm Alabaster (`#F6F2EA`)

## Project Structure
```text
├── index.html          # Main page with SEO tags & Schema.org JSON-LD
├── style.css           # Mobile-first editorial stylesheet
├── script.js           # Interactions, lightbox, and Three.js hero scene
├── 404.html            # Branded fallback page for Cloudflare Pages
├── favicon.svg         # Brand monogram favicon
├── site.webmanifest    # Basic web manifest
├── robots.txt          # Search engine crawl rules
├── sitemap.xml         # XML sitemap with image entries
├── _headers            # Cloudflare Pages security & caching headers
└── images/
    ├── hall.jpg        # Wide view of the main hall
    ├── aisle.jpg       # Two rows of cabins with center aisle
    ├── cabins.jpg      # Blue study desks with charging sockets
    └── lockers.jpg     # Numbered lockers and lit cabins
```

## Deploy on Cloudflare Pages
1. Open Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select the repository `arpit-2811/Pratham-Library`.
3. Configure build settings:
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/` *(root)*
4. Click **Save and Deploy**.

## After Connecting a Custom Domain (Optional)
Update `https://pratham-library.pages.dev/` with your live URL in:
- `index.html` (`canonical`, `og:url`, `og:image`, `twitter:image`, and JSON-LD `url`/`image`)
- `robots.txt`
- `sitemap.xml`
