# ⬡ SpendSense — AI Expense Tracker

> A premium, recruiter-ready AI-powered expense tracking dashboard.
> Dark SaaS UI · Chart.js · Gemini AI · Express + MongoDB backend

![SpendSense Preview](https://img.shields.io/badge/SpendSense-v1.0-00ff88?style=for-the-badge)
![Stack](https://img.shields.io/badge/Stack-HTML%20%7C%20CSS%20%7C%20JS%20%7C%20Express%20%7C%20MongoDB-4f7cff?style=for-the-badge)

---

## 📁 Folder Structure

```
ai-expense-tracker/
├── frontend/
│   ├── index.html          ← Main SPA (Single Page App)
│   ├── css/
│   │   └── style.css       ← Premium dark SaaS design
│   └── js/
│       └── app.js          ← All logic: charts, AI, localStorage
│
├── backend/
│   ├── server.js           ← Express server entry point
│   ├── package.json        ← Node dependencies
│   ├── .env.example        ← Environment variables template
│   ├── models/
│   │   └── Expense.js      ← Mongoose schema
│   └── routes/
│       └── expenses.js     ← REST API routes
│
└── README.md
```

---

## ✨ Features

| Feature | Description |
|---|---|
| 📊 Dashboard | Stats cards + Bar chart + Donut chart |
| 💸 Expenses | Add/Delete/Filter transactions |
| 📈 Analytics | Category breakdown + Timeline + Summary table |
| ✦ AI Insights | Gemini-powered spending analysis |
| 💾 LocalStorage | Works offline, no DB needed for frontend |
| 🌙 Dark SaaS UI | Premium design with Syne + DM Sans fonts |
| 📱 Responsive | Works on mobile, tablet, desktop |

---

## 🚀 Quick Start

### Option 1 — Frontend Only (Simplest)
Just open `frontend/index.html` in your browser. Done!
- All data saved in `localStorage`
- No server needed

### Option 2 — Full Stack (With Backend)

**Step 1: Backend setup**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and Gemini API key
npm run dev
```

**Step 2: Frontend**
- Open `frontend/index.html` directly, OR
- Serve with Live Server extension in VS Code

---

## 🤖 Gemini AI Setup

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a free API key
3. Open `frontend/js/app.js`
4. Replace `YOUR_GEMINI_API_KEY` with your key

```js
const GEMINI_API_KEY = 'AIza...your_key_here';
```

---

## 🌐 Deployment

### Frontend → Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy frontend folder
cd frontend
vercel
```

### Backend → Render
1. Push to GitHub
2. Go to [render.com](https://render.com)
3. New Web Service → connect repo → set root to `backend/`
4. Add environment variables from `.env`
5. Deploy!

---

## 🛠️ Tech Stack

**Frontend**
- HTML5, CSS3, Vanilla JavaScript
- Chart.js (Bar, Donut, Line charts)
- Google Fonts (Syne + DM Sans)
- localStorage for persistence

**Backend**
- Node.js + Express.js
- MongoDB + Mongoose
- CORS + dotenv

**AI**
- Google Gemini Pro API

---

## 📡 API Endpoints

| Method | Route | Description |
|---|---|---|
| GET | `/api/expenses` | Get all expenses |
| POST | `/api/expenses` | Add new expense |
| DELETE | `/api/expenses/:id` | Delete expense |
| GET | `/api/expenses/stats` | Get summary stats |

---

## 👤 Author

**Sachin Kumar**
B.Tech CSE · GCE Sheikhpura

- LinkedIn: [your-linkedin]
- GitHub: [your-github]

---

## 📄 License

MIT License — Free to use and modify.
