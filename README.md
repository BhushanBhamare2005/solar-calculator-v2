# Advanced Solar Calculator

A comprehensive web application for calculating solar system requirements and predicting future electricity bills using machine learning.

## 🌟 Features

### 1. **Solar System Calculator**
- **Input:** Monthly electricity bill
- **Output:**
  - Recommended solar system size (kW)
  - Annual energy production (MWh)
  - Annual savings ($)
  - Payback period (years)
  - 25-year lifetime savings ($)
  - Net cost after tax credits ($)
  
### 2. **Environmental Impact Metrics**
- CO₂ emissions avoided (tons/year)
- Equivalent trees planted
- Gasoline savings equivalent (gallons/year)

### 3. **Smart Bill Prediction**
- Machine Learning-based prediction system
- Multiple algorithms:
  - Linear Regression
  - Polynomial Regression
  - Exponential Smoothing
- **Input:** Past 6-12 months of electricity bills
- **Output:** 
  - Next month/year prediction
  - Trend analysis
  - Confidence level
  - Visual bill history chart

## 🏗️ Project Structure

```
Advanced Solar Calculator/
├── frontend/
│   ├── index.html          # Main HTML file
│   ├── styles.css          # Styling
│   └── script.js           # Frontend logic
└── backend/
    ├── app.py              # Flask backend with ML models
    └── requirements.txt    # Python dependencies
```

## 🚀 Installation & Setup

### Prerequisites
- Python 3.8+
- Modern web browser
- pip (Python package manager)

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment (optional but recommended):**
   ```bash
   python -m venv venv
   
   # Activate virtual environment
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the Flask server:**
   ```bash
   python app.py
   ```

   You should see:
   ```
   🌞 Advanced Solar Calculator API
   Starting server on http://localhost:5000
   CORS enabled for local development
   ```

### Frontend Setup

1. **Open the frontend:**
   - Simply open `frontend/index.html` in a web browser
   - Or use a simple HTTP server:
     ```bash
     # From the frontend directory
     python -m http.server 8000
     # Then visit http://localhost:8000
     ```

## 📊 How to Use

### Solar Calculator

1. **Enter Your Monthly Bill:**
   - Input your current monthly electricity bill amount

2. **Set Electricity Rate:**
   - Enter your local electricity rate ($/kWh)
   - Default: $0.12/kWh (adjust for your region)

3. **Input Peak Sun Hours:**
   - Enter average daily peak sun hours in your area
   - Typical range: 4-6 hours
   - Default: 5 hours

4. **System Cost & Incentive:**
   - Enter total installation cost
   - Enter tax credit percentage (US Federal: 30%)

5. **Click "Calculate System"**
   - View results for:
     - System size needed
     - Annual savings
     - Payback period
     - Environmental impact

### Bill Prediction

1. **Enter Past Bills:**
   - Fill in monthly bills for the past 6-12 months
   - Leave blank for months without data

2. **Select Prediction Period:**
   - Choose how many months ahead to predict (1-12)

3. **Click "Predict Next Bill"**
   - View:
     - Predicted bill amount
     - Trend analysis
     - Confidence level
     - Historical bill chart

## 🔬 ML Algorithms Used

### Linear Regression
- **Best for:** Steady, linear bill trends
- **Formula:** y = mx + b
- **When to use:** Consistent energy usage patterns

### Polynomial Regression
- **Best for:** Seasonal variations, curved patterns
- **Degree:** 2nd order polynomial
- **When to use:** Non-linear electricity consumption

### Exponential Smoothing
- **Best for:** Recent patterns weighted more heavily
- **Alpha:** 0.3 (30% weight to recent values)
- **When to use:** Rapid changes in consumption

The system automatically selects the best model with highest confidence.

## 📈 Calculations

### Solar System Size
```
Monthly Consumption (kWh) = Monthly Bill / Electricity Rate
Annual Consumption (kWh) = Monthly Consumption × 12
System Size (kW) = Annual Consumption / (Peak Sun Hours × 365)
```

### Annual Savings
```
Annual Savings = Monthly Bill × 12
```

### Payback Period
```
Net Cost = System Cost - (System Cost × Incentive %)
Payback (years) = Net Cost / Annual Savings
```

### Environmental Impact
```
CO₂ Avoided = Annual Consumption × 0.385 kg/kWh
Trees Equivalent = (CO₂ × 1000) / 20 kg per tree per year
Fuel Saved = CO₂ / 8.887 (gallon equivalents)
```

## 🔧 API Endpoints

### GET `/api/health`
Health check endpoint
```bash
curl http://localhost:5000/api/health
```

### POST `/api/solar-calculate`
Calculate solar system details
```bash
curl -X POST http://localhost:5000/api/solar-calculate \
  -H "Content-Type: application/json" \
  -d '{
    "monthly_bill": 150,
    "electricity_rate": 0.12,
    "peak_sun_hours": 5,
    "system_cost": 15000,
    "incentive_percent": 30
  }'
```

### POST `/api/predict-bill`
Predict future electricity bill
```bash
curl -X POST http://localhost:5000/api/predict-bill \
  -H "Content-Type: application/json" \
  -d '{
    "bills": [120, 125, 130, 128, 135, 140],
    "months_ahead": 1
  }'
```

## 📝 Example Usage Scenario

**Scenario:** Homeowner in California

1. **Current Situation:**
   - Monthly bill: $200
   - Electricity rate: $0.15/kWh
   - Peak sun hours: 5.5/day
   - System cost: $20,000
   - Federal tax credit: 30%

2. **Solar Calculator Results:**
   - System size: 4.8 kW
   - Annual savings: $2,400
   - Payback: 6.7 years
   - 25-year savings: $65,000
   - Net cost: $14,000

3. **Bill Prediction:**
   - Past 12 months: $190-$220
   - Predicted next month: $215
   - Trend: +2.3% increase
   - Confidence: 87%

## 🌍 Environmental Context

- **Grid Average CO₂:** 0.385 kg per kWh (US average)
- **One Tree Absorbs:** ~20 kg CO₂ per year
- **One Gallon Gas:** Produces ~8.887 kg CO₂

## 🎨 Technology Stack

**Frontend:**
- HTML5
- CSS3 (Flexbox, Grid)
- Vanilla JavaScript
- Chart.js for visualizations

**Backend:**
- Python 3
- Flask (Web framework)
- scikit-learn (Machine Learning)
- NumPy (Numerical computing)

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile devices

## 🔒 Privacy

- No data is stored or transmitted to external servers
- All calculations are performed locally
- Backend can be hosted on your own servers

## 📄 License

This project is open-source and available for educational and commercial use.

## 💡 Future Enhancements

- [ ] Weather API integration for dynamic sun hours
- [ ] User accounts and calculation history
- [ ] Real-time electricity rate database
- [ ] Mobile app (React Native)
- [ ] Advanced financial scenarios (loan, lease options)
- [ ] Battery storage calculations
- [ ] Grid integration recommendations
- [ ] ROI comparison with other investments

## 🛠️ Troubleshooting

### Backend won't start
```bash
# Check Python version
python --version  # Should be 3.8+

# Check installed packages
pip list

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

### CORS errors in browser console
- Make sure backend is running on http://localhost:5000
- Backend has CORS enabled for localhost

### Charts not displaying
- Ensure Chart.js CDN link is working
- Check browser console for JavaScript errors

## 📞 Support

For issues or questions, please check:
1. Browser console for errors (F12)
2. Backend console for server errors
3. Verify all prerequisites are installed

## 🙏 Credits

Built with ❤️ for sustainable energy adoption.

---

**Happy Solar Calculations! ☀️**
