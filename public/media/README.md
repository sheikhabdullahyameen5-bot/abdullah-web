# Media folder

Everything in `public/media/` is published as-is. Reference files from the data files
with a path that starts with `./media/…`.

| Folder | What goes here | Referenced from |
|---|---|---|
| `portfolio/` | Project thumbnails (`.jpg`/`.webp`), hover preview loops (`.mp4`, muted, 3–6 s, ≤ 2 MB), full videos (`.mp4`), hero showreel | `src/data/projects.js`, `src/data/hero.js` |
| `clients/` | Client logos (`.svg` preferred) and a related project image per client | `src/data/clients.js` |
| `testimonials/` | Square client photos or logos (≥ 200×200) | `src/data/testimonials.js` |
| `brand/` | Your logo, portrait, social share image (1200×630) | `src/data/brand.js`, `src/data/about.js` |

Tips
- Thumbnails: 1200 px on the long edge, WebP or JPG, under ~250 KB.
- Large full-length videos are better hosted on YouTube/Vimeo — paste the link as `video`.
- Only add work you're allowed to show. Leave `client: ''` for confidential projects.
