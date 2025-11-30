
class InsightsEngine {
    constructor() {
        this.insights = [];
        this.lastAnalysisTime = null;
    }


    analyze(dataBuffer) {
        if (!dataBuffer || dataBuffer.length < 10) {
            return this.insights;
        }

        // Clear previous insights
        this.insights = [];

        // Get window data (last 15 minutes)
        const windowData = getWindowData(dataBuffer, 15);

        if (windowData.length === 0) {
            return this.insights;
        }

        // Run all insight detections
        this.detectIdleStretch(windowData);
        this.detectPeakDemand(windowData);
        this.detectLowPFWindow(windowData);
        this.detectPhaseImbalance(windowData);
        this.detectTemperatureAnomaly(windowData);
        this.detectGaps(dataBuffer);

        this.lastAnalysisTime = new Date();
        return this.insights;
    }

    /**
     * Detect continuous IDLE state ≥30min (or shorter if not present)
     */
    detectIdleStretch(data) {
        const threshold = data.length < 1800 ? 300 : 1800; // 5min or 30min in seconds

        let currentStretch = 0;
        let stretchStart = null;

        for (let i = 0; i < data.length; i++) {
            if (data[i].state === 'IDLE') {
                if (currentStretch === 0) {
                    stretchStart = data[i].ts;
                }
                currentStretch++;
            } else {
                if (currentStretch >= threshold) {
                    this.addInsight({
                        title: `Extended Idle Period Detected`,
                        description: `Machine remained in IDLE state for ${formatNumber(currentStretch / 60, 1)} minutes. This may indicate production inefficiency or scheduled maintenance.`,
                        timestamp: stretchStart,
                        severity: currentStretch > 1800 ? 'warning' : 'info'
                    });
                }
                currentStretch = 0;
                stretchStart = null;
            }
        }

        // Check final stretch
        if (currentStretch >= threshold) {
            this.addInsight({
                title: `Extended Idle Period (Ongoing)`,
                description: `Machine has been in IDLE state for ${formatNumber(currentStretch / 60, 1)} minutes and counting. Consider investigating production schedule.`,
                timestamp: stretchStart,
                severity: 'warning'
            });
        }
    }

    /**
     * Detect peak 15-min demand
     */
    detectPeakDemand(data) {
        if (data.length < 900) return; // Need at least 15 minutes of data

        const windowSize = 900; // 15 minutes in seconds
        let maxAvg = 0;
        let maxTimestamp = null;

        // Sliding window
        for (let i = 0; i <= data.length - windowSize; i++) {
            const window = data.slice(i, i + windowSize);
            const avgPower = average(window.map(r => r.kw));

            if (avgPower > maxAvg) {
                maxAvg = avgPower;
                maxTimestamp = window[0].ts;
            }
        }

        if (maxAvg > 0) {
            this.addInsight({
                title: `Peak 15-Minute Demand Identified`,
                description: `Maximum rolling 15-minute average power demand of ${formatNumber(maxAvg, 2)} kW detected. This represents the highest sustained load during the analysis window.`,
                timestamp: maxTimestamp,
                severity: 'info'
            });
        }
    }

    /**
     * Detect low power factor window (PF < 0.8 for ≥5min)
     */
    detectLowPFWindow(data) {
        const thresholdPF = 0.8;
        const thresholdDuration = 300; // 5 minutes in seconds

        let currentStretch = 0;
        let stretchStart = null;
        let lowPFvalues = [];

        for (let i = 0; i < data.length; i++) {
            const record = data[i];

            // Only check RUN and IDLE states
            if ((record.state === 'RUN' || record.state === 'IDLE') && record.pf < thresholdPF) {
                if (currentStretch === 0) {
                    stretchStart = record.ts;
                }
                currentStretch++;
                lowPFvalues.push(record.pf);
            } else {
                if (currentStretch >= thresholdDuration) {
                    const avgPF = average(lowPFvalues);
                    this.addInsight({
                        title: `Low Power Factor Window Detected`,
                        description: `Power factor remained below 0.8 (avg: ${formatNumber(avgPF, 3)}) for ${formatNumber(currentStretch / 60, 1)} minutes. This indicates poor power quality and may result in utility penalties.`,
                        timestamp: stretchStart,
                        severity: avgPF < 0.7 ? 'danger' : 'warning'
                    });
                }
                currentStretch = 0;
                stretchStart = null;
                lowPFvalues = [];
            }
        }

        // Check final stretch
        if (currentStretch >= thresholdDuration) {
            const avgPF = average(lowPFvalues);
            this.addInsight({
                title: `Low Power Factor (Ongoing)`,
                description: `Power factor has been below 0.8 (current avg: ${formatNumber(avgPF, 3)}) for ${formatNumber(currentStretch / 60, 1)} minutes. Immediate correction recommended.`,
                timestamp: stretchStart,
                severity: 'danger'
            });
        }
    }

    /**
     * Detect phase imbalance >15% for ≥2min
     */
    detectPhaseImbalance(data) {
        const thresholdImbalance = 15; // percent
        const thresholdDuration = 120; // 2 minutes in seconds

        let currentStretch = 0;
        let stretchStart = null;
        let imbalanceValues = [];

        for (let i = 0; i < data.length; i++) {
            const record = data[i];
            const currents = [record.ir, record.iy, record.ib];
            const maxCurrent = Math.max(...currents);
            const minCurrent = Math.min(...currents);
            const avgCurrent = average(currents);

            const imbalance = avgCurrent > 0 ? ((maxCurrent - minCurrent) / avgCurrent) * 100 : 0;

            if (imbalance > thresholdImbalance) {
                if (currentStretch === 0) {
                    stretchStart = record.ts;
                }
                currentStretch++;
                imbalanceValues.push(imbalance);
            } else {
                if (currentStretch >= thresholdDuration) {
                    const avgImbalance = average(imbalanceValues);
                    this.addInsight({
                        title: `Phase Current Imbalance Detected`,
                        description: `Current imbalance exceeded 15% (avg: ${formatNumber(avgImbalance, 1)}%) for ${formatNumber(currentStretch / 60, 1)} minutes. This can cause motor overheating and reduced efficiency.`,
                        timestamp: stretchStart,
                        severity: avgImbalance > 25 ? 'danger' : 'warning'
                    });
                }
                currentStretch = 0;
                stretchStart = null;
                imbalanceValues = [];
            }
        }

        // Check final stretch
        if (currentStretch >= thresholdDuration) {
            const avgImbalance = average(imbalanceValues);
            this.addInsight({
                title: `Phase Imbalance (Ongoing)`,
                description: `Current imbalance has exceeded 15% (current: ${formatNumber(avgImbalance, 1)}%) for ${formatNumber(currentStretch / 60, 1)} minutes. Inspect phase connections immediately.`,
                timestamp: stretchStart,
                severity: 'danger'
            });
        }
    }

    /**
     * Detect temperature anomalies
     */
    detectTemperatureAnomaly(data) {
        const tempValues = data.map(r => r.temp_c || 0);
        const avgTemp = average(tempValues);
        const maxTemp = max(tempValues);

        // Detect high temperature
        if (maxTemp > 45) {
            const highTempRecords = data.filter(r => r.temp_c > 45);
            this.addInsight({
                title: `Elevated Controller Temperature`,
                description: `Controller temperature reached ${formatNumber(maxTemp, 1)}°C (${highTempRecords.length} occurrences). Average: ${formatNumber(avgTemp, 1)}°C. Monitor for cooling system issues.`,
                timestamp: data.find(r => r.temp_c === maxTemp)?.ts,
                severity: maxTemp > 50 ? 'danger' : 'warning'
            });
        }

        // Detect sudden temperature spikes (>5°C increase in 60s)
        for (let i = 60; i < data.length; i++) {
            const tempDelta = data[i].temp_c - data[i - 60].temp_c;
            if (tempDelta > 5) {
                this.addInsight({
                    title: `Rapid Temperature Increase`,
                    description: `Temperature spiked by ${formatNumber(tempDelta, 1)}°C in 60 seconds (from ${formatNumber(data[i - 60].temp_c, 1)}°C to ${formatNumber(data[i].temp_c, 1)}°C). Check for process anomaly.`,
                    timestamp: data[i].ts,
                    severity: 'warning'
                });
                break; // Only report first occurrence
            }
        }
    }

    /**
     * Detect data gaps >10 seconds
     */
    detectGaps(data) {
        if (data.length < 2) return;

        const gaps = [];
        for (let i = 1; i < data.length; i++) {
            const timeDiff = getTimeDiff(data[i - 1].ts, data[i].ts);
            if (timeDiff > 10) {
                gaps.push({
                    duration: timeDiff,
                    timestamp: data[i - 1].ts
                });
            }
        }

        if (gaps.length > 0) {
            const totalGapTime = gaps.reduce((sum, gap) => sum + gap.duration, 0);
            this.addInsight({
                title: `Data Transmission Gaps Detected`,
                description: `Found ${gaps.length} gap(s) in data stream totaling ${formatNumber(totalGapTime, 0)} seconds. Longest gap: ${formatNumber(max(gaps.map(g => g.duration)), 0)}s. Check network connectivity.`,
                timestamp: gaps[0].timestamp,
                severity: gaps.length > 5 ? 'danger' : 'warning'
            });
        }
    }

    /**
     * Add insight to collection
     */
    addInsight(insight) {
        this.insights.push({
            ...insight,
            id: Date.now() + Math.random(),
            generatedAt: new Date().toISOString()
        });
    }

    /**
     * Update UI with insights
     */
    updateUI() {
        const container = document.getElementById('insightsContainer');
        if (!container) return;

        // Clear container
        container.innerHTML = '';

        if (this.insights.length === 0) {
            container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">✅</span>
          <p>No critical insights detected. System operating normally.</p>
        </div>
      `;
            return;
        }

        // Sort by severity (danger > warning > info)
        const severityOrder = { danger: 0, warning: 1, info: 2 };
        const sortedInsights = [...this.insights].sort((a, b) =>
            severityOrder[a.severity] - severityOrder[b.severity]
        );

        // Render insights
        sortedInsights.forEach(insight => {
            const card = document.createElement('div');
            card.className = `insight-card ${insight.severity}`;
            card.innerHTML = `
        <div class="insight-header">
          <h4 class="insight-title">${insight.title}</h4>
          <span class="insight-timestamp">${formatTimestamp(insight.timestamp)}</span>
        </div>
        <p class="insight-description">${insight.description}</p>
      `;
            container.appendChild(card);
        });
    }

    /**
     * Get all insights
     */
    getInsights() {
        return this.insights;
    }
}
