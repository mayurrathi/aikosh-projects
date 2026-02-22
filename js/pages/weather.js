// js/pages/weather.js
// Weather & Forecasting Page — with Shared City Picker + Hindi Advisory

const WeatherPage = {
    currentCity: null,
    searchTimeout: null,

    render: async (container) => {
        const loc = window.LocationService.getLocation();

        container.innerHTML = `
            <div class="page" id="weatherPage">
                <div class="section-header mb-16">
                    <div class="section-title">
                        <span class="emoji">⛅</span> ${t('wx.title')}
                    </div>
                </div>

                <!-- Shared Location Bar -->
                ${window.LocationService.getLocationBar("WeatherPage.changeCity()")}

                <!-- City Search -->
                <div class="relative mb-16">
                    <input type="text" id="citySearchInput" class="form-input" placeholder="🔍  ${t('wx.searchCity')}" autocomplete="off">
                    <div id="cityDropdown" class="absolute w-full mt-4 rounded-lg overflow-hidden hidden" style="z-index: 50; background: var(--bg-card-solid); border: 1px solid var(--border); box-shadow: var(--shadow-lg);"></div>
                </div>

                <!-- Weather Content -->
                <div id="weatherContent">
                    <div class="text-center py-24"><div class="text-3xl animate-pulse">⏳</div><div class="text-xs text-muted mt-8">${t('wx.fetching')}</div></div>
                </div>
            </div>
        `;

        // Setup search with debounce
        const searchInput = document.getElementById('citySearchInput');
        searchInput.addEventListener('input', (e) => {
            clearTimeout(WeatherPage.searchTimeout);
            WeatherPage.searchTimeout = setTimeout(() => {
                WeatherPage.handleCitySearch(e.target.value);
            }, 350);
        });

        // Close dropdown on click outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#citySearchInput') && !e.target.closest('#cityDropdown')) {
                document.getElementById('cityDropdown').classList.add('hidden');
            }
        });

        // Load weather for saved location
        await WeatherPage.loadWeather(loc.lat, loc.lon, loc.city || 'Nagpur');
    },

    changeCity() {
        window.LocationService.showCityPicker((picked) => {
            WeatherPage.render(document.getElementById('appContent'));
        });
    },

    handleCitySearch: async (query) => {
        const dropdown = document.getElementById('cityDropdown');
        if (!query || query.length < 2) {
            dropdown.classList.add('hidden');
            return;
        }

        const results = await window.WeatherService.searchCity(query);

        if (results.length === 0) {
            dropdown.innerHTML = `<div class="p-12 text-sm text-muted text-center">${t('wx.noCities')}</div>`;
            dropdown.classList.remove('hidden');
            return;
        }

        let html = '';
        results.forEach(r => {
            html += `
                <div class="p-12 cursor-pointer text-sm flex items-center gap-8" style="border-bottom: 1px solid var(--border); transition: var(--transition);"
                     onmouseover="this.style.background='var(--bg-card-hover)'" onmouseout="this.style.background='transparent'"
                     onclick="WeatherPage.selectCity(${r.lat}, ${r.lon}, '${r.label.replace(/'/g, "\\'")}')">
                    <span class="text-muted">📍</span>
                    <div>
                        <div class="font-bold">${r.name}</div>
                        <div class="text-xs text-muted">${r.admin}${r.country ? ', ' + r.country : ''}</div>
                    </div>
                </div>
            `;
        });

        dropdown.innerHTML = html;
        dropdown.classList.remove('hidden');
    },

    selectCity: async (lat, lon, label) => {
        document.getElementById('citySearchInput').value = label;
        document.getElementById('cityDropdown').classList.add('hidden');
        // Also update shared location
        const state = label.split(',').length > 1 ? label.split(',')[1].trim() : '';
        const name = label.split(',')[0].trim();
        window.LocationService.setLocation(name, state, lat, lon);
        await WeatherPage.loadWeather(lat, lon, label);
    },

    loadWeather: async (lat, lon, cityLabel) => {
        const contentDiv = document.getElementById('weatherContent');
        contentDiv.innerHTML = `<div class="text-center py-24"><div class="text-3xl animate-pulse">⏳</div><div class="text-xs text-muted mt-8">${t('wx.loading')} ${cityLabel || ''}...</div></div>`;

        try {
            const data = await window.WeatherService.fetchWeather(lat, lon);

            if (!data) {
                throw new Error('Could not fetch weather data');
            }

            WeatherPage.currentCity = cityLabel;
            const lang = window.I18n ? window.I18n.lang : 'en';

            let html = `
                <div class="weather-card mb-24 shadow-lg text-center" style="padding: 24px;">
                    <div class="text-xs font-bold tracking-wide opacity-80 uppercase mb-4">📍 ${cityLabel || 'Your Location'}</div>
                    <div style="font-size: 4rem; margin-bottom: 4px;">${data.current.emoji}</div>
                    <div style="font-size: 3.5rem; font-weight: 800; line-height: 1; margin-bottom: 8px;">${data.current.temp}°<span class="text-lg">C</span></div>
                    <div class="text-lg opacity-90 mb-16">${data.current.description}</div>
                    <div class="text-xs text-muted mb-12">${lang === 'hi' ? 'अनुभव' : 'Feels like'} ${data.current.feelsLike}°C</div>
                    
                    <div class="flex justify-center gap-24 pt-16 border-t border-white border-opacity-20 text-sm">
                        <div>💨 ${data.current.windSpeed} ${lang === 'hi' ? 'कि.मी./घंटा' : 'km/h'}</div>
                        <div>💧 ${data.current.humidity}%</div>
                    </div>
                </div>

                <!-- Farming Advisory -->
                <div class="bg-surface p-16 rounded-lg border border-warning/30 border-l-4 border-l-warning mb-24">
                    <h4 class="font-bold text-sm mb-4 text-warning flex items-center gap-8"><span class="text-lg">🌾</span> ${t('wx.farmingAdvisory')}</h4>
                    <p class="text-xs text-muted leading-relaxed">${WeatherPage.getFarmingAdvice(data)}</p>
                </div>

                <div class="text-sm font-bold text-muted mb-12 uppercase tracking-wide">${t('wx.forecast7day')}</div>
                <div class="flex-col gap-8 mb-24">
            `;

            data.forecast.forEach((day, index) => {
                const isToday = index === 0;
                html += `
                    <div class="bg-card border border-border rounded-lg p-12 flex items-center justify-between ${isToday ? 'border-l-4 border-l-primary' : ''}">
                        <div class="flex items-center gap-16">
                            <div class="text-center" style="width: 40px;">
                                <div class="text-sm font-bold ${isToday ? 'text-primary-light' : ''}">${isToday ? t('wx.today') : day.dayName}</div>
                                <div style="font-size: 0.65rem;" class="text-muted">${new Date(day.date).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' })}</div>
                            </div>
                            <div class="text-2xl">${day.emoji}</div>
                            <div style="font-size: 0.75rem;" class="text-text-secondary">${day.description}</div>
                        </div>
                        <div class="text-right">
                            <div class="text-sm font-bold">${day.maxTemp}° / <span class="text-muted text-xs">${day.minTemp}°</span></div>
                            ${day.rainPrep > 0 ? `<div style="font-size: 0.65rem;" class="text-info">💧 ${day.rainPrep}mm</div>` : ''}
                        </div>
                    </div>
                `;
            });

            html += `
                    </div>

                    <!-- Spray Window -->
                    <div class="bg-surface p-16 rounded-lg border border-primary/20 border-l-4 border-l-success mb-16">
                        <h4 class="font-bold text-sm mb-4 text-success flex items-center gap-8"><span class="text-lg">🚁</span> ${t('wx.sprayWindow')}</h4>
                        <p class="text-xs text-muted leading-relaxed">${WeatherPage.getSprayAdvice(data)}</p>
                    </div>
            `;

            contentDiv.innerHTML = html;

        } catch (error) {
            contentDiv.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">⛈️</div>
                    <div class="empty-state-title">${t('wx.unavailable')}</div>
                    <div class="empty-state-text">${t('wx.checkInternet')}</div>
                    <button class="btn btn-primary btn-sm mt-16" onclick="WeatherPage.loadWeather(null, null, 'Nagpur')">${t('common.retry')} (Nagpur)</button>
                </div>
            `;
        }
    },

    getFarmingAdvice: (data) => {
        const temp = data.current.temp;
        const humidity = data.current.humidity;
        const wind = data.current.windSpeed;
        const rain = data.forecast[0] ? data.forecast[0].rainPrep : 0;
        const lang = window.I18n ? window.I18n.lang : 'en';

        let advice = [];

        if (lang === 'hi') {
            // Hindi farming advisory
            if (temp > 40) advice.push(`अत्यधिक गर्मी (${temp}°C) — सुबह जल्दी या शाम को सिंचाई करें। वाष्पीकरण कम होगा।`);
            else if (temp > 35) advice.push(`उच्च तापमान (${temp}°C) — पर्याप्त सिंचाई सुनिश्चित करें। मल्चिंग से नमी बचाएं।`);
            else if (temp < 10) advice.push(`ठंड का मौसम (${temp}°C) — छोटे पौधों को पाले से बचाएं। प्लास्टिक मल्च का उपयोग करें।`);
            else advice.push(`तापमान अनुकूल है (${temp}°C) — अधिकांश फसल गतिविधियों के लिए उपयुक्त।`);

            if (humidity > 80) advice.push(`उच्च नमी (${humidity}%) — फफूंद रोग का खतरा। फसल में ब्लाइट या फफूंदी की निगरानी करें।`);
            if (rain > 5) advice.push(`बारिश की संभावना (${rain}mm) — कीटनाशक छिड़काव टालें। खेत में जल निकासी सुनिश्चित करें।`);
            if (wind > 20) advice.push(`तेज हवा (${wind} कि.मी./घंटा) — छिड़काव से बचें। नई रोपी गई पौध की रक्षा करें।`);
        } else {
            // English farming advisory
            if (temp > 40) advice.push(`Extreme heat (${temp}°C) — irrigate during early morning or late evening to reduce evaporation.`);
            else if (temp > 35) advice.push(`High temperatures (${temp}°C) — ensure adequate irrigation. Mulching can help conserve soil moisture.`);
            else if (temp < 10) advice.push(`Cold conditions (${temp}°C) — protect young seedlings from frost. Consider using plastic mulch.`);
            else advice.push(`Temperature is moderate (${temp}°C) — favorable conditions for most crop activities.`);

            if (humidity > 80) advice.push(`High humidity (${humidity}%) may promote fungal diseases — monitor crops for signs of blight or mildew.`);
            if (rain > 5) advice.push(`Rain expected (${rain}mm) — postpone pesticide spraying and ensure proper field drainage.`);
            if (wind > 20) advice.push(`Strong winds (${wind} km/h) — avoid spraying operations. Protect newly transplanted seedlings.`);
        }

        return advice.join(' ');
    },

    getSprayAdvice: (data) => {
        const wind = data.current.windSpeed;
        const rain = data.forecast[0] ? data.forecast[0].rainPrep : 0;
        const lang = window.I18n ? window.I18n.lang : 'en';

        if (lang === 'hi') {
            if (wind > 15 || rain > 2) {
                return `वर्तमान परिस्थितियाँ छिड़काव के लिए उपयुक्त नहीं हैं। हवा: ${wind} कि.मी./घंटा, अपेक्षित बारिश: ${rain}mm। शांत मौसम की प्रतीक्षा करें।`;
            }
            return `हवा (${wind} कि.मी./घंटा) और कम बारिश की संभावना — अगले 24 घंटे कीटनाशक या पर्णीय उर्वरक छिड़काव के लिए उत्तम हैं। सर्वोत्तम समय: सुबह 6-9 बजे या शाम 4-6 बजे।`;
        }

        if (wind > 15 || rain > 2) {
            return `Current conditions are NOT ideal for spraying. Wind: ${wind} km/h, Expected rain: ${rain}mm. Wait for calmer conditions.`;
        }
        return `Wind speed (${wind} km/h) and low rain probability make the next 24 hours optimal for pesticide or foliar fertilizer application. Best time: early morning (6-9 AM) or late afternoon (4-6 PM).`;
    }
};

window.WeatherPage = WeatherPage;
