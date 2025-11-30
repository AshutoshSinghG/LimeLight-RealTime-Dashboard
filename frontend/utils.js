
// Circular buffer for efficient data management
class CircularBuffer {
    constructor(maxSize) {
        this.maxSize = maxSize;
        this.buffer = [];
    }

    push(item) {
        this.buffer.push(item);
        if (this.buffer.length > this.maxSize) {
            this.buffer.shift();
        }
    }

    getAll() {
        return this.buffer;
    }

    clear() {
        this.buffer = [];
    }

    size() {
        return this.buffer.length;
    }

    isEmpty() {
        return this.buffer.length === 0;
    }
}

// Time formatting utilities
const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { hour12: false });
};

const formatTimestamp = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
};

const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

// Number formatting utilities
const formatNumber = (num, decimals = 2) => {
    if (num === null || num === undefined || isNaN(num)) return '--';
    return Number(num).toFixed(decimals);
};

const formatPercentage = (num, decimals = 1) => {
    if (num === null || num === undefined || isNaN(num)) return '--';
    return `${Number(num).toFixed(decimals)}%`;
};

const formatKPI = (value, unit = '', decimals = 2) => {
    if (value === null || value === undefined || isNaN(value)) return '--';
    return `${Number(value).toFixed(decimals)}${unit}`;
};

// State color mapping
const getStateColor = (state) => {
    const colors = {
        'RUN': '#10b981',
        'IDLE': '#f59e0b',
        'OFF': '#6b7280'
    };
    return colors[state] || '#6b7280';
};

// Severity color mapping
const getSeverityColor = (severity) => {
    const colors = {
        'info': '#00d4ff',
        'warning': '#f59e0b',
        'danger': '#ef4444'
    };
    return colors[severity] || '#00d4ff';
};

// CSV Export Generator
const exportToCSV = (data, filename = 'dashboard-data.csv') => {
    if (!data || data.length === 0) {
        console.warn('No data to export');
        return;
    }

    // Get all unique keys from the first object
    const headers = Object.keys(data[0]);

    // Create CSV content
    let csvContent = headers.join(',') + '\n';

    data.forEach(row => {
        const values = headers.map(header => {
            const value = row[header];
            // Handle values with commas or quotes
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                return `"${value.replace(/"/g, '""')}"`;
            }
            return value;
        });
        csvContent += values.join(',') + '\n';
    });

    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
};

// Calculate time difference in seconds
const getTimeDiff = (timestamp1, timestamp2) => {
    const date1 = new Date(timestamp1);
    const date2 = new Date(timestamp2);
    return Math.abs(date2 - date1) / 1000;
};

// Parse ISO timestamp to Date object
const parseTimestamp = (isoString) => {
    return new Date(isoString);
};

// Calculate rolling window based on timestamp
const getWindowData = (dataBuffer, windowMinutes = 15) => {
    if (dataBuffer.length === 0) return [];

    const latest = dataBuffer[dataBuffer.length - 1];
    const latestTime = new Date(latest.ts);
    const windowStart = new Date(latestTime - windowMinutes * 60 * 1000);

    return dataBuffer.filter(item => {
        const itemTime = new Date(item.ts);
        return itemTime >= windowStart;
    });
};

// Debounce function for performance
const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// Throttle function for performance
const throttle = (func, limit) => {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};

// Calculate average of array
const average = (arr) => {
    if (!arr || arr.length === 0) return 0;
    return arr.reduce((sum, val) => sum + val, 0) / arr.length;
};

// Calculate min of array
const min = (arr) => {
    if (!arr || arr.length === 0) return null;
    return Math.min(...arr);
};

// Calculate max of array
const max = (arr) => {
    if (!arr || arr.length === 0) return null;
    return Math.max(...arr);
};

// UI Helper: Update text content safely
const updateText = (elementId, text) => {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = text;
    }
};

// UI Helper: Toggle class
const toggleClass = (elementId, className, condition) => {
    const element = document.getElementById(elementId);
    if (element) {
        if (condition) {
            element.classList.add(className);
        } else {
            element.classList.remove(className);
        }
    }
};

// Session uptime tracker
let sessionStartTime = Date.now();
const getSessionUptime = () => {
    const elapsed = Math.floor((Date.now() - sessionStartTime) / 1000);
    return formatDuration(elapsed);
};

const resetSessionUptime = () => {
    sessionStartTime = Date.now();
};
