# KRONENTERPRISE

Rebuilt site, brand assets, and optimised background video.

---

## Deploy

Upload everything to your web root, keeping this structure exactly:

```
index.html
style.css
script.js
assets/
```

Nothing else is required. No build step, no dependencies, no framework.
The only external request is Google Fonts (Inter + IBM Plex Mono).

You can delete the old 22 MB `logo.mp4` from the server — it has been replaced.

---

## Two things to update before launch

1. **Add one verifiable anchor.** The site names no entity and no jurisdiction.
   One concrete line — a registered name, a country, a founding year you'll
   stand behind — is what turns "vague" into "discreet". Without it, the
   mystery reads as empty to anyone who doesn't already know you.
   Best place: the `<dl class="record">` block in the About section.

2. **`MMXXV` is 2025.** It appears in the About record and the footer.
   Change both if you're dating the launch differently.

---

## Files

### Site

| File | Notes |
|---|---|
| `index.html` | Markup, meta, Open Graph, JSON-LD |
| `style.css` | Token system, layout, motion, responsive, reduced-motion |
| `script.js` | Preloader, reveals, cursor, marquee, parallax, copy-to-clipboard |

Your original Services copy is preserved in an HTML comment inside
`index.html` if you ever want it back.

### Emblem

| File | Use |
|---|---|
| `assets/logo.svg` | **Master.** White. Print, signage, any size. |
| `assets/logo-black.svg` | Black — for light backgrounds and white card stock |
| `assets/logo-currentcolor.svg` | Inherits CSS `color` — for inline use |
| `assets/logo-3000.png` | 3000 px wide, transparent |
| `assets/logo-black-3000.png` | 3000 px wide, black, transparent |
| `assets/logo-1200.png` `-600` `-300` | Smaller transparent PNGs |
| `assets/favicon-64.png` | Browser tab |
| `assets/apple-touch-icon.png` | iOS home screen |
| `assets/icon-512.png` | PWA / general square icon |
| `assets/social-card.png` | 1200 × 630 — link previews |

**For business cards and print, always hand the printer `logo.svg`
(or `logo-black.svg`).** Vector has no resolution — it stays sharp at any
size, from a 6 mm foil stamp to a wall. Never send a PNG to print.

The trace measures **98.2% pixel overlap** against your original artwork at
native resolution, mean error 1.8% — the difference is anti-aliasing fringe,
not shape. No element was added, removed, or restyled.

### Video

| File | Size | Notes |
|---|---|---|
| `assets/logo-web.mp4` | 4.0 MB | 1080p — desktop |
| `assets/logo-mobile.mp4` | 1.3 MB | 720p — served under 820 px or on Data Saver |
| `assets/poster.jpg` | 28 KB | First paint, before video data arrives |

Originally 22 MB. Same footage, 82% smaller. The video is fixed, muted,
looping and always running; `script.js` picks the right file and retries
playback after a touch on browsers that block autoplay.

---

## Behaviour notes

- **No JavaScript** — page renders fully, video still plays, email still works.
- **Reduced motion** — all animation is disabled, content shows immediately.
- **Keyboard** — skip link, visible focus rings, full tab order.
- **Preloader** — never holds a visitor longer than 3.4 s regardless of network.

---

## Editing later

Colours, spacing and type live as custom properties at the top of `style.css`
under `:root`. Change a value there and it updates everywhere. The oxblood
accent (`--blood` / `--blood-lit`) is deliberately used in only four places:
the scroll progress line, the status dot, the marquee separators, and the
copy-confirmation. Keeping it rare is what keeps it looking expensive.
