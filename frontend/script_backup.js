// Tab switching
document.querySelectorAll('.tab-button').forEach(button => {
    button.addEventListener('click', () => {
        const tabName = button.getAttribute('data-tab');
        
        // Remove active state from all tabs and buttons
        document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        
        // Add active state to clicked tab
        button.classList.add('active');
        document.getElementById(tabName).classList.add('active');
        
        // Initialize bill inputs when switching to prediction tab
        if (tabName === 'bill-prediction') {
            initializeBillInputs();
        }
    });
});

// Initialize bill prediction inputs
function initializeBillInputs() {
    const billInputs = document.getElementById('bill-inputs');
    if (billInputs.children.length === 0) {
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                       'July', 'August', 'September', 'October', 'November', 'December'];
        
        months.forEach(month => {
            const div = document.createElement('div');
            div.className = 'bill-input-group';
            div.innerHTML = `
                <label>${month}</label>
                <input type="number" class="bill-input" placeholder="$0" min="0" step="0.01">
            `;
            billInputs.appendChild(div);
        });
    }
}

// Solar Calculator Function
function calculateSolar() {
    const monthlyBill = parseFloat(document.getElementById('monthly-bill').value);
    const electricityRate = parseFloat(document.getElementById('electricity-rate').value);
    const peakSunHours = parseFloat(document.getElementById('solar-efficiency').value);
    const systemCost = parseFloat(document.getElementById('system-cost').value);
    const incentivePercent = parseFloat(document.getElementById('incentive').value);

    // Validation
    if (!monthlyBill || monthlyBill <= 0) {
        alert('Please enter a valid monthly bill amount');
        return;
    }

    if (!electricityRate || electricityRate <= 0) {
        alert('Please enter a valid electricity rate');
        return;
    }

    if (!systemCost || systemCost <= 0) {
        alert('Please enter a valid system cost');
        return;
    }

    // Calculations
    const monthlyConsumption = monthlyBill / electricityRate; // kWh
    const annualConsumption = monthlyConsumption * 12; // kWh per year

    // System size needed to cover 100% of bill
    const systemSize = annualConsumption / (peakSunHours * 365); // kW

    // Annual energy production
    const annualEnergy = annualConsumption / 1000; // Convert to MWh

    // Annual savings
    const annualSavings = monthlyBill * 12;

    // Payback period (considering 2% annual degradation and no inflation)
    const incentiveAmount = systemCost * (incentivePercent / 100);
    const netCost = systemCost - incentiveAmount;
    const paybackYears = (netCost / annualSavings).toFixed(1);

    // 25-year savings (accounting for 0.5% annual degradation)
    let lifetimeSavings = 0;
    for (let year = 0; year < 25; year++) {
        const degradation = Math.pow(0.995, year);
        lifetimeSavings += annualSavings * degradation;
    }

    // Environmental impact
    // Average CO2 per kWh: 0.385 kg (US average)
    const co2PerKwh = 0.385 / 1000; // tons
    const annualCO2Avoided = annualConsumption * co2PerKwh;
    
    // 1 tree absorbs ~20 kg CO2 per year
    const treesEquivalent = (annualCO2Avoided * 1000) / 20;
    
    // Average car produces ~4.6 metric tons CO2 per year (driving ~12,000 miles)
    const fuelSavedGallons = (annualCO2Avoided / 8.887) * 1000; // 1 gallon gasoline = ~8.887 kg CO2

    // Display results
    document.getElementById('system-size').textContent = systemSize.toFixed(2) + ' kW';
    document.getElementById('annual-energy').textContent = annualEnergy.toFixed(2) + ' MWh';
    document.getElementById('annual-savings').textContent = '$' + annualSavings.toLocaleString('en-US', {maximumFractionDigits: 2});
    document.getElementById('payback-period').textContent = paybackYears + ' years';
    document.getElementById('lifetime-savings').textContent = '$' + Math.round(lifetimeSavings).toLocaleString('en-US');
    document.getElementById('net-cost').textContent = '$' + Math.round(netCost).toLocaleString('en-US');

    // Environmental impact
    document.getElementById('co2-avoided').textContent = annualCO2Avoided.toFixed(2);
    document.getElementById('trees-equivalent').textContent = Math.round(treesEquivalent);
    document.getElementById('fuel-saved').textContent = fuelSavedGallons.toFixed(0);

    // Show results
    document.getElementById('solar-results').classList.remove('hidden');

    // Smooth scroll to results
    setTimeout(() => {
        document.getElementById('solar-results').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

// Bill Prediction Function
function predictBill() {
    const billInputs = Array.from(document.querySelectorAll('.bill-input')).map(input => {
        const value = parseFloat(input.value) || 0;
        return value;
    });

    // Filter out zero values
    const validBills = billInputs.filter(bill => bill > 0);

    if (validBills.length < 3) {
        alert('Please enter at least 3 months of bill data for accurate prediction');
        return;
    }

    const predictionMonths = parseInt(document.getElementById('prediction-months').value);

    // Send to backend
    fetch('http://localhost:5000/api/predict-bill', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            bills: billInputs,
            months_ahead: predictionMonths
        })
    })
    .then(response => response.json())
    .then(data => {
        displayPredictionResults(data, billInputs, predictionMonths);
    })
    .catch(error => {
        console.error('Error:', error);
        // Fallback to client-side prediction
        const prediction = clientSidePrediction(billInputs, predictionMonths);
        displayPredictionResults(prediction, billInputs, predictionMonths);
    });
}

// Client-side prediction (fallback if backend is not available)
function clientSidePrediction(bills, monthsAhead) {
    // Filter valid bills
    const validBills = bills.filter(bill => bill > 0);
    const n = validBills.length;

    if (n < 2) {
        return { prediction: validBills[n - 1] || 0, confidence: 0.5 };
    }

    // Linear regression
    const x = Array.from({length: n}, (_, i) => i + 1);
    const y = validBills;

    const xMean = x.reduce((a, b) => a + b) / n;
    const yMean = y.reduce((a, b) => a + b) / n;

    let numerator = 0;
    let denominator = 0;
    for (let i = 0; i < n; i++) {
        numerator += (x[i] - xMean) * (y[i] - yMean);
        denominator += (x[i] - xMean) ** 2;
    }

    const slope = numerator / denominator;
    const intercept = yMean - slope * xMean;

    // Predict for months ahead
    const prediction = slope * (n + monthsAhead) + intercept;

    // Calculate R-squared for confidence
    let ssRes = 0;
    let ssTot = 0;
    for (let i = 0; i < n; i++) {
        const yPred = slope * x[i] + intercept;
        ssRes += (y[i] - yPred) ** 2;
        ssTot += (y[i] - yMean) ** 2;
    }
    const rSquared = 1 - (ssRes / ssTot);
    const confidence = Math.max(0, Math.min(100, rSquared * 100));

    // Calculate trend
    const trend = ((prediction - yMean) / yMean) * 100;

    return {
        prediction: Math.max(0, prediction),
        average: yMean,
        trend: trend,
        confidence: confidence,
        history: validBills
    };
}

// Display Prediction Results
function displayPredictionResults(data, billInputs, monthsAhead) {
    const resultsDiv = document.getElementById('prediction-results');
    
    const prediction = data.prediction || data.next_prediction || 0;
    const average = data.average || (data.bills ? data.bills.filter(b => b > 0).reduce((a, b) => a + b) / data.bills.filter(b => b > 0).length : 0);
    const trend = data.trend || 0;
    const confidence = data.confidence || 0;
    const history = data.history || billInputs.filter(b => b > 0);

    // Get current month
    const currentDate = new Date();
    const futureDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + monthsAhead, 1);
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                       'July', 'August', 'September', 'October', 'November', 'December'];
    const dateStr = monthNames[futureDate.getMonth()] + ' ' + futureDate.getFullYear();

    // Update results
    document.getElementById('predicted-amount').textContent = '$' + prediction.toFixed(2);
    document.getElementById('prediction-date').textContent = dateStr;
    document.getElementById('average-bill').textContent = '$' + average.toFixed(2);
    document.getElementById('bill-trend').textContent = trend.toFixed(2) + '%';
    document.getElementById('confidence').textContent = confidence.toFixed(1) + '%';

    // Draw chart
    drawBillChart(history);

    // Show results
    resultsDiv.classList.remove('hidden');

    // Smooth scroll to results
    setTimeout(() => {
        resultsDiv.scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

// Draw Bill Chart
function drawBillChart(history) {
    const ctx = document.getElementById('billChart');
    
    // Destroy existing chart if it exists
    if (window.billChartInstance) {
        window.billChartInstance.destroy();
    }

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const displayMonths = months.slice(0, history.length);

    window.billChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: displayMonths,
            datasets: [{
                label: 'Monthly Bill ($)',
                data: history,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 6,
                pointBackgroundColor: '#667eea',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointHoverRadius: 8,
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        font: {
                            size: 12,
                            weight: 'bold'
                        },
                        color: '#666'
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value;
                        },
                        color: '#999',
                        font: {
                            size: 11
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    ticks: {
                        color: '#999',
                        font: {
                            size: 11
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// Allow Enter key to calculate
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        if (document.getElementById('solar-calculator').classList.contains('active')) {
            calculateSolar();
        } else if (document.getElementById('bill-prediction').classList.contains('active')) {
            predictBill();
        }
    }
});
