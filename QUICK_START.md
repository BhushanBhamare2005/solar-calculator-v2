# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Python
Download Python 3.8+ from [python.org](https://www.python.org/downloads/)

### Step 2: One-Click Setup (Windows)
```bash
# Double-click setup.bat in the project folder
```

Or manually:
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

### Step 3: Start Backend
```bash
# From backend folder (with venv activated)
python app.py
```

You should see:
```
🌞 Advanced Solar Calculator API
Starting server on http://localhost:5000
```

### Step 4: Open Frontend
Open `frontend/index.html` in your web browser (or navigate to http://localhost:8000 if using http server)

### ✅ You're Ready!

Start using the calculator!

---

## 📝 Example Calculations

### Solar Calculator
- **Monthly Bill:** $150
- **Electricity Rate:** $0.12/kWh
- **Peak Sun Hours:** 5/day
- **System Cost:** $15,000
- **Tax Credit:** 30%

**Results:**
- System Size: 4.17 kW
- Annual Savings: $1,800
- Payback: 8.3 years
- 25-Year Savings: $51,000

### Bill Prediction
Enter bills from past 12 months → Get next month/year prediction with confidence level

---

## 🆘 Troubleshooting

**"Python not found"**
- Install Python from python.org
- Restart your computer after installation

**"Backend connection refused"**
- Make sure backend is running: `python app.py`
- Check if port 5000 is not in use

**"Charts not showing"**
- Clear browser cache (Ctrl+Shift+Del)
- Check internet connection (Chart.js CDN)

---

## 📖 Documentation

See README.md for full documentation

---

**Happy Solar Calculating! ☀️**
