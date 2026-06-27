# 📖 Hifz Quran Website (Premium PWA)

A completely frontend-based, 100% offline-capable Quran Mushaf designed for Hifz students.

## ✨ Features
- **Premium Design:** Deep Emerald Green, Gold, and Cream theme.
- **Offline First:** One-time download (~105MB images + ~1.4MB text) for lifelong offline use.
- **15-Line Layout:** Exact Hafizi layout common in the Indo-Pak region.
- **Advanced Navigation:** Swipe to turn pages, pinch to zoom, and jump to specific pages/surahs/juzs.
- **Search Engine:** Built-in Arabic text search for specific ayahs.
- **Personalization:** Auto-saves last read page and supports multiple bookmarks.
- **PWA Ready:** Add to home screen to use it like a native mobile app.

---

## 🚀 Local Setup

To run this project on your computer:

### 1. Prerequisites
Ensure you have **Node.js** (v18 or higher) installed.

### 2. Install Dependencies
Open your terminal in the project directory and run:
```bash
npm install
```

### 3. Start Development Server
Run the following command to start a local server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🌐 Hosting & Deployment

This is a **Frontend-Only** website. You can host it for free on many platforms.

### Build the Project
Before hosting, generate the production files:
```bash
npm run build
```
This creates a `dist/` folder containing the final website.

### Deployment Options

#### 1. Vercel (Recommended)
- Install Vercel CLI: `npm i -g vercel`
- Run: `vercel` (and follow prompts)
- Or simply connect your GitHub repo to [Vercel.com](https://vercel.com).

#### 2. Netlify
- Drag and drop the `dist/` folder to [Netlify Drop](https://app.netlify.com/drop).
- Or connect your GitHub repo.

#### 3. GitHub Pages
- Use the `gh-pages` package or set up a GitHub Action to deploy the `dist/` folder.
- Ensure you set the `base` in `vite.config.js` if you are hosting on a sub-path (e.g., `yourname.github.io/repo-name/`).

---

## ⚙️ Technical Details
- **Framework:** React + Vite
- **Styling:** Tailwind CSS
- **Gestures:** @use-gesture/react + Framer Motion
- **Storage:** Cache API (Images/Text) + LocalStorage (Settings/Progress)
- **Service Worker:** vite-plugin-pwa (Workbox)
