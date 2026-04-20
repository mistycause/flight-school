# ✈️ PPL Ground School

A free, static, offline-capable study tool for the **Private Pilot Licence (PPL)** theory examination. No backend, no API keys, no sign-up — just open `index.html` and study.

## 🌐 Live Site

Deploy to GitHub Pages and share the link with fellow student pilots.

---

## 📚 Topics Covered

| Topic | Lessons | Quiz Questions |
|---|---|---|
| 🌬️ Aerodynamics & Flight | 4 | 8 |
| ⛅ Meteorology | 4 | 8 |
| 🧭 Navigation | 4 | 7 |
| 📋 Air Law & Regulations | 3 | 7 |
| ⚙️ Aircraft Systems | 3 | 6 |
| 🧠 Human Factors & CRM | 3 | 6 |
| 📊 Performance & Loading | 2 | 5 |
| 📻 Radio & Communications | 2 | 5 |

---

## 🚀 Deploying to GitHub Pages

### Step 1 — Create a GitHub repository

1. Go to [github.com](https://github.com) and sign in
2. Click **"New repository"**
3. Name it `ppl-groundschool` (or anything you like)
4. Set it to **Public**
5. Click **"Create repository"**

### Step 2 — Upload the files

**Option A: GitHub web interface (easiest)**
1. In your new repo, click **"Add file" → "Upload files"**
2. Drag the entire project folder contents:
   - `index.html`
   - `css/style.css`
   - `js/app.js`
   - `data/content.js`
3. Make sure the folder structure is preserved
4. Click **"Commit changes"**

**Option B: Git command line**
```bash
cd ppl-groundschool
git init
git add .
git commit -m "Initial commit — PPL Ground School"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ppl-groundschool.git
git push -u origin main
```

### Step 3 — Enable GitHub Pages

1. In your repo, go to **Settings → Pages**
2. Under **"Source"**, select `main` branch, `/ (root)` folder
3. Click **Save**
4. Your site will be live at: `https://YOUR_USERNAME.github.io/ppl-groundschool`

It usually takes 1–2 minutes to deploy. GitHub will show you the URL in the Pages settings.

---

## 🗂️ Project Structure

```
ppl-groundschool/
├── index.html          ← Main HTML entry point
├── css/
│   └── style.css       ← All styles
├── js/
│   └── app.js          ← Application logic & quiz engine
├── data/
│   └── content.js      ← All lessons & quiz content (edit this to add content)
└── README.md
```

---

## ✏️ Adding or Editing Content

All study content lives in `data/content.js`. To add a lesson or quiz question, find the relevant topic object and add to its `lessons` or `quizzes` array.

### Adding a lesson:
```javascript
{
  id: "my-new-lesson",          // unique id, no spaces
  title: "My New Lesson Title",
  content: `
    <p>Your lesson content here. HTML is supported.</p>
    <div class="key-point"><strong>Key point:</strong> Important info here.</div>
  `
}
```

### Adding a quiz question:
```javascript
{
  q: "Your question text?",
  options: ["Option A", "Option B", "Option C", "Option D"],
  answer: 0,          // index of correct answer (0 = A, 1 = B, etc.)
  explanation: "Detailed explanation of why the correct answer is right."
}
```

### Available CSS classes for lesson content:
- `.key-point` — Blue highlighted callout box
- `.warning-box` — Amber warning box  
- `.code-example` — Monospace formula/example box
- `.concept-grid` — Multi-column card grid
- `.concept-card` — Individual card (add `.lift`, `.weight`, `.thrust`, `.drag` for coloured tops)

---

## 🔒 Privacy

No data leaves your browser. Quiz progress and lesson completion are saved to `localStorage` on your own device.

---

## ✈️ Disclaimer

This tool is for study purposes only. Always refer to the official CAA publications, your flight school materials, and current legislation. Aviation regulations change — verify currency of all information before use.

Good luck with your PPL! 🛩️
