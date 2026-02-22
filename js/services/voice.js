// js/services/voice.js
// Voice Service — Sarvam AI Bulbul v3 (natural Indian voice) with Web Speech API fallback

const VoiceService = {
    synth: window.speechSynthesis,
    recognition: null,
    isListening: false,
    isSpeaking: false,
    currentAudio: null,

    // Language mapping
    langMap: {
        'en': 'en-IN',
        'hi': 'hi-IN'
    },

    // Audio queue
    audioQueue: [],
    isProcessing: false,

    // UI Elements
    voiceBtn: null,

    init: () => {
        // Init Speech Recognition if supported
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            VoiceService.recognition = new SpeechRecognition();
            VoiceService.recognition.continuous = false;
            VoiceService.recognition.interimResults = false;

            VoiceService.recognition.onstart = () => {
                VoiceService.isListening = true;
                if (VoiceService.voiceBtn) VoiceService.voiceBtn.classList.add('listening');
                console.log("🗣️ Voice Recognition Started");
                window.App.showToast("Listening...", "info");
            };

            VoiceService.recognition.onend = () => {
                VoiceService.isListening = false;
                if (VoiceService.voiceBtn) VoiceService.voiceBtn.classList.remove('listening');
                console.log("🛑 Voice Recognition Ended");
            };

            VoiceService.recognition.onerror = (event) => {
                console.error("Voice Recognition Error:", event.error);
                if (event.error !== 'aborted') {
                    window.App.showToast(`Voice Error: ${event.error}`, "danger");
                }
                VoiceService.isListening = false;
                if (VoiceService.voiceBtn) VoiceService.voiceBtn.classList.remove('listening');
            };
        } else {
            console.warn("Speech Recognition not supported in this browser.");
        }

        // Pre-load Web Speech voices (for fallback)
        if (VoiceService.synth) {
            VoiceService.synth.getVoices();
            if (speechSynthesis.onvoiceschanged !== undefined) {
                speechSynthesis.onvoiceschanged = () => VoiceService.synth.getVoices();
            }
        }
    },

    setButton: (btnElement) => {
        VoiceService.voiceBtn = btnElement;
    },

    // --- Check if Sarvam AI is configured ---
    isSarvamConfigured: () => {
        const config = window.AIKoshConfig;
        return config && config.SARVAM_API_KEY && config.SARVAM_API_KEY.trim() !== '';
    },

    // --- Text to Speech (Sarvam AI Primary, Web Speech Fallback) ---
    speak: (text, forceLang = null) => {
        const prefs = window.StorageService.getPrefs();
        if (!prefs.voiceEnabled) return;

        // Stop any current speech
        VoiceService.stopSpeaking();

        if (!text || text.trim() === '') return;

        // Clean text for TTS
        const cleanText = text
            .replace(/[<>]/g, '') // Remove HTML tags
            .replace(/\s+/g, ' ') // Collapse whitespace
            .trim();

        if (cleanText === '') return;

        if (VoiceService.isSarvamConfigured()) {
            VoiceService.speakWithSarvam(cleanText, forceLang);
        } else {
            VoiceService.speakWithWebSpeech(cleanText, forceLang);
        }
    },

    // --- Sarvam AI TTS ---
    speakWithSarvam: async (text, forceLang = null) => {
        const config = window.AIKoshConfig;
        const prefs = window.StorageService.getPrefs();
        const langCode = forceLang || VoiceService.langMap[prefs.lang] || 'en-IN';

        // Sarvam has a 2500 char limit for v3
        const maxLen = config.TTS_MODEL === 'bulbul:v3' ? 2500 : 1500;
        const truncatedText = text.length > maxLen ? text.substring(0, maxLen) : text;

        const requestBody = {
            inputs: [truncatedText],
            target_language_code: langCode,
            speaker: config.TTS_SPEAKER || 'Priya',
            pace: config.TTS_PACE || 1.0,
            model: config.TTS_MODEL || 'bulbul:v3'
        };

        // Add API key for proxy mode
        if (config.USE_PROXY) {
            requestBody.apiKey = config.SARVAM_API_KEY;
        }

        const url = config.USE_PROXY ? config.PROXY_URL : config.SARVAM_API_URL;
        const headers = {
            'Content-Type': 'application/json'
        };

        // If not using proxy, add API key to headers
        if (!config.USE_PROXY) {
            headers['api-subscription-key'] = config.SARVAM_API_KEY;
        }

        try {
            VoiceService.isSpeaking = true;
            console.log('🔊 Sarvam AI TTS: Requesting audio...');

            const response = await fetch(url, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const errorData = await response.text();
                console.error('Sarvam API Error:', response.status, errorData);
                // Fallback to Web Speech
                console.log('⚠️ Falling back to Web Speech API');
                VoiceService.speakWithWebSpeech(text, forceLang);
                return;
            }

            const data = await response.json();

            if (data.audios && data.audios.length > 0) {
                const base64Audio = data.audios[0];
                await VoiceService.playBase64Audio(base64Audio);
                console.log('✅ Sarvam AI TTS: Audio played successfully');
            } else {
                console.warn('No audio returned from Sarvam API');
                VoiceService.speakWithWebSpeech(text, forceLang);
            }
        } catch (error) {
            console.error('Sarvam TTS Error:', error);
            // Fallback
            VoiceService.speakWithWebSpeech(text, forceLang);
        }
    },

    // --- Play Base64 audio ---
    playBase64Audio: (base64Data) => {
        return new Promise((resolve, reject) => {
            try {
                // Decode base64 to binary
                const binaryStr = atob(base64Data);
                const bytes = new Uint8Array(binaryStr.length);
                for (let i = 0; i < binaryStr.length; i++) {
                    bytes[i] = binaryStr.charCodeAt(i);
                }

                // Create audio blob
                const blob = new Blob([bytes.buffer], { type: 'audio/wav' });
                const audioUrl = URL.createObjectURL(blob);

                // Create audio element
                const audio = new Audio(audioUrl);
                VoiceService.currentAudio = audio;

                audio.onended = () => {
                    VoiceService.isSpeaking = false;
                    VoiceService.currentAudio = null;
                    URL.revokeObjectURL(audioUrl);
                    resolve();
                };

                audio.onerror = (e) => {
                    VoiceService.isSpeaking = false;
                    VoiceService.currentAudio = null;
                    URL.revokeObjectURL(audioUrl);
                    console.error('Audio playback error:', e);
                    reject(e);
                };

                audio.play().catch(err => {
                    console.error('Audio play() failed:', err);
                    VoiceService.isSpeaking = false;
                    reject(err);
                });
            } catch (e) {
                VoiceService.isSpeaking = false;
                reject(e);
            }
        });
    },

    // --- Web Speech API Fallback ---
    speakWithWebSpeech: (text, forceLang = null) => {
        if (!VoiceService.synth) return;

        if (VoiceService.synth.speaking) {
            VoiceService.synth.cancel();
        }

        const prefs = window.StorageService.getPrefs();
        const langCode = forceLang || VoiceService.langMap[prefs.lang] || 'en-IN';

        const utterThis = new SpeechSynthesisUtterance(text);
        utterThis.lang = langCode;

        // Try to find a good voice
        const voices = VoiceService.synth.getVoices();
        const preferredVoice = voices.find(v => v.lang === langCode) ||
            voices.find(v => v.lang.startsWith(langCode.split('-')[0]));
        if (preferredVoice) {
            utterThis.voice = preferredVoice;
        }

        utterThis.pitch = 1;
        utterThis.rate = 0.9;

        utterThis.onstart = () => { VoiceService.isSpeaking = true; };
        utterThis.onend = () => { VoiceService.isSpeaking = false; };
        utterThis.onerror = () => { VoiceService.isSpeaking = false; };

        VoiceService.synth.speak(utterThis);
    },

    // --- Stop Speaking ---
    stopSpeaking: () => {
        VoiceService.isSpeaking = false;

        // Stop Sarvam audio
        if (VoiceService.currentAudio) {
            VoiceService.currentAudio.pause();
            VoiceService.currentAudio.currentTime = 0;
            VoiceService.currentAudio = null;
        }

        // Stop Web Speech
        if (VoiceService.synth && VoiceService.synth.speaking) {
            VoiceService.synth.cancel();
        }
    },

    // --- Speech to Text ---
    listen: (onResultCallback) => {
        if (!VoiceService.recognition) {
            window.App.showToast("Voice input not supported on this device/browser.", "warning");
            return;
        }

        if (VoiceService.isListening) {
            VoiceService.recognition.stop();
            return;
        }

        // Stop any current speech before listening
        VoiceService.stopSpeaking();

        const prefs = window.StorageService.getPrefs();
        VoiceService.recognition.lang = VoiceService.langMap[prefs.lang] || 'en-IN';

        VoiceService.recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            console.log("🎤 Heard:", transcript);
            if (onResultCallback) onResultCallback(transcript);
        };

        try {
            VoiceService.recognition.start();
        } catch (e) {
            console.error(e);
            VoiceService.recognition.stop();
            setTimeout(() => VoiceService.recognition.start(), 100);
        }
    }
};

window.VoiceService = VoiceService;
