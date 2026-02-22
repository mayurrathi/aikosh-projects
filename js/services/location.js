// js/services/location.js
// Location Tracker Service — provides localized context across the app

const LocationService = {
    currentLocation: null,
    currentCity: null,
    watchId: null,

    // Indian city coordinates for reverse geocoding fallback
    majorCities: [
        { name: 'Delhi', state: 'Delhi', lat: 28.61, lon: 77.23 },
        { name: 'Mumbai', state: 'Maharashtra', lat: 19.07, lon: 72.88 },
        { name: 'Bengaluru', state: 'Karnataka', lat: 12.97, lon: 77.59 },
        { name: 'Chennai', state: 'Tamil Nadu', lat: 13.08, lon: 80.27 },
        { name: 'Kolkata', state: 'West Bengal', lat: 22.57, lon: 88.36 },
        { name: 'Hyderabad', state: 'Telangana', lat: 17.38, lon: 78.49 },
        { name: 'Pune', state: 'Maharashtra', lat: 18.52, lon: 73.85 },
        { name: 'Ahmedabad', state: 'Gujarat', lat: 23.02, lon: 72.57 },
        { name: 'Jaipur', state: 'Rajasthan', lat: 26.91, lon: 75.78 },
        { name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.85, lon: 80.95 },
        { name: 'Chandigarh', state: 'Punjab', lat: 30.73, lon: 76.78 },
        { name: 'Bhopal', state: 'Madhya Pradesh', lat: 23.26, lon: 77.41 },
        { name: 'Nagpur', state: 'Maharashtra', lat: 21.15, lon: 79.09 },
        { name: 'Indore', state: 'Madhya Pradesh', lat: 22.72, lon: 75.86 },
        { name: 'Patna', state: 'Bihar', lat: 25.61, lon: 85.14 },
        { name: 'Raipur', state: 'Chhattisgarh', lat: 21.25, lon: 81.63 },
        { name: 'Ranchi', state: 'Jharkhand', lat: 23.34, lon: 85.31 },
        { name: 'Bhubaneswar', state: 'Odisha', lat: 20.30, lon: 85.82 },
        { name: 'Thiruvananthapuram', state: 'Kerala', lat: 8.52, lon: 76.94 },
        { name: 'Guwahati', state: 'Assam', lat: 26.14, lon: 91.74 },
        { name: 'Ludhiana', state: 'Punjab', lat: 30.90, lon: 75.86 },
        { name: 'Amritsar', state: 'Punjab', lat: 31.63, lon: 74.87 },
        { name: 'Varanasi', state: 'Uttar Pradesh', lat: 25.32, lon: 83.01 },
        { name: 'Kanpur', state: 'Uttar Pradesh', lat: 26.45, lon: 80.35 },
        { name: 'Surat', state: 'Gujarat', lat: 21.17, lon: 72.83 },
        { name: 'Rajkot', state: 'Gujarat', lat: 22.30, lon: 70.80 },
        { name: 'Visakhapatnam', state: 'Andhra Pradesh', lat: 17.69, lon: 83.22 },
        { name: 'Coimbatore', state: 'Tamil Nadu', lat: 11.00, lon: 76.96 },
        { name: 'Mysuru', state: 'Karnataka', lat: 12.30, lon: 76.65 },
        { name: 'Jodhpur', state: 'Rajasthan', lat: 26.29, lon: 73.02 },
    ],

    // Initialize — call on app startup
    async init() {
        // Check if we have saved location
        const saved = localStorage.getItem('aikosh_location');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                this.currentLocation = parsed;
                this.currentCity = parsed.city || null;
                console.log('📍 Location loaded from cache:', this.currentCity);
                return;
            } catch (e) { /* ignore */ }
        }

        // Try geolocation
        await this.detectLocation();
    },

    async detectLocation() {
        try {
            const pos = await new Promise((resolve, reject) => {
                if (!navigator.geolocation) return reject('Not supported');
                navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000 });
            });

            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;

            // Reverse geocode using Open-Meteo
            let cityName = 'Unknown';
            let stateName = '';
            try {
                const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=&latitude=${lat}&longitude=${lon}&count=1`);
                // Open-Meteo doesn't support reverse geocoding directly, so use nearest major city
                cityName = this.findNearestCity(lat, lon);
            } catch (e) {
                cityName = this.findNearestCity(lat, lon);
            }

            const nearest = this.majorCities.find(c => c.name === cityName);
            stateName = nearest ? nearest.state : '';

            this.currentLocation = { lat, lon, city: cityName, state: stateName };
            this.currentCity = cityName;
            this.saveLocation();
            console.log('📍 Location detected:', cityName, stateName);

        } catch (err) {
            console.warn('📍 Geolocation failed, using default (Nagpur):', err);
            this.currentLocation = { lat: 21.15, lon: 79.09, city: 'Nagpur', state: 'Maharashtra' };
            this.currentCity = 'Nagpur';
            this.saveLocation();
        }
    },

    findNearestCity(lat, lon) {
        let nearest = this.majorCities[0];
        let minDist = Infinity;
        this.majorCities.forEach(city => {
            const dist = Math.sqrt(Math.pow(lat - city.lat, 2) + Math.pow(lon - city.lon, 2));
            if (dist < minDist) {
                minDist = dist;
                nearest = city;
            }
        });
        return nearest.name;
    },

    setLocation(city, state, lat, lon) {
        this.currentLocation = { lat, lon, city, state };
        this.currentCity = city;
        this.saveLocation();
        console.log('📍 Location set to:', city, state);
        // Dispatch event for other components
        window.dispatchEvent(new CustomEvent('locationChanged', { detail: this.currentLocation }));
    },

    saveLocation() {
        localStorage.setItem('aikosh_location', JSON.stringify(this.currentLocation));
    },

    getLocation() {
        return this.currentLocation || { lat: 21.15, lon: 79.09, city: 'Nagpur', state: 'Maharashtra' };
    },

    getCity() {
        return this.currentCity || 'Nagpur';
    },

    getState() {
        return (this.currentLocation && this.currentLocation.state) || 'Maharashtra';
    },

    getCoords() {
        const loc = this.getLocation();
        return { lat: loc.lat, lon: loc.lon };
    },

    // ─── Shared City Picker Modal ───
    // Used by Market, Weather, News, Dashboard, Chat — single source of truth
    showCityPicker(onSelect) {
        // Remove existing if any
        const existing = document.getElementById('cityPickerModal');
        if (existing) existing.remove();

        const lang = window.I18n ? window.I18n.lang : 'en';
        const title = lang === 'hi' ? '📍 अपना शहर चुनें' : '📍 Select Your City';
        const searchPh = lang === 'hi' ? 'शहर खोजें...' : 'Search city...';

        // Group cities by state
        const stateMap = {};
        this.majorCities.forEach(c => {
            if (!stateMap[c.state]) stateMap[c.state] = [];
            stateMap[c.state].push(c);
        });

        let cityHtml = '';
        Object.entries(stateMap).sort((a, b) => a[0].localeCompare(b[0])).forEach(([state, cities]) => {
            cityHtml += `<div class="text-xs text-muted font-bold uppercase tracking-wide mt-12 mb-4">${state}</div>`;
            cities.forEach(c => {
                const active = c.name === this.currentCity ? 'style="background:var(--primary-glow);border-color:var(--primary-light);"' : '';
                cityHtml += `
                    <button class="city-pick-btn" ${active}
                        onclick="LocationService._pickCity('${c.name}','${c.state}',${c.lat},${c.lon})"
                        data-name="${c.name.toLowerCase()}">
                        <span class="font-bold">${c.name}</span>
                    </button>`;
            });
        });

        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.id = 'cityPickerModal';
        modal.style.zIndex = '500';
        modal.innerHTML = `
            <div class="modal-content" onclick="event.stopPropagation()" style="max-height:80vh; overflow:hidden; display:flex; flex-direction:column;">
                <div class="modal-header">
                    <div class="modal-title">${title}</div>
                    <button class="icon-btn btn-sm" onclick="document.getElementById('cityPickerModal').remove()">✕</button>
                </div>
                <div style="padding: 12px 16px 0;">
                    <input type="text" id="cityPickerSearch" class="form-input" placeholder="${searchPh}" oninput="LocationService._filterCityPicker(this.value)">
                </div>
                <div id="cityPickerList" style="overflow-y:auto; padding: 0 16px 16px; flex:1;">
                    ${cityHtml}
                </div>
            </div>
        `;
        modal.onclick = () => modal.remove();
        document.body.appendChild(modal);

        // Store callback
        this._cityPickerCallback = onSelect;
        document.getElementById('cityPickerSearch').focus();
    },

    _filterCityPicker(query) {
        const q = query.toLowerCase().trim();
        const btns = document.querySelectorAll('#cityPickerList .city-pick-btn');
        btns.forEach(btn => {
            btn.style.display = btn.dataset.name.includes(q) ? '' : 'none';
        });
    },

    _pickCity(name, state, lat, lon) {
        this.setLocation(name, state, lat, lon);
        document.getElementById('cityPickerModal').remove();
        if (this._cityPickerCallback) {
            this._cityPickerCallback({ name, state, lat, lon });
        }
    },

    // Reusable location bar HTML for pages
    getLocationBar(onChangeFn) {
        const loc = this.getLocation();
        const lang = window.I18n ? window.I18n.lang : 'en';
        const changeLabel = lang === 'hi' ? 'बदलें' : 'Change';
        return `
            <div class="flex items-center gap-8 mb-16 p-10 rounded-lg" style="background: var(--bg-surface); border: 1px solid var(--border); font-size: 0.8rem;">
                <span>📍</span>
                <span class="font-bold">${loc.city}</span>
                <span class="text-muted">${loc.state ? ', ' + loc.state : ''}</span>
                <span style="margin-left:auto;" class="cursor-pointer" onclick="${onChangeFn}" style="color: var(--primary-light); font-size: 0.75rem;">🔄 ${changeLabel}</span>
            </div>
        `;
    }
};

window.LocationService = LocationService;
