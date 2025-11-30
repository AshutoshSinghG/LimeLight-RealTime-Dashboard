
class KPICalculator {
    constructor() {
        this.kpis = {
            uptime: 0,
            idle: 0,
            off: 0,
            powerAvg: 0,
            powerMin: 0,
            powerMax: 0,
            energy: 0,
            pfAvg: 0,
            throughput: 0,
            phaseImbalance: 0
        };
    }

    calculate(dataBuffer) {
        if (!dataBuffer || dataBuffer.length === 0) {
            return this.kpis;
        }

        // Get window data (last 15 minutes by default)
        const windowData = getWindowData(dataBuffer, 15);

        if (windowData.length === 0) {
            return this.kpis;
        }

        // Calculate state percentages
        this.calculateStatePercentages(windowData);

        // Calculate power metrics
        this.calculatePowerMetrics(windowData);

        // Calculate energy
        this.calculateEnergy(windowData);

        // Calculate power factor
        this.calculatePowerFactor(windowData);

        // Calculate throughput
        this.calculateThroughput(windowData);

        // Calculate phase imbalance
        this.calculatePhaseImbalance(windowData);

        return this.kpis;
    }

    /**
     * Calculate state percentages (Uptime, Idle, Off)
     */
    calculateStatePercentages(data) {
        const stateCounts = { RUN: 0, IDLE: 0, OFF: 0 };

        data.forEach(record => {
            if (stateCounts.hasOwnProperty(record.state)) {
                stateCounts[record.state]++;
            }
        });

        const total = data.length;
        this.kpis.uptime = (stateCounts.RUN / total) * 100;
        this.kpis.idle = (stateCounts.IDLE / total) * 100;
        this.kpis.off = (stateCounts.OFF / total) * 100;
    }

    /**
     * Calculate power metrics (avg, min, max)
     */
    calculatePowerMetrics(data) {
        const powerValues = data.map(r => r.kw);

        this.kpis.powerAvg = average(powerValues);
        this.kpis.powerMin = min(powerValues);
        this.kpis.powerMax = max(powerValues);
    }

    /**
     * Calculate energy consumed
     * Energy = max(kwh_total) - min(kwh_total)
     */
    calculateEnergy(data) {
        const kwhValues = data.map(r => r.kwh_total);
        this.kpis.energy = max(kwhValues) - min(kwhValues);
    }

    /**
     * Calculate average power factor (RUN + IDLE only)
     */
    calculatePowerFactor(data) {
        const pfValues = data
            .filter(r => r.state === 'RUN' || r.state === 'IDLE')
            .map(r => r.pf);

        this.kpis.pfAvg = pfValues.length > 0 ? average(pfValues) : 0;
    }

    /**
     * Calculate throughput (units/min)
     * Throughput = Δcount_total / window_minutes
     */
    calculateThroughput(data) {
        if (data.length < 2) {
            this.kpis.throughput = 0;
            return;
        }

        const firstRecord = data[0];
        const lastRecord = data[data.length - 1];

        const countDelta = lastRecord.count_total - firstRecord.count_total;
        const timeDiff = getTimeDiff(firstRecord.ts, lastRecord.ts) / 60; // in minutes

        this.kpis.throughput = timeDiff > 0 ? countDelta / timeDiff : 0;
    }

    /**
     * Calculate phase imbalance percentage
     * Imbalance = (max(ir,iy,ib) - min(ir,iy,ib)) / avg(ir,iy,ib) * 100
     */
    calculatePhaseImbalance(data) {
        if (data.length === 0) {
            this.kpis.phaseImbalance = 0;
            return;
        }

        // Use latest record for current imbalance
        const latest = data[data.length - 1];
        const currents = [latest.ir, latest.iy, latest.ib];

        const maxCurrent = Math.max(...currents);
        const minCurrent = Math.min(...currents);
        const avgCurrent = average(currents);

        this.kpis.phaseImbalance = avgCurrent > 0
            ? ((maxCurrent - minCurrent) / avgCurrent) * 100
            : 0;
    }

    /**
     * Update UI with calculated KPIs
     */
    updateUI() {
        // State percentages
        updateText('uptimeValue', formatPercentage(this.kpis.uptime));
        updateText('idleValue', formatPercentage(this.kpis.idle));
        updateText('offValue', formatPercentage(this.kpis.off));

        // Power
        updateText('powerValue', formatKPI(this.kpis.powerAvg, ' kW'));
        updateText('powerMin', formatKPI(this.kpis.powerMin, ' kW'));
        updateText('powerMax', formatKPI(this.kpis.powerMax, ' kW'));

        // Energy
        updateText('energyValue', formatKPI(this.kpis.energy, ' kWh', 3));

        // Power Factor
        updateText('pfValue', formatNumber(this.kpis.pfAvg, 3));

        // Throughput
        updateText('throughputValue', formatKPI(this.kpis.throughput, ' u/min', 1));

        // Phase Imbalance
        updateText('phaseImbalanceValue', formatPercentage(this.kpis.phaseImbalance));
    }

    /**
     * Get current KPIs
     */
    getKPIs() {
        return this.kpis;
    }
}
