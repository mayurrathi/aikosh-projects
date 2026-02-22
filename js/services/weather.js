// js/services/weather.js
// Weather Service using Open-Meteo API (Free, No Auth Required)

const WeatherService = {
    // Default location (e.g., Central India / Nagpur fallback if geolocation fails)
    defaultLat: 21.1458,
    defaultLon: 79.0882,

    // Open-Meteo base URL
    baseUrl: 'https://api.open-meteo.com/v1/forecast',

    async fetchWeather(lat, lon) {
        try {
            const latitude = lat || this.defaultLat;
            const longitude = lon || this.defaultLon;

            // Fetch current weather and 7-day daily forecast
            const params = new URLSearchParams({
                latitude: latitude,
                longitude: longitude,
                current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
                daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum',
                timezone: 'Asia/Kolkata'
            });

            const res = await fetch(`${this.baseUrl}?${params.toString()}`);
            if (!res.ok) throw new Error("Failed to fetch weather data");

            const data = await res.json();
            return this.formatWeatherData(data);
        } catch (error) {
            console.error("WeatherAPI Error:", error);
            // Return null so the UI can handle the error state
            return null;
        }
    },

    // Map WMO weather codes to emojis and text descriptions
    // https://open-meteo.com/en/docs#weathervariables
    getWeatherDescription(code) {
        const codes = {
            0: { desc: "Clear sky", emoji: "☀️" },
            1: { desc: "Mainly clear", emoji: "🌤️" },
            2: { desc: "Partly cloudy", emoji: "⛅" },
            3: { desc: "Overcast", emoji: "☁️" },
            45: { desc: "Fog", emoji: "🌫️" },
            48: { desc: "Depositing rime fog", emoji: "🌫️" },
            51: { desc: "Light drizzle", emoji: "🌧️" },
            53: { desc: "Moderate drizzle", emoji: "🌧️" },
            55: { desc: "Dense drizzle", emoji: "🌧️" },
            56: { desc: "Light freezing drizzle", emoji: "🌨️" },
            57: { desc: "Dense freezing drizzle", emoji: "🌨️" },
            61: { desc: "Slight rain", emoji: "🌦️" },
            63: { desc: "Moderate rain", emoji: "🌧️" },
            65: { desc: "Heavy rain", emoji: "🌧️" },
            66: { desc: "Light freezing rain", emoji: "🌨️" },
            67: { desc: "Heavy freezing rain", emoji: "🌨️" },
            71: { desc: "Slight snow fall", emoji: "🌨️" },
            73: { desc: "Moderate snow fall", emoji: "❄️" },
            75: { desc: "Heavy snow fall", emoji: "❄️" },
            77: { desc: "Snow grains", emoji: "❄️" },
            80: { desc: "Slight rain showers", emoji: "🌦️" },
            81: { desc: "Moderate rain showers", emoji: "🌧️" },
            82: { desc: "Violent rain showers", emoji: "⛈️" },
            85: { desc: "Slight snow showers", emoji: "🌨️" },
            86: { desc: "Heavy snow showers", emoji: "❄️" },
            95: { desc: "Thunderstorm", emoji: "⛈️" },
            96: { desc: "Thunderstorm with slight hail", emoji: "⛈️" },
            99: { desc: "Thunderstorm with heavy hail", emoji: "⛈️" }
        };

        return codes[code] || { desc: "Unknown", emoji: "🌡️" };
    },

    formatWeatherData(data) {
        if (!data || !data.current) return null;

        const currentCode = data.current.weather_code;
        const currentDetails = this.getWeatherDescription(currentCode);

        return {
            current: {
                temp: Math.round(data.current.temperature_2m),
                feelsLike: Math.round(data.current.apparent_temperature),
                humidity: data.current.relative_humidity_2m,
                windSpeed: data.current.wind_speed_10m,
                description: currentDetails.desc,
                emoji: currentDetails.emoji,
                isDay: data.current.is_day
            },
            forecast: data.daily.time.map((time, index) => {
                const code = data.daily.weather_code[index];
                const details = this.getWeatherDescription(code);

                return {
                    date: time,
                    dayName: new Date(time).toLocaleDateString('en-US', { weekday: 'short' }),
                    minTemp: Math.round(data.daily.temperature_2m_min[index]),
                    maxTemp: Math.round(data.daily.temperature_2m_max[index]),
                    rainPrep: data.daily.precipitation_sum[index],
                    description: details.desc,
                    emoji: details.emoji
                }
            })
        };
    },

    // Helper to get user location
    getUserLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error("Geolocation not supported"));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        lat: position.coords.latitude,
                        lon: position.coords.longitude
                    });
                },
                (error) => {
                    reject(error);
                },
                { timeout: 5000 }
            );
        });
    },

    // Geocoding — search city name → lat/lon using Open-Meteo free geocoding API (no key needed)
    geocodeUrl: 'https://geocoding-api.open-meteo.com/v1/search',

    async searchCity(name) {
        try {
            if (!name || name.trim().length < 2) return [];
            const params = new URLSearchParams({
                name: name.trim(),
                count: 8,
                language: 'en',
                format: 'json'
            });
            const res = await fetch(`${this.geocodeUrl}?${params.toString()}`);
            if (!res.ok) return [];
            const data = await res.json();
            if (!data.results) return [];
            return data.results.map(r => ({
                name: r.name,
                admin: r.admin1 || '',
                country: r.country || '',
                lat: r.latitude,
                lon: r.longitude,
                label: `${r.name}${r.admin1 ? ', ' + r.admin1 : ''}${r.country ? ', ' + r.country : ''}`
            }));
        } catch (e) {
            console.error('Geocoding error:', e);
            return [];
        }
    }
};

window.WeatherService = WeatherService;
