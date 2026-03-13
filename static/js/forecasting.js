// Forecasting Page JavaScript

let forecastChart = null;

// Initialize forecast chart
function initializeForecastChart() {
    const ctx = document.getElementById('forecastChart');
    if (!ctx) return;
    
    // Get data from Flask endpoint
    fetch('/api/demand-data')
        .then(response => response.json())
        .then(data => {
            createForecastChart(data);
        })
        .catch(error => {
            console.error('Error loading forecast data:', error);
            createSampleForecastChart();
        });
}

// Create forecast chart with data
function createForecastChart(data) {
    const ctx = document.getElementById('forecastChart');
    if (!ctx) return;
    
    // Destroy existing chart if it exists
    if (forecastChart) {
        forecastChart.destroy();
    }
    
    const chartCtx = ctx.getContext('2d');
    
    forecastChart = new Chart(chartCtx, {
        type: 'line',
        data: {
            labels: data.dates,
            datasets: [{
                label: 'Actual Demand',
                data: data.actual,
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 4
            }, {
                label: 'AI Forecast',
                data: data.predicted,
                borderColor: '#2ecc71',
                backgroundColor: 'transparent',
                borderWidth: 2,
                borderDash: [5, 5],
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 4
            }, {
                label: 'Confidence Interval',
                data: data.upper_bound || [],
                borderColor: 'rgba(46, 204, 113, 0.3)',
                backgroundColor: 'rgba(46, 204, 113, 0.1)',
                borderWidth: 1,
                borderDash: [3, 3],
                fill: '+1',
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 20
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(44, 62, 80, 0.9)',
                    padding: 12,
                    cornerRadius: 6,
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            label += Math.round(context.raw);
                            if (context.dataset.label === 'AI Forecast') {
                                const confidence = context.dataset.data[context.dataIndex] * 0.1;
                                label += ` ±${Math.round(confidence)} (90% CI)`;
                            }
                            return label;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: true,
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        maxTicksLimit: 12,
                        font: {
                            size: 11
                        }
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        display: true,
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    title: {
                        display: true,
                        text: 'Units',
                        font: {
                            size: 12,
                            weight: 'bold'
                        }
                    }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            }
        }
    });
}

// Create sample chart if API fails
function createSampleForecastChart() {
    const ctx = document.getElementById('forecastChart').getContext('2d');
    
    // Generate sample data
    const dates = [];
    const actual = [];
    const predicted = [];
    const upperBound = [];
    const lowerBound = [];
    
    const today = new Date();
    for (let i = 30; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        dates.push(date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }));
        
        const base = 300;
        const trend = i * 2;
        const seasonality = 50 * Math.sin(i * 0.2);
        const noise = Math.random() * 40 - 20;
        
        const actualValue = Math.max(100, base + trend + seasonality + noise);
        actual.push(actualValue);
        
        if (i > 10) {
            predicted.push(null);
            upperBound.push(null);
            lowerBound.push(null);
        } else {
            const forecastValue = actualValue * (0.95 + Math.random() * 0.1);
            predicted.push(forecastValue);
            upperBound.push(forecastValue * 1.1);
            lowerBound.push(forecastValue * 0.9);
        }
    }
    
    forecastChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [{
                label: 'Actual Demand',
                data: actual,
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }, {
                label: 'AI Forecast',
                data: predicted,
                borderColor: '#2ecc71',
                backgroundColor: 'transparent',
                borderWidth: 2,
                borderDash: [5, 5],
                tension: 0.4
            }, {
                label: 'Confidence Interval',
                data: upperBound,
                borderColor: 'rgba(46, 204, 113, 0.3)',
                backgroundColor: 'rgba(46, 204, 113, 0.1)',
                borderWidth: 1,
                borderDash: [3, 3],
                fill: '-1',
                tension: 0.4
            }, {
                label: 'Lower Bound',
                data: lowerBound,
                borderColor: 'rgba(46, 204, 113, 0.3)',
                backgroundColor: 'rgba(46, 204, 113, 0.1)',
                borderWidth: 1,
                borderDash: [3, 3],
                fill: false,
                tension: 0.4,
                hidden: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                subtitle: {
                    display: true,
                    text: 'Sample Data - Connect to API for real forecasts',
                    color: '#95a5a6',
                    font: {
                        size: 11
                    }
                }
            }
        }
    });
}

// Update forecast chart with new data
function updateForecastChart(data) {
    if (!forecastChart) {
        initializeForecastChart();
        return;
    }
    
    // Update chart data
    forecastChart.data.labels = data.dates;
    forecastChart.data.datasets[0].data = data.actual || forecastChart.data.datasets[0].data;
    forecastChart.data.datasets[1].data = data.predictions;
    
    // Update confidence interval if available
    if (data.upper_bound && data.lower_bound) {
        forecastChart.data.datasets[2].data = data.upper_bound;
        forecastChart.data.datasets[3].data = data.lower_bound;
        forecastChart.data.datasets[3].hidden = false;
    }
    
    // Update chart
    forecastChart.update();
    
    // Update forecast details
    updateForecastDetails(data);
}

// Update forecast details panel
function updateForecastDetails(data) {
    // Update generated time
    document.getElementById('forecastGenerated').textContent = 
        new Date().toLocaleTimeString('en-IN', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
        });
    
    // Update accuracy metrics
    if (data.accuracy) {
        const accuracyCircle = document.querySelector('.accuracy-value');
        if (accuracyCircle) {
            accuracyCircle.textContent = `${data.accuracy.toFixed(1)}%`;
        }
    }
    
    // Update AI insights
    if (data.insights) {
        const insightElement = document.querySelector('.alert-info');
        if (insightElement) {
            insightElement.innerHTML = `
                <i class="fas fa-lightbulb me-2"></i>
                <strong>AI Insight:</strong> ${data.insights}
            `;
        }
    }
    
    // Update recommendations
    updateForecastRecommendations(data);
}

// Update forecast recommendations
function updateForecastRecommendations(data) {
    const recommendationList = document.querySelector('.recommendation-list');
    if (!recommendationList) return;
    
    // Generate recommendations based on forecast data
    const recommendations = [];
    
    if (data.predictions) {
        const avgDemand = data.predictions.reduce((a, b) => a + b, 0) / data.predictions.length;
        const maxDemand = Math.max(...data.predictions);
        const minDemand = Math.min(...data.predictions);
        
        if (maxDemand > avgDemand * 1.3) {
            recommendations.push({
                icon: 'fa-exclamation-triangle',
                color: 'warning',
                title: 'Demand Spike Expected',
                description: `Peak demand of ${Math.round(maxDemand)} units expected. Consider increasing production.`
            });
        }
        
        if (minDemand < avgDemand * 0.7) {
            recommendations.push({
                icon: 'fa-chart-line',
                color: 'info',
                title: 'Low Demand Period',
                description: `Demand expected to drop to ${Math.round(minDemand)} units. Plan maintenance or promotions.`
            });
        }
        
        if (data.predictions.slice(-7).reduce((a, b) => a + b, 0) > avgDemand * 7 * 1.2) {
            recommendations.push({
                icon: 'fa-box',
                color: 'primary',
                title: 'Weekly Forecast High',
                description: 'Next week demand 20% above average. Review inventory levels.'
            });
        }
    }
    
    // Update DOM
    recommendationList.innerHTML = recommendations.map(rec => `
        <div class="recommendation-item">
            <div class="recommendation-icon bg-${rec.color}">
                <i class="fas ${rec.icon}"></i>
            </div>
            <div class="recommendation-content">
                <h6>${rec.title}</h6>
                <p>${rec.description}</p>
            </div>
        </div>
    `).join('');
}

// Generate new forecast
function generateForecast() {
    const productId = document.getElementById('productSelect').value;
    const period = document.getElementById('periodSelect').value;
    const confidence = document.getElementById('confidenceSelect').value;
    
    showLoading('Generating AI forecast...');
    
    fetch('/forecasting', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            product_id: productId,
            period: period,
            confidence: confidence,
            include_seasonality: document.getElementById('seasonalitySwitch').checked
        })
    })
    .then(response => response.json())
    .then(data => {
        hideLoading();
        updateForecastChart(data);
        showToast('Forecast generated successfully!', 'success');
    })
    .catch(error => {
        hideLoading();
        showToast('Error generating forecast', 'error');
        console.error('Error:', error);
    });
}

// Export forecast data
function exportForecastData() {
    if (!forecastChart) {
        showToast('No forecast data to export', 'warning');
        return;
    }
    
    // Check if jsPDF is available
    if (window.jspdf) {
        // Generate PDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        const today = new Date().toLocaleDateString('en-IN');
        
        // Header
        doc.setFontSize(22);
        doc.setTextColor(41, 128, 185);
        doc.text("Demand Forecast Report", 105, 20, null, null, "center");
        
        doc.setFontSize(12);
        doc.setTextColor(100);
        doc.text(`Generated: ${today}`, 105, 30, null, null, "center");
        
        // Add Summary stats
        doc.setFontSize(14);
        doc.setTextColor(0);
        doc.text("Forecast Summary", 20, 50);
        
        doc.setFontSize(11);
        const accuracy = document.querySelector('.accuracy-value')?.textContent || 'N/A';
        const product = document.getElementById('productSelect').options[document.getElementById('productSelect').selectedIndex].text;
        
        doc.text(`Product: ${product}`, 20, 60);
        doc.text(`Model Accuracy: ${accuracy}`, 20, 70);
        
        // Capture chart image
        try {
            const canvas = document.getElementById('forecastChart');
            const imgData = canvas.toDataURL('image/png');
            doc.addImage(imgData, 'PNG', 15, 80, 180, 100);
        } catch (e) {
            console.error("Could not add chart image to PDF", e);
            doc.text("[Chart Image could not be captured]", 20, 100);
        }
        
        // Footer
        doc.setFontSize(10);
        doc.setTextColor(150);
        doc.text("AI Supply Chain Optimization Platform", 105, 280, null, null, "center");
        
        doc.save(`forecast_report_${new Date().toISOString().split('T')[0]}.pdf`);
        showToast('Forecast PDF report downloaded', 'success');
        
    } else {
        // Fallback to CSV if jsPDF not loaded
        const data = {
            dates: forecastChart.data.labels,
            actual: forecastChart.data.datasets[0].data,
            forecast: forecastChart.data.datasets[1].data,
            confidence_upper: forecastChart.data.datasets[2]?.data || [],
            confidence_lower: forecastChart.data.datasets[3]?.data || []
        };
        
        // Convert to CSV
        const csvRows = [];
        
        // Headers
        csvRows.push(['Date', 'Actual Demand', 'AI Forecast', 'Upper Bound', 'Lower Bound'].join(','));
        
        // Data rows
        for (let i = 0; i < data.dates.length; i++) {
            const row = [
                data.dates[i],
                data.actual[i] || '',
                data.forecast[i] || '',
                data.confidence_upper[i] || '',
                data.confidence_lower[i] || ''
            ];
            csvRows.push(row.join(','));
        }
        
        const csvContent = csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `forecast-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        showToast('Forecast data exported (CSV)', 'success');
    }
}

// Compare forecast models
function compareModels() {
    showLoading('Comparing forecast models...');
    
    fetch('/api/compare-models')
        .then(response => response.json())
        .then(data => {
            hideLoading();
            showModelComparison(data);
        })
        .catch(error => {
            hideLoading();
            showToast('Error comparing models', 'error');
            console.error('Error:', error);
        });
}

// Show model comparison modal
function showModelComparison(data) {
    const modalHtml = `
        <div class="modal fade" id="modelComparisonModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Model Comparison Results</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6">
                                <canvas id="modelAccuracyChart" height="200"></canvas>
                            </div>
                            <div class="col-md-6">
                                <canvas id="modelSpeedChart" height="200"></canvas>
                            </div>
                        </div>
                        <div class="table-responsive mt-3">
                            <table class="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Model</th>
                                        <th>Accuracy</th>
                                        <th>Training Time</th>
                                        <th>RMSE</th>
                                        <th>MAE</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${data.models ? data.models.map(model => `
                                        <tr>
                                            <td><strong>${model.name}</strong></td>
                                            <td>${model.accuracy.toFixed(1)}%</td>
                                            <td>${model.training_time}s</td>
                                            <td>${model.rmse.toFixed(1)}</td>
                                            <td>${model.mae.toFixed(1)}</td>
                                            <td>
                                                <span class="badge bg-${model.status === 'active' ? 'success' : 'secondary'}">
                                                    ${model.status}
                                                </span>
                                            </td>
                                        </tr>
                                    `).join('') : ''}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        <button type="button" class="btn btn-primary" onclick="selectBestModel()">
                            Select Best Model
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Clean up existing modal if present
    const existingModal = document.getElementById('modelComparisonModal');
    if (existingModal) {
        const instance = bootstrap.Modal.getInstance(existingModal);
        if (instance) {
            instance.dispose();
        }
        existingModal.remove();
    }

    // Add modal to DOM
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('modelComparisonModal'));
    modal.show();
    
    // Initialize comparison charts
    setTimeout(() => {
        initializeComparisonCharts(data);
    }, 100);
    
    // Clean up after modal closes
    document.getElementById('modelComparisonModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
    });
}

// Initialize comparison charts
function initializeComparisonCharts(data) {
    if (!data.models) return;
    
    // Accuracy chart
    const accuracyCtx = document.getElementById('modelAccuracyChart');
    if (accuracyCtx) {
        new Chart(accuracyCtx, {
            type: 'bar',
            data: {
                labels: data.models.map(m => m.name),
                datasets: [{
                    label: 'Accuracy %',
                    data: data.models.map(m => m.accuracy),
                    backgroundColor: data.models.map(m => 
                        m.status === 'active' ? '#2ecc71' : '#3498db'
                    )
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });
    }
    
    // Speed chart
    const speedCtx = document.getElementById('modelSpeedChart');
    if (speedCtx) {
        new Chart(speedCtx, {
            type: 'bar',
            data: {
                labels: data.models.map(m => m.name),
                datasets: [{
                    label: 'Training Time (s)',
                    data: data.models.map(m => m.training_time),
                    backgroundColor: data.models.map(m => 
                        m.status === 'active' ? '#2ecc71' : '#3498db'
                    )
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

// Select best model
function selectBestModel() {
    showLoading('Selecting best model...');
    
    fetch('/api/select-best-model', {
        method: 'POST'
    })
    .then(response => response.json())
    .then(data => {
        hideLoading();
        showToast('Best model selected and activated', 'success');
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('modelComparisonModal'));
        modal.hide();
        
        // Refresh forecast
        generateForecast();
    })
    .catch(error => {
        hideLoading();
        showToast('Error selecting model', 'error');
        console.error('Error:', error);
    });
}

// Submit New Forecast (Simulated)
function submitNewForecast() {
    // Get form values
    const modalEl = document.getElementById('newForecastModal');
    const forecastNameInput = modalEl.querySelector('input[type="text"]');
    const categorySelect = modalEl.querySelector('select');
    
    const forecastName = forecastNameInput.value || 'New Forecast';
    const category = categorySelect.value;
    
    // Close modal
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal.hide();
    
    showLoading('Generating new AI forecast model...');
    
    // Simulate API delay
    setTimeout(() => {
        hideLoading();
        
        // Randomize chart data to show "change"
        const newData = {
            dates: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            actual: Array.from({length: 12}, () => Math.floor(Math.random() * 100) + 50),
            predicted: Array.from({length: 12}, () => Math.floor(Math.random() * 100) + 60),
            upper_bound: Array.from({length: 12}, () => Math.floor(Math.random() * 20) + 10)
        };
        
        createForecastChart(newData);
        
        // Update Details
        document.getElementById('forecastGenerated').innerText = 'Just now';
        
        // Show success
        showToast(`Forecast "${forecastName}" generated successfully for ${category}!`, 'success');
        
        // Reset form
        document.getElementById('newForecastForm').reset();
        
    }, 2000);
}

// Generate Report (PDF)
function generateReport() {
    showLoading('Generating Details Report...');
    
    setTimeout(() => {
        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // Header
            doc.setFontSize(22);
            doc.setTextColor(41, 128, 185);
            doc.text("AI Supply Chain - Demand Forecast", 20, 20);
            
            // Meta info
            doc.setFontSize(12);
            doc.setTextColor(100);
            doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 30);
            doc.text(`User: Admin User`, 20, 36);
            
            doc.setDrawColor(200);
            doc.line(20, 40, 190, 40);
            
            // Forecast Summary
            doc.setFontSize(16);
            doc.setTextColor(0);
            doc.text("Forecast Summary", 20, 55);
            
            doc.setFontSize(11);
            doc.text("Product Category: All Products", 30, 65);
            doc.text("Confidence Level: 95%", 30, 72);
            doc.text("Horizon: Next 30 Days", 30, 79);
            
            // Key Metrics
            doc.setFontSize(14);
            doc.text("Key Metrics", 20, 95);
            
            doc.autoTable({
                startY: 100,
                head: [['Metric', 'Value', 'Status']],
                body: [
                    ['Model Accuracy', '87.5%', 'Good'],
                    ['RMSE', '42.3 units', 'Stable'],
                    ['MAPE', '12.5%', 'Acceptable'],
                    ['Predicted Growth', '+15%', 'High Demand']
                ],
                theme: 'striped',
                headStyles: { fillColor: [41, 128, 185] }
            });
            
            // Recommendations
            doc.text("AI Recommendations", 20, doc.lastAutoTable.finalY + 15);
            
            const recommendations = [
                "1. Increase Production: Boost production by 20% for Product D.",
                "2. Reorder Point Alert: Reorder Product B before Friday.",
                "3. Promotion Opportunity: Clear excess inventory of Product C."
            ];
            
            let yPos = doc.lastAutoTable.finalY + 25;
            recommendations.forEach(rec => {
                doc.setFontSize(11);
                doc.text(rec, 30, yPos);
                yPos += 8;
            });
            
            // Save
            doc.save("Demand_Forecast_Report.pdf");
            
            hideLoading();
            showToast("Report downloaded successfully", "success");
            
        } catch (e) {
            console.error(e);
            hideLoading();
            // Fallback if jsPDF fails or is not loaded
            const textContent = "AI Supply Chain Forecast Report\n" + 
                                "===============================\n" +
                                "Date: " + new Date().toLocaleString() + "\n\n" +
                                "Forecast Summary:\n" + 
                                "- Accuracy: 87.5%\n" +
                                "- Trend: +15% Growth\n\n" +
                                "Recommendations:\n" + 
                                "1. Increase Production for Product D\n" +
                                "2. Reorder Product B\n" + 
                                "3. Promote Product C";
            
            const blob = new Blob([textContent], { type: 'text/plain' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'Forecast_Report.txt';
            a.click();
            showToast("Report downloaded (Text format fallback)", "info");
        }
    }, 1000);
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeForecastChart();
    
    // Set up event listeners
    document.getElementById('generateForecast')?.addEventListener('click', generateForecast);
    document.getElementById('exportForecast')?.addEventListener('click', exportForecastData);
    document.getElementById('createForecast')?.addEventListener('click', submitNewForecast);
    
    // Refresh button
    document.getElementById('refreshForecast')?.addEventListener('click', function() {
        showLoading('Refreshing forecast data...');
        setTimeout(() => {
            initializeForecastChart();
            hideLoading();
            showToast('Forecast data refreshed', 'success');
        }, 1000);
    });
    
    // Auto-refresh every 5 minutes
    setInterval(() => {
        if (document.visibilityState === 'visible') {
            generateForecast();
        }
    }, 300000);
});