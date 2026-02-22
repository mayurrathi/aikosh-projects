// js/config.js
// Central configuration for AIKosh Crop Logbook

window.AIKoshConfig = {
    // ============================================
    // GOOGLE GEMINI API — Free LLM for AI Chat
    // ============================================
    // Get a free API key from https://aistudio.google.com/apikey
    // No credit card required. Free tier ~15 RPM.
    GEMINI_API_KEY: '',

    // Gemini model to use (free tier models)
    GEMINI_MODEL: 'gemini-2.0-flash',

    // Gemini API endpoint  
    GEMINI_API_URL: 'https://generativelanguage.googleapis.com/v1beta/models',

    // ============================================
    // SARVAM AI — Text-to-Speech Configuration
    // ============================================
    // Sign up at https://dashboard.sarvam.ai/ for free ₹1000 credits
    // Then paste your API Subscription Key below:
    SARVAM_API_KEY: '',

    // TTS Model: 'bulbul:v3' (latest, 30+ voices) or 'bulbul:v2' (legacy)
    TTS_MODEL: 'bulbul:v3',

    // Speaker voice for Bulbul v3:
    // Female: Priya, Neha, Pooja, Simran, Kavya, Ishita, Shreya, Roopa, Ritu, Amelia, Sophia, Tanya, Shruti, Suhani, Kavitha, Rupali
    // Male: Shubh (default), Aditya, Rahul, Rohan, Amit, Dev, Ratan, Varun, Manan, Sumit, Kabir, Aayan, Ashutosh, Advait, Anand, Tarun, Sunny, Mani, Gokul, Vijay, Mohit, Rehan, Soham
    TTS_SPEAKER: 'Priya',

    // Speech pace: 0.5 (slow) to 2.0 (fast). Default: 1.0
    TTS_PACE: 1.0,

    // Use proxy server to avoid CORS (recommended)
    USE_PROXY: true,

    // Proxy server URL
    PROXY_URL: 'http://localhost:3001/api/tts',

    // Direct Sarvam API URL (used when USE_PROXY is false)
    SARVAM_API_URL: 'https://api.sarvam.ai/text-to-speech/convert'
};
