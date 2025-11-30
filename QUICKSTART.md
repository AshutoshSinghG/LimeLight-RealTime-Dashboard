# Quick Start Guide

## ⚡ 2-Minute Setup

### Step 1: Start Backend (Terminal 1)
```bash
cd "A:\Compnies Task\LimeLigh\backend"
node server.js
```

Wait for:
```
🚀 Server running at http://localhost:8080
📊 Loaded 1201 records (20-minute dataset)
```

### Step 2: Open Frontend

**Option A - Direct File (Easiest):**
1. Navigate to `A:\Compnies Task\LimeLigh\frontend`
2. Double-click `index.html`
3. Dashboard opens in your default browser

**Option B - Python Server (Terminal 2):**
```bash
cd "A:\Compnies Task\LimeLigh\frontend"
python -m http.server 3000
```
Then open: `http://localhost:3000`

### Step 3: Test Features

1. **Verify Live Mode:**
   - Should connect automatically
   - Status shows "Live"
   - KPIs update every second
   - Charts animate

2. **Test Replay Mode:**
   - Click "Replay" button
   - Click Play ▶️
   - Try different speeds (1x, 2x, 5x)

3. **Check Insights:**
   - Scroll to "Intelligent Insights" section
   - Should see multiple cards
   - Try different severity types

4. **Export Data:**
   - Click "Export CSV" button
   - File downloads automatically

## Troubleshooting

**Problem: "Connection Failed"**
- ✓ Check backend is running on port 8080
- ✓ Check no firewall blocking localhost
- ✓ Try refreshing the page

**Problem: Charts don't load**
- ✓ Check internet connection (Chart.js from CDN)
- ✓ Check browser console for errors
- ✓ Try Chrome or Firefox

**Problem: No insights appearing**
- ✓ Wait 10-15 seconds for data to accumulate
- ✓ Check browser console for errors
- ✓ Verify data is streaming (watch packet counter)

## What to Check

- [ ] Backend server starts without errors
- [ ] Frontend loads in browser
- [ ] Connection status shows "Live"
- [ ] All 8 KPI cards show values (not "--")
- [ ] All 4 charts render
- [ ] Insights panel shows cards
- [ ] Mode switching works
- [ ] CSV export downloads

## ✅ Success Criteria

If you see:
- Green "Live" status
- KPI values updating
- Charts animating
- Insight cards appearing
- No red errors in console

**✨ You're all set! The dashboard is working perfectly.**

---

## Next Steps

1. Read [README.md](README.md) for full documentation
2. See [DEPLOYMENT.md](DEPLOYMENT.md) for cloud deployment
3. Check [ASSIGNMENT_ANSWERS.md](ASSIGNMENT_ANSWERS.md) for form responses

--