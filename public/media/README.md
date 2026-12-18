# Media folder

Everything in `public/media/` is published as-is. Reference files from the data files
with a path that starts with `./media/…`.

| Folder | What goes here | Referenced from |
|---|---|---|
| `portfolio/` | Project thumbnails (`.jpg`/`.webp`), hover preview loops (`.mp4`, muted, 3–6 s, ≤ 2 MB), full videos (`.mp4`), hero showreel | `src/data/projects.js`, `src/data/hero.js` |
| `clients/` | Client logos (`.svg` preferred) and a related project image per client | `src/data/clients.js` |
| `testimonials/` | Square client photos or logos (≥ 200×200) | `src/data/testimonials.js` |
| `brand/` | Your logo, portrait, social share image (1200×630) | `src/data/brand.js`, `src/data/about.js` |

## Replacing a portfolio placeholder (2 minutes)

1. Export a thumbnail from a sharp, strong frame of the video itself: **1600×900** for 16:9 work (SaaS, Talking-Head,
   Documentary, Long-Form, Intros / Outros), **900×1600** for Reels and UGC & Ads, **1080×1080** for Music & Social.
   Save as WebP or JPG under ~250 KB. Don't bake text into it — the site adds the running-time chip and shading
   (set `duration` in `projects.js`), and cards crop thumbnails to other shapes (use `posterPos` to keep the subject in view).
2. Optional: a hover preview — muted MP4 loop, 3–6 s, under 2 MB, same shape as the thumbnail.
3. Full video: an MP4 in this folder, or (better for anything over ~1 minute) a YouTube / Vimeo link.
4. Drop the files in `public/media/portfolio/`, e.g. `saas-demo.jpg`, `saas-demo-preview.mp4`.
5. In `src/data/projects.js`, edit the entry: set `title`, `description`, `poster`, `preview`, `video`,
   and delete `placeholder: true`. Add more entries by copying one and giving it a new `id`.

Example:
```js
{ id: 'saas-1', title: 'Acme onboarding demo', category: 'SaaS', paths: ['saas'], client: '', year: '2025',
  description: 'A 90-second product demo for the new onboarding flow.',
  poster: './media/portfolio/saas-demo.jpg', preview: './media/portfolio/saas-demo-preview.mp4',
  video: 'https://youtu.be/XXXXXXXXXXX', aspect: 'wide', featured: true },
```

## Social share image
`brand/og.jpg` (1200×630) is what LinkedIn, X and WhatsApp show when the site is shared. Replace the file to change it.

Tips
- Thumbnails: 1200 px on the long edge, WebP or JPG, under ~250 KB.
- Large full-length videos are better hosted on YouTube/Vimeo — paste the link as `video`.
- Long videos at full quality: encode an HLS stream (fMP4, ~6 s segments, each file ≤ 25 MB for Cloudflare Pages) into `media/stream/<name>/` and set `hls` to its `index.m3u8`; keep a ≤ 25 MB MP4 as `video` for fallback.
- Only add work you're allowed to show. Leave `client: ''` for confidential projects.
