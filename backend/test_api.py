"""
Test script for Advanced Solar Calculator API
Run this after starting the Flask backend
"""

import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_health_check():
    """Test API health"""
    print("\n🔍 Testing Health Check...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        print(f"✅ Status: {response.status_code}")
        print(f"   Response: {json.dumps(response.json(), indent=2)}")
    except Exception as e:
        print(f"❌ Error: {e}")


def test_solar_calculation():
    """Test solar calculator"""
    print("\n🌞 Testing Solar Calculator...")
    
    payload = {
        "monthly_bill": 150,
        "electricity_rate": 0.12,
        "peak_sun_hours": 5,
        "system_cost": 15000,
        "incentive_percent": 30
    }
    
    try:
        response = requests.post(f"{BASE_URL}/solar-calculate", json=payload)
        print(f"✅ Status: {response.status_code}")
        result = response.json()
        
        print(f"\n   System Size: {result['system_size']} kW")
        print(f"   Annual Savings: ${result['annual_savings']:.2f}")
        print(f"   Payback Period: {result['payback_years']} years")
        print(f"   25-Year Savings: ${result['lifetime_savings']:.0f}")
        print(f"   CO₂ Avoided: {result['co2_avoided_tons']} tons/year")
        print(f"   Trees Equivalent: {result['trees_equivalent']}")
    except Exception as e:
        print(f"❌ Error: {e}")


def test_bill_prediction():
    """Test bill prediction"""
    print("\n📊 Testing Bill Prediction...")
    
    payload = {
        "bills": [120, 125, 130, 128, 135, 140, 138, 145, 150, 148, 155, 160],
        "months_ahead": 1
    }
    
    try:
        response = requests.post(f"{BASE_URL}/predict-bill", json=payload)
        print(f"✅ Status: {response.status_code}")
        result = response.json()
        
        print(f"\n   Method: {result['method']}")
        print(f"   Predicted Bill: ${result['prediction']:.2f}")
        print(f"   Average Bill: ${result['average']:.2f}")
        print(f"   Trend: {result['trend']:.2f}%")
        print(f"   Confidence: {result['confidence']:.1f}%")
    except Exception as e:
        print(f"❌ Error: {e}")


def test_bill_prediction_short_data():
    """Test bill prediction with limited data"""
    print("\n📊 Testing Bill Prediction (Short Data)...")
    
    payload = {
        "bills": [120, 125, 130],
        "months_ahead": 1
    }
    
    try:
        response = requests.post(f"{BASE_URL}/predict-bill", json=payload)
        print(f"✅ Status: {response.status_code}")
        result = response.json()
        
        print(f"\n   Method: {result['method']}")
        print(f"   Predicted Bill: ${result['prediction']:.2f}")
        print(f"   Confidence: {result['confidence']:.1f}%")
    except Exception as e:
        print(f"❌ Error: {e}")


if __name__ == "__main__":
    print("=" * 50)
    print("  Advanced Solar Calculator - API Tests")
    print("=" * 50)
    print("\n⚠️  Make sure the Flask backend is running!")
    print("   Run: python app.py")
    
    test_health_check()
    test_solar_calculation()
    test_bill_prediction()
    test_bill_prediction_short_data()
    
    print("\n" + "=" * 50)
    print("✅ All tests completed!")
    print("=" * 50)
