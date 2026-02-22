// js/pages/inputs.js
// Input Tracker & Counterfeit Verification — iFMS-style fertilizer/pesticide management

const InputsPage = {
    activeTab: 'log',

    // Mock verified product registry (represents iFMS/agrochemical registry data)
    verifiedProducts: {
        'BAT-URA-2026-7781': { name: 'IFFCO Urea (46% N)', type: 'fertilizer', manufacturer: 'IFFCO', status: 'genuine', expiry: '2027-03' },
        'BAT-DAP-2026-4492': { name: 'IFFCO DAP (18-46-0)', type: 'fertilizer', manufacturer: 'IFFCO', status: 'genuine', expiry: '2027-06' },
        'BAT-MOP-2026-1133': { name: 'IPL MOP (60% K₂O)', type: 'fertilizer', manufacturer: 'IPL', status: 'genuine', expiry: '2027-01' },
        'BAT-PES-2026-5566': { name: 'Chlorantraniliprole 18.5% SC', type: 'pesticide', manufacturer: 'FMC India', status: 'genuine', expiry: '2027-09' },
        'BAT-HRB-2026-FAKE': { name: 'Biochlor Herbicide', type: 'herbicide', manufacturer: 'Unknown', status: 'counterfeit', reason: 'Reported in Sagar, MP — destroys crops while weeds survive' },
        'BAT-PES-2025-EXP1': { name: 'Lambda Cyhalothrin 5% EC', type: 'pesticide', manufacturer: 'Crystal Crop', status: 'expired', expiry: '2025-08' },
    },

    // Mock nearby dealer data (iFMS/e-Urvarak style)
    mockDealers: [
        { name: 'Kisan Krishi Kendra', dist: '2.3 km', urea: 45, dap: 12, mop: 8, verified: true },
        { name: 'Shri Balaji Agro', dist: '4.7 km', urea: 0, dap: 25, mop: 15, verified: true },
        { name: 'Bharat Fertilizer Depot', dist: '6.1 km', urea: 80, dap: 30, mop: 0, verified: true },
        { name: 'Jai Kisan Agri Store', dist: '8.5 km', urea: 120, dap: 0, mop: 22, verified: false },
        { name: 'National Agri Supplies', dist: '12.0 km', urea: 200, dap: 55, mop: 40, verified: true },
    ],

    render(container) {
        const inputs = window.StorageService.getInputs();
        const costSummary = window.StorageService.getInputCostSummary();

        container.innerHTML = `
            <div class="page" id="inputsPage">
                <div class="section-header mb-16">
                    <div class="section-title">
                        <span class="emoji">🧪</span> ${t('inp.title')}
                    </div>
                    <button class="btn btn-sm btn-primary" onclick="InputsPage.showAddModal()">${t('inp.add')}</button>
                </div>

                <!-- Cost Summary -->
                <div class="grid-3 mb-16">
                    <div class="stat-card">
                        <div class="stat-value">₹${(costSummary.total / 1000).toFixed(1)}K</div>
                        <div class="stat-label">${t('inp.totalSpent')}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${inputs.length}</div>
                        <div class="stat-label">${t('inp.purchases')}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${Object.keys(costSummary.byType).length}</div>
                        <div class="stat-label">${t('inp.types')}</div>
                    </div>
                </div>

                <!-- Tabs -->
                <div class="tabs mb-16">
                    <button class="tab ${this.activeTab === 'log' ? 'active' : ''}" onclick="InputsPage.switchTab('log')">📋 ${t('inp.purchaseLog')}</button>
                    <button class="tab ${this.activeTab === 'verify' ? 'active' : ''}" onclick="InputsPage.switchTab('verify')">🔍 ${t('inp.verifyProduct')}</button>
                    <button class="tab ${this.activeTab === 'dealers' ? 'active' : ''}" onclick="InputsPage.switchTab('dealers')">📍 ${t('inp.nearbyDealers')}</button>
                </div>

                <div id="inputsContent"></div>
            </div>
        `;

        this.switchTab(this.activeTab);
    },

    switchTab(tab) {
        this.activeTab = tab;
        document.querySelectorAll('#inputsPage .tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('#inputsPage .tab').forEach(t => {
            if ((tab === 'log' && t.textContent.includes('Purchase')) ||
                (tab === 'verify' && t.textContent.includes('Verify')) ||
                (tab === 'dealers' && t.textContent.includes('Dealers'))) {
                t.classList.add('active');
            }
        });

        const content = document.getElementById('inputsContent');
        if (tab === 'log') this.renderLog(content);
        else if (tab === 'verify') this.renderVerify(content);
        else this.renderDealers(content);
    },

    renderLog(container) {
        const inputs = window.StorageService.getInputs();

        if (inputs.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📦</div>
                    <div class="empty-state-title">${t('inp.noInputs')}</div>
                    <div class="empty-state-text">${t('inp.trackExpenses')}</div>
                    <button class="btn btn-primary mt-16" onclick="InputsPage.showAddModal()">${t('inp.logFirst')}</button>
                </div>
            `;
            return;
        }

        const typeIcons = { fertilizer: '🧪', pesticide: '🐛', herbicide: '🌿', seed: '🌱', other: '📦' };
        let html = '';
        inputs.forEach(inp => {
            const icon = typeIcons[inp.type] || '📦';
            html += `
                <div class="card mb-8">
                    <div class="flex justify-between items-center">
                        <div class="flex items-center gap-12">
                            <div class="list-item-icon">${icon}</div>
                            <div>
                                <div class="font-bold text-sm">${inp.name}</div>
                                <div class="text-xs text-muted">${inp.type} • ${inp.quantity} • ${inp.date}</div>
                                ${inp.batchNumber ? `<div class="text-xs text-muted">Batch: ${inp.batchNumber}</div>` : ''}
                            </div>
                        </div>
                        <div class="text-right">
                            <div class="font-mono font-bold" style="color: var(--accent)">₹${parseFloat(inp.cost).toLocaleString('en-IN')}</div>
                            <button class="btn btn-sm btn-outline mt-4" style="padding: 4px 8px; min-height: 28px; font-size: 0.7rem;" onclick="InputsPage.deleteInput('${inp.id}')">🗑️</button>
                        </div>
                    </div>
                </div>
            `;
        });
        container.innerHTML = html;
    },

    renderVerify(container) {
        container.innerHTML = `
            <div class="card mb-16">
                <div class="card-title mb-12">
                    <span>🔍</span> Verify Product Authenticity
                </div>
                <div class="text-xs text-muted mb-12">
                    Enter the batch number from the product label to check if it's genuine, expired, or counterfeit.
                </div>
                <div class="flex gap-8">
                    <input type="text" id="verifyBatchInput" class="form-input" placeholder="e.g., BAT-URA-2026-7781" style="flex:1">
                    <button class="btn btn-primary" onclick="InputsPage.verifyBatch()">Check</button>
                </div>
            </div>
            <div id="verifyResult"></div>

            <div class="card mt-16">
                <div class="card-title mb-8"><span>⚠️</span> Recent Fraud Alerts</div>
                <div class="crisis-alert">
                    <div class="crisis-alert-icon">🚨</div>
                    <div>
                        <div class="crisis-alert-title">Biochlor Herbicide — COUNTERFEIT</div>
                        <div class="crisis-alert-text">Reported in Sagar, MP (Chakeri & Pipariya Chamari villages). FIR filed. Destroys soybean crops — weeds survive. <strong>DO NOT PURCHASE.</strong></div>
                    </div>
                </div>
            </div>

            <div class="text-xs text-muted mt-16 text-center">
                Demo batch codes: BAT-URA-2026-7781 (genuine), BAT-HRB-2026-FAKE (counterfeit), BAT-PES-2025-EXP1 (expired)
            </div>
        `;
    },

    verifyBatch() {
        const input = document.getElementById('verifyBatchInput');
        const batch = (input.value || '').trim().toUpperCase();
        const resultDiv = document.getElementById('verifyResult');

        if (!batch) {
            resultDiv.innerHTML = '<div class="text-center text-muted py-12">Enter a batch number to verify</div>';
            return;
        }

        const product = this.verifiedProducts[batch];

        if (!product) {
            resultDiv.innerHTML = `
                <div class="card" style="border-color: var(--warning); background: var(--warning-light);">
                    <div class="flex items-center gap-12">
                        <span style="font-size: 2rem;">❓</span>
                        <div>
                            <div class="font-bold" style="color: var(--warning)">Product Not Found</div>
                            <div class="text-xs text-muted">Batch "${batch}" is not in our verified registry. Exercise caution — request dealer license and manufacturer verification.</div>
                        </div>
                    </div>
                </div>
            `;
            return;
        }

        if (product.status === 'genuine') {
            resultDiv.innerHTML = `
                <div class="card" style="border-color: var(--success); background: var(--success-light);">
                    <div class="flex items-center gap-12">
                        <span style="font-size: 2rem;">✅</span>
                        <div>
                            <div class="font-bold" style="color: var(--success)">GENUINE Product Verified</div>
                            <div class="text-sm mt-4">${product.name}</div>
                            <div class="text-xs text-muted">Manufacturer: ${product.manufacturer} • Expiry: ${product.expiry}</div>
                        </div>
                    </div>
                </div>
            `;
        } else if (product.status === 'counterfeit') {
            resultDiv.innerHTML = `
                <div class="card" style="border-color: var(--danger); background: var(--danger-light);">
                    <div class="flex items-center gap-12">
                        <span style="font-size: 2rem;">🚨</span>
                        <div>
                            <div class="font-bold" style="color: var(--danger)">⛔ COUNTERFEIT — DO NOT USE</div>
                            <div class="text-sm mt-4">${product.name}</div>
                            <div class="text-xs" style="color: var(--danger)">${product.reason}</div>
                            <div class="text-xs text-muted mt-4">Report to: Agriculture Department Helpline 1800-180-1551</div>
                        </div>
                    </div>
                </div>
            `;
            // Voice alert for counterfeit
            if (window.VoiceService) {
                window.VoiceService.speak('Warning! This product has been identified as counterfeit. Do not use it. It may destroy your crops.');
            }
        } else if (product.status === 'expired') {
            resultDiv.innerHTML = `
                <div class="card" style="border-color: var(--warning); background: var(--warning-light);">
                    <div class="flex items-center gap-12">
                        <span style="font-size: 2rem;">⚠️</span>
                        <div>
                            <div class="font-bold" style="color: var(--warning)">EXPIRED Product</div>
                            <div class="text-sm mt-4">${product.name}</div>
                            <div class="text-xs text-muted">Expired: ${product.expiry} • Manufacturer: ${product.manufacturer}</div>
                            <div class="text-xs" style="color: var(--warning)">Expired products may be ineffective or harmful. Request fresh stock.</div>
                        </div>
                    </div>
                </div>
            `;
        }
    },

    renderDealers(container) {
        const city = window.LocationService ? window.LocationService.getCity() : 'Your Area';
        let html = `
            <div class="market-info-banner mb-16">
                <span>📍</span>
                <span>Showing dealers near <strong>${city}</strong> (iFMS/e-Urvarak data)</span>
            </div>
        `;

        this.mockDealers.forEach(d => {
            const ureaStatus = d.urea > 0 ? `<span class="badge badge-success">${d.urea} bags</span>` : '<span class="badge badge-danger">Out</span>';
            const dapStatus = d.dap > 0 ? `<span class="badge badge-success">${d.dap} bags</span>` : '<span class="badge badge-danger">Out</span>';
            const mopStatus = d.mop > 0 ? `<span class="badge badge-success">${d.mop} bags</span>` : '<span class="badge badge-danger">Out</span>';

            html += `
                <div class="card mb-8">
                    <div class="flex justify-between items-center mb-8">
                        <div>
                            <div class="font-bold text-sm">${d.name}</div>
                            <div class="text-xs text-muted">${d.dist} away ${d.verified ? '• ✅ Verified' : ''}</div>
                        </div>
                    </div>
                    <div class="grid-3 text-center">
                        <div>
                            <div class="text-[0.65rem] text-muted uppercase font-bold mb-4">Urea</div>
                            ${ureaStatus}
                        </div>
                        <div>
                            <div class="text-[0.65rem] text-muted uppercase font-bold mb-4">DAP</div>
                            ${dapStatus}
                        </div>
                        <div>
                            <div class="text-[0.65rem] text-muted uppercase font-bold mb-4">MOP</div>
                            ${mopStatus}
                        </div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    showAddModal() {
        const journeys = window.StorageService.getJourneys().filter(j => j.status === 'active');
        let journeyOptions = `<option value="">${t('inp.noJourney')}</option>`;
        journeys.forEach(j => {
            journeyOptions += `<option value="${j.id}">${j.cropName} (${j.sowDate})</option>`;
        });

        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.id = 'addInputModal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <div class="modal-title">📦 ${t('inp.logPurchase')}</div>
                    <button class="icon-btn btn-sm" onclick="document.getElementById('addInputModal').remove()">✕</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label class="form-label">${t('inp.productName')}</label>
                        <input type="text" id="inputName" class="form-input" placeholder="${I18n.lang === 'hi' ? 'जैसे IFFCO यूरिया 45kg' : 'e.g., IFFCO Urea 45kg'}">
                    </div>
                    <div class="grid-2">
                        <div class="form-group">
                            <label class="form-label">${t('inp.type')}</label>
                            <select id="inputType" class="form-select">
                                <option value="fertilizer">🧪 ${t('inp.fertilizer')}</option>
                                <option value="pesticide">🐛 ${t('inp.pesticide')}</option>
                                <option value="herbicide">🌿 ${t('inp.herbicide')}</option>
                                <option value="seed">🌱 ${t('inp.seed')}</option>
                                <option value="water">💧 ${t('inp.water')}</option>
                                <option value="other">📦 ${t('inp.other')}</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">${t('inp.cost')}</label>
                            <input type="number" id="inputCost" class="form-input" placeholder="1200">
                        </div>
                    </div>
                    <div class="grid-2">
                        <div class="form-group">
                            <label class="form-label">${t('inp.quantity')}</label>
                            <input type="text" id="inputQty" class="form-input" placeholder="${I18n.lang === 'hi' ? 'जैसे 2 बोरी' : 'e.g., 2 bags'}">
                        </div>
                        <div class="form-group">
                            <label class="form-label">${t('inp.batchNumber')}</label>
                            <input type="text" id="inputBatch" class="form-input" placeholder="${I18n.lang === 'hi' ? 'वैकल्पिक' : 'Optional'}">
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">${t('inp.linkJourney')}</label>
                        <select id="inputJourney" class="form-select">
                            ${journeyOptions}
                        </select>
                    </div>
                    <button class="btn btn-primary btn-block mt-16" onclick="InputsPage.saveInput()">💾 ${t('inp.save')}</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    },

    saveInput() {
        const name = document.getElementById('inputName').value.trim();
        const type = document.getElementById('inputType').value;
        const cost = document.getElementById('inputCost').value;
        const quantity = document.getElementById('inputQty').value.trim();
        const batchNumber = document.getElementById('inputBatch').value.trim();
        const journeyId = document.getElementById('inputJourney').value;

        if (!name || !cost) {
            window.App.showToast('Please enter product name and cost', 'warning');
            return;
        }

        const input = {
            id: 'inp_' + Date.now(),
            name,
            type,
            cost,
            quantity: quantity || '1 unit',
            batchNumber,
            journeyId,
            date: new Date().toISOString().split('T')[0],
            timestamp: Date.now()
        };

        window.StorageService.saveInput(input);
        document.getElementById('addInputModal').remove();
        window.App.showToast('Input purchase logged!', 'success');
        this.render(document.getElementById('appContent'));
    },

    deleteInput(id) {
        if (confirm(t('inp.deleteConfirm'))) {
            window.StorageService.deleteInput(id);
            this.render(document.getElementById('appContent'));
            window.App.showToast('Purchase deleted', 'info');
        }
    }
};

window.InputsPage = InputsPage;
