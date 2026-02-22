// js/pages/analytics.js
// Analytics & Trends Page

const AnalyticsPage = {
    render: (container) => {
        let html = `
            <div class="page" id="analyticsPage">
                <div class="section-header mb-16">
                    <div class="section-title">
                        <span class="emoji">📈</span> Yield Analytics
                    </div>
                    <button class="icon-btn btn-sm" onclick="AnalyticsPage.speakSummary()">
                        🔊
                    </button>
                </div>

                <!-- Filters -->
                <div class="filter-bar">
                    <select class="form-select bg-surface border-border !text-xs !py-6 !h-auto" id="filterCrop" onchange="AnalyticsPage.updateCharts()">
                        <option value="all">All Crops</option>
                        <option value="wheat">Wheat</option>
                        <option value="rice">Rice</option>
                        <option value="cotton">Cotton</option>
                        <option value="sugarcane">Sugarcane</option>
                    </select>
                    <select class="form-select bg-surface border-border !text-xs !py-6 !h-auto" id="filterState" onchange="AnalyticsPage.updateCharts()">
                        <option value="all">All India</option>
                        <option value="Punjab">Punjab</option>
                        <option value="UP">Uttar Pradesh</option>
                        <option value="MP">Madhya Pradesh</option>
                        <option value="Maharashtra">Maharashtra</option>
                    </select>
                    <select class="form-select bg-surface border-border !text-xs !py-6 !h-auto" id="filterUnit" onchange="AnalyticsPage.updateCharts()">
                        <option value="acre">Per Acre</option>
                        <option value="hectare">Per Hectare</option>
                    </select>
                </div>

                <div class="bg-primary-glow p-12 rounded-lg border border-primary/20 mb-24 text-sm text-primary-light">
                    AI Kosh Insights: Data shows a consistent <strong>12% increase</strong> in average yield when utilizing high-quality seed varieties compared to local seeds over a 3-year period.
                </div>

                <!-- Chart 1: Market Price Trend -->
                <div class="text-sm font-bold text-muted mb-8 uppercase tracking-wide">Historical Yield Trend (Quintals)</div>
                <div class="chart-container">
                    <canvas id="yieldChart"></canvas>
                </div>

                <!-- Chart 2: State Comparison -->
                <div class="text-sm font-bold text-muted mb-8 uppercase tracking-wide">Top Producing States</div>
                <div class="chart-container !h-[200px]">
                    <canvas id="stateChart"></canvas>
                </div>

                <div class="card mt-24">
                    <h3 class="font-bold mb-12 flex items-center gap-8 text-sm"><span class="text-accent text-lg">💡</span> Pro Tip</h3>
                    <p class="text-xs text-muted leading-relaxed">Consider crop rotation to restore soil health. Rotating a deep-rooted crop with a shallow-rooted crop improves soil structure and reduces pest pressure naturally.</p>
                </div>
            </div>
        `;

        container.innerHTML = html;

        // Load Chart.js dynamically if not present, then render charts
        if (typeof Chart === 'undefined') {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
            script.onload = () => AnalyticsPage.initCharts();
            document.head.appendChild(script);
        } else {
            AnalyticsPage.initCharts();
        }
    },

    chartInstances: {},

    initCharts: () => {
        // Mock Data for demonstration
        const years = ['2021', '2022', '2023', '2024', '2025(Est)'];

        // Yield Trend Chart
        const ctx1 = document.getElementById('yieldChart').getContext('2d');
        AnalyticsPage.chartInstances.yield = new Chart(ctx1, {
            type: 'line',
            data: {
                labels: years,
                datasets: [{
                    label: 'Avg Yield',
                    data: [13.2, 14.1, 13.8, 14.5, 15.2],
                    borderColor: '#66bb6a', // success color
                    backgroundColor: 'rgba(102, 187, 106, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#fff',
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { mode: 'index', intersect: false }
                },
                scales: {
                    x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#a5d6a7' } },
                    y: {
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: { color: '#a5d6a7', callback: (val) => val + 'q' }
                    }
                }
            }
        });

        // State Comparison Chart
        const ctx2 = document.getElementById('stateChart').getContext('2d');
        AnalyticsPage.chartInstances.state = new Chart(ctx2, {
            type: 'bar',
            data: {
                labels: ['Punjab', 'Haryana', 'UP', 'MP'],
                datasets: [{
                    label: 'Yield',
                    data: [18, 16.5, 14.8, 12.5],
                    backgroundColor: [
                        'rgba(26, 107, 47, 0.8)', // primary darker
                        'rgba(45, 143, 69, 0.8)', // primary
                        'rgba(102, 187, 106, 0.8)', // success
                        'rgba(232, 163, 23, 0.8)'   // accent
                    ],
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: { grid: { display: false }, ticks: { color: '#a5d6a7', font: { size: 10 } } },
                    y: { display: false } // hide y axis for clean look
                }
            }
        });
    },

    updateCharts: () => {
        const crop = document.getElementById('filterCrop').value;
        const unit = document.getElementById('filterUnit').value;
        const isHectare = unit === 'hectare';
        const multiplier = isHectare ? 2.47 : 1;

        let newData = [];
        let newStates = [];
        let newStateYields = [];

        // Basic mock data variation based on selection
        if (crop === 'wheat' || crop === 'all') {
            newData = [13.2, 14.1, 13.8, 14.5, 15.2];
            newStates = ['Punjab', 'Haryana', 'UP', 'MP'];
            newStateYields = [18, 16.5, 14.8, 12.5];
        } else if (crop === 'rice') {
            newData = [18.5, 19.2, 18.0, 19.8, 20.5];
            newStates = ['W.Bengal', 'Punjab', 'UP', 'Andhra'];
            newStateYields = [22, 25, 19, 21];
        } else if (crop === 'cotton') {
            newData = [6.2, 6.5, 5.8, 6.9, 7.5];
            newStates = ['Gujarat', 'Maharashtra', 'Telangana'];
            newStateYields = [8.5, 6.2, 7.0];
        } else if (crop === 'sugarcane') {
            newData = [320, 335, 340, 315, 350];
            newStates = ['UP', 'Maharashtra', 'Karnataka'];
            newStateYields = [380, 340, 360];
        }

        // Apply Multiplier for hectare
        newData = newData.map(v => v * multiplier);
        newStateYields = newStateYields.map(v => v * multiplier);

        // Update Charts
        if (AnalyticsPage.chartInstances.yield) {
            AnalyticsPage.chartInstances.yield.data.datasets[0].data = newData;
            // modify Y axis ticks
            AnalyticsPage.chartInstances.yield.options.scales.y.ticks.callback = (val) => val + (crop === 'sugarcane' ? 'q' : 'q');
            AnalyticsPage.chartInstances.yield.update();
        }

        if (AnalyticsPage.chartInstances.state) {
            AnalyticsPage.chartInstances.state.data.labels = newStates;
            AnalyticsPage.chartInstances.state.data.datasets[0].data = newStateYields;
            AnalyticsPage.chartInstances.state.update();
        }

        window.App.showToast("Data updated", "info");
    },

    speakSummary: () => {
        const crop = document.getElementById('filterCrop');
        const cropText = crop.options[crop.selectedIndex].text;
        const msg = `Showing analytics for ${cropText}. Overall trend shows positive growth over the last 5 years.`;
        if (window.VoiceService) {
            window.VoiceService.speak(msg);
        }
    }
};

window.AnalyticsPage = AnalyticsPage;
