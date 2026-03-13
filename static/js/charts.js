// Chart.js configuration and initialization

// Chart colors
const chartColors = {
    primary: '#3498db',
    secondary: '#2ecc71',
    warning: '#f39c12',
    danger: '#e74c3c',
    info: '#17a2b8',
    light: '#ecf0f1',
    dark: '#2c3e50',
    purple: '#9b59b6',
    orange: '#e67e22'
};

// Chart global configuration
Chart.defaults.font.family = "'Roboto', 'Helvetica Neue', 'Arial', sans-serif";
Chart.defaults.color = '#7f8c8d';
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(44, 62, 80, 0.9)';
Chart.defaults.plugins.tooltip.padding = 10;
Chart.defaults.plugins.tooltip.cornerRadius = 6;

// Initialize all charts on the page
function initializeCharts() {
    // Check if charts are already initialized (e.g. by dashboard specific code)
    if (Chart.getChart('demandChart') || Chart.getChart('inventoryChart')) {
        return;
    }

    // Demand forecast chart
    const demandChartCtx = document.getElementById('demandChart');
    if (demandChartCtx) {
        initializeDemandChart(demandChartCtx);
    }
    
    // Inventory status chart
    const inventoryChartCtx = document.getElementById('inventoryChart');
    if (inventoryChartCtx) {
        initializeInventoryChart(inventoryChartCtx);
    }
    
    // Supply chain flow chart
    const flowChartCtx = document.getElementById('flowChart');
    if (flowChartCtx) {
        initializeFlowChart(flowChartCtx);
    }
    
    // Forecasting accuracy chart
    const accuracyChartCtx = document.getElementById('accuracyChart');
    if (accuracyChartCtx) {
        initializeAccuracyChart(accuracyChartCtx);
    }
}

// Demand Forecast Chart
function initializeDemandChart(ctx) {
    // Fetch data from API
    fetch('/api/demand-data')
        .then(response => response.json())
        .then(data => {
            // Check if chart was initialized while fetching
            if (Chart.getChart(ctx)) return;

            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.dates,
                    datasets: [{
                        label: 'Actual Demand',
                        data: data.actual,
                        borderColor: chartColors.primary,
                        backgroundColor: 'rgba(52, 152, 219, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4
                    }, {
                        label: 'AI Forecast',
                        data: data.predicted,
                        borderColor: chartColors.secondary,
                        backgroundColor: 'transparent',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        tension: 0.4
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
                        },
                        tooltip: {
                            mode: 'index',
                            intersect: false
                        }
                    },
                    scales: {
                        x: {
                            grid: {
                                display: true,
                                color: 'rgba(0, 0, 0, 0.05)'
                            },
                            ticks: {
                                maxTicksLimit: 10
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
                                text: 'Units'
                            }
                        }
                    }
                }
            });
        })
        .catch(error => {
            console.error('Error loading demand chart data:', error);
            showSampleDemandChart(ctx);
        });
}

// Inventory Status Chart
function initializeInventoryChart(ctx) {
    fetch('/api/inventory-data')
        .then(response => response.json())
        .then(data => {
            if (Chart.getChart(ctx)) return;

            new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: data.products,
                    datasets: [{
                        data: data.current,
                        backgroundColor: [
                            chartColors.primary,
                            chartColors.secondary,
                            chartColors.warning,
                            chartColors.danger,
                            chartColors.info
                        ],
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '70%',
                    plugins: {
                        legend: {
                            position: 'right',
                            labels: {
                                padding: 20,
                                usePointStyle: true,
                                pointStyle: 'circle'
                            }
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const label = context.label || '';
                                    const value = context.raw || 0;
                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                    const percentage = Math.round((value / total) * 100);
                                    return `${label}: ${value} units (${percentage}%)`;
                                }
                            }
                        }
                    }
                }
            });
        })
        .catch(error => {
            console.error('Error loading inventory chart data:', error);
            showSampleInventoryChart(ctx);
        });
}

// Supply Chain Flow Chart (Sankey-like visualization)
function initializeFlowChart(ctx) {
    fetch('/api/supply-chain-flow')
        .then(response => response.json())
        .then(data => {
            // This is a simplified flow visualization
            // For a full Sankey diagram, consider using D3.js or specialized library
            
            const nodes = data.nodes;
            const links = data.links;
            
            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: nodes.map(n => n.id),
                    datasets: [{
                        label: 'Flow Volume',
                        data: nodes.map((node, index) => {
                            const outgoing = links.filter(l => l.source === node.id)
                                                  .reduce((sum, l) => sum + l.value, 0);
                            return outgoing || 10; // Minimum value for display
                        }),
                        backgroundColor: nodes.map(n => 
                            n.group === 1 ? chartColors.primary :
                            n.group === 2 ? chartColors.secondary :
                            n.group === 3 ? chartColors.warning :
                            n.group === 4 ? chartColors.danger : chartColors.info
                        ),
                        borderWidth: 1,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    indexAxis: 'y',
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const nodeName = context.label;
                                    const incoming = links.filter(l => l.target === nodeName)
                                                          .reduce((sum, l) => sum + l.value, 0);
                                    const outgoing = links.filter(l => l.source === nodeName)
                                                          .reduce((sum, l) => sum + l.value, 0);
                                    return [
                                        `Incoming: ${incoming} units`,
                                        `Outgoing: ${outgoing} units`,
                                        `Inventory: ${context.raw} units`
                                    ];
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'Units'
                            }
                        }
                    }
                }
            });
        })
        .catch(error => {
            console.error('Error loading flow chart data:', error);
        });
}

// Forecasting Accuracy Chart
function initializeAccuracyChart(ctx) {
    const accuracyData = {
        labels: ['Product A', 'Product B', 'Product C', 'Product D', 'Product E'],
        datasets: [{
            label: 'Forecast Accuracy %',
            data: [87, 92, 78, 95, 85],
            backgroundColor: [
                chartColors.primary,
                chartColors.secondary,
                chartColors.warning,
                chartColors.success,
                chartColors.info
            ],
            borderWidth: 2,
            borderColor: '#fff'
        }]
    };
    
    new Chart(ctx, {
        type: 'bar',
        data: accuracyData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Accuracy %'
                    }
                }
            }
        }
    });
}

// Sample data fallback functions
function showSampleDemandChart(ctx) {
    const dates = [];
    for (let i = 30; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        dates.push(date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }));
    }
    
    const actual = Array.from({length: 31}, () => Math.floor(Math.random() * 500) + 100);
    const predicted = actual.map(val => val * (0.9 + Math.random() * 0.2));
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [{
                label: 'Actual Demand',
                data: actual,
                borderColor: chartColors.primary,
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }, {
                label: 'AI Forecast',
                data: predicted,
                borderColor: chartColors.secondary,
                backgroundColor: 'transparent',
                borderWidth: 2,
                borderDash: [5, 5],
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                subtitle: {
                    display: true,
                    text: 'Sample Data - Connect to API for real data',
                    color: '#95a5a6',
                    font: {
                        size: 12
                    }
                }
            }
        }
    });
}

function showSampleInventoryChart(ctx) {
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Optimal', 'Low Stock', 'Critical', 'Overstock'],
            datasets: [{
                data: [65, 20, 10, 5],
                backgroundColor: [
                    chartColors.success,
                    chartColors.warning,
                    chartColors.danger,
                    chartColors.info
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                subtitle: {
                    display: true,
                    text: 'Sample Data',
                    color: '#95a5a6'
                }
            }
        }
    });
}

// Update chart with new data
function updateChart(chartId, newData) {
    const chart = Chart.getChart(chartId);
    if (chart) {
        chart.data = newData;
        chart.update();
    }
}

// Add animation to chart
function animateChart(chartId) {
    const chart = Chart.getChart(chartId);
    if (chart) {
        chart.options.animation = {
            duration: 1000,
            easing: 'easeInOutQuart'
        };
        chart.update();
    }
}

// Export chart as image
function exportChartAsImage(chartId, filename = 'chart.png') {
    const chart = Chart.getChart(chartId);
    if (chart) {
        const link = document.createElement('a');
        link.download = filename;
        link.href = chart.toBase64Image();
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showToast('Chart exported successfully', 'success');
    }
}

// Dashboard specific initialization (uses passed data instead of fetch)
function initializeDashboardCharts(demandData, inventoryData) {
    const demandCtx = document.getElementById('demandChart');
    if (demandCtx) {
        // Destroy existing chart if any
        if (Chart.getChart(demandCtx)) Chart.getChart(demandCtx).destroy();
        
        if (demandData && demandData.dates && demandData.dates.length > 0) {
            new Chart(demandCtx, {
                type: 'line',
                data: {
                    labels: demandData.dates,
                    datasets: [{
                        label: 'Actual Demand',
                        data: demandData.actual,
                        borderColor: chartColors.primary,
                        backgroundColor: 'rgba(52, 152, 219, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4
                    }, {
                        label: 'AI Forecast',
                        data: demandData.predicted,
                        borderColor: chartColors.secondary,
                        backgroundColor: 'transparent',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        tension: 0.4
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
                        },
                        tooltip: {
                            mode: 'index',
                            intersect: false
                        }
                    },
                    scales: {
                        x: {
                            grid: { display: true, color: 'rgba(0, 0, 0, 0.05)' },
                            ticks: { maxTicksLimit: 10 }
                        },
                        y: {
                            beginAtZero: true,
                            grid: { display: true, color: 'rgba(0, 0, 0, 0.05)' },
                            title: { display: true, text: 'Units' }
                        }
                    }
                }
            });
        } else {
             // Fallback to sample data for demo
             showSampleDemandChart(demandCtx);
        }
    }
    
    const inventoryCtx = document.getElementById('inventoryChart');
    if (inventoryCtx) {
        if (Chart.getChart(inventoryCtx)) Chart.getChart(inventoryCtx).destroy();
        
        if (inventoryData && inventoryData.current && inventoryData.current.length > 0) {
            new Chart(inventoryCtx, {
                type: 'doughnut',
                data: {
                    labels: inventoryData.products,
                    datasets: [{
                        data: inventoryData.current,
                        backgroundColor: [
                            chartColors.primary,
                            chartColors.secondary,
                            chartColors.warning,
                            chartColors.danger,
                            chartColors.info
                        ],
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '70%',
                    plugins: {
                        legend: {
                            position: 'right',
                            labels: { padding: 20, usePointStyle: true, pointStyle: 'circle' }
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const label = context.label || '';
                                    const value = context.raw || 0;
                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                    const percentage = Math.round((value / total) * 100);
                                    return `${label}: ${value} units (${percentage}%)`;
                                }
                            }
                        }
                    }
                }
            });
        } else {
            // Fallback to sample data for demo
            showSampleInventoryChart(inventoryCtx);
        }
    }
}

// Update charts with new data
function updateCharts(data) {
    // If the API returns demand and inventory data
    if (data.demand) {
        const chart = Chart.getChart('demandChart');
        if (chart) {
            chart.data.labels = data.demand.dates;
            chart.data.datasets[0].data = data.demand.actual;
            chart.data.datasets[1].data = data.demand.predicted;
            chart.update();
        }
    }
    
    if (data.inventory) {
        const chart = Chart.getChart('inventoryChart');
        if (chart) {
            chart.data.labels = data.inventory.products;
            chart.data.datasets[0].data = data.inventory.current;
            chart.update();
        }
    }
}
// Initialize charts when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeCharts);