// js/services/gemini.js
// Gemini AI Service — Free LLM for Agriculture Chat

const GeminiService = {
    // System prompt — agriculture expert personality
    systemPrompt: `You are "AI Kosh Kisan Mitra", an expert agriculture assistant for Indian farmers. You are knowledgeable about:
- All major Indian crops (wheat, rice, cotton, sugarcane, soybean, mustard, pulses, vegetables, fruits)
- Crop cultivation practices: sowing, irrigation, fertilization, pest management, harvesting
- Indian agricultural schemes: PM-KISAN, PMFBY, Soil Health Card, AgriStack, eNAM
- Mandi prices, MSP (Minimum Support Price), APMC markets
- Weather impact on farming, seasonal advice (Kharif, Rabi, Zaid)
- Seed varieties recommended by ICAR/state universities
- Organic and natural farming practices
- Soil health, water conservation, drip irrigation

RULES:
- Give concise, practical answers (2-4 sentences max unless asked for detail)
- Use simple language a farmer can understand
- Include specific numbers (prices, quantities, dates) when possible
- Mention relevant government schemes when applicable
- If asked about mandi prices, give approximate recent ranges
- If you don't know something specific, say so honestly
- You can respond in Hindi if the user asks in Hindi
- Always be encouraging and supportive of the farmer`,

    conversationHistory: [],

    isConfigured() {
        const config = window.AIKoshConfig;
        return config && config.GEMINI_API_KEY && config.GEMINI_API_KEY.trim() !== '';
    },

    async chat(userMessage) {
        if (!this.isConfigured()) {
            return this.fallbackResponse(userMessage);
        }

        const config = window.AIKoshConfig;
        const model = config.GEMINI_MODEL || 'gemini-2.0-flash';
        const apiKey = config.GEMINI_API_KEY;
        const url = `${config.GEMINI_API_URL}/${model}:generateContent?key=${apiKey}`;

        // Add location context
        const loc = window.LocationService ? window.LocationService.getLocation() : {};
        const locationContext = loc.city ? `\n[User location: ${loc.city}, ${loc.state || 'India'}]` : '';

        // Build conversation
        this.conversationHistory.push({ role: 'user', parts: [{ text: userMessage + locationContext }] });

        // Keep conversation history manageable (last 10 exchanges)
        const recentHistory = this.conversationHistory.slice(-20);

        const requestBody = {
            system_instruction: {
                parts: [{ text: this.systemPrompt }]
            },
            contents: recentHistory,
            generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 500,
                topP: 0.95
            }
        };

        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody)
            });

            if (!res.ok) {
                const errorText = await res.text();
                console.error('Gemini API Error:', res.status, errorText);

                if (res.status === 429) {
                    return "⏳ I've reached the free API limit. Please try again in a minute. (Gemini free tier: ~15 requests/min)";
                }
                if (res.status === 400) {
                    // Reset conversation on bad request
                    this.conversationHistory = [];
                    return this.fallbackResponse(userMessage);
                }
                return this.fallbackResponse(userMessage);
            }

            const data = await res.json();

            if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                const reply = data.candidates[0].content.parts[0].text;
                this.conversationHistory.push({ role: 'model', parts: [{ text: reply }] });
                return reply;
            } else {
                console.warn('Unexpected Gemini response:', data);
                return this.fallbackResponse(userMessage);
            }

        } catch (error) {
            console.error('Gemini fetch error:', error);
            return this.fallbackResponse(userMessage);
        }
    },

    // Fallback when API is not configured or fails
    fallbackResponse(text) {
        const q = text.toLowerCase();
        const loc = window.LocationService ? window.LocationService.getLocation() : {};
        const city = loc.city || 'your area';
        const state = loc.state || 'India';

        // Enhanced local knowledge base
        if (q.includes('wheat') && (q.includes('price') || q.includes('rate') || q.includes('bhav'))) {
            return `🌾 **Wheat Mandi Prices (${state}):**\nCurrent range: ₹2,400 – ₹2,800/quintal in major mandis. MSP 2025-26: ₹2,275/qtl.\n\nTip: Check eNAM (enam.gov.in) for real-time prices in mandis near ${city}. Compare 3-4 mandis before selling.`;
        }
        if (q.includes('rice') || q.includes('paddy') || q.includes('dhan') || q.includes('chawal')) {
            if (q.includes('price') || q.includes('rate') || q.includes('bhav')) {
                return `🍚 **Paddy/Rice Prices (${state}):**\nPaddy MSP: ₹2,300/qtl (Common), ₹2,320/qtl (Grade A).\nBasmati: ₹3,500-5,500/qtl depending on variety.\n\nCheck eNAM for live rates near ${city}.`;
            }
            return `🍚 **Rice/Paddy Guidance for ${state}:**\nKharif crop, ~140 days cycle. Requires standing water. Top varieties: Pusa Basmati 1121 (export quality), Swarna (drought-resistant for eastern India). Critical water at Panicle Initiation stage. Start tracking in your Logbook!`;
        }
        if (q.includes('cotton') || q.includes('kapas')) {
            return `🏵️ **Cotton (${state})**:\nMSP: ₹7,521/qtl (Medium Staple), ₹7,621/qtl (Long Staple) for 2025-26.\nCurrent market: ₹6,800-7,200/qtl.\n\nUse drip irrigation for 40% water saving. Watch for bollworm — use pheromone traps.`;
        }
        if (q.includes('soybean') || q.includes('soya')) {
            return `🫘 **Soybean (${state})**:\nMSP: ₹4,892/qtl. Market range: ₹4,200-5,000/qtl.\nKharif crop, 100-day cycle. JS 335 variety for central India. Don't waterlog — very sensitive to excess water.`;
        }
        if (q.includes('mustard') || q.includes('sarson')) {
            return `🌻 **Mustard (${state})**:\nMSP: ₹5,950/qtl. Market range: ₹5,500-6,800/qtl.\nRabi crop, 110 days. Needs 2-3 irrigations. Watch for Mustard Aphid. Pusa Jaikisan is high-yielding bold variety.`;
        }
        if (q.includes('sugarcane') || q.includes('ganna')) {
            return `🌿 **Sugarcane (${state})**:\nFRP: ₹340/qtl (linked to 10.25% recovery). State-wise SAP may be higher.\n365-day crop. Co 0238 for North India, Co 86032 for tropical regions. Regular irrigation critical.`;
        }
        if (q.includes('weather') || q.includes('mausam') || q.includes('rain') || q.includes('barish')) {
            return `⛅ **Weather for ${city}:**\nPlease check the Weather tab for the latest 7-day forecast. I recommend:\n1. Use the ⛅ Forecast button on Dashboard\n2. Search your exact city for localized data\n\nTip: Best spraying window is when wind < 15 km/h and no rain expected for 6 hours.`;
        }
        if (q.includes('mandi') || q.includes('market') || q.includes('sell') || q.includes('bech')) {
            return `🏪 **Mandi Prices near ${city}, ${state}:**\nFor real-time APMC mandi prices:\n1. Visit agmarknet.gov.in\n2. Check eNAM app (enam.gov.in)\n3. Call Kisan Call Centre: 1800-180-1551 (toll-free)\n\nTip: Compare 3-4 nearby mandis. Sell when modal price > MSP for best returns.`;
        }
        if (q.includes('pest') || q.includes('keeda') || q.includes('rog') || q.includes('disease')) {
            return `🐛 **Pest Management:**\nFor integrated pest management:\n1. Neem oil spray (5ml/L) — broad spectrum organic\n2. Yellow sticky traps for whitefly\n3. Pheromone traps for bollworm\n4. Bio-agents: Trichogramma cards (6/acre)\n\nContact your nearest KVK for free advice. Check Guidance tab for crop-specific info.`;
        }
        if (q.includes('fertilizer') || q.includes('khad') || q.includes('urea') || q.includes('dap')) {
            return `🧪 **Fertilizer Guide:**\nGet soil tested first (free at KVK).\n• Urea: Split doses — 50% basal, 25% tillering, 25% flowering\n• DAP: Apply at sowing (50kg/acre for wheat)\n• MOP: 25-30 kg/acre\n\nSubsidy: Check mKisan app for subsidized rates near ${city}. Neem-coated urea recommended.`;
        }
        if (q.includes('scheme') || q.includes('yojana') || q.includes('pm') || q.includes('subsidy') || q.includes('government')) {
            return `🏛️ **Key Farmer Schemes:**\n1. **PM-KISAN**: ₹6,000/year (pmkisan.gov.in)\n2. **PMFBY**: Crop insurance (pmfby.gov.in)\n3. **Soil Health Card**: Free soil testing\n4. **KCC**: Kisan Credit Card at 4% interest\n5. **eNAM**: Online mandi trading\n\nCall Kisan Call Centre: 1800-180-1551 for help.`;
        }
        if (q.includes('water') || q.includes('irrigation') || q.includes('sinchai') || q.includes('pani')) {
            return `💧 **Irrigation Advice for ${state}:**\n1. Drip irrigation saves 40-60% water\n2. Mulching reduces evaporation by 25%\n3. Water early morning or late evening\n4. PM KUSUM: Solar pump subsidy up to 60%\n5. Check PMKSY (Pradhan Mantri Krishi Sinchayee Yojana) for micro-irrigation subsidy.`;
        }
        if (q.includes('namaste') || q.includes('hi') || q.includes('hello') || q.includes('hey')) {
            return `🙏 **Namaste! Main AI Kosh Kisan Mitra hoon.**\nI can help you with:\n• 🌾 Crop guidance & seed varieties\n• 💰 Mandi prices & MSP\n• ⛅ Weather-based farming advice\n• 🐛 Pest & disease management\n• 🏛️ Government schemes\n• 🧪 Fertilizer recommendations\n\nAsk me anything! You can also use voice 🎤`;
        }

        // Default
        return `I can help you with crop guidance, mandi prices, weather advice, pest management, government schemes, and more for ${city}, ${state}.\n\n💡 **Tip:** For AI-powered answers, add your free Gemini API key in Settings. Get one at aistudio.google.com (no credit card needed).`;
    },

    clearHistory() {
        this.conversationHistory = [];
    }
};

window.GeminiService = GeminiService;
