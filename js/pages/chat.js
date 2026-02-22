// js/pages/chat.js
// AI Chat — Gemini LLM powered with voice, location-aware

const ChatPage = {
    history: [],
    isWaiting: false,

    render: (container) => {
        const loc = window.LocationService ? window.LocationService.getLocation() : {};
        const city = loc.city || 'India';
        const isGemini = window.GeminiService && window.GeminiService.isConfigured();
        const engineLabel = isGemini ? `🟢 ${t('chat.geminiAi')}` : `🟡 ${t('chat.offlineKb')}`;

        // Auto-welcome on first visit
        if (ChatPage.history.length === 0) {
            ChatPage.history.push({
                role: 'bot',
                text: `🙏 Namaste! Main AI Kosh Kisan Mitra hoon — aapka kisan sahayak.\n\nI can help with:\n🌾 Crop guidance & seed varieties\n💰 Mandi prices for ${city}\n⛅ Weather-based farming advice\n🐛 Pest & disease solutions\n🏛️ Government schemes (PM-KISAN, PMFBY)\n🧪 Fertilizer recommendations\n\nAsk me anything! Voice 🎤 bhi use kar sakte hain.`
            });
        }

        let html = `
            <div class="page flex flex-col h-full" id="chatPage" style="padding: 16px 16px 0 16px;">
                <div class="section-header mb-8 shrink-0">
                    <div class="section-title">
                        <span class="emoji" style="font-size: 1.5rem;">🤖</span> ${t('chat.title')}
                    </div>
                    <div class="flex items-center gap-8">
                        <div class="text-xs flex items-center gap-4" style="color: ${isGemini ? 'var(--success)' : 'var(--accent)'};">
                            <span class="w-2 h-2 rounded-full inline-block" style="background: ${isGemini ? 'var(--success)' : 'var(--accent)'}; animation: pulse-generic 2s ease-in-out infinite;"></span>
                            ${engineLabel}
                        </div>
                    </div>
                </div>
                
                <!-- Location Bar -->
                <div class="flex items-center gap-8 mb-8 p-8 rounded-lg" style="background: var(--bg-surface); border: 1px solid var(--border); font-size: 0.75rem;">
                    <span>📍</span>
                    <span class="text-muted">${city}${loc.state ? ', ' + loc.state : ''}</span>
                    <span class="text-muted">•</span>
                    <span class="cursor-pointer text-primary-light" onclick="ChatPage.changeLocation()" style="color: var(--primary-light);">${t('chat.change')}</span>
                    ${!isGemini ? `<span class="text-muted">•</span><span class="cursor-pointer" onclick="ChatPage.showApiKeyPrompt()" style="color: var(--accent); font-size: 0.7rem;">${t('chat.addApiKey')}</span>` : ''}
                </div>

                <div class="chat-messages" id="chatMessages">
        `;

        ChatPage.history.forEach(msg => {
            html += ChatPage.renderBubble(msg.role, msg.text);
        });

        html += `
                </div>

                <div class="shrink-0 pt-8 pb-16 sticky bottom-0" style="background: var(--bg-body); border-top: 1px solid var(--border);">
                    <!-- Suggestions -->
                    <div class="scroll-row mb-12">
                        <button class="chip" data-query="Wheat ka mandi bhav kya hai?">🌾 ${t('chat.mandiPrice')}</button>
                        <button class="chip" data-query="What are the best seed varieties for rice in ${loc.state || 'my state'}?">🌱 ${t('chat.seeds')}</button>
                        <button class="chip" data-query="What government schemes can I benefit from?">🏛️ ${t('chat.schemes')}</button>
                        <button class="chip" data-query="How to manage pests in cotton organically?">🐛 ${t('chat.pestHelp')}</button>
                        <button class="chip" data-query="Irrigation advice for ${city}">💧 ${t('chat.water')}</button>
                    </div>
                    
                    <div class="flex gap-8 items-center p-4" style="background: var(--bg-card-solid); border-radius: 28px; border: 1px solid var(--border);">
                        <button class="icon-btn mx-4" id="chatVoiceBtn" style="width: 44px; height: 44px; min-height: 44px; background: var(--danger); border-color: var(--danger);">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
                        </button>
                        <input type="text" id="chatInput" style="background: transparent; border: none; color: var(--text-primary); padding: 8px 12px; flex: 1; outline: none; font-family: var(--font); font-size: 0.9rem;" placeholder="${t('chat.askAbout')}" onkeypress="if(event.key === 'Enter') ChatPage.handleSendClick()">
                        <button class="icon-btn mr-4" id="chatSendBtn" style="width: 44px; height: 44px; min-height: 44px; background: var(--primary-dark); border: none;" onclick="ChatPage.handleSendClick()">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                        </button>
                    </div>
                </div>
            </div>
            <style>
                main.app-content { padding-bottom: calc(var(--nav-h)); }
            </style>
        `;

        container.innerHTML = html;
        ChatPage.attachSpeakHandlers();
        ChatPage.scrollToBottom();

        // Setup suggestion chips
        container.querySelectorAll('.chip[data-query]').forEach(chip => {
            chip.addEventListener('click', () => {
                ChatPage.sendQuery(chip.dataset.query);
            });
        });

        // Setup mic button
        const micBtn = document.getElementById('chatVoiceBtn');
        if (window.VoiceService) {
            micBtn.addEventListener('click', () => {
                window.VoiceService.setButton(micBtn);
                window.VoiceService.listen((transcript) => {
                    document.getElementById('chatInput').value = transcript;
                    setTimeout(() => ChatPage.handleSendClick(), 500);
                });
            });
        }
    },

    renderBubble: (role, text) => {
        // Convert markdown-style bold and newlines for display
        let displayText = text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');

        const speakBtnHtml = role === 'bot'
            ? `<button class="speak-btn" data-speak-text>🔊 Read Aloud</button>` : '';

        return `
            <div class="chat-bubble ${role}">
                <div>${displayText}</div>
                ${speakBtnHtml}
            </div>
        `;
    },

    attachSpeakHandlers: () => {
        const messagesDiv = document.getElementById('chatMessages');
        if (!messagesDiv) return;
        messagesDiv.querySelectorAll('.speak-btn[data-speak-text]').forEach(btn => {
            if (btn.dataset.bound) return;
            btn.dataset.bound = 'true';
            btn.addEventListener('click', (e) => {
                const bubble = e.target.closest('.chat-bubble');
                if (bubble) {
                    const textDiv = bubble.querySelector('div');
                    if (textDiv && window.VoiceService) {
                        window.VoiceService.speak(textDiv.textContent);
                    }
                }
            });
        });
    },

    handleSendClick: () => {
        if (ChatPage.isWaiting) return;
        const input = document.getElementById('chatInput');
        const text = input.value.trim();
        if (text) {
            ChatPage.sendQuery(text);
            input.value = '';
        }
    },

    sendQuery: async (text) => {
        if (ChatPage.isWaiting) return;
        ChatPage.isWaiting = true;

        // Add user message
        ChatPage.history.push({ role: 'user', text });
        const messagesDiv = document.getElementById('chatMessages');
        messagesDiv.insertAdjacentHTML('beforeend', ChatPage.renderBubble('user', text));
        ChatPage.scrollToBottom();

        // Disable send button
        const sendBtn = document.getElementById('chatSendBtn');
        if (sendBtn) sendBtn.style.opacity = '0.5';

        // Typing indicator
        const typingId = 'typing_' + Date.now();
        messagesDiv.insertAdjacentHTML('beforeend', `
            <div class="chat-bubble bot" id="${typingId}">
                <div class="flex items-center gap-4 h-6">
                    <span style="width:8px;height:8px;background:var(--text-muted);border-radius:50%;animation:bounce 0.6s ease-in-out infinite;"></span>
                    <span style="width:8px;height:8px;background:var(--text-muted);border-radius:50%;animation:bounce 0.6s ease-in-out infinite;animation-delay:0.1s;"></span>
                    <span style="width:8px;height:8px;background:var(--text-muted);border-radius:50%;animation:bounce 0.6s ease-in-out infinite;animation-delay:0.2s;"></span>
                </div>
            </div>
        `);
        ChatPage.scrollToBottom();

        // Get AI response (Gemini or Fallback)
        let response;
        try {
            response = await window.GeminiService.chat(text);
        } catch (e) {
            console.error('Chat error:', e);
            response = "Sorry, I encountered an error. Please try again.";
        }

        // Remove typing indicator
        const t = document.getElementById(typingId);
        if (t) t.remove();

        // Display response
        ChatPage.history.push({ role: 'bot', text: response });
        messagesDiv.insertAdjacentHTML('beforeend', ChatPage.renderBubble('bot', response));
        ChatPage.attachSpeakHandlers();
        ChatPage.scrollToBottom();

        // Re-enable send button
        if (sendBtn) sendBtn.style.opacity = '1';
        ChatPage.isWaiting = false;

        // Auto-speak if voice enabled
        if (window.StorageService.getPrefs().voiceEnabled) {
            window.VoiceService.speak(response);
        }
    },

    changeLocation: async () => {
        const city = prompt('Enter your city name:');
        if (!city) return;

        try {
            const results = await window.WeatherService.searchCity(city);
            if (results.length > 0) {
                const r = results[0];
                const state = r.admin || '';
                window.LocationService.setLocation(r.name, state, r.lat, r.lon);
                window.App.showToast(`📍 Location set to ${r.name}, ${state}`, 'success');
                // Re-render chat
                ChatPage.render(document.getElementById('appContent'));
            } else {
                window.App.showToast('City not found. Try a different name.', 'warning');
            }
        } catch (e) {
            window.App.showToast('Could not search city. Check internet.', 'danger');
        }
    },

    showApiKeyPrompt: () => {
        const key = prompt('Enter your free Gemini API key:\n\nGet one at: https://aistudio.google.com/apikey\n(No credit card needed)');
        if (key && key.trim()) {
            window.AIKoshConfig.GEMINI_API_KEY = key.trim();
            window.App.showToast('🟢 Gemini AI activated! Try asking a question.', 'success');
            ChatPage.render(document.getElementById('appContent'));
        }
    },

    scrollToBottom: () => {
        const msgs = document.getElementById('chatMessages');
        if (msgs) {
            msgs.scrollTo({ top: msgs.scrollHeight, behavior: 'smooth' });
        }
    }
};

window.ChatPage = ChatPage;
