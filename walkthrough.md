# Trading Journal — Walkthrough

## ✅ Apa yang Dibangun

Aplikasi web **Trading Journal** berdasarkan [PRD-Trading-Journal.md](file:///d:/Desktop/produktif/Vibe%20Coding/Trade-Jurnal/PRD-Trading-Journal.md), mencakup semua fitur **Fase 1 (MVP)**.

**Tech Stack:** React + Vite, Recharts, React Router DOM, Lucide Icons, localStorage

---

## 📸 Screenshots

### Login Page
![Login page dengan glassmorphism card dan animated background orbs](C:/Users/ASUS/.gemini/antigravity-ide/brain/a2a62075-9b66-49e8-974f-8ac523aee4b1/login_page_1782891800746.png)

### Dashboard
![Dashboard dengan stat cards, equity curve placeholder, dan tabel trade terakhir](C:/Users/ASUS/.gemini/antigravity-ide/brain/a2a62075-9b66-49e8-974f-8ac523aee4b1/dashboard_page_1782891867912.png)

### Add Trade Form
![Form tambah trade dengan live kalkulasi P/L dan risk-reward](C:/Users/ASUS/.gemini/antigravity-ide/brain/a2a62075-9b66-49e8-974f-8ac523aee4b1/add_trade_page_1782891878115.png)

### App Flow Recording
![Full app verification flow: register → dashboard → add trade](C:/Users/ASUS/.gemini/antigravity-ide/brain/a2a62075-9b66-49e8-974f-8ac523aee4b1/app_verification_1782891770741.webp)

---

## 🏗️ Struktur File

| File | Deskripsi |
|------|-----------|
| [App.jsx](file:///d:/Desktop/produktif/Vibe%20Coding/Trade-Jurnal/src/App.jsx) | Root component dengan routing & auth |
| [index.css](file:///d:/Desktop/produktif/Vibe%20Coding/Trade-Jurnal/src/index.css) | Design system (dark theme, tokens, animations) |
| [calculations.js](file:///d:/Desktop/produktif/Vibe%20Coding/Trade-Jurnal/src/utils/calculations.js) | P/L, RR, win rate, profit factor, equity curve |
| [storage.js](file:///d:/Desktop/produktif/Vibe%20Coding/Trade-Jurnal/src/utils/storage.js) | localStorage CRUD (user, trades, journal) |
| [Sidebar.jsx](file:///d:/Desktop/produktif/Vibe%20Coding/Trade-Jurnal/src/components/Sidebar.jsx) | Collapsible sidebar + mobile bottom nav |
| [StatCard.jsx](file:///d:/Desktop/produktif/Vibe%20Coding/Trade-Jurnal/src/components/StatCard.jsx) | Reusable dashboard stat card |
| [TradeDetailModal.jsx](file:///d:/Desktop/produktif/Vibe%20Coding/Trade-Jurnal/src/components/TradeDetailModal.jsx) | Full trade detail modal |
| [ConfirmDialog.jsx](file:///d:/Desktop/produktif/Vibe%20Coding/Trade-Jurnal/src/components/ConfirmDialog.jsx) | Reusable confirmation dialog |
| [LoginPage.jsx](file:///d:/Desktop/produktif/Vibe%20Coding/Trade-Jurnal/src/pages/LoginPage.jsx) | Login/register with animated bg |
| [Dashboard.jsx](file:///d:/Desktop/produktif/Vibe%20Coding/Trade-Jurnal/src/pages/Dashboard.jsx) | Stats + equity curve + recent trades |
| [TradesPage.jsx](file:///d:/Desktop/produktif/Vibe%20Coding/Trade-Jurnal/src/pages/TradesPage.jsx) | Sortable table + filters + search |
| [AddTradePage.jsx](file:///d:/Desktop/produktif/Vibe%20Coding/Trade-Jurnal/src/pages/AddTradePage.jsx) | Trade form + live P/L calc |
| [JournalPage.jsx](file:///d:/Desktop/produktif/Vibe%20Coding/Trade-Jurnal/src/pages/JournalPage.jsx) | Daily journal + mood selector |
| [ProfilePage.jsx](file:///d:/Desktop/produktif/Vibe%20Coding/Trade-Jurnal/src/pages/ProfilePage.jsx) | User profile + stats summary |

---

## ✨ Fitur yang Diimplementasikan

### Autentikasi & Profil
- Register/login form dengan validasi
- Profil user: nama, jenis trading, modal awal
- Session management via localStorage

### Manajemen Transaksi (CRUD)
- Input lengkap: instrument, direction, entry/exit price, position size, SL/TP, waktu, strategy tag, emotion tag, notes
- **Auto-kalkulasi real-time** P/L (nominal & %) dan Risk-Reward Ratio
- Upload screenshot chart (base64 di localStorage)
- Edit dan hapus trade dengan konfirmasi
- Tagging: 11 strategi + 10 emosi predefined

### Dashboard & Analitik
- 6 stat cards: Total Trades, Win Rate, Total P/L, Profit Factor, Avg RR, Max Drawdown
- **Equity Curve** (Recharts AreaChart)
- Filter by date range
- Recent trades table

### Riwayat & Pencarian
- Tabel sortable (per kolom)
- Filter: tanggal, instrumen, strategi, emosi, arah, hasil (profit/loss)
- Pencarian keyword di notes & instrumen
- Detail modal view
- Edit & delete actions

### Jurnal Harian
- CRUD daily journal entries
- Mood selector (5 levels)
- Timeline view dengan animasi

### Design
- Premium dark theme dengan cyan/green accent
- Glassmorphism effects
- Micro-animations & staggered entry
- Responsive (desktop + mobile bottom nav)
- Google Fonts (Inter + JetBrains Mono)

---

## ✅ Verifikasi

| Test | Hasil |
|------|-------|
| `npm run build` | ✅ Success (0 errors) |
| Login/register flow | ✅ Working |
| Dashboard render | ✅ Working |
| Add trade form | ✅ Working with live calc |
| Browser verification | ✅ Full flow tested |

---

## 🚀 Cara Menjalankan

```bash
cd "d:\Desktop\produktif\Vibe Coding\Trade-Jurnal"
npm run dev
```

Buka `http://localhost:5173/` di browser.

> [!NOTE]
> Data disimpan di **localStorage** browser. Menghapus data browser akan menghapus semua data trading. Untuk production, perlu migrasi ke backend + database.
