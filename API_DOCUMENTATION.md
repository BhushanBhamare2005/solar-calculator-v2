# API Documentation

## Advanced Solar Calculator REST API

Base URL: `http://localhost:5000`

---

## Endpoints

### 1. Health Check

**Endpoint:** `GET /api/health`

**Description:** Check if the API is running

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2026-04-15T10:30:00.000000",
  "version": "1.0.0"
}
```

**Example:**
```bash
curl http://localhost:5000/api/health
```

---

### 2. Solar System Calculator

**Endpoint:** `POST /api/solar-calculate`

**Description:** Calculate solar system requirements based on monthly bill

**Request Body:**
```json
{
  "monthly_bill": 150,
  "electricity_rate": 0.12,
  "peak_sun_hours": 5,
  "system_cost": 15000,
  "incentive_percent": 30
}
```

**Parameters:**
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `monthly_bill` | float | Current monthly electricity bill in USD | 150 |
| `electricity_rate` | float | Local electricity rate in $/kWh | 0.12 |
| `peak_sun_hours` | float | Average daily peak sun hours in your area | 5 |
| `system_cost` | float | Total solar system installation cost in USD | 15000 |
| `incentive_percent` | float | Tax credit percentage (0-100) | 30 |

**Response:**
```json
{
  "system_size": 4.17,
  "annual_energy": 1.45,
  "annual_savings": 1800.0,
  "payback_years": 8.3,
  "lifetime_savings": 51000,
  "net_cost": 10500,
  "monthly_consumption": 1250.0,
  "annual_consumption": 15000.0,
  "incentive_amount": 4500,
  "co2_avoided_tons": 5.78,
  "trees_equivalent": 289,
  "fuel_saved_gallons": 651
}
```

**Response Fields:**
| Field | Type | Description |
|-------|------|-------------|
| `system_size` | float | Required solar system size in kW |
| `annual_energy` | float | Expected annual energy production in MWh |
| `annual_savings` | float | Annual electricity cost savings in USD |
| `payback_years` | float | Years to recover initial investment |
| `lifetime_savings` | int | Total savings over 25 years in USD |
| `net_cost` | int | Total cost after tax incentives in USD |
| `co2_avoided_tons` | float | Annual CO₂ emissions avoided in tons |
| `trees_equivalent` | int | Equivalent number of trees planted |
| `fuel_saved_gallons` | int | Equivalent gasoline savings in gallons |

**Example:**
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

---

### 3. Bill Prediction

**Endpoint:** `POST /api/predict-bill`

**Description:** Predict future electricity bills using machine learning

**Request Body:**
```json
{
  "bills": [120, 125, 130, 128, 135, 140],
  "months_ahead": 1
}
```

**Parameters:**
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `bills` | array | Array of monthly bills (can have 0 for missing months) | [120, 125, 130] |
| `months_ahead` | int | Number of months to predict ahead (1-12) | 1 |

**Response:**
```json
{
  "prediction": 165.50,
  "average": 136.67,
  "trend": 5.23,
  "confidence": 92.5,
  "method": "linear_regression",
  "bills": [120, 125, 130, 128, 135, 140]
}
```

**Response Fields:**
| Field | Type | Description |
|-------|------|-------------|
| `prediction` | float | Predicted bill amount for the specified month ahead |
| `average` | float | Average monthly bill from input data |
| `trend` | float | Bill trend percentage (positive = increasing) |
| `confidence` | float | Prediction confidence level (0-100%) |
| `method` | string | ML algorithm used (linear_regression, polynomial_regression, exponential_smoothing) |
| `bills` | array | Valid bills used for prediction |

**ML Methods Used:**
- **linear_regression**: Best for steady trends
- **polynomial_regression**: Best for seasonal variations
- **exponential_smoothing**: Best for recent pattern emphasis

The system automatically selects the method with highest confidence.

**Example:**
```bash
curl -X POST http://localhost:5000/api/predict-bill \
  -H "Content-Type: application/json" \
  -d '{
    "bills": [120, 125, 130, 128, 135, 140, 138, 145, 150, 148, 155, 160],
    "months_ahead": 1
  }'
```

---

## Error Handling

**Bad Request (400):**
```json
{
  "error": "Missing field: monthly_bill"
}
```

**Server Error (500):**
```json
{
  "error": "Internal server error message"
}
```

---

## Rate Limiting

No rate limiting is currently implemented. For production, consider:
- Implementing request throttling
- Adding API keys
- Setting up response caching

---

## CORS Configuration

The API has CORS enabled for local development:
- Allowed Origins: `http://localhost:8000`, `http://localhost:5000`
- Allowed Methods: GET, POST, OPTIONS
- Allowed Headers: Content-Type

---

## Usage Examples

### Python Example

```python
import requests

# Solar Calculator
response = requests.post('http://localhost:5000/api/solar-calculate', json={
    'monthly_bill': 150,
    'electricity_rate': 0.12,
    'peak_sun_hours': 5,
    'system_cost': 15000,
    'incentive_percent': 30
})
result = response.json()
print(f"System size: {result['system_size']} kW")

# Bill Prediction
response = requests.post('http://localhost:5000/api/predict-bill', json={
    'bills': [120, 125, 130, 128, 135, 140],
    'months_ahead': 1
})
result = response.json()
print(f"Predicted bill: ${result['prediction']:.2f}")
```

### JavaScript Example

```javascript
// Solar Calculator
fetch('http://localhost:5000/api/solar-calculate', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
        monthly_bill: 150,
        electricity_rate: 0.12,
        peak_sun_hours: 5,
        system_cost: 15000,
        incentive_percent: 30
    })
})
.then(r => r.json())
.then(data => console.log(`System: ${data.system_size} kW`));
```

### cURL Examples

```bash
# Health Check
curl http://localhost:5000/api/health

# Solar Calculator
curl -X POST http://localhost:5000/api/solar-calculate \
  -H "Content-Type: application/json" \
  -d '{"monthly_bill": 150, "electricity_rate": 0.12, "peak_sun_hours": 5, "system_cost": 15000, "incentive_percent": 30}'

# Bill Prediction
curl -X POST http://localhost:5000/api/predict-bill \
  -H "Content-Type: application/json" \
  -d '{"bills": [120, 125, 130, 128, 135, 140], "months_ahead": 1}'
```

---

## Performance Notes

- **Solar Calculator**: < 10ms response time
- **Bill Prediction**: 20-50ms depending on data size
- **Typical API Response**: < 100ms

---

## Data Requirements

**Solar Calculator:**
- Minimum: Monthly bill amount
- Recommended: All 5 parameters filled

**Bill Prediction:**
- Minimum: 3 months of bill data
- Recommended: 6-12 months for high accuracy
- Note: More data = higher confidence

---

## Future Enhancements

- [ ] Request authentication
- [ ] Rate limiting
- [ ] Response caching
- [ ] Batch processing
- [ ] WebSocket support for real-time updates
- [ ] Advanced financial calculations

---

**API Version: 1.0.0**
**Last Updated: 2026-04-15**
