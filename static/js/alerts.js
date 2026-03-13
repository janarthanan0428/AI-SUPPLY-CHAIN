// Alerts Management

function takeAction(element) {
    const alertItem = element.closest('.alert-item');
    const type = alertItem.dataset.type;
    const severity = alertItem.dataset.severity;
    const title = alertItem.querySelector('.alert-title').innerText.trim();
    
    // Simulate action
    if(confirm(`Take immediate action for "${title}"?\nThis will trigger automated resolution protocols.`)) {
        alert("Action Initiated: Resolution protocols have been activated.");
    }
}

function acknowledgeAlert(element) {
    const alertItem = element.closest('.alert-item');
    // Change style to indicate acknowledgement
    alertItem.style.opacity = "0.7";
    element.innerHTML = '<i class="fas fa-check-double"></i> Acknowledged';
    element.disabled = true;
    showToast("Alert acknowledged successfully.", "success");
}

function resolveAlert(element) {
    const alertItem = element.closest('.alert-item');
    
    if(confirm("Mark this alert as resolved?")) {
        alertItem.classList.remove('critical', 'high', 'medium', 'low');
        alertItem.classList.add('resolved');
        const badge = alertItem.querySelector('.alert-type-badge');
        badge.classList.add('bg-success');
        badge.innerText = "Resolved";
        
        // Remove action buttons
        const actions = alertItem.querySelector('.alert-actions');
        if(actions) actions.style.display = 'none';
        
        showToast("Alert marked as resolved.", "success");
    }
}

function viewDetails(element) {
    const alertItem = element.closest('.alert-item');
    const title = alertItem.querySelector('.alert-title').innerHTML;
    const body = alertItem.querySelector('.alert-body').innerHTML;
    
    // Populate modal
    const modalBody = document.querySelector('#alertDetailsModal .modal-body');
    modalBody.innerHTML = `
        <div class="p-3">
            <h4>${title}</h4>
            <hr>
            ${body}
            <div class="mt-3 p-3 bg-light rounded">
                <h6><i class="fas fa-robot me-2"></i>AI Analysis</h6>
                <p>This pattern has been observed 3 times in the last month. Recommended long-term fix: Review supplier contracts.</p>
            </div>
        </div>
    `;
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('alertDetailsModal'));
    modal.show();
}

function showToast(message, type = 'info') {
    // Simple alert for now, can be upgraded to bootstrap toasts
    console.log(`[${type.toUpperCase()}] ${message}`);
}

function filterAlerts(criteria) {
    const alerts = document.querySelectorAll('.alert-item');
    
    alerts.forEach(alert => {
        const type = alert.dataset.type;
        const severity = alert.dataset.severity;
        const status = alert.dataset.status;
        
        let shouldShow = false;
        
        if (criteria === 'all') {
            shouldShow = true;
        } else if (criteria === 'unresolved') {
             // Check if it's NOT resolved. Some might not have data-status="unresolved" explicitly but class "resolved"
             // My alerts have data-status attribute.
             if(status === 'unresolved') shouldShow = true;
        } else if (criteria === severity) {
            shouldShow = true;
        } else if (criteria === type) {
            shouldShow = true;
        }
        
        alert.style.display = shouldShow ? 'block' : 'none';
    });
    
    showToast(`Filter applied: ${criteria}`);
}

// Quick Actions Implementation
function acknowledgeAll() {
    if(confirm("Are you sure you want to acknowledge ALL active alerts?")) {
        const activeAlerts = document.querySelectorAll('.alert-item:not(.resolved)');
        let count = 0;
        activeAlerts.forEach(alert => {
             const btn = alert.querySelector('.alert-actions button');
             if(btn && !btn.disabled && !alert.classList.contains('resolved')) {
                 acknowledgeAlert(btn);
                 count++;
             }
        });
        if(count > 0) {
            showToast(`${count} alerts acknowledged.`, "success");
        } else {
            showToast("No active alerts to acknowledge.", "info");
        }
    }
}

function runPreventiveScan() {
    // Find the button if clicked, or just show global toast
    showToast("Initiating system-wide preventive scan...", "info");
    
    // Show loading state on button if possible
    const btn = document.querySelector('button[onclick="runPreventiveScan()"]');
    if(btn) {
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-satellite-dish fa-spin me-2"></i>Scanning...';
        btn.disabled = true;
        
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.disabled = false;
            showToast("Scan complete. No immediate threats detected.", "success");
        }, 2500);
    }
}

function generateAlertReport() {
    if (typeof window.jspdf === 'undefined') {
        showToast("Error: Reporting module not loaded.", "error");
        return;
    }
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.text("System Alerts Report", 20, 20);
    
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 30);
    
    doc.setFontSize(14);
    doc.text("Active Critical Alerts", 20, 45);
    
    let yPos = 55;
    const alerts = document.querySelectorAll('.alert-item[data-severity="critical"]:not(.resolved)');
    
    if(alerts.length === 0) {
        doc.setFontSize(12);
        doc.text("No active critical alerts.", 25, yPos);
        yPos += 10;
    } else {
        doc.setFontSize(10);
        alerts.forEach(alert => {
            const title = alert.querySelector('.alert-title').innerText.trim();
            doc.text(`- ${title}`, 25, yPos);
            yPos += 7;
        });
    }
    
    doc.save("alert_report.pdf");
    showToast("Report generated successfully.", "success");
}

function configureAlerts() {
    const configHtml = `
    <div class="modal fade" id="configModal" tabindex="-1">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Alert Configurations</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <form>
                        <div class="mb-3">
                            <label class="form-label">Email Notifications</label>
                            <select class="form-select">
                                <option>Critical Only</option>
                                <option>All Alerts</option>
                                <option>None</option>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Auto-Acknowledge Low Severity</label>
                            <div class="form-check form-switch">
                                <input class="form-check-input" type="checkbox" checked>
                            </div>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-primary" onclick="saveAlertConfig()">Save Changes</button>
                </div>
            </div>
        </div>
    </div>`;
    
    // Remove existing modal if any
    const existing = document.getElementById('configModal');
    if (existing) {
        const instance = bootstrap.Modal.getInstance(existing);
        if (instance) {
            instance.dispose();
        }
        existing.remove();
    }
    
    document.body.insertAdjacentHTML('beforeend', configHtml);
    const modal = new bootstrap.Modal(document.getElementById('configModal'));
    modal.show();
}

function saveAlertConfig() {
    const modalEl = document.getElementById('configModal');
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal.hide();
    showToast("Alert configuration saved.", "success");
}

function loadMoreAlerts() {
    const btn = document.querySelector('button[onclick="loadMoreAlerts()"]');
    if(!btn) return;
    
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Loading...';
    btn.disabled = true;
    
    setTimeout(() => {
        // Simulate new alerts
        const feed = document.getElementById('alertFeed');
        
        const historicalAlert = `
            <div class="alert-item resolved" data-type="inventory" data-severity="low" data-status="resolved">
                <div class="alert-header">
                    <div class="alert-type">
                        <span class="alert-type-badge inventory">Inventory</span>
                        <span class="alert-time">2 days ago</span>
                    </div>
                    <div class="alert-status">
                        <span class="badge bg-success">Resolved</span>
                    </div>
                </div>
                <div class="alert-body">
                    <h5 class="alert-title">
                        <i class="fas fa-check-circle me-2 text-success"></i>
                        Restock Completed - Zone B
                    </h5>
                    <p class="alert-description">
                        Zone B reached optimal capacity levels following scheduled restock.
                    </p>
                </div>
            </div>`;
            
        feed.insertAdjacentHTML('beforeend', historicalAlert);
        
        btn.innerHTML = originalText;
        btn.disabled = false;
        showToast("Historical alerts loaded");
    }, 1000);
}

// Initialize listeners
document.addEventListener('DOMContentLoaded', function() {
    // Refresh Button
    const refreshBtn = document.getElementById('refreshAlerts');
    if(refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            const originalHtml = this.innerHTML;
            this.innerHTML = '<i class="fas fa-sync-alt fa-spin"></i> Refreshing';
            this.disabled = true;
            
            setTimeout(() => {
                this.innerHTML = originalHtml;
                this.disabled = false;
                showToast("Alerts refreshed successfully", "success");
            }, 800);
        });
    }
    
    // Export Button
    const exportBtn = document.getElementById('exportAlerts');
    if(exportBtn) {
        exportBtn.addEventListener('click', function() {
           generateAlertReport(); 
        });
    }
});
