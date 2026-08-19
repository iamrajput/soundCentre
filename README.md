# 🌅 Sound Centre

> A minimalist, open-source music player for 90's songs — built with React, Vite, and the YouTube IFrame API.
---

## ✨ Features

- **Full playlist support** — 100+ 90's songs with skip forward/back and auto-advance on track end
- **Beautiful player UI** — glassmorphism design with spinning album art when playing
- **Seek bar** — scrub through any track with live timestamps
- **Playlist modal** — click "Playlist" to browse all tracks and jump to any song
- **Custom backdrop** — South Indian temple flat-art background (swap it with your own image)
- **Live clock** — shows current local time in the top-left corner
- **YouTube Music link** — quick-open the current track on YouTube Music

---

## 🛠 Tech Stack

- [React 19](https://react.dev/) + TypeScript
- [Vite 6](https://vitejs.dev/) for blazing-fast dev/build
- [react-youtube](https://github.com/tjallingt/react-youtube) — YouTube IFrame API wrapper
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/) icons

---

## 🚀 Getting Started

```bash
# 1. Clone
git clone https://github.com/iamrajput/soundCentre.git
cd soundCentre

# 2. Install dependencies
npm install

# 3. Start dev server
npm dev

# Open http://localhost:3000
```

---

## 🎨 Customise Your Backdrop

Replace the background image by dropping your own JPG/PNG into `src/assets/images/` and updating the import in `src/App.tsx`:

```ts
import bgImage from './assets/images/your-image.jpg';
```

---

## 🎶 Add Your Own Playlist

Edit the `PLAYLIST` array at the top of `src/Helper.js` add all your list:

```ts
const PLAYLIST = [
  {
    id: "YOUTUBE_VIDEO_ID",   // the ?v= part of the YouTube URL
    title: "Track Title",
    artist: "Artist Name",
    art: getThumbnail("YOUTUBE_VIDEO_ID")
  },
  // ...add as many as you like
];
```

That's it — no API keys required. The player uses YouTube's public IFrame API.

---

## 🤝 Contributing

Contributions, issues and feature requests are welcome!

1. Fork the repo
2. Create your branch: `git checkout -b feat/my-feature`
3. Commit your changes: `git commit -m 'feat: add my feature'`
4. Push and open a PR

If you find this project useful, please **⭐ star** and **🍴 fork** it — it helps others discover it!

---

## 📄 License

MIT — see [LICENSE](LICENSE) for details.

---

*Built with love🙏*
