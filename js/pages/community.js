// js/pages/community.js
// Community Seed Bank & Knowledge Hub — Decentralized agricultural intelligence

const CommunityPage = {
    activeTab: 'seeds',

    // Curated farmer stories from the strategic document
    farmerStories: [
        {
            title: "Khapli Wheat Revival in Jalgaon",
            region: "Jalgaon, Maharashtra",
            emoji: "🌾",
            summary: "Local farmers revived the ancient Khapli (Emmer) wheat variety, a climate-resilient grain that thrives without chemical fertilizers. Its high nutritional value and premium market price have restored economic dignity to smallholder operations.",
            tags: ["Native Variety", "Organic", "Premium Price"]
        },
        {
            title: "Pipariya Tur Dal — GI Registration",
            region: "Pipariya, Madhya Pradesh",
            emoji: "🫘",
            summary: "The uniquely flavored Pipariya Tur Dal is undergoing Geographical Indication (GI) registration. This recognition protects the genetic identity of local varieties and guarantees farmers a premium price that reflects the terroir and traditional cultivation methods.",
            tags: ["GI Tag", "Indigenous", "MP Heritage"]
        },
        {
            title: "Community Seed Bank — Mandla",
            region: "Mandla, Madhya Pradesh",
            emoji: "🏦",
            summary: "Tribal farming communities in Mandla established a community-managed seed bank preserving 40+ native rice varieties. This initiative reduces dependency on expensive commercial seeds and maintains the genetic biodiversity crucial for climate adaptation.",
            tags: ["Tribal Farming", "Biodiversity", "Self-Reliance"]
        },
        {
            title: "Zero-Budget Natural Farming",
            region: "Andhra Pradesh",
            emoji: "🌿",
            summary: "Over 7 lakh farmers in Andhra Pradesh adopted Zero Budget Natural Farming (ZBNF), eliminating purchased inputs entirely. Using Jeevamrutha (fermented cow dung culture) and Beejamrutha (seed treatment), farmers report restored soil health and stable yields at near-zero input cost.",
            tags: ["ZBNF", "Organic", "Zero Input Cost"]
        }
    ],

    render(container) {
        container.innerHTML = `
            <div class="page" id="communityPage">
                <div class="section-header mb-16">
                    <div class="section-title">
                        <span class="emoji">🏘️</span> Community Hub
                    </div>
                </div>

                <!-- Tabs -->
                <div class="tabs mb-16">
                    <button class="tab ${this.activeTab === 'seeds' ? 'active' : ''}" onclick="CommunityPage.switchTab('seeds')">🌱 Seed Bank</button>
                    <button class="tab ${this.activeTab === 'knowledge' ? 'active' : ''}" onclick="CommunityPage.switchTab('knowledge')">💡 Knowledge</button>
                    <button class="tab ${this.activeTab === 'stories' ? 'active' : ''}" onclick="CommunityPage.switchTab('stories')">🏆 Stories</button>
                </div>

                <div id="communityContent"></div>
            </div>
        `;

        this.switchTab(this.activeTab);
    },

    switchTab(tab) {
        this.activeTab = tab;
        document.querySelectorAll('#communityPage .tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('#communityPage .tab').forEach(t => {
            if ((tab === 'seeds' && t.textContent.includes('Seed')) ||
                (tab === 'knowledge' && t.textContent.includes('Knowledge')) ||
                (tab === 'stories' && t.textContent.includes('Stories'))) {
                t.classList.add('active');
            }
        });

        const content = document.getElementById('communityContent');
        if (tab === 'seeds') this.renderSeeds(content);
        else if (tab === 'knowledge') this.renderKnowledge(content);
        else this.renderStories(content);
    },

    renderSeeds(container) {
        const seeds = window.StorageService.getSeeds();

        let html = `
            <div class="flex justify-between items-center mb-16">
                <div class="text-sm text-muted">${seeds.length} varieties preserved</div>
                <button class="btn btn-sm btn-primary" onclick="CommunityPage.showAddSeedModal()">+ Add Variety</button>
            </div>
        `;

        if (seeds.length === 0) {
            html += `
                <div class="empty-state">
                    <div class="empty-state-icon">🌱</div>
                    <div class="empty-state-title">Start Your Seed Bank</div>
                    <div class="empty-state-text">Record native & heritage seed varieties to preserve local agricultural biodiversity and reduce dependency on commercial seeds.</div>
                    <button class="btn btn-primary mt-16" onclick="CommunityPage.showAddSeedModal()">+ Add First Variety</button>
                </div>
            `;
        } else {
            seeds.forEach(s => {
                const germBadge = s.germinationRate >= 80 ? 'success' : s.germinationRate >= 50 ? 'warning' : 'danger';
                html += `
                    <div class="card mb-8 seed-card">
                        <div class="flex justify-between items-center mb-8">
                            <div>
                                <div class="font-bold">${s.name}</div>
                                <div class="text-xs text-muted">${s.cropType} • Origin: ${s.origin}</div>
                            </div>
                            <span class="badge badge-${germBadge}">${s.germinationRate}% germ.</span>
                        </div>
                        <div class="text-xs text-muted mb-4">${s.traits}</div>
                        <div class="flex justify-between items-center text-xs">
                            <span class="text-muted">Stock: ${s.quantity} | Last: ${s.lastMultiplied || 'N/A'}</span>
                            <button class="btn btn-sm btn-outline" style="padding: 2px 8px; min-height: 24px; font-size: 0.65rem;" onclick="CommunityPage.deleteSeed('${s.id}')">🗑️</button>
                        </div>
                    </div>
                `;
            });
        }

        container.innerHTML = html;
    },

    renderKnowledge(container) {
        const posts = window.StorageService.getKnowledge();

        let html = `
            <div class="card mb-16">
                <div class="card-title mb-8"><span>💡</span> Share Agronomic Tip</div>
                <div class="text-xs text-muted mb-8">Share successful techniques with neighboring farmers. Use the mic button for voice-to-text dictation.</div>
                <textarea id="knowledgeInput" class="form-input" rows="3" placeholder="e.g., I treated stem borers organically using neem oil spray at 5ml/L during early morning for 3 days..."></textarea>
                <div class="flex gap-8 mt-8">
                    <button class="btn btn-primary flex-1" onclick="CommunityPage.postKnowledge()">📤 Share</button>
                    <button class="btn btn-outline" onclick="CommunityPage.voiceToKnowledge()">🎤 Dictate</button>
                </div>
            </div>
        `;

        if (posts.length === 0) {
            html += `
                <div class="text-center text-muted py-24">
                    <div style="font-size: 2rem; margin-bottom: 8px;">🤝</div>
                    <div class="text-sm">No community posts yet. Be the first to share your agricultural wisdom!</div>
                </div>
            `;
        } else {
            posts.forEach(p => {
                html += `
                    <div class="card mb-8 knowledge-card">
                        <div class="flex items-center gap-8 mb-8">
                            <div class="knowledge-avatar">👨‍🌾</div>
                            <div>
                                <div class="font-bold text-sm">${p.author || 'Local Farmer'}</div>
                                <div class="text-xs text-muted">${p.date} • ${p.region || 'Your Region'}</div>
                            </div>
                        </div>
                        <div class="text-sm">${p.content}</div>
                        ${p.tags ? `<div class="flex gap-4 mt-8">${p.tags.map(t => `<span class="badge badge-info">${t}</span>`).join('')}</div>` : ''}
                    </div>
                `;
            });
        }

        container.innerHTML = html;
    },

    renderStories(container) {
        let html = `<div class="text-xs text-muted mb-16">Inspiring stories of Indian farmer innovation and resilience</div>`;

        this.farmerStories.forEach(s => {
            html += `
                <div class="card mb-12 story-card">
                    <div class="flex items-center gap-12 mb-8">
                        <div style="font-size:2rem">${s.emoji}</div>
                        <div>
                            <div class="font-bold">${s.title}</div>
                            <div class="text-xs text-muted">📍 ${s.region}</div>
                        </div>
                    </div>
                    <div class="text-sm text-muted mb-8">${s.summary}</div>
                    <div class="flex gap-4 flex-wrap">
                        ${s.tags.map(t => `<span class="badge badge-accent">${t}</span>`).join('')}
                    </div>
                    <button class="btn btn-sm btn-outline mt-8" onclick="window.VoiceService.speak('${s.title}. ${s.summary.replace(/'/g, '')}')">🔊 Listen</button>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    showAddSeedModal() {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.id = 'addSeedModal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <div class="modal-title">🌱 Register Seed Variety</div>
                    <button class="icon-btn btn-sm" onclick="document.getElementById('addSeedModal').remove()">✕</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label class="form-label">Variety Name</label>
                        <input type="text" id="seedName" class="form-input" placeholder="e.g., Khapli Wheat (Local)">
                    </div>
                    <div class="grid-2">
                        <div class="form-group">
                            <label class="form-label">Crop Type</label>
                            <input type="text" id="seedCropType" class="form-input" placeholder="e.g., Wheat, Rice">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Origin/Village</label>
                            <input type="text" id="seedOrigin" class="form-input" placeholder="e.g., Jalgaon, MH">
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Key Traits & Adaptation</label>
                        <input type="text" id="seedTraits" class="form-input" placeholder="e.g., Drought resistant, high protein, organic-friendly">
                    </div>
                    <div class="grid-2">
                        <div class="form-group">
                            <label class="form-label">Stock Quantity</label>
                            <input type="text" id="seedQty" class="form-input" placeholder="e.g., 5 kg">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Germination Rate (%)</label>
                            <input type="number" id="seedGerm" class="form-input" placeholder="85" min="0" max="100">
                        </div>
                    </div>
                    <button class="btn btn-primary btn-block mt-16" onclick="CommunityPage.saveSeed()">💾 Save Variety</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    },

    saveSeed() {
        const name = document.getElementById('seedName').value.trim();
        const cropType = document.getElementById('seedCropType').value.trim();
        const origin = document.getElementById('seedOrigin').value.trim();
        const traits = document.getElementById('seedTraits').value.trim();
        const quantity = document.getElementById('seedQty').value.trim();
        const germinationRate = parseInt(document.getElementById('seedGerm').value) || 0;

        if (!name || !cropType) {
            window.App.showToast('Please enter variety name and crop type', 'warning');
            return;
        }

        const seed = {
            id: 'seed_' + Date.now(),
            name,
            cropType,
            origin: origin || 'Local',
            traits: traits || 'No traits recorded',
            quantity: quantity || 'Unknown',
            germinationRate,
            lastMultiplied: new Date().toISOString().split('T')[0],
            timestamp: Date.now()
        };

        window.StorageService.saveSeed(seed);
        document.getElementById('addSeedModal').remove();
        window.App.showToast('Seed variety registered!', 'success');
        this.render(document.getElementById('appContent'));
    },

    deleteSeed(id) {
        if (confirm('Remove this seed variety?')) {
            window.StorageService.deleteSeed(id);
            this.render(document.getElementById('appContent'));
            window.App.showToast('Variety removed', 'info');
        }
    },

    postKnowledge() {
        const textarea = document.getElementById('knowledgeInput');
        const content = (textarea.value || '').trim();
        if (!content) {
            window.App.showToast('Please write or dictate a tip first', 'warning');
            return;
        }

        const city = window.LocationService ? window.LocationService.getCity() : 'Unknown';
        const post = {
            id: 'kn_' + Date.now(),
            content,
            author: 'You',
            region: city,
            date: new Date().toLocaleDateString('en-IN'),
            tags: CommunityPage.autoTag(content),
            timestamp: Date.now()
        };

        window.StorageService.saveKnowledgePost(post);
        window.App.showToast('Tip shared with community!', 'success');
        this.render(document.getElementById('appContent'));
        // Switch to knowledge tab
        setTimeout(() => this.switchTab('knowledge'), 100);
    },

    autoTag(text) {
        const tags = [];
        const lower = text.toLowerCase();
        if (lower.includes('organic') || lower.includes('neem') || lower.includes('natural')) tags.push('Organic');
        if (lower.includes('pest') || lower.includes('insect') || lower.includes('borer')) tags.push('Pest Control');
        if (lower.includes('fertil') || lower.includes('urea') || lower.includes('dap')) tags.push('Fertilizer');
        if (lower.includes('water') || lower.includes('irrigat') || lower.includes('rain')) tags.push('Water Mgmt');
        if (lower.includes('seed') || lower.includes('variety') || lower.includes('sow')) tags.push('Seeds');
        if (lower.includes('harvest') || lower.includes('yield') || lower.includes('crop')) tags.push('Harvest');
        return tags.length > 0 ? tags : ['General'];
    },

    voiceToKnowledge() {
        if (!window.VoiceService || !window.VoiceService.recognition) {
            window.App.showToast('Voice input not available', 'warning');
            return;
        }

        window.App.showToast('🎤 Listening... speak your tip', 'info');
        window.VoiceService.listen((text) => {
            const textarea = document.getElementById('knowledgeInput');
            if (textarea && text) {
                textarea.value = (textarea.value ? textarea.value + ' ' : '') + text;
                window.App.showToast('Voice captured!', 'success');
            }
        });
    }
};

window.CommunityPage = CommunityPage;
