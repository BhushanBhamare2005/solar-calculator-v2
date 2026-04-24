from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import PolynomialFeatures
from datetime import datetime, timedelta
import warnings

warnings.filterwarnings('ignore')

app = Flask(__name__)
CORS(app)

# =====================
# Solar Calculation Models
# =====================

class SolarCalculator:
    """Calculate solar system requirements and benefits"""
    
    # Constants
    CO2_PER_KWH = 0.385 / 1000  # tons
    KG_CO2_PER_GALLON_GAS = 8.887
    CO2_ABSORBED_PER_TREE_YEAR = 20  # kg
    
    @staticmethod
    def calculate_system_details(monthly_bill, electricity_rate, peak_sun_hours, 
                                system_cost, incentive_percent, inflation_rate=0.03):
        """
        Calculate complete solar system details
        
        Args:
            monthly_bill: Monthly electricity bill ($)
            electricity_rate: Electricity rate ($/kWh)
            peak_sun_hours: Average peak sun hours per day
            system_cost: Total system cost ($)
            incentive_percent: Tax credit percentage
            inflation_rate: Annual electricity inflation rate
        """
        
        # Monthly and annual consumption
        monthly_consumption = monthly_bill / electricity_rate  # kWh
        annual_consumption = monthly_consumption * 12  # kWh/year
        
        # System size (kW)
        system_size = annual_consumption / (peak_sun_hours * 365)
        
        # Annual energy production (MWh)
        annual_energy_mwh = annual_consumption / 1000
        
        # Annual savings
        annual_savings = monthly_bill * 12
        
        # Net cost after incentive
        incentive_amount = system_cost * (incentive_percent / 100)
        net_cost = system_cost - incentive_amount
        
        # Payback period
        payback_years = net_cost / annual_savings if annual_savings > 0 else 0
        
        # 25-year lifetime savings (with degradation and inflation)
        lifetime_savings = 0
        annual_degradation = 0.995  # 0.5% annual degradation
        
        for year in range(25):
            # System degrades by 0.5% each year
            system_efficiency = annual_degradation ** year
            
            # Electricity rate increases with inflation
            escalated_rate = electricity_rate * (1 + inflation_rate) ** year
            
            year_consumption = annual_consumption * system_efficiency
            year_savings = (year_consumption * escalated_rate) / 1000000  # Convert to millions for calculation
            lifetime_savings += year_savings * 1000000
        
        # Environmental impact (annual)
        annual_co2_avoided = annual_consumption * SolarCalculator.CO2_PER_KWH
        annual_trees_equivalent = (annual_co2_avoided * 1000) / SolarCalculator.CO2_ABSORBED_PER_TREE_YEAR
        annual_fuel_saved = (annual_co2_avoided * 1000) / SolarCalculator.KG_CO2_PER_GALLON_GAS
        
        return {
            'system_size': round(system_size, 2),
            'annual_energy': round(annual_energy_mwh, 2),
            'annual_savings': round(annual_savings, 2),
            'payback_years': round(payback_years, 1),
            'lifetime_savings': round(lifetime_savings, 0),
            'net_cost': round(net_cost, 0),
            'monthly_consumption': round(monthly_consumption, 2),
            'annual_consumption': round(annual_consumption, 2),
            'incentive_amount': round(incentive_amount, 0),
            'co2_avoided_tons': round(annual_co2_avoided, 2),
            'trees_equivalent': round(annual_trees_equivalent, 0),
            'fuel_saved_gallons': round(annual_fuel_saved, 0)
        }


# =====================
# Bill Prediction Models
# =====================

class BillPredictor:
    """Predict future electricity bills using ML models"""
    
    @staticmethod
    def linear_regression_predict(bills, months_ahead=1):
        """
        Predict using Linear Regression
        
        Args:
            bills: List of monthly bills
            months_ahead: Number of months to predict ahead
        
        Returns:
            Dictionary with prediction and metadata
        """
        # Filter out zero values
        valid_bills = [b for b in bills if b > 0]
        
        if len(valid_bills) < 2:
            return {
                'prediction': valid_bills[-1] if valid_bills else 0,
                'confidence': 0.5,
                'method': 'linear_regression',
                'error': 'Insufficient data'
            }
        
        # Prepare data
        X = np.array(range(1, len(valid_bills) + 1)).reshape(-1, 1)
        y = np.array(valid_bills)
        
        # Train model
        model = LinearRegression()
        model.fit(X, y)
        
        # Predict
        future_x = len(valid_bills) + months_ahead
        prediction = float(model.predict([[future_x]])[0])
        prediction = max(0, prediction)  # No negative bills
        
        # Calculate R-squared for confidence
        r_squared = model.score(X, y)
        confidence = max(0, min(100, r_squared * 100))
        
        # Calculate trend
        avg_bill = np.mean(valid_bills)
        trend = ((prediction - avg_bill) / avg_bill * 100) if avg_bill > 0 else 0
        
        return {
            'prediction': round(prediction, 2),
            'average': round(avg_bill, 2),
            'trend': round(trend, 2),
            'confidence': round(confidence, 1),
            'method': 'linear_regression',
            'bills': valid_bills
        }
    
    @staticmethod
    def polynomial_regression_predict(bills, months_ahead=1, degree=2):
        """
        Predict using Polynomial Regression (for non-linear patterns)
        
        Args:
            bills: List of monthly bills
            months_ahead: Number of months to predict ahead
            degree: Polynomial degree (default: 2)
        """
        # Filter out zero values
        valid_bills = [b for b in bills if b > 0]
        
        if len(valid_bills) < 3:
            return BillPredictor.linear_regression_predict(bills, months_ahead)
        
        # Prepare data
        X = np.array(range(1, len(valid_bills) + 1)).reshape(-1, 1)
        y = np.array(valid_bills)
        
        # Polynomial features
        poly = PolynomialFeatures(degree=degree)
        X_poly = poly.fit_transform(X)
        
        # Train model
        model = LinearRegression()
        model.fit(X_poly, y)
        
        # Predict
        future_x = np.array([[len(valid_bills) + months_ahead]])
        future_x_poly = poly.transform(future_x)
        prediction = float(model.predict(future_x_poly)[0])
        prediction = max(0, prediction)
        
        # Calculate R-squared
        r_squared = model.score(X_poly, y)
        confidence = max(0, min(100, r_squared * 100))
        
        # Calculate trend
        avg_bill = np.mean(valid_bills)
        trend = ((prediction - avg_bill) / avg_bill * 100) if avg_bill > 0 else 0
        
        return {
            'prediction': round(prediction, 2),
            'average': round(avg_bill, 2),
            'trend': round(trend, 2),
            'confidence': round(confidence, 1),
            'method': 'polynomial_regression',
            'bills': valid_bills
        }
    
    @staticmethod
    def exponential_smoothing_predict(bills, months_ahead=1, alpha=0.3):
        """
        Predict using Exponential Smoothing
        
        Args:
            bills: List of monthly bills
            months_ahead: Number of months to predict ahead
            alpha: Smoothing factor (0-1)
        """
        # Filter out zero values
        valid_bills = [b for b in bills if b > 0]
        
        if len(valid_bills) < 2:
            return BillPredictor.linear_regression_predict(bills, months_ahead)
        
        # Exponential smoothing
        smoothed = [valid_bills[0]]
        for i in range(1, len(valid_bills)):
            smoothed.append(alpha * valid_bills[i] + (1 - alpha) * smoothed[i-1])
        
        # Predict (trend continuation)
        trend = (smoothed[-1] - smoothed[-2]) if len(smoothed) > 1 else 0
        prediction = smoothed[-1] + (trend * months_ahead)
        prediction = max(0, prediction)
        
        # Confidence based on data consistency
        variance = np.var(valid_bills)
        mean_bill = np.mean(valid_bills)
        cv = (np.sqrt(variance) / mean_bill * 100) if mean_bill > 0 else 0
        confidence = max(0, 100 - cv)
        
        # Calculate trend percentage
        avg_bill = np.mean(valid_bills)
        trend_pct = ((prediction - avg_bill) / avg_bill * 100) if avg_bill > 0 else 0
        
        return {
            'prediction': round(prediction, 2),
            'average': round(avg_bill, 2),
            'trend': round(trend_pct, 2),
            'confidence': round(confidence, 1),
            'method': 'exponential_smoothing',
            'bills': valid_bills
        }
    
    @staticmethod
    def predict_best(bills, months_ahead=1):
        """
        Use the best model based on data characteristics
        
        Args:
            bills: List of monthly bills
            months_ahead: Number of months to predict ahead
        
        Returns:
            Best prediction result
        """
        valid_bills = [b for b in bills if b > 0]
        
        if len(valid_bills) < 2:
            return BillPredictor.linear_regression_predict(bills, months_ahead)
        
        # Try multiple models and return the one with highest confidence
        results = []
        
        # Linear regression
        results.append(BillPredictor.linear_regression_predict(bills, months_ahead))
        
        # Exponential smoothing
        results.append(BillPredictor.exponential_smoothing_predict(bills, months_ahead))
        
        # Polynomial if enough data
        if len(valid_bills) >= 4:
            results.append(BillPredictor.polynomial_regression_predict(bills, months_ahead))
        
        # Return result with highest confidence
        best_result = max(results, key=lambda x: x['confidence'])
        return best_result


# =====================
# API Routes
# =====================

@app.route('/', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'message': 'Advanced Solar Calculator API'})


@app.route('/api/solar-calculate', methods=['POST'])
def solar_calculate():
    """
    Calculate solar system requirements
    
    Expected JSON:
    {
        "monthly_bill": 150,
        "electricity_rate": 0.12,
        "peak_sun_hours": 5,
        "system_cost": 15000,
        "incentive_percent": 30
    }
    """
    try:
        data = request.json
        
        # Validate input
        required_fields = ['monthly_bill', 'electricity_rate', 'peak_sun_hours', 'system_cost', 'incentive_percent']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing field: {field}'}), 400
        
        # Calculate
        result = SolarCalculator.calculate_system_details(
            monthly_bill=float(data['monthly_bill']),
            electricity_rate=float(data['electricity_rate']),
            peak_sun_hours=float(data['peak_sun_hours']),
            system_cost=float(data['system_cost']),
            incentive_percent=float(data['incentive_percent'])
        )
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/predict-bill', methods=['POST'])
def predict_bill():
    """
    Predict future electricity bill
    
    Expected JSON:
    {
        "bills": [120, 125, 130, 128, ...],
        "months_ahead": 1
    }
    """
    try:
        data = request.json
        
        # Validate input
        if 'bills' not in data:
            return jsonify({'error': 'Missing bills data'}), 400
        
        bills = [float(b) for b in data['bills']]
        months_ahead = int(data.get('months_ahead', 1))
        
        # Predict
        result = BillPredictor.predict_best(bills, months_ahead)
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'version': '1.0.0'
    })


if __name__ == '__main__':
    print("🌞 Advanced Solar Calculator API")
    print("Starting server on http://localhost:5000")
    print("CORS enabled for local development")
    app.run(debug=True, port=5000, host='0.0.0.0')
