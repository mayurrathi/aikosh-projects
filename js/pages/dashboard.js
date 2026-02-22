// js/pages/dashboard.js
// Dashboard Command Center — Premium Design with Crisis Alerts, Market Ticker, Seasonal Calendar

const DashboardPage = {
    render(container) {
        const journeys = window.StorageService.getJourneys();
        const reminders = window.StorageService.getActiveReminders();
        const activeCount = journeys.filter(j => j.status === 'active').length;
        const harvestedCount = journeys.filter(j => j.status === 'harvested').length;
        const inputCost = window.StorageService.getInputCostSummary();
        const city = window.LocationService ? window.LocationService.getCity() : 'Nagpur';

        // Determine current season
        const month = new Date().getMonth();
        let currentSeason = t('dash.season.rabi');
        if (month >= 5 && month <= 9) currentSeason = t('dash.season.kharif');
        else if (month >= 2 && month <= 4) currentSeason = t('dash.season.zaid');

        // Crisis alerts
        const crisisAlerts = this.generateCrisisAlerts(journeys, reminders);

        let html = `
            <div class="page" id="dashboardPage">
                <!-- Crisis Alert Banner -->
                ${crisisAlerts.length > 0 ? `
                    <div class="crisis-alerts-section mb-16">
                        ${crisisAlerts.map(a => `
                            <div class="crisis-alert mb-8">
                                <div class="crisis-alert-icon">${a.icon}</div>
                                <div>
                                    <div class="crisis-alert-title">${a.title}</div>
                                    <div class="crisis-alert-text">${a.text}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}

                <!-- Welcome Banner -->
                <div class="dashboard-hero mb-16">
                    <div>
                        <div class="hero-greeting">🌾 ${t('dash.greeting')}</div>
                        <div class="hero-location">📍 ${city} • ${currentSeason}</div>
                    </div>
                    <div class="hero-weather" id="dashWeather">
                        <div class="weather-loading">
                            <div class="weather-loading-icon">🌡️</div>
                        </div>
                    </div>
                </div>

                <!-- Market Ticker -->
                <div class="market-ticker mb-16" id="marketTicker">
                    <div class="ticker-track">
                        ${this.generateTickerItems()}
                    </div>
                </div>

                <!-- Stat Cards -->
                <div class="grid-3 mb-16">
                    <div class="stat-card" onclick="App.navigate('logbook')">
                        <div class="stat-value">${activeCount}</div>
                        <div class="stat-label">${t('dash.activeCrops')}</div>
                    </div>
                    <div class="stat-card" onclick="App.navigate('analytics')">
                        <div class="stat-value">${harvestedCount}</div>
                        <div class="stat-label">${t('dash.harvested')}</div>
                    </div>
                    <div class="stat-card" onclick="App.navigate('inputs')">
                        <div class="stat-value">₹${inputCost.total > 0 ? (inputCost.total / 1000).toFixed(1) + 'K' : '0'}</div>
                        <div class="stat-label">${t('dash.inputSpend')}</div>
                    </div>
                </div>

                <!-- Quick Actions -->
                <div class="section-header mb-12">
                    <div class="section-title"><span class="emoji">⚡</span> ${t('dash.quickActions')}</div>
                </div>
                <div class="quick-actions mb-16">
                    <button class="quick-action-card" onclick="App.navigate('market')">
                        <span class="quick-action-icon">📊</span>
                        <span class="quick-action-label">${t('dash.marketPrices')}</span>
                    </button>
                    <button class="quick-action-card" onclick="App.navigate('inputs')">
                        <span class="quick-action-icon">📦</span>
                        <span class="quick-action-label">${t('dash.logInput')}</span>
                    </button>
                    <button class="quick-action-card" onclick="App.navigate('weather')">
                        <span class="quick-action-icon">🌦️</span>
                        <span class="quick-action-label">${t('dash.weather')}</span>
                    </button>
                    <button class="quick-action-card" onclick="App.navigate('community')">
                        <span class="quick-action-icon">🏘️</span>
                        <span class="quick-action-label">${t('dash.community')}</span>
                    </button>
                </div>

                <!-- Upcoming Reminders -->
                <div class="section-header mb-12">
                    <div class="section-title"><span class="emoji">🔔</span> ${t('dash.smartReminders')}</div>
                    <div class="section-subtitle">${reminders.length} ${t('dash.upcoming')}</div>
                </div>
                <div class="flex-col gap-8 mb-24" id="dashReminders">
                    ${reminders.length === 0 ? `
                        <div class="text-center text-muted py-16">
                            <div style="font-size:1.5rem; margin-bottom:4px;">🌿</div>
                            <div class="text-sm">${t('dash.noReminders')}</div>
                        </div>
                    ` : reminders.slice(0, 5).map(r => `
                        <div class="list-item" onclick="App.navigate('logbook')">
                            <div class="list-item-icon">${r.emoji}</div>
                            <div class="list-item-content">
                                <div class="list-item-title">${r.stage}</div>
                                <div class="list-item-sub">${r.cropName} — ${r.desc}</div>
                            </div>
                            <div class="list-item-action">
                                <span class="badge badge-${r.type === 'water' ? 'info' : r.type === 'fertilizer' ? 'warning' : r.type === 'pest' ? 'danger' : 'success'}">
                                    ${r.daysAway === 0 ? t('dash.today') : r.daysAway > 0 ? `${t('dash.inDays')} ${Math.round(r.daysAway)}${t('log.days', 'd')}` : `${Math.abs(Math.round(r.daysAway))}${t('dash.daysAgo')}`}
                                </span>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <!-- Seasonal Crop Calendar -->
                <div class="section-header mb-12">
                    <div class="section-title"><span class="emoji">📅</span> ${t('dash.sowingCalendar')}</div>
                </div>
                <div class="crop-calendar mb-16">
                    ${this.generateCropCalendar()}
                </div>

                <!-- SMS Distress Link -->
                ${activeCount > 0 ? `
                    <div class="section-header mb-12">
                        <div class="section-title"><span class="emoji">📱</span> ${t('dash.emergencySms')}</div>
                    </div>
                    <div class="card mb-24">
                        <div class="text-xs text-muted mb-8">${t('dash.smsNote')}</div>
                        <a href="${this.generateDistressSMS(journeys)}" class="btn btn-accent btn-block">
                            📨 ${t('dash.sendDistressSms')}
                        </a>
                    </div>
                ` : ''}
            </div>
        `;

        container.innerHTML = html;
        this.loadWeather();
    },

    generateCrisisAlerts(journeys, reminders) {
        const alerts = [];
        const overdueReminders = reminders.filter(r => r.daysAway < -1);
        if (overdueReminders.length > 0) {
            alerts.push({
                icon: '⚠️',
                title: `${overdueReminders.length} ${t('dash.overdueActions')}${overdueReminders.length > 1 ? 's' : ''}`,
                text: overdueReminders.map(r => `${r.cropName}: ${r.stage}`).join(' • ')
            });
        }
        const pestReminders = reminders.filter(r => r.type === 'pest' && r.daysAway >= 0 && r.daysAway <= 3);
        if (pestReminders.length > 0) {
            alerts.push({
                icon: '🐛',
                title: t('dash.pestAlert'),
                text: pestReminders.map(r => `${r.cropName}: ${r.desc}`).join(' • ')
            });
        }
        const month = new Date().getMonth();
        if (month === 5) {
            alerts.push({ icon: '🌧️', title: t('dash.monsoonOnset'), text: t('dash.monsoonText') });
        }
        return alerts;
    },

    generateTickerItems() {
        const crops = window.CropData.getAll();
        const tickerCrops = crops.slice(0, 6);
        let items = '';
        tickerCrops.forEach(c => {
            const lang = window.I18n ? window.I18n.lang : 'en';
            const name = c.name[lang] || c.name.en;
            const change = (Math.random() > 0.5 ? '+' : '-') + (Math.random() * 5).toFixed(1) + '%';
            const isUp = change.startsWith('+');
            items += `
                <span class="ticker-item">
                    ${c.emoji} ${name}
                    <span class="ticker-price">₹${(c.msp || 0).toLocaleString('en-IN')}</span>
                    <span class="ticker-change ${isUp ? 'up' : 'down'}">${change}</span>
                </span>
            `;
        });
        return items + items;
    },

    generateCropCalendar() {
        const seasons = [
            { name: t('cal.kharif'), months: 'Jun–Oct', emoji: '🌧️', crops: 'Rice, Soybean, Maize, Cotton, Groundnut, Urad, Moong', color: 'var(--primary)' },
            { name: t('cal.rabi'), months: 'Oct–Mar', emoji: '❄️', crops: 'Wheat, Mustard, Chickpea', color: 'var(--info)' },
            { name: t('cal.zaid'), months: 'Mar–Jun', emoji: '☀️', crops: 'Moong, Watermelon, Cucumber', color: 'var(--accent)' },
            { name: t('cal.annual'), months: t('cal.yearRound'), emoji: '🎍', crops: 'Sugarcane', color: 'var(--text-muted)' },
        ];
        return seasons.map(s => `
            <div class="calendar-row">
                <div class="calendar-season" style="border-left: 3px solid ${s.color}">
                    <div class="calendar-season-name">${s.emoji} ${s.name}</div>
                    <div class="calendar-season-months">${s.months}</div>
                </div>
                <div class="calendar-crops">${s.crops}</div>
            </div>
        `).join('');
    },

    generateDistressSMS(journeys) {
        const activeJourneys = journeys.filter(j => j.status === 'active');
        const city = window.LocationService ? window.LocationService.getCity() : 'Unknown';
        const state = window.LocationService ? window.LocationService.getState() : '';
        let body = `Crop Distress Report — ${city}, ${state}\n`;
        activeJourneys.forEach(j => {
            body += `Crop: ${j.cropName}, Sowed: ${j.sowDate}, Area: ${j.area || 'N/A'} acres\n`;
        });
        body += `Date: ${new Date().toLocaleDateString('en-IN')}\nSent via Crop Logbook`;
        return `sms:+919876543210?body=${encodeURIComponent(body)}`;
    },

    async loadWeather() {
        const weatherDiv = document.getElementById('dashWeather');
        if (!weatherDiv) return;
        try {
            const loc = window.LocationService ? window.LocationService.getCoords() : { lat: 21.15, lon: 79.09 };
            const data = await window.WeatherService.fetchWeather(loc.lat, loc.lon);
            if (data && data.current) {
                weatherDiv.innerHTML = `
                    <div class="weather-compact" onclick="App.navigate('weather')">
                        <div class="weather-emoji">${data.current.emoji}</div>
                        <div class="weather-temp">${data.current.temp}°C</div>
                    </div>
                `;
            } else {
                weatherDiv.innerHTML = `<div class="weather-compact" onclick="App.navigate('weather')"><div class="weather-emoji">🌡️</div><div class="weather-temp">--</div></div>`;
            }
        } catch (e) {
            weatherDiv.innerHTML = `<div class="weather-compact" onclick="App.navigate('weather')"><div class="weather-emoji">📡</div><div class="weather-temp">--</div></div>`;
        }
    }
};

window.DashboardPage = DashboardPage;
