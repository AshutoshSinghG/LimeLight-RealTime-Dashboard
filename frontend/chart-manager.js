
class ChartManager {
    constructor() {
        this.charts = {};
        this.initCharts();
    }

    /**
     * Initialize all charts
     */
    initCharts() {
        // Common chart options
        const commonOptions = {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: {
                    labels: {
                        color: '#a0a0c8',
                        font: { size: 12 }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(26, 26, 46, 0.9)',
                    titleColor: '#ffffff',
                    bodyColor: '#a0a0c8',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1
                }
            },
            scales: {
                x: {
                    ticks: { color: '#6b6b8f', maxRotation: 0 },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    type: 'category'
                },
                y: {
                    ticks: { color: '#6b6b8f' },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                }
            }
        };

        // Power Chart
        const powerCtx = document.getElementById('powerChart');
        if (powerCtx) {
            this.charts.power = new Chart(powerCtx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [
                        {
                            label: 'Power (kW)',
                            data: [],
                            borderColor: '#00d4ff',
                            backgroundColor: 'rgba(0, 212, 255, 0.1)',
                            borderWidth: 2,
                            tension: 0.4,
                            fill: true
                        }
                    ]
                },
                options: {
                    ...commonOptions,
                    scales: {
                        ...commonOptions.scales,
                        y: {
                            ...commonOptions.scales.y,
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'Power (kW)',
                                color: '#a0a0c8'
                            }
                        }
                    }
                }
            });
        }

        // Current Chart
        const currentCtx = document.getElementById('currentChart');
        if (currentCtx) {
            this.charts.current = new Chart(currentCtx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [
                        {
                            label: 'Phase R (A)',
                            data: [],
                            borderColor: '#ef4444',
                            backgroundColor: 'transparent',
                            borderWidth: 2,
                            tension: 0.4
                        },
                        {
                            label: 'Phase Y (A)',
                            data: [],
                            borderColor: '#f59e0b',
                            backgroundColor: 'transparent',
                            borderWidth: 2,
                            tension: 0.4
                        },
                        {
                            label: 'Phase B (A)',
                            data: [],
                            borderColor: '#3b82f6',
                            backgroundColor: 'transparent',
                            borderWidth: 2,
                            tension: 0.4
                        }
                    ]
                },
                options: {
                    ...commonOptions,
                    scales: {
                        ...commonOptions.scales,
                        y: {
                            ...commonOptions.scales.y,
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'Current (A)',
                                color: '#a0a0c8'
                            }
                        }
                    }
                }
            });
        }

        // Voltage Chart
        const voltageCtx = document.getElementById('voltageChart');
        if (voltageCtx) {
            this.charts.voltage = new Chart(voltageCtx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [
                        {
                            label: 'Phase R (V)',
                            data: [],
                            borderColor: '#ef4444',
                            backgroundColor: 'transparent',
                            borderWidth: 2,
                            tension: 0.4
                        },
                        {
                            label: 'Phase Y (V)',
                            data: [],
                            borderColor: '#f59e0b',
                            backgroundColor: 'transparent',
                            borderWidth: 2,
                            tension: 0.4
                        },
                        {
                            label: 'Phase B (V)',
                            data: [],
                            borderColor: '#3b82f6',
                            backgroundColor: 'transparent',
                            borderWidth: 2,
                            tension: 0.4
                        }
                    ]
                },
                options: {
                    ...commonOptions,
                    scales: {
                        ...commonOptions.scales,
                        y: {
                            ...commonOptions.scales.y,
                            min: 220,
                            max: 245,
                            title: {
                                display: true,
                                text: 'Voltage (V)',
                                color: '#a0a0c8'
                            }
                        }
                    }
                }
            });
        }

        // Temperature Chart
        const tempCtx = document.getElementById('tempChart');
        if (tempCtx) {
            this.charts.temperature = new Chart(tempCtx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [
                        {
                            label: 'Temperature (°C)',
                            data: [],
                            borderColor: '#f59e0b',
                            backgroundColor: 'rgba(245, 158, 11, 0.1)',
                            borderWidth: 2,
                            tension: 0.4,
                            fill: true
                        }
                    ]
                },
                options: {
                    ...commonOptions,
                    scales: {
                        ...commonOptions.scales,
                        y: {
                            ...commonOptions.scales.y,
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'Temperature (°C)',
                                color: '#a0a0c8'
                            }
                        }
                    }
                }
            });
        }
    }

    /**
     * Update all charts with new data
     * @param {Array} dataBuffer - Data buffer to visualize
     */
    update(dataBuffer) {
        if (!dataBuffer || dataBuffer.length === 0) return;

        // Limit data points for performance (show last 100 points)
        const windowData = dataBuffer.slice(-100);

        // Prepare labels (timestamps)
        const labels = windowData.map(r => formatTimestamp(r.ts));

        // Update Power Chart
        if (this.charts.power) {
            this.charts.power.data.labels = labels;
            this.charts.power.data.datasets[0].data = windowData.map(r => r.kw);
            this.charts.power.update('none'); // 'none' mode for better performance
        }

        // Update Current Chart
        if (this.charts.current) {
            this.charts.current.data.labels = labels;
            this.charts.current.data.datasets[0].data = windowData.map(r => r.ir);
            this.charts.current.data.datasets[1].data = windowData.map(r => r.iy);
            this.charts.current.data.datasets[2].data = windowData.map(r => r.ib);
            this.charts.current.update('none');
        }

        // Update Voltage Chart
        if (this.charts.voltage) {
            this.charts.voltage.data.labels = labels;
            this.charts.voltage.data.datasets[0].data = windowData.map(r => r.vr);
            this.charts.voltage.data.datasets[1].data = windowData.map(r => r.vy);
            this.charts.voltage.data.datasets[2].data = windowData.map(r => r.vb);
            this.charts.voltage.update('none');
        }

        // Update Temperature Chart
        if (this.charts.temperature) {
            this.charts.temperature.data.labels = labels;
            this.charts.temperature.data.datasets[0].data = windowData.map(r => r.temp_c || 0);
            this.charts.temperature.update('none');
        }
    }

    /**
     * Destroy all charts
     */
    destroy() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};
    }
}
