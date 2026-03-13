// Main JavaScript for AI Supply Chain Optimization System

document.addEventListener('DOMContentLoaded', function() {
    // Initialize tooltips
    var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Initialize popovers
    var popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
    var popoverList = popoverTriggerList.map(function (popoverTriggerEl) {
        return new bootstrap.Popover(popoverTriggerEl);
    });

    // Sidebar toggle for mobile
    const sidebarToggle = document.getElementById('sidebarToggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function() {
            document.getElementById('sidebar').classList.toggle('show');
        });
    }

    // Auto-dismiss alerts after 5 seconds
    setTimeout(() => {
        const alerts = document.querySelectorAll('.alert:not(.alert-permanent)');
        alerts.forEach(alert => {
            const bsAlert = new bootstrap.Alert(alert);
            bsAlert.close();
        });
    }, 5000);

    // Form validation
    const forms = document.querySelectorAll('.needs-validation');
    Array.from(forms).forEach(form => {
        form.addEventListener('submit', event => {
            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }
            form.classList.add('was-validated');
        }, false);
    });

    // Real-time updates for dashboard
    if (window.location.pathname === '/dashboard') {
        startDashboardUpdates();
    }

    // Initialize theme
    initializeTheme();
});

// ====== Theme Management ======
function initializeTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme') || 'light';
    
    document.body.setAttribute('data-theme', savedTheme);
    
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            const currentTheme = document.body.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            
            document.body.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            
            // Update icon
            const icon = this.querySelector('i');
            if (newTheme === 'dark') {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            } else {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            }
            
            showToast(`Switched to ${newTheme} theme`, 'success');
        });
    }
}

// ====== Dashboard Updates ======
function startDashboardUpdates() {
    // Update dashboard every 30 seconds
    setInterval(fetchDashboardUpdates, 30000);
}

function fetchDashboardUpdates() {
    fetch('/api/dashboard-updates')
        .then(response => response.json())
        .then(data => {
            updateDashboardMetrics(data);
        })
        .catch(error => {
            console.error('Error fetching dashboard updates:', error);
        });
}

function updateDashboardMetrics(data) {
    // Update metric cards
    if (data.inventory_turnover) {
        updateMetricCard('inventoryTurnover', data.inventory_turnover);
    }
    
    if (data.forecast_accuracy) {
        updateMetricCard('forecastAccuracy', data.forecast_accuracy);
    }
    
    if (data.alerts) {
        updateAlertsTable(data.alerts);
    }
}

function updateMetricCard(cardId, value) {
    const card = document.getElementById(cardId);
    if (card) {
        const valueElement = card.querySelector('.metric-value');
        if (valueElement) {
            const oldValue = parseFloat(valueElement.textContent);
            const newValue = parseFloat(value);
            
            // Animate value change
            animateValueChange(valueElement, oldValue, newValue);
            
            // Update trend indicator
            const trendElement = card.querySelector('.trend-indicator');
            if (trendElement) {
                const diff = newValue - oldValue;
                if (diff > 0) {
                    trendElement.innerHTML = `<i class="fas fa-arrow-up"></i> ${Math.abs(diff).toFixed(1)}`;
                    trendElement.className = 'trend-indicator text-success';
                } else if (diff < 0) {
                    trendElement.innerHTML = `<i class="fas fa-arrow-down"></i> ${Math.abs(diff).toFixed(1)}`;
                    trendElement.className = 'trend-indicator text-danger';
                } else {
                    trendElement.innerHTML = `<i class="fas fa-minus"></i> 0`;
                    trendElement.className = 'trend-indicator text-muted';
                }
            }
        }
    }
}

function animateValueChange(element, start, end) {
    const duration = 1000; // 1 second
    const steps = 60;
    const increment = (end - start) / steps;
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = current.toFixed(1);
    }, duration / steps);
}

// ====== Toast Notifications ======
function showToast(message, type = 'info') {
    const toastContainer = document.querySelector('.toast-container') || createToastContainer();
    
    const toastId = 'toast-' + Date.now();
    const toastHtml = `
        <div id="${toastId}" class="toast toast-${type}" role="alert">
            <div class="toast-header">
                <strong class="me-auto">
                    <i class="fas fa-${getToastIcon(type)} me-2"></i>
                    ${getToastTitle(type)}
                </strong>
                <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
            </div>
            <div class="toast-body">
                ${message}
            </div>
        </div>
    `;
    
    toastContainer.insertAdjacentHTML('beforeend', toastHtml);
    
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement, {
        delay: 5000
    });
    
    toast.show();
    
    // Remove toast after it's hidden
    toastElement.addEventListener('hidden.bs.toast', function () {
        this.remove();
    });
}

function createToastContainer() {
    const container = document.createElement('div');
    container.className = 'toast-container position-fixed top-0 end-0 p-3';
    document.body.appendChild(container);
    return container;
}

function getToastIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}

function getToastTitle(type) {
    const titles = {
        'success': 'Success',
        'error': 'Error',
        'warning': 'Warning',
        'info': 'Info'
    };
    return titles[type] || 'Notification';
}

// ====== API Request Handler ======
async function makeRequest(url, method = 'GET', data = null) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
        }
    };
    
    if (data) {
        options.body = JSON.stringify(data);
    }
    
    try {
        const response = await fetch(url, options);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Request failed:', error);
        showToast('Request failed. Please try again.', 'error');
        throw error;
    }
}

// ====== Data Export ======
function exportData(data, filename, type = 'text/csv') {
    let content;
    
    if (type === 'text/csv') {
        content = convertToCSV(data);
    } else {
        content = JSON.stringify(data, null, 2);
    }
    
    const blob = new Blob([content], { type: type });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showToast('Export completed successfully', 'success');
}

function convertToCSV(data) {
    if (!data || data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvRows = [
        headers.join(','),
        ...data.map(row => headers.map(header => {
            const cell = row[header];
            return typeof cell === 'string' && cell.includes(',') ? `"${cell}"` : cell;
        }).join(','))
    ];
    
    return csvRows.join('\n');
}

// ====== Real-time Data Streaming ======
function setupWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = function() {
        console.log('WebSocket connection established');
        showToast('Connected to real-time updates', 'success');
    };
    
    ws.onmessage = function(event) {
        const data = JSON.parse(event.data);
        handleWebSocketMessage(data);
    };
    
    ws.onclose = function() {
        console.log('WebSocket connection closed');
        showToast('Disconnected from real-time updates', 'warning');
        
        // Attempt to reconnect after 5 seconds
        setTimeout(setupWebSocket, 5000);
    };
    
    ws.onerror = function(error) {
        console.error('WebSocket error:', error);
    };
    
    return ws;
}

function handleWebSocketMessage(data) {
    switch (data.type) {
        case 'alert':
            handleNewAlert(data.payload);
            break;
        case 'metric_update':
            updateDashboardMetrics(data.payload);
            break;
        case 'inventory_update':
            updateInventoryDisplay(data.payload);
            break;
        default:
            console.log('Unknown message type:', data.type);
    }
}

// ====== Utility Functions ======
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ====== Initialize WebSocket if on dashboard ======
// WebSocket is currently disabled as backend support is not installed
/*
if (window.location.pathname === '/dashboard') {
    const ws = setupWebSocket();
    
    // Clean up WebSocket on page unload
    window.addEventListener('beforeunload', () => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.close();
        }
    });
}
*/
// Global Loading Indicator Functions
function showLoading(message = 'Loading...') {
    // Check if overlay already exists
    let overlay = document.getElementById('loading-overlay');
    
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'loading-overlay';
        overlay.className = 'loading-overlay';
        overlay.innerHTML = `
            <div class="loading-spinner"></div>
            <div class="loading-text">${message}</div>
        `;
        document.body.appendChild(overlay);
    } else {
        const textEl = overlay.querySelector('.loading-text');
        if (textEl) textEl.textContent = message;
    }
    
    overlay.style.display = 'flex';
}

function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.style.display = 'none';
    }
}

