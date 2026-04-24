// Tab switching
document.querySelectorAll('.tab-button').forEach(button => {
    button.addEventListener('click', () => {
        const tabName = button.getAttribute('data-tab');
        
        document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        
        button.classList.add('active');
        document.getElementById(tabName).classList.add('active');
        
        if (tabName === 'bill-prediction') {
            initializeBillInputs();
        } else if (tabName === 'energy-optimization') {
            initializeEnergyOptimization();
        }
    });
});

// Initialize bill prediction inputs
function initializeBillInputs() {
    const billInputs = document.getElementById('bill-inputs');
    if (billInputs.children.length === 0) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        
        months.forEach(month => {
            const div = document.createElement('div');
            div.className = 'bill-input-group';
            div.innerHTML = `
                <label>${month}</label>
                <input type="number" class="bill-input" placeholder="₹" min="0" step="100">
            `;
            billInputs.appendChild(div);
        });
    }
}

// Solar Calculator Function with Charts
function calculateSolar() {
    const monthlyBill = parseFloat(document.getElementById('monthly-bill').value);
    const electricityRate = parseFloat(document.getElementById('electricity-rate').value);
    const peakSunHours = parseFloat(document.getElementById('solar-efficiency').value);
    const systemCost = parseFloat(document.getElementById('system-cost').value);

    if (!monthlyBill || monthlyBill <= 0) {
        alert('Enter valid monthly bill');
        return;
    }
    if (!systemCost || systemCost <= 0) {
        alert('Enter valid system cost');
        return;
    }

    // Calculations (India adjusted)
    const monthlyConsumption = monthlyBill / electricityRate;
    const annualConsumption = monthlyConsumption * 12;
    const systemSize = annualConsumption / (peakSunHours * 365);
    const annualEnergy = annualConsumption / 1000;
    const annualSavings = monthlyBill * 12;

    // Tax credit (simplified for India - typically lower or none)
    const incentivePercent = 0;
    const incentiveAmount = systemCost * (incentivePercent / 100);
    const netCost = systemCost - incentiveAmount;
    const paybackYears = netCost / annualSavings;

    // 25-year savings with degradation and inflation
    let lifetimeSavings = 0;
    let yearlyData = [];
    
    for (let year = 0; year < 25; year++) {
        const degradation = Math.pow(0.995, year);
        const inflationRate = 1.04; // 4% inflation in India
        const yearSavings = annualSavings * degradation * Math.pow(inflationRate, year);
        lifetimeSavings += yearSavings;
        
        if (year % 5 === 0 || year === 24) {
            yearlyData.push({
                year: year,
                cumulative: Math.round(lifetimeSavings)
            });
        }
    }

    // Environmental impact
    const co2PerKwh = 0.385 / 1000;
    const annualCO2Avoided = annualConsumption * co2PerKwh;
    const treesEquivalent = (annualCO2Avoided * 1000) / 20;

    // Save solar data to localStorage for Energy Optimization feature
    const solarData = {
        systemSize: systemSize,
        annualSavings: annualSavings,
        peakSunHours: peakSunHours,
        monthlyBill: monthlyBill,
        electricityRate: electricityRate,
        peakStart: 11,
        peakEnd: 16,
        annualConsumption: annualConsumption
    };
    localStorage.setItem('solarData', JSON.stringify(solarData));

    // Update results
    document.getElementById('system-size').textContent = systemSize.toFixed(2) + ' kW';
    document.getElementById('annual-savings').textContent = '₹' + Math.round(annualSavings).toLocaleString('en-IN');
    document.getElementById('payback-period').textContent = paybackYears.toFixed(1);
    document.getElementById('lifetime-savings').textContent = '₹' + Math.round(lifetimeSavings).toLocaleString('en-IN');
    document.getElementById('co2-avoided').textContent = annualCO2Avoided.toFixed(2);
    document.getElementById('trees-equivalent').textContent = Math.round(treesEquivalent);

    document.getElementById('solar-results').classList.remove('hidden');

    // Draw charts
    setTimeout(() => {
        drawSavingsChart(annualSavings, systemCost, netCost);
        drawROIChart(yearlyData);
        document.getElementById('solar-results').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

// Draw Savings Chart
function drawSavingsChart(annualSavings, systemCost, netCost) {
    const ctx = document.getElementById('savingsChart');
    
    if (window.savingsChartInstance) {
        window.savingsChartInstance.destroy();
    }

    window.savingsChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Annual Savings', 'Remaining System Cost'],
            datasets: [{
                data: [annualSavings, Math.max(0, netCost - annualSavings)],
                backgroundColor: ['#2a5298', '#d4e5f0'],
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { font: { size: 11 }, color: '#333' }
                }
            }
        }
    });
}

// Draw ROI Timeline Chart
function drawROIChart(yearlyData) {
    const ctx = document.getElementById('roiChart');
    
    if (window.roiChartInstance) {
        window.roiChartInstance.destroy();
    }

    const years = yearlyData.map(d => d.year);
    const cumulative = yearlyData.map(d => d.cumulative);

    window.roiChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: years.map(y => y === 0 ? 'Now' : y + 'y'),
            datasets: [{
                label: '25-Year Savings (₹)',
                data: cumulative,
                borderColor: '#2a5298',
                backgroundColor: 'rgba(42, 82, 152, 0.1)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#2a5298',
                pointRadius: 4,
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: v => '₹' + (v / 100000).toFixed(1) + 'L',
                        color: '#666'
                    },
                    grid: { color: 'rgba(0,0,0,0.05)' }
                },
                x: { grid: { display: false } }
            }
        }
    });
}

// Bill Prediction Function
function predictBill() {
    const billInputs = Array.from(document.querySelectorAll('.bill-input')).map(input => {
        return parseFloat(input.value) || 0;
    });

    const validBills = billInputs.filter(bill => bill > 0);

    if (validBills.length < 3) {
        alert('Enter at least 3 months of bills');
        return;
    }

    const prediction = clientSidePrediction(billInputs, 1);
    displayPredictionResults(prediction, billInputs);
}

// Client-side prediction using Linear Regression
function clientSidePrediction(bills, monthsAhead) {
    const validBills = bills.filter(bill => bill > 0);
    const n = validBills.length;

    if (n < 2) return { prediction: validBills[n - 1] || 0, confidence: 50 };

    const x = Array.from({length: n}, (_, i) => i + 1);
    const y = validBills;

    const xMean = x.reduce((a, b) => a + b) / n;
    const yMean = y.reduce((a, b) => a + b) / n;

    let numerator = 0, denominator = 0;
    for (let i = 0; i < n; i++) {
        numerator += (x[i] - xMean) * (y[i] - yMean);
        denominator += (x[i] - xMean) ** 2;
    }

    const slope = numerator / denominator;
    const intercept = yMean - slope * xMean;
    const prediction = slope * (n + monthsAhead) + intercept;

    let ssRes = 0, ssTot = 0;
    for (let i = 0; i < n; i++) {
        const yPred = slope * x[i] + intercept;
        ssRes += (y[i] - yPred) ** 2;
        ssTot += (y[i] - yMean) ** 2;
    }
    const rSquared = 1 - (ssRes / ssTot);
    const confidence = Math.max(0, Math.min(100, rSquared * 100));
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
function displayPredictionResults(data, billInputs) {
    const prediction = Math.round(data.prediction);
    const average = Math.round(data.average);
    const trend = data.trend.toFixed(2);
    const confidence = data.confidence.toFixed(1);
    const history = data.history;

    document.getElementById('predicted-amount').textContent = '₹' + prediction.toLocaleString('en-IN');
    document.getElementById('average-bill').textContent = '₹' + average.toLocaleString('en-IN');
    document.getElementById('bill-trend').textContent = trend + '%';
    document.getElementById('confidence').textContent = confidence + '%';

    drawBillChart(history);
    document.getElementById('prediction-results').classList.remove('hidden');

    setTimeout(() => {
        document.getElementById('prediction-results').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

// Draw Bill Chart
function drawBillChart(history) {
    const ctx = document.getElementById('billChart');
    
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
                label: 'Bills (₹)',
                data: history,
                borderColor: '#2a5298',
                backgroundColor: 'rgba(42, 82, 152, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    ticks: { callback: v => '₹' + v, color: '#666' },
                    grid: { color: 'rgba(0,0,0,0.05)' }
                }
            }
        }
    });
}

// Appliance Database with power ratings and peak usage times
const applianceDatabase = [
    {
        name: '🧺 Washing Machine',
        icon: '🧺',
        peakStart: 13,
        peakEnd: 15,
        power: 2000,
        efficiency: 95,
        reason: 'Peak solar hours'
    },
    {
        name: '🔌 Water Heater',
        icon: '🔌',
        peakStart: 12,
        peakEnd: 16,
        power: 4000,
        efficiency: 90,
        reason: 'Extended solar window'
    },
    {
        name: '🍳 Cooking/Microwave',
        icon: '🍳',
        peakStart: 12,
        peakEnd: 14,
        power: 1500,
        efficiency: 92,
        reason: 'Peak solar window'
    },
    {
        name: '🔋 EV Charging',
        icon: '🔋',
        peakStart: 11,
        peakEnd: 16,
        power: 7000,
        efficiency: 88,
        reason: 'Best solar generation'
    },
    {
        name: '❄️ AC/Cooling',
        icon: '❄️',
        peakStart: 14,
        peakEnd: 17,
        power: 3000,
        efficiency: 85,
        reason: 'Hottest hours + solar peak'
    },
    {
        name: '⚙️ Heavy Load (Grinder/Mixer)',
        icon: '⚙️',
        peakStart: 13,
        peakEnd: 15,
        power: 750,
        efficiency: 93,
        reason: 'Peak solar generation'
    },
    {
        name: '🧊 Refrigerator',
        icon: '🧊',
        peakStart: 10,
        peakEnd: 18,
        power: 500,
        efficiency: 80,
        reason: 'All-day solar window'
    },
    {
        name: '💨 Vacuum Cleaner',
        icon: '💨',
        peakStart: 13,
        peakEnd: 15,
        power: 1200,
        efficiency: 94,
        reason: 'Peak solar hours'
    }
];

// Generate personalized recommendations based on time period
function generateRecommendations() {
    const startValue = document.getElementById('start-time').value;
    const endValue = document.getElementById('end-time').value;
    const startTime = startValue === '' ? NaN : parseInt(startValue, 10);
    const endTime = endValue === '' ? NaN : parseInt(endValue, 10);
    
    if (isNaN(startTime) || isNaN(endTime)) {
        return; // wait until both times are entered
    }
    
    if (startTime >= endTime) {
        alert('Start time must be before end time');
        return;
    }
    
    // Score appliances by how well they fit into the user's available time
    const totalWindow = endTime - startTime;
    const recommendations = applianceDatabase
        .map(appliance => {
            const overlap = calculateTimeOverlap(startTime, endTime, appliance.peakStart, appliance.peakEnd);
            const overlapRatio = totalWindow > 0 ? overlap / totalWindow : 0;
            const score = overlap * 10 + overlapRatio * 20 + appliance.efficiency;
            return { ...appliance, overlap, overlapRatio, score };
        })
        .sort((a, b) => {
            if (b.overlap !== a.overlap) return b.overlap - a.overlap;
            if (b.overlapRatio !== a.overlapRatio) return b.overlapRatio - a.overlapRatio;
            return b.efficiency - a.efficiency;
        });
    
    // Display recommendations
    const container = document.getElementById('custom-recommendations');
    container.innerHTML = '';
    
    const hasOverlap = recommendations.some(rec => rec.overlap > 0);
    if (!hasOverlap) {
        const message = document.createElement('p');
        message.style.cssText = 'grid-column: 1/-1; text-align: center; color: #999;';
        message.textContent = 'No appliance peak interval fully overlaps your window. These suggestions can still run during your selected time but may not be in the strongest solar peak.';
        container.appendChild(message);
    }
    
    recommendations.forEach(rec => {
        const startHour = formatHour(rec.peakStart);
        const endHour = formatHour(rec.peakEnd);
        const matchLabel = rec.overlap > 0
            ? `Good fit: ${Math.round(rec.overlapRatio * 100)}% of your window overlaps peak solar` 
            : 'No direct peak overlap; use during your available time if needed.';
        
        const card = document.createElement('div');
        card.className = 'appliance-card';
        card.innerHTML = `
            <h4>${rec.name}</h4>
            <div class="recommendation">
                <div class="recommendation-time">${startHour} - ${endHour}</div>
                <div class="recommendation-reason">${rec.reason} · ${matchLabel}</div>
            </div>
            <div class="efficiency-bar">
                <div class="efficiency-fill" style="width: ${rec.efficiency}%"></div>
            </div>
        `;
        container.appendChild(card);
    });
}

// Calculate time overlap between user availability and appliance peak time
function calculateTimeOverlap(userStart, userEnd, appStart, appEnd) {
    const overlapStart = Math.max(userStart, appStart);
    const overlapEnd = Math.min(userEnd, appEnd);
    return Math.max(0, overlapEnd - overlapStart);
}

function formatHour(hour) {
    if (hour >= 12) {
        return (hour === 12 ? 12 : hour - 12) + ' PM';
    }
    return hour + ' AM';
}

// Energy Optimization Initialization
function initializeEnergyOptimization() {
    // Get solar data from localStorage or use defaults
    const solarData = JSON.parse(localStorage.getItem('solarData')) || {
        peakHours: 10,
        peakStart: 11,
        peakEnd: 16
    };
    
    // Update peak time display based on solar data
    const peakTimeElement = document.getElementById('peak-time');
    if (peakTimeElement) {
        const startHour = solarData.peakStart;
        const endHour = solarData.peakEnd;
        const startTime = formatHour(startHour);
        const endTime = formatHour(endHour);
        peakTimeElement.textContent = `${startTime} - ${endTime}`;
    }
    
    // Generate initial recommendations
    generateRecommendations();
    
    console.log('Energy Optimization initialized');
}
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        if (document.getElementById('solar-calculator').classList.contains('active')) {
            calculateSolar();
        } else if (document.getElementById('bill-prediction').classList.contains('active')) {
            predictBill();
        }
    }
});
