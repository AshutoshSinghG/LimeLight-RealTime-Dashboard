// Configuration
const CONFIG = {
    SERVER_URL: 'https://limelight-realtime-dashboard.onrender.com',
    BUFFER_SIZE: 2000, // Keep last 2000 records (~30min at 1Hz)
    UPDATE_INTERVAL: 1000, // Update UI every second
    GAP_THRESHOLD: 10 // seconds
};

// Global state
let currentMode = 'live'; // 'live' or 'replay'
let isPlaying = false;
let currentSpeed = 1;
let eventSource = null;
let dataBuffer = new CircularBuffer(CONFIG.BUFFER_SIZE);
let lastDataTime = null;
let gapCheckInterval = null;
let totalPackets = 0;

// Module instances
const kpiCalculator = new KPICalculator();
const insightsEngine = new InsightsEngine();
const chartManager = new ChartManager();

// Throttled update function for performance
const throttledUpdate = throttle(updateDashboard, CONFIG.UPDATE_INTERVAL);

/**
 * Initialize application
 */
function init() {
    console.log('🚀 Initializing Limelight Dashboard...');

    // Setup event listeners
    setupEventListeners();

    // Start in live mode by default
    switchToLiveMode();

    // Start session uptime counter
    startSessionUptime();

    console.log('✓ Dashboard initialized');
}

/**
 * Setup all event handlers
 */
function setupEventListeners() {
    // Mode switcher
    document.getElementById('liveModeBtn')?.addEventListener('click', switchToLiveMode);
    document.getElementById('replayModeBtn')?.addEventListener('click', switchToReplayMode);

    // Replay controls
    document.getElementById('playPauseBtn')?.addEventListener('click', togglePlayPause);
    document.getElementById('speedSelector')?.addEventListener('change', handleSpeedChange);

    // Export button
    document.getElementById('exportBtn')?.addEventListener('click', handleExport);
}

/**
 * Switch to live mode
 */
function switchToLiveMode() {
    console.log('Switching to LIVE mode...');

    if (currentMode === 'live' && eventSource) {
        return; // Already in live mode
    }

    // Update UI
    document.getElementById('liveModeBtn')?.classList.add('active');
    document.getElementById('replayModeBtn')?.classList.remove('active');
    document.getElementById('replayControls')?.classList.add('hidden');

    // Disconnect replay if active
    disconnectSSE();

    // Clear buffer and reset
    dataBuffer.clear();
    totalPackets = 0;

    // Connect to live stream
    currentMode = 'live';
    connectSSE(`${CONFIG.SERVER_URL}/stream`);

    updateConnectionStatus('Live');
}

/**
 * Switch to replay mode
 */
function switchToReplayMode() {
    console.log('Switching to REPLAY mode...');

    // Update UI
    document.getElementById('liveModeBtn')?.classList.remove('active');
    document.getElementById('replayModeBtn')?.classList.add('active');
    document.getElementById('replayControls')?.classList.remove('hidden');

    // Disconnect live if active
    disconnectSSE();

    // Clear buffer and reset
    dataBuffer.clear();
    totalPackets = 0;
    isPlaying = false;

    currentMode = 'replay';
    updatePlayPauseButton();
    updateConnectionStatus('Replay (Stopped)');
}

/**
 * Toggle play/pause in replay mode
 */
function togglePlayPause() {
    if (currentMode !== 'replay') return;

    isPlaying = !isPlaying;

    if (isPlaying) {
        // Start replay
        const speed = parseInt(document.getElementById('speedSelector').value) || 1;
        currentSpeed = speed;
        connectSSE(`${CONFIG.SERVER_URL}/replay?speed=${speed}`);
        updateConnectionStatus(`Replay (${speed}x)`);
    } else {
        // Pause replay
        disconnectSSE();
        updateConnectionStatus('Replay (Paused)');
    }

    updatePlayPauseButton();
}

/**
 * Handle speed change
 */
function handleSpeedChange(event) {
    const newSpeed = parseInt(event.target.value);

    if (isPlaying) {
        // Reconnect with new speed
        disconnectSSE();
        currentSpeed = newSpeed;
        connectSSE(`${CONFIG.SERVER_URL}/replay?speed=${newSpeed}`);
        updateConnectionStatus(`Replay (${newSpeed}x)`);
    } else {
        currentSpeed = newSpeed;
    }
}

/**
 * Update play/pause button icon
 */
function updatePlayPauseButton() {
    const btn = document.getElementById('playPauseBtn');
    if (btn) {
        const icon = btn.querySelector('.btn-icon');
        if (icon) {
            icon.textContent = isPlaying ? '⏸️' : '▶️';
        }
        btn.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');
    }
}

/**
 * Connect to SSE endpoint
 */
function connectSSE(url) {
    try {
        console.log(`Connecting to ${url}...`);

        eventSource = new EventSource(url);

        eventSource.onopen = () => {
            console.log('✓ SSE connection established');
            updateConnectionStatus(currentMode === 'live' ? 'Live' : `Replay (${currentSpeed}x)`);
        };

        eventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                handleDataReceived(data);
            } catch (error) {
                console.error('Error parsing SSE data:', error);
            }
        };

        eventSource.addEventListener('complete', () => {
            console.log('Replay complete');
            disconnectSSE();
            isPlaying = false;
            updatePlayPauseButton();
            updateConnectionStatus('Replay (Complete)');
        });

        eventSource.onerror = (error) => {
            console.error('SSE connection error:', error);
            updateConnectionStatus('Connection Error');
            disconnectSSE();

            // Auto-reconnect in live mode
            if (currentMode === 'live') {
                setTimeout(() => {
                    console.log('Attempting to reconnect...');
                    connectSSE(url);
                }, 5000);
            }
        };

        // Start gap detection
        startGapDetection();

    } catch (error) {
        console.error('Failed to connect SSE:', error);
        updateConnectionStatus('Connection Failed');
    }
}

/**
 * Disconnect SSE
 */
function disconnectSSE() {
    if (eventSource) {
        eventSource.close();
        eventSource = null;
        console.log('SSE disconnected');
    }

    stopGapDetection();
}

/**
 * Handle received data
 */
function handleDataReceived(data) {
    // Add to buffer
    dataBuffer.push(data);
    totalPackets++;

    // Update last data time
    lastDataTime = Date.now();

    // Update UI (throttled)
    throttledUpdate();
}

/**
 * Update dashboard (KPIs, charts, insights)
 */
function updateDashboard() {
    const buffer = dataBuffer.getAll();

    if (buffer.length === 0) return;

    // Get latest record
    const latest = buffer[buffer.length - 1];

    // Update status bar
    updateText('lastUpdateTime', formatTimestamp(latest.ts));
    updateText('machineId', latest.machine_id);
    updateText('totalPackets', totalPackets.toLocaleString());

    // Calculate and update KPIs
    kpiCalculator.calculate(buffer);
    kpiCalculator.updateUI();

    // Update charts
    chartManager.update(buffer);

    // Analyze and update insights (debounced every 5 seconds)
    if (totalPackets % 5 === 0) {
        insightsEngine.analyze(buffer);
        insightsEngine.updateUI();
    }
}

/**
 * Start gap detection
 */
function startGapDetection() {
    stopGapDetection();

    gapCheckInterval = setInterval(() => {
        if (lastDataTime) {
            const timeSinceLastData = (Date.now() - lastDataTime) / 1000;
            const gapAlert = document.getElementById('gapAlert');

            if (timeSinceLastData > CONFIG.GAP_THRESHOLD) {
                gapAlert?.classList.remove('hidden');
            } else {
                gapAlert?.classList.add('hidden');
            }
        }
    }, 1000);
}

/**
 * Stop gap detection
 */
function stopGapDetection() {
    if (gapCheckInterval) {
        clearInterval(gapCheckInterval);
        gapCheckInterval = null;
    }
    document.getElementById('gapAlert')?.classList.add('hidden');
}

/**
 * Update connection status
 */
function updateConnectionStatus(status) {
    updateText('connectionStatus', status);

    // Add color coding
    const statusEl = document.getElementById('connectionStatus');
    if (statusEl) {
        statusEl.style.color =
            status.includes('Error') || status.includes('Failed') ? '#ef4444' :
                status.includes('Live') ? '#10b981' :
                    '#f59e0b';
    }
}

/**
 * Start session uptime counter
 */
function startSessionUptime() {
    // Reset session start time when dashboard initializes
    resetSessionUptime();

    setInterval(() => {
        updateText('sessionUptime', getSessionUptime());
    }, 1000);
}

/**
 * Handle CSV export
 */
function handleExport() {
    const buffer = dataBuffer.getAll();

    if (buffer.length === 0) {
        alert('No data to export');
        return;
    }

    // Get visible window data (last 15 minutes)
    const exportData = getWindowData(buffer, 15);

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const filename = `limelight-dashboard-${timestamp}.csv`;

    exportToCSV(exportData, filename);

    console.log(`✓ Exported ${exportData.length} records to ${filename}`);
}

// Window handler for cleanup
window.addEventListener('beforeunload', () => {
    disconnectSSE();
    chartManager.destroy();
});

// Initialize on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
