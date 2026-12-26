# Rajan Gupta — Branding Portfolio (static)

Open `index.html` with VS Code **Live Server** (right-click → Open with Live Server).

## Sections
Navbar · Hero (animated skills slider GIF) · Services band · Stats · Services (6) · Tools ·
Projects & case studies (filters) · Process · About · Experience · Contact · Footer

## Add your content
- **Videos:** in `index.html`, put a YouTube video ID in `data-video=""` on each video card
  (for `https://youtu.be/abc123XYZ` use `data-video="abc123XYZ"`). Empty = placeholder.
- **CV:** replace `assets/Rajan_Gupta_CV.pdf`.
- **Colours:** change `data-theme="royal"` on `<body>` (royal, gold, ocean, crimson, sunset, emerald).

## Skills slider GIF
`assets/skills-slider.gif` (~1.8 MB, under Framer's 5 MB free upload limit).
It's a real GIF, so it keeps animating after you import the site into Framer.
Source: `tools/slider.html` (edit slides there). `tools/snap.py` + ffmpeg re-render it.
