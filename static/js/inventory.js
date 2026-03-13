// Inventory Optimization JavaScript

let inventoryChart = null;
let abcChart = null;

// Initialize inventory charts
function initializeInventoryChart() {
    // Inventory analysis chart
    const analysisCtx = document.getElementById('inventoryAnalysisChart');
    if (analysisCtx) {
        fetch('/api/inventory-data')
            .then(response => response.json())
            .then(data => {
                createInventoryAnalysisChart(data);
            })
            .catch(error => {
                console.error('Error loading inventory data:', error);
                createSampleInventoryChart();
            });
    }
    
    // ABC analysis chart
    const abcCtx = document.getElementById('abcAnalysisChart');
    if (abcCtx) {
        createABCChart();
    }
}

// Create inventory analysis chart
function createInventoryAnalysisChart(data) {
    const ctx = document.getElementById('inventoryAnalysisChart').getContext('2d');
    
    if (inventoryChart) {
        inventoryChart.destroy();
    }

    inventoryChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.products,
            datasets: [{
                label: 'Current Stock',
                data: data.current,
                backgroundColor: '#3498db',
                borderColor: '#2980b9',
                borderWidth: 1
            }, {
                label: 'Optimal Stock',
                data: data.optimal,
                backgroundColor: '#2ecc71',
                borderColor: '#27ae60',
                borderWidth: 1,
                type: 'line',
                fill: false,
                tension: 0.4,
                pointRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            label += context.raw;
                            if (context.datasetIndex === 0) {
                                const productIndex = context.dataIndex;
                                const diff = data.current[productIndex] - data.optimal[productIndex];
                                if (diff > 0) {
                                    label += ` (${Math.abs(diff)} over optimal)`;
                                } else if (diff < 0) {
                                    label += ` (${Math.abs(diff)} under optimal)`;
                                } else {
                                    label += ' (optimal)';
                                }
                            }
                            return label;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Units'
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

// Create sample inventory chart
function createSampleInventoryChart() {
    const ctx = document.getElementById('inventoryAnalysisChart').getContext('2d');
    
    const products = ['Product A', 'Product B', 'Product C', 'Product D', 'Product E'];
    const current = [450, 85, 1200, 320, 180];
    const optimal = [500, 200, 800, 350, 300];
    
    inventoryChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: products,
            datasets: [{
                label: 'Current Stock',
                data: current,
                backgroundColor: '#3498db',
                borderColor: '#2980b9',
                borderWidth: 1
            }, {
                label: 'Optimal Stock',
                data: optimal,
                backgroundColor: '#2ecc71',
                borderColor: '#27ae60',
                borderWidth: 1,
                type: 'line',
                fill: false,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                subtitle: {
                    display: true,
                    text: 'Sample Data - Connect to API for real inventory data',
                    color: '#95a5a6'
                }
            }
        }
    });
}

// Create ABC analysis chart
function createABCChart() {
    const ctx = document.getElementById('abcAnalysisChart');
    if (!ctx) return;
    
    abcChart = new Chart(ctx.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: ['A Items (70%)', 'B Items (25%)', 'C Items (5%)'],
            datasets: [{
                data: [70, 25, 5],
                backgroundColor: ['#e74c3c', '#f39c12', '#3498db'],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '60%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            return `${label}: ${value}% of total value`;
                        }
                    }
                }
            }
        }
    });
}

// Run inventory optimization
function runInventoryOptimization() {
    const optimizationType = document.getElementById('optimizationType').value;
    const serviceLevel = document.getElementById('serviceLevel').value;
    const constraints = document.getElementById('constraints').value;
    
    showLoading('Running AI optimization...');
    
    fetch('/api/optimize-inventory', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            optimization_type: optimizationType,
            service_level: serviceLevel,
            constraints: constraints
        })
    })
    .then(response => response.json())
    .then(data => {
        hideLoading();
        showOptimizationResults(data);
        showToast('Optimization completed successfully!', 'success');
    })
    .catch(error => {
        hideLoading();
        showToast('Error running optimization', 'error');
        console.error('Error:', error);
    });
}

// Show optimization results
function showOptimizationResults(data) {
    const modalHtml = `
        <div class="modal fade" id="optimizationResultsModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Optimization Results</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="alert alert-success">
                            <i class="fas fa-check-circle me-2"></i>
                            Optimization completed successfully!
                            <strong>Estimated savings: ₹${data.savings ? data.savings.toLocaleString() : '1,200,000'}</strong>
                        </div>
                        
                        <div class="row">
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="mb-0">Before Optimization</h6>
                                    </div>
                                    <div class="card-body">
                                        <div class="mb-2">
                                            <span class="text-muted">Total Inventory Value:</span>
                                            <strong class="float-end">₹${data.before ? data.before.total_value.toLocaleString() : '12,500,000'}</strong>
                                        </div>
                                        <div class="mb-2">
                                            <span class="text-muted">Carrying Cost:</span>
                                            <strong class="float-end">₹${data.before ? data.before.carrying_cost.toLocaleString() : '3,125,000'}</strong>
                                        </div>
                                        <div class="mb-2">
                                            <span class="text-muted">Stockout Rate:</span>
                                            <strong class="float-end">${data.before ? data.before.stockout_rate.toFixed(1) : '2.3'}%</strong>
                                        </div>
                                        <div>
                                            <span class="text-muted">Turnover Ratio:</span>
                                            <strong class="float-end">${data.before ? data.before.turnover_ratio.toFixed(1) : '4.2'}</strong>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="mb-0">After Optimization</h6>
                                    </div>
                                    <div class="card-body">
                                        <div class="mb-2">
                                            <span class="text-muted">Total Inventory Value:</span>
                                            <strong class="float-end text-success">₹${data.after ? data.after.total_value.toLocaleString() : '10,300,000'}</strong>
                                        </div>
                                        <div class="mb-2">
                                            <span class="text-muted">Carrying Cost:</span>
                                            <strong class="float-end text-success">₹${data.after ? data.after.carrying_cost.toLocaleString() : '2,575,000'}</strong>
                                        </div>
                                        <div class="mb-2">
                                            <span class="text-muted">Stockout Rate:</span>
                                            <strong class="float-end text-success">${data.after ? data.after.stockout_rate.toFixed(1) : '1.8'}%</strong>
                                        </div>
                                        <div>
                                            <span class="text-muted">Turnover Ratio:</span>
                                            <strong class="float-end text-success">${data.after ? data.after.turnover_ratio.toFixed(1) : '5.1'}</strong>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <h6 class="mt-4">Key Recommendations:</h6>
                        <div class="list-group">
                            ${data.recommendations ? data.recommendations.map(rec => `
                                <div class="list-group-item">
                                    <div class="d-flex align-items-center">
                                        <i class="fas fa-${rec.icon || 'check'} text-${rec.severity || 'success'} me-3"></i>
                                        <div>
                                            <strong>${rec.title}</strong>
                                            <div class="small text-muted">${rec.description}</div>
                                        </div>
                                    </div>
                                </div>
                            `).join('') : `
                                <div class="list-group-item">
                                    <div class="d-flex align-items-center">
                                        <i class="fas fa-check text-success me-3"></i>
                                        <div>
                                            <strong>Adjust order quantities for 15 products</strong>
                                            <div class="small text-muted">Reduces carrying costs by 15%</div>
                                        </div>
                                    </div>
                                </div>
                                <div class="list-group-item">
                                    <div class="d-flex align-items-center">
                                        <i class="fas fa-check text-success me-3"></i>
                                        <div>
                                            <strong>Update reorder points for critical items</strong>
                                            <div class="small text-muted">Reduces stockout risk by 30%</div>
                                        </div>
                                    </div>
                                </div>
                                <div class="list-group-item">
                                    <div class="d-flex align-items-center">
                                        <i class="fas fa-check text-success me-3"></i>
                                        <div>
                                            <strong>Reduce safety stock for stable demand items</strong>
                                            <div class="small text-muted">Frees up ₹850,000 in working capital</div>
                                        </div>
                                    </div>
                                </div>
                            `}
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        <button type="button" class="btn btn-primary" onclick="applyOptimization()">
                            <i class="fas fa-check me-2"></i>Apply Changes
                        </button>
                        <button type="button" class="btn btn-outline-primary" onclick="exportOptimizationReport()">
                            <i class="fas fa-download me-2"></i>Export Report
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Clean up existing modal if present
    const existingModal = document.getElementById('optimizationResultsModal');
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
    const modal = new bootstrap.Modal(document.getElementById('optimizationResultsModal'));
    modal.show();
    
    // Clean up after modal closes
    document.getElementById('optimizationResultsModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
    });
}

// Apply optimization changes
function applyOptimization() {
    showLoading('Applying optimization changes...');
    
    fetch('/api/apply-optimization', {
        method: 'POST'
    })
    .then(response => response.json())
    .then(data => {
        hideLoading();
        showToast('Optimization changes applied successfully!', 'success');
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('optimizationResultsModal'));
        modal.hide();
        
        // Refresh inventory data
        refreshInventoryData();
    })
    .catch(error => {
        hideLoading();
        showToast('Error applying changes', 'error');
        console.error('Error:', error);
    });
}

// Export optimization report
function exportOptimizationReport() {
    showLoading('Generating optimization report...');
    
    // In production, generate PDF report
    setTimeout(() => {
        hideLoading();
        
        // Create and trigger download
        const reportContent = generateOptimizationReport();
        const blob = new Blob([reportContent], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `inventory-optimization-report-${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        showToast('Optimization report exported', 'success');
    }, 2000);
}

// Generate optimization report content
function generateOptimizationReport() {
    // This would generate a PDF report in production
    // For demo, return sample text
    return `Inventory Optimization Report
Generated: ${new Date().toLocaleDateString()}

EXECUTIVE SUMMARY
• Total savings: ₹1,200,000 annually
• Inventory reduction: 18%
• Stockout risk reduction: 30%
• Turnover improvement: 21%

KEY RECOMMENDATIONS
1. Adjust EOQ for 15 products
2. Update reorder points for critical items
3. Reduce safety stock for stable items
4. Implement ABC analysis review
5. Consolidate suppliers for bulk discounts

DETAILED ANALYSIS
[Report content would be generated here...]`;
}

// Generate reorder list
function generateReorderList() {
    showLoading('Generating reorder list...');
    
    fetch('/api/generate-reorder-list')
        .then(response => response.json())
        .then(data => {
            hideLoading();
            showReorderList(data);
        })
        .catch(error => {
            hideLoading();
            showToast('Error generating reorder list', 'error');
            console.error('Error:', error);
        });
}

// Show reorder list
function showReorderList(data) {
    const modalHtml = `
        <div class="modal fade" id="reorderListModal" tabindex="-1">
            <div class="modal-dialog modal-xl">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Reorder List - ${new Date().toLocaleDateString()}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="alert alert-info">
                            <i class="fas fa-info-circle me-2"></i>
                            <strong>${data.items ? data.items.length : 8} items</strong> need to be reordered. 
                            Total estimated cost: <strong>₹${data.total_cost ? data.total_cost.toLocaleString() : '2,450,000'}</strong>
                        </div>
                        
                        <div class="table-responsive">
                            <table class="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Current Stock</th>
                                        <th>Min Stock</th>
                                        <th>Recommended Qty</th>
                                        <th>Unit Cost</th>
                                        <th>Total Cost</th>
                                        <th>Lead Time</th>
                                        <th>Urgency</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${data.items ? data.items.map(item => `
                                        <tr>
                                            <td><strong>${item.name}</strong><br><small class="text-muted">${item.sku}</small></td>
                                            <td>${item.current_stock}</td>
                                            <td>${item.min_stock}</td>
                                            <td><input type="number" class="form-control form-control-sm" value="${item.recommended_qty}" style="width: 80px;"></td>
                                            <td>₹${item.unit_cost.toLocaleString()}</td>
                                            <td>₹${(item.recommended_qty * item.unit_cost).toLocaleString()}</td>
                                            <td>${item.lead_time} days</td>
                                            <td>
                                                <span class="badge bg-${item.urgency === 'critical' ? 'danger' : item.urgency === 'high' ? 'warning' : 'info'}">
                                                    ${item.urgency}
                                                </span>
                                            </td>
                                            <td>
                                                <button class="btn btn-sm btn-outline-primary" onclick="placeOrder('${item.sku}', ${item.recommended_qty})">
                                                    <i class="fas fa-shopping-cart"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    `).join('') : `
                                        <tr>
                                            <td><strong>Product B</strong><br><small class="text-muted">SKU: PRD-002</small></td>
                                            <td>85</td>
                                            <td>100</td>
                                            <td><input type="number" class="form-control form-control-sm" value="200" style="width: 80px;"></td>
                                            <td>₹1,250</td>
                                            <td>₹250,000</td>
                                            <td>7 days</td>
                                            <td><span class="badge bg-danger">Critical</span></td>
                                            <td>
                                                <button class="btn btn-sm btn-outline-primary">
                                                    <i class="fas fa-shopping-cart"></i>
                                                </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td><strong>Product E</strong><br><small class="text-muted">SKU: PRD-005</small></td>
                                            <td>180</td>
                                            <td>200</td>
                                            <td><input type="number" class="form-control form-control-sm" value="150" style="width: 80px;"></td>
                                            <td>₹850</td>
                                            <td>₹127,500</td>
                                            <td>5 days</td>
                                            <td><span class="badge bg-warning">High</span></td>
                                            <td>
                                                <button class="btn btn-sm btn-outline-primary">
                                                    <i class="fas fa-shopping-cart"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    `}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td colspan="5" class="text-end"><strong>Total:</strong></td>
                                        <td><strong>₹${data.total_cost ? data.total_cost.toLocaleString() : '2,450,000'}</strong></td>
                                        <td colspan="3"></td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        <button type="button" class="btn btn-primary" onclick="placeBulkOrder()">
                            <i class="fas fa-cart-plus me-2"></i>Place Bulk Order
                        </button>
                        <button type="button" class="btn btn-outline-primary" onclick="exportReorderList()">
                            <i class="fas fa-download me-2"></i>Export List
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Clean up existing modal if present
    const existingModal = document.getElementById('reorderListModal');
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
    const modal = new bootstrap.Modal(document.getElementById('reorderListModal'));
    modal.show();
    
    // Clean up after modal closes
    document.getElementById('reorderListModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
    });
}

// Place order for a specific product
function placeOrder(sku, quantity) {
    showLoading(`Placing order for ${sku}...`);
    
    // In production, make API call
    setTimeout(() => {
        hideLoading();
        showToast(`Order placed for ${quantity} units of ${sku}`, 'success');
    }, 1000);
}

// Place bulk order
function placeBulkOrder() {
    showLoading('Placing bulk order...');
    
    // Collect quantities from input fields
    const quantities = {};
    document.querySelectorAll('#reorderListModal input[type="number"]').forEach(input => {
        const sku = input.closest('tr').querySelector('small').textContent.replace('SKU: ', '');
        quantities[sku] = parseInt(input.value);
    });
    
    // In production, make API call
    setTimeout(() => {
        hideLoading();
        showToast('Bulk order placed successfully!', 'success');
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('reorderListModal'));
        modal.hide();
    }, 1500);
}

// Export reorder list
function exportReorderList() {
    // Generate CSV from table
    const table = document.querySelector('#reorderListModal table');
    const rows = table.querySelectorAll('tr');
    const csvRows = [];
    
    // Headers
    const headers = [];
    table.querySelectorAll('th').forEach(th => {
        headers.push(th.textContent.trim());
    });
    csvRows.push(headers.join(','));
    
    // Data rows
    rows.forEach((row, index) => {
        if (index === 0) return; // Skip header row
        
        const cells = row.querySelectorAll('td');
        const rowData = [];
        
        cells.forEach((cell, cellIndex) => {
            if (cellIndex === 3) { // Quantity input
                const input = cell.querySelector('input');
                rowData.push(input ? input.value : '');
            } else if (cellIndex === 8) { // Skip action column
                return;
            } else {
                rowData.push(cell.textContent.trim().replace(/,/g, ''));
            }
        });
        
        csvRows.push(rowData.join(','));
    });
    
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reorder-list-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showToast('Reorder list exported', 'success');
}

// Run ABC analysis
function runABCAnalysis() {
    showLoading('Running ABC analysis...');
    
    fetch('/api/run-abc-analysis')
        .then(response => response.json())
        .then(data => {
            hideLoading();
            updateABCAnalysis(data);
            showToast('ABC analysis updated', 'success');
        })
        .catch(error => {
            hideLoading();
            showToast('Error running ABC analysis', 'error');
            console.error('Error:', error);
        });
}

// Update ABC analysis display
function updateABCAnalysis(data) {
    // Update ABC chart
    if (abcChart && data.categories) {
        abcChart.data.datasets[0].data = [
            data.categories.A.percentage,
            data.categories.B.percentage,
            data.categories.C.percentage
        ];
        abcChart.update();
    }
    
    // Update ABC cards
    const updateABCCard = (category, data) => {
        const card = document.querySelector(`.abc-${category.toLowerCase()}`);
        if (card) {
            const valueElement = card.querySelector('.abc-value');
            const labelElement = card.querySelector('.abc-label');
            const listElement = card.querySelector('.abc-list');
            
            if (valueElement) {
                valueElement.textContent = `₹${data.value.toLocaleString()}`;
            }
            if (labelElement) {
                labelElement.textContent = `${data.percentage}% of total value`;
            }
            if (listElement && data.items) {
                listElement.innerHTML = data.items.slice(0, 3).map(item => 
                    `<li>${item.name} (₹${item.value.toLocaleString()})</li>`
                ).join('');
            }
        }
    };
    
    if (data.categories) {
        updateABCCard('A', data.categories.A);
        updateABCCard('B', data.categories.B);
        updateABCCard('C', data.categories.C);
    }
}

// Check slow-moving items
function checkSlowMoving() {
    showLoading('Analyzing slow-moving items...');
    
    fetch('/api/slow-moving-items')
        .then(response => response.json())
        .then(data => {
            hideLoading();
            showSlowMovingItems(data);
        })
        .catch(error => {
            hideLoading();
            showToast('Error analyzing slow-moving items', 'error');
            console.error('Error:', error);
        });
}

// Show slow-moving items
function showSlowMovingItems(data) {
    const modalHtml = `
        <div class="modal fade" id="slowMovingModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Slow-Moving Items Analysis</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="alert alert-warning">
                            <i class="fas fa-exclamation-triangle me-2"></i>
                            <strong>${data.items ? data.items.length : 5} slow-moving items</strong> identified.
                            Total value tied up: <strong>₹${data.total_value ? data.total_value.toLocaleString() : '3,200,000'}</strong>
                        </div>
                        
                        <div class="table-responsive">
                            <table class="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Current Stock</th>
                                        <th>Days in Stock</th>
                                        <th>Turnover Rate</th>
                                        <th>Current Value</th>
                                        <th>Recommendation</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${data.items ? data.items.map(item => `
                                        <tr>
                                            <td><strong>${item.name}</strong><br><small class="text-muted">${item.sku}</small></td>
                                            <td>${item.current_stock}</td>
                                            <td>${item.days_in_stock}</td>
                                            <td>${item.turnover_rate.toFixed(1)}</td>
                                            <td>₹${item.value.toLocaleString()}</td>
                                            <td>
                                                <span class="badge bg-${item.recommendation === 'discount' ? 'warning' : 'info'}">
                                                    ${item.recommendation}
                                                </span>
                                            </td>
                                            <td>
                                                <button class="btn btn-sm btn-outline-${item.recommendation === 'discount' ? 'warning' : 'info'}">
                                                    ${item.recommendation === 'discount' ? 'Create Promotion' : 'Bundle Offer'}
                                                </button>
                                            </td>
                                        </tr>
                                    `).join('') : `
                                        <tr>
                                            <td><strong>Product C</strong><br><small class="text-muted">SKU: PRD-003</small></td>
                                            <td>1200</td>
                                            <td>45</td>
                                            <td>0.8</td>
                                            <td>₹960,000</td>
                                            <td><span class="badge bg-warning">Discount</span></td>
                                            <td><button class="btn btn-sm btn-outline-warning">Create Promotion</button></td>
                                        </tr>
                                        <tr>
                                            <td><strong>Product F</strong><br><small class="text-muted">SKU: PRD-006</small></td>
                                            <td>750</td>
                                            <td>60</td>
                                            <td>0.5</td>
                                            <td>₹525,000</td>
                                            <td><span class="badge bg-info">Bundle</span></td>
                                            <td><button class="btn btn-sm btn-outline-info">Bundle Offer</button></td>
                                        </tr>
                                    `}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        <button type="button" class="btn btn-warning" onclick="createBulkPromotion()">
                            <i class="fas fa-tag me-2"></i>Create Bulk Promotions
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Clean up existing modal if present
    const existingModal = document.getElementById('slowMovingModal');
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
    const modal = new bootstrap.Modal(document.getElementById('slowMovingModal'));
    modal.show();
    
    // Clean up after modal closes
    document.getElementById('slowMovingModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
    });
}

// Create bulk promotion for slow-moving items
function createBulkPromotion() {
    showLoading('Creating bulk promotions...');
    
    // In production, make API call
    setTimeout(() => {
        hideLoading();
        showToast('Bulk promotions created successfully!', 'success');
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('slowMovingModal'));
        modal.hide();
    }, 1500);
}

// Calculate safety stock
function calculateSafetyStock() {
    showLoading('Calculating safety stock...');
    
    fetch('/api/calculate-safety-stock')
        .then(response => response.json())
        .then(data => {
            hideLoading();
            showSafetyStockResults(data);
        })
        .catch(error => {
            hideLoading();
            showToast('Error calculating safety stock', 'error');
            console.error('Error:', error);
        });
}

// Show safety stock results
function showSafetyStockResults(data) {
    const modalHtml = `
        <div class="modal fade" id="safetyStockModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Safety Stock Calculation</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="alert alert-info">
                            <i class="fas fa-shield-alt me-2"></i>
                            Safety stock calculated for <strong>${data.items ? data.items.length : 8} products</strong>
                            with <strong>${data.service_level || 95}%</strong> service level
                        </div>
                        
                        <div class="table-responsive">
                            <table class="table table-sm">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Current SS</th>
                                        <th>Recommended SS</th>
                                        <th>Change</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${data.items ? data.items.map(item => `
                                        <tr>
                                            <td><small>${item.name}</small></td>
                                            <td>${item.current_ss}</td>
                                            <td>${item.recommended_ss}</td>
                                            <td>
                                                <span class="badge bg-${item.change > 0 ? 'success' : 'danger'}">
                                                    ${item.change > 0 ? '+' : ''}${item.change}
                                                </span>
                                            </td>
                                        </tr>
                                    `).join('') : `
                                        <tr>
                                            <td><small>Product A</small></td>
                                            <td>50</td>
                                            <td>65</td>
                                            <td><span class="badge bg-success">+15</span></td>
                                        </tr>
                                        <tr>
                                            <td><small>Product B</small></td>
                                            <td>30</td>
                                            <td>45</td>
                                            <td><span class="badge bg-success">+15</span></td>
                                        </tr>
                                    `}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td><strong>Total Impact:</strong></td>
                                        <td colspan="2"></td>
                                        <td>
                                            <strong class="${data.total_change > 0 ? 'text-success' : 'text-danger'}">
                                                ${data.total_change > 0 ? '+' : ''}${data.total_change || '+120'} units
                                            </strong>
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                        
                        <div class="mt-3">
                            <h6>Recommendations:</h6>
                            <ul class="small">
                                <li>Increase safety stock for high-variability items</li>
                                <li>Reduce safety stock for stable demand items</li>
                                <li>Review lead time variability with suppliers</li>
                                <li>Consider pooling safety stock for similar items</li>
                            </ul>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        <button type="button" class="btn btn-primary" onclick="applySafetyStock()">
                            <i class="fas fa-check me-2"></i>Apply Changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Clean up existing modal if present
    const existingModal = document.getElementById('safetyStockModal');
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
    const modal = new bootstrap.Modal(document.getElementById('safetyStockModal'));
    modal.show();
    
    // Clean up after modal closes
    document.getElementById('safetyStockModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
    });
}

// Apply safety stock changes
function applySafetyStock() {
    showLoading('Applying safety stock changes...');
    
    // In production, make API call
    setTimeout(() => {
        hideLoading();
        showToast('Safety stock updated successfully!', 'success');
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('safetyStockModal'));
        modal.hide();
        
        // Refresh inventory data
        refreshInventoryData();
    }, 1000);
}

// Refresh inventory data
function refreshInventoryData() {
    showLoading('Refreshing inventory data...');
    
    // Refresh all charts and data
    Promise.all([
        fetch('/api/inventory-data').then(r => r.json()),
        fetch('/api/inventory-metrics').then(r => r.json())
    ])
    .then(([chartData, metrics]) => {
        hideLoading();
        
        // Update chart
        if (inventoryChart) {
            inventoryChart.data.datasets[0].data = chartData.current;
            inventoryChart.data.datasets[1].data = chartData.optimal;
            inventoryChart.update();
        }
        
        // Update metrics
        updateInventoryMetrics(metrics);
        
        showToast('Inventory data refreshed', 'success');
    })
    .catch(error => {
        hideLoading();
        showToast('Error refreshing data', 'error');
        console.error('Error:', error);
    });
}

// Update inventory metrics
function updateInventoryMetrics(metrics) {
    // Update KPI cards
    const kpiCards = {
        'totalValue': '₹' + (metrics.total_value || '12.5M'),
        'turnoverRatio': metrics.turnover_ratio || '4.2',
        'stockoutRate': (metrics.stockout_rate || '2.3') + '%',
        'carryingCost': '₹' + (metrics.carrying_cost || '3.1M')
    };
    
    Object.entries(kpiCards).forEach(([id, value]) => {
        const element = document.querySelector(`[data-metric="${id}"]`);
        if (element) {
            element.textContent = value;
        }
    });
    
    // Update status indicators
    if (metrics.status_distribution) {
        const statusItems = document.querySelectorAll('.status-fill');
        if (statusItems.length >= 4) {
            statusItems[0].style.width = metrics.status_distribution.optimal + '%';
            statusItems[1].style.width = metrics.status_distribution.low + '%';
            statusItems[2].style.width = metrics.status_distribution.critical + '%';
            statusItems[3].style.width = metrics.status_distribution.overstock + '%';
        }
    }
}

// Export inventory data
function exportInventoryData() {
    showToast('Exporting inventory data...', 'info');
    
    setTimeout(() => {
        try {
            // Helper to get data from table
            const table = document.getElementById('inventoryTable');
            if(!table) throw new Error("Inventory table not found");
            
            const rows = Array.from(table.querySelectorAll('tbody tr'));
            const data = rows.map(row => {
               const cells = row.querySelectorAll('td');
               // Parsing logic depends on table structure, assuming standard layout from before:
               // SKU, Product Name, Category, Stock Level, Status, Predicted Demand, Last Restock, Actions
               return {
                   SKU: cells[0]?.innerText.trim(),
                   Product: cells[1]?.querySelector('.fw-bold')?.innerText.trim() || cells[1]?.innerText.trim(),
                   Category: cells[2]?.innerText.trim(),
                   Stock: cells[3]?.innerText.trim().split('\n')[0], // Remove 'units' substring if split
                   Status: cells[4]?.innerText.trim(),
                   Predicted: cells[5]?.innerText.trim()
               };
            });
            
            // Convert to CSV
            const headers = Object.keys(data[0]);
            const csvContent = [
                headers.join(','), 
                ...data.map(row => headers.map(fieldName => {
                    let cell = row[fieldName] || "";
                    return `"${cell.replace(/"/g, '""')}"`;
                }).join(','))
            ].join('\n');
            
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement("a");
            if (link.download !== undefined) {
                const url = URL.createObjectURL(blob);
                link.setAttribute("href", url);
                link.setAttribute("download", `inventory_export_${new Date().toISOString().slice(0,10)}.csv`);
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
            
            showToast('Inventory data exported successfully', 'success');
        } catch (e) {
            console.error(e);
            showToast("Export failed: " + e.message, "error");
        }
    }, 1000);
}

// AI Recommendation Actions
function reorderNow(product) {
    if(confirm(`Create instant reorder for ${product}?`)) {
        showLoading(`Processing reorder for ${product}...`);
        setTimeout(() => {
            hideLoading();
            showToast(`Reorder placed successfully for ${product}`, 'success');
        }, 1500);
    }
}

function viewPromotions(product) {
    // Determine product ID or type based on name for validation (mock logic)
    const modalHtml = `
        <div class="modal fade" id="promoModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Promotional Options: ${product}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <p>Recommended strategies to clear overstock:</p>
                        <div class="list-group">
                            <button class="list-group-item list-group-item-action" onclick="applyPromoStrategy('discount_20')">
                                <i class="fas fa-tag me-2 text-primary"></i> 20% Bulk Discount
                            </button>
                            <button class="list-group-item list-group-item-action" onclick="applyPromoStrategy('bundle')">
                                <i class="fas fa-box-open me-2 text-success"></i> Bundle with Product A
                            </button>
                            <button class="list-group-item list-group-item-action" onclick="applyPromoStrategy('return')">
                                <i class="fas fa-undo me-2 text-warning"></i> Return to Supplier (Restocking Fee: 5%)
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    // Clean up existing modal if present
    const existingModal = document.getElementById('promoModal');
    if (existingModal) {
        const instance = bootstrap.Modal.getInstance(existingModal);
        if (instance) {
            instance.dispose();
        }
        existingModal.remove();
    }

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    const modal = new bootstrap.Modal(document.getElementById('promoModal'));
    modal.show();
    
    document.getElementById('promoModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
    });
}

function optimizeShipping(product) {
    showLoading(`Optimizing shipping for ${product}...`);
    setTimeout(() => {
        hideLoading();
        showToast(`Shipping optimization applied for ${product}. Saved 15%.`, 'success');
    }, 1500);
}

function applyEOQ(product) {
    if(confirm(`Update ordering settings for ${product} based on new EOQ calculation?`)) {
        showLoading('Updating ERP parameters...');
        setTimeout(() => {
            hideLoading();
            showToast(`EOQ Updated for ${product}. New Order Qty: 450 units`, 'success');
        }, 1000);
    }
}

function applyPromoStrategy(strategy) {
    const modalEl = document.getElementById('promoModal');
    if (modalEl) {
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
    }
    showToast(`Promotion strategy '${strategy}' applied.`, 'success');
}

function reorderNow(product) {
    // Check if modal already exists
    if(document.getElementById('reorderConfirmModal')) return;

    const modalHtml = `
        <div class="modal fade" id="reorderConfirmModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Confirm Expedited Order</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <p>Place immediate expedited order for <strong>${product}</strong>?</p>
                        <div class="alert alert-warning">
                            <small><i class="fas fa-bolt me-1"></i> Expedited shipping charges will apply.</small>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-danger" onclick="executeReorder('${product}')">Place Order</button>
                    </div>
                </div>
            </div>
        </div>`;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    const modal = new bootstrap.Modal(document.getElementById('reorderConfirmModal'));
    modal.show();
    
    document.getElementById('reorderConfirmModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
    });
}

function executeReorder(product) {
    const el = document.getElementById('reorderConfirmModal');
    const modal = bootstrap.Modal.getInstance(el);
    modal.hide();
    
    showLoading('Processing Order...');
    setTimeout(() => {
        hideLoading();
        showToast(`Order #PO-${Math.floor(Math.random()*10000)} created for ${product}`, 'success');
    }, 1500);
}

function cleanupModal(id) {
    const el = document.getElementById(id);
    if(el) {
        const instance = bootstrap.Modal.getInstance(el);
        if(instance) instance.dispose();
        el.remove();
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeInventoryChart();
    
    // Set up event listeners
    document.getElementById('runOptimization')?.addEventListener('click', runInventoryOptimization);
    document.getElementById('generateReorder')?.addEventListener('click', generateReorderList);
    document.getElementById('runABC')?.addEventListener('click', runABCAnalysis);
    document.getElementById('checkSlowMoving')?.addEventListener('click', checkSlowMoving);
    document.getElementById('safetyStockCalc')?.addEventListener('click', calculateSafetyStock);
    document.getElementById('refreshInventory')?.addEventListener('click', refreshInventoryData);
    document.getElementById('exportInventory')?.addEventListener('click', exportInventoryData);
    
    // Auto-refresh every 10 minutes
    setInterval(() => {
        if (document.visibilityState === 'visible') {
            refreshInventoryData();
        }
    }, 600000);
});