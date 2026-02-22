// js/pages/logbook.js
// Logbook Page — Crop Journey tracking with inline Input Resource logging

const LogbookPage = {
    render: (container) => {
        const journeys = window.StorageService.getJourneys();
        const activeJourneys = journeys.filter(j => j.status === 'active');
        const pastJourneys = journeys.filter(j => j.status === 'completed');

        let html = `
            <div class="page" id="logbookPage">
                <div class="section-header mb-16">
                    <div class="section-title">
                        <span class="emoji">📝</span> ${t('log.title')}
                    </div>
                </div>
        `;

        if (activeJourneys.length === 0 && pastJourneys.length === 0) {
            html += `
                <div class="empty-state">
                    <div class="empty-state-icon text-5xl">🌾</div>
                    <div class="empty-state-title">${t('log.welcome')}</div>
                    <div class="empty-state-text mb-24">${t('log.welcomeText')}</div>
                    <button class="btn btn-primary btn-block" onclick="LogbookPage.showNewJourneyModal()">
                        <span class="text-xl">+</span> ${t('log.startJourney')}
                    </button>
                </div>
            `;
        } else {
            html += `
                <button class="btn btn-primary btn-block mb-16" onclick="LogbookPage.showNewJourneyModal()">
                    <span class="text-xl" style="font-weight: 400">+</span> ${t('log.startJourney')}
                </button>
            `;

            if (activeJourneys.length > 0) {
                html += `
                    <div class="text-sm font-bold text-muted mb-12 uppercase tracking-wide">${t('log.activeCrops')}</div>
                    <div class="flex-col gap-12 mb-24">
                `;
                activeJourneys.forEach(j => {
                    html += LogbookPage.renderJourneyCard(j);
                });
                html += `</div>`;
            }

            if (pastJourneys.length > 0) {
                html += `
                    <div class="text-sm font-bold text-muted mb-12 uppercase tracking-wide">${t('log.pastHarvests')}</div>
                    <div class="flex-col gap-12">
                `;
                pastJourneys.forEach(j => {
                    html += LogbookPage.renderJourneyCard(j);
                });
                html += `</div>`;
            }
        }

        html += `
            </div>
            <div id="logbookModalArea"></div>
        `;

        container.innerHTML = html;

        setTimeout(() => {
            container.querySelectorAll('.progress-fill').forEach(bar => {
                bar.style.width = bar.dataset.target;
            });
        }, 50);
    },

    renderJourneyCard: (journey) => {
        const crop = window.CropData.getById(journey.cropId);
        const sowDate = new Date(journey.sowDate);
        const daysPassed = Math.floor((Date.now() - sowDate.getTime()) / (1000 * 60 * 60 * 24));
        const progress = journey.status === 'completed' ? 100 : Math.max(0, Math.min(100, Math.round((daysPassed / crop.durationDays) * 100)));

        let currentStage = "Sowing";
        for (let i = crop.cycle.length - 1; i >= 0; i--) {
            if (daysPassed >= crop.cycle[i].day) {
                currentStage = crop.cycle[i].stage;
                break;
            }
        }

        // Journey cost summary
        const costSummary = window.StorageService.getJourneyCostSummary(journey.id);
        const costLine = costSummary.total > 0
            ? `<div class="text-xs" style="color: var(--accent); margin-top: 4px;">₹${costSummary.total.toLocaleString('en-IN')} ${t('log.totalSpent').toLowerCase()}</div>`
            : '';

        return `
            <div class="card cursor-pointer" onclick="LogbookPage.viewJourney('${journey.id}')">
                <div class="flex justify-between items-center mb-12">
                    <div class="flex items-center gap-12">
                        <div class="text-3xl bg-surface p-8 rounded-lg">${crop.emoji}</div>
                        <div>
                            <div class="font-bold text-lg">${journey.cropName}</div>
                            <div class="text-xs text-muted">${t('log.sown')}: ${sowDate.toLocaleDateString()}</div>
                            ${costLine}
                        </div>
                    </div>
                    ${journey.status === 'active'
                ? `<div class="badge badge-accent">${t('log.active')}</div>`
                : `<div class="badge badge-success">${t('log.harvestedBadge')}</div>`
            }
                </div>
                
                <div class="mb-8">
                    <div class="flex justify-between text-xs mb-4">
                        <span class="text-secondary">${currentStage}</span>
                        <span class="text-muted font-mono">${progress}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: 0%" data-target="${progress}%"></div>
                    </div>
                </div>
            </div>
        `;
    },

    showNewJourneyModal: () => {
        const area = document.getElementById('logbookModalArea');
        const crops = window.CropData.getAll();
        const lang = window.I18n ? window.I18n.lang : 'en';

        let html = `
            <div class="modal-overlay" id="newJourneyModal" onclick="this.remove()">
                <div class="modal-content" onclick="event.stopPropagation()">
                    <div class="modal-handle"></div>
                    <h3 class="mb-16 font-bold text-lg">${t('log.selectCrop')}</h3>
                    
                    <div class="mb-16">
                        <input type="text" id="cropSearch" class="form-input" placeholder="${t('log.searchCrops')}" onkeyup="LogbookPage.filterCropSelection(this.value)">
                    </div>
                    
                    <div class="grid-3" id="cropSelectionGrid">
        `;

        crops.forEach(c => {
            html += `
                <div class="crop-card flex-col items-center justify-center" onclick="LogbookPage.startJourneySetup('${c.id}')">
                    <div class="crop-card-emoji text-3xl mb-4">${c.emoji}</div>
                    <div class="crop-card-name text-xs font-bold">${c.name[lang] || c.name.en}</div>
                    <div class="text-[10px] text-muted">${c.name.hi}</div>
                </div>
            `;
        });

        html += `
                    </div>
                </div>
            </div>
        `;
        area.innerHTML = html;
        document.getElementById('cropSearch').focus();
    },

    filterCropSelection: (query) => {
        const grid = document.getElementById('cropSelectionGrid');
        const results = window.CropData.search(query);
        const lang = window.I18n ? window.I18n.lang : 'en';

        if (results.length === 0) {
            grid.innerHTML = `<div class="text-center text-muted p-16 w-full" style="grid-column: 1 / -1">No crops found matching "${query}"</div>`;
            return;
        }

        let html = '';
        results.forEach(c => {
            html += `
                <div class="crop-card flex-col items-center justify-center p-12 bg-card border rounded-lg cursor-pointer hover:bg-surface" onclick="LogbookPage.startJourneySetup('${c.id}')">
                    <div class="text-3xl mb-4">${c.emoji}</div>
                    <div class="text-xs font-bold">${c.name[lang] || c.name.en}</div>
                    <div class="text-[10px] text-muted">${c.name.hi}</div>
                </div>
            `;
        });
        grid.innerHTML = html;
    },

    startJourneySetup: (cropId) => {
        const crop = window.CropData.getById(cropId);
        const area = document.getElementById('logbookModalArea');
        const today = new Date().toISOString().split('T')[0];
        const lang = window.I18n ? window.I18n.lang : 'en';
        const cropName = crop.name[lang] || crop.name.en;

        area.innerHTML = `
            <div class="modal-overlay" id="setupJourneyModal">
                <div class="modal-content">
                    <div class="modal-handle mb-16"></div>
                    <div class="flex justify-between items-center mb-24">
                        <h3 class="font-bold text-lg flex items-center gap-8">
                            <span>${crop.emoji}</span> ${t('log.startJourney')} — ${cropName}
                        </h3>
                        <button class="icon-btn btn-sm" onclick="document.getElementById('setupJourneyModal').remove()">✕</button>
                    </div>
                    
                    <div class="form-group mb-16">
                        <label class="form-label">${t('log.cropName')}</label>
                        <input type="text" id="journeyName" class="form-input" value="My ${cropName} Field">
                    </div>
                    
                    <div class="form-group mb-16">
                        <label class="form-label">${t('log.sowingDate')}</label>
                        <input type="date" id="sowDate" class="form-input" value="${today}" max="${today}">
                    </div>
                    
                    <div class="form-group mb-24">
                        <label class="form-label">${t('log.area')}</label>
                        <input type="number" id="plotArea" class="form-input" value="1" min="0.1" step="0.1">
                    </div>
                    
                    <div class="bg-primary-glow p-12 rounded-lg mb-24 border border-primary-light border-opacity-30">
                        <div class="text-sm font-bold text-primary-light mb-4">${t('log.estHarvest')}</div>
                        <div class="flex justify-between text-xs">
                            <span class="text-muted">${t('log.duration')}:</span>
                            <span class="font-mono">${crop.durationDays} ${t('log.days')}</span>
                        </div>
                    </div>
                    
                    <button class="btn btn-primary btn-block" onclick="LogbookPage.saveNewJourney('${crop.id}')">
                        ${t('log.createLogbook')}
                    </button>
                </div>
            </div>
        `;
    },

    saveNewJourney: (cropId) => {
        const name = document.getElementById('journeyName').value.trim();
        const sowDate = document.getElementById('sowDate').value;
        const area = document.getElementById('plotArea').value;

        if (!name || !sowDate || !area) {
            window.App.showToast(t('log.fillDetails'), "warning");
            return;
        }

        const newJourney = {
            id: 'j_' + Date.now().toString(36),
            cropId: cropId,
            cropName: name,
            sowDate: sowDate,
            area: parseFloat(area),
            status: 'active',
            createdAt: Date.now()
        };

        window.StorageService.saveJourney(newJourney);

        document.getElementById('logbookModalArea').innerHTML = '';
        window.App.showToast(`${name} ${t('log.title')}!`, "success");
        LogbookPage.render(document.getElementById('appContent'));
    },

    viewJourney: (journeyId) => {
        const journey = window.StorageService.getJourneyById(journeyId);
        if (!journey) return;

        const crop = window.CropData.getById(journey.cropId);
        const area = document.getElementById('logbookModalArea');
        const sowTime = new Date(journey.sowDate).getTime();
        const daysPassed = Math.floor((Date.now() - sowTime) / (1000 * 60 * 60 * 24));
        const todayStr = new Date().toISOString().split('T')[0];
        const isCompleted = journey.status === 'completed';

        // Journey input costs
        const costData = window.StorageService.getJourneyCostSummary(journeyId);
        const typeIcons = { fertilizer: '🧪', pesticide: '🐛', herbicide: '🌿', seed: '🌱', water: '💧', other: '📦' };

        let html = `
            <div class="modal-overlay" style="z-index: 300; background: var(--bg-body);">
                <div class="w-full h-full flex flex-col bg-body relative animate-slide-up overflow-y-auto">
                    
                    <!-- Header -->
                    <div class="sticky top-0 bg-card p-16 border-b z-10 flex justify-between items-center shadow-sm">
                        <button class="icon-btn btn-sm border-none bg-surface" onclick="this.closest('.modal-overlay').remove()">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                        </button>
                        <div class="font-bold text-lg">${journey.cropName}</div>
                        <button class="icon-btn btn-sm border-none bg-danger-light text-danger" onclick="LogbookPage.deleteJourney('${journeyId}')">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                        </button>
                    </div>

                    <div class="p-16 flex-1">
                        <!-- Stats Row -->
                        <div class="grid-2 mb-16">
                            <div class="bg-surface p-12 rounded-lg border">
                                <div class="text-xs text-muted font-bold uppercase mb-4">${t('log.sown')}</div>
                                <div class="font-mono text-sm">${new Date(journey.sowDate).toLocaleDateString()}</div>
                            </div>
                            <div class="bg-surface p-12 rounded-lg border">
                                <div class="text-xs text-muted font-bold uppercase mb-4">${t('log.area')}</div>
                                <div class="font-mono text-sm">${journey.area} ${t('common.acre')}</div>
                            </div>
                        </div>

                        ${!isCompleted ? `
                            <div class="bg-primary-glow p-16 rounded-xl border border-primary-light border-opacity-20 mb-16 relative overflow-hidden">
                                <div class="relative z-10">
                                    <div class="flex justify-between items-end mb-8">
                                        <div>
                                            <div class="text-sm font-bold text-primary-light mb-2">${t('common.day')} ${Math.max(0, daysPassed)}</div>
                                            <div class="text-xs text-muted">${t('common.of')} ~${crop.durationDays} ${t('log.days')}</div>
                                        </div>
                                        <div class="text-3xl">${crop.emoji}</div>
                                    </div>
                                    <div class="progress-bar h-2 bg-input/50">
                                        <div class="progress-fill" style="width: ${Math.min(100, Math.round((daysPassed / crop.durationDays) * 100))}%"></div>
                                    </div>
                                </div>
                            </div>
                        ` : `
                            <div class="bg-success-light p-16 rounded-xl border border-success border-opacity-30 mb-16 flex items-center justify-between">
                                <div>
                                    <div class="font-bold text-success mb-2">${t('log.harvestDone')}</div>
                                    <div class="text-xs text-muted">${t('log.journeyComplete')}</div>
                                </div>
                                <div class="text-3xl">🎉</div>
                            </div>
                        `}

                        <!-- ★ Input Costs Section ★ -->
                        <div class="section-header mb-12">
                            <div class="section-title"><span class="emoji">📊</span> ${t('log.inputCosts')}</div>
                            ${!isCompleted ? `<button class="btn btn-sm btn-primary" onclick="LogbookPage.showAddInputForJourney('${journeyId}')">+ ${t('log.addInput')}</button>` : ''}
                        </div>

                        ${costData.total > 0 ? `
                            <div class="card mb-16">
                                <div class="flex justify-between items-center mb-12">
                                    <div>
                                        <div class="text-xs text-muted uppercase">${t('log.totalSpent')}</div>
                                        <div class="font-mono text-xl font-bold" style="color: var(--accent)">₹${costData.total.toLocaleString('en-IN')}</div>
                                    </div>
                                    <div class="text-xs text-muted">${journey.area ? `₹${Math.round(costData.total / journey.area).toLocaleString('en-IN')} ${t('log.perAcre')}` : ''}</div>
                                </div>
                                <div class="flex-col gap-4">
                                    ${Object.entries(costData.byType).map(([type, amt]) => `
                                        <div class="flex justify-between items-center text-sm">
                                            <span>${typeIcons[type] || '📦'} ${t('inp.' + type, type)}</span>
                                            <span class="font-mono">₹${amt.toLocaleString('en-IN')}</span>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>

                            <!-- Input items -->
                            <div class="flex-col gap-8 mb-16">
                                ${costData.items.map(inp => `
                                    <div class="card mb-0" style="padding: 10px 12px;">
                                        <div class="flex justify-between items-center">
                                            <div class="flex items-center gap-8">
                                                <span>${typeIcons[inp.type] || '📦'}</span>
                                                <div>
                                                    <div class="text-sm font-bold">${inp.name}</div>
                                                    <div class="text-xs text-muted">${inp.quantity} • ${inp.date}</div>
                                                </div>
                                            </div>
                                            <div class="flex items-center gap-8">
                                                <span class="font-mono text-sm" style="color: var(--accent)">₹${parseFloat(inp.cost).toLocaleString('en-IN')}</span>
                                                ${!isCompleted ? `<button class="icon-btn btn-sm" style="min-height:24px;width:24px;font-size:0.7rem;" onclick="event.stopPropagation(); LogbookPage.deleteJourneyInput('${inp.id}', '${journeyId}')">🗑️</button>` : ''}
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        ` : `
                            <div class="card text-center mb-16" style="padding: 20px;">
                                <div class="text-muted text-sm mb-8">${t('log.noInputs')}</div>
                                ${!isCompleted ? `<button class="btn btn-sm btn-outline" onclick="LogbookPage.showAddInputForJourney('${journeyId}')">+ ${t('log.addInput')}</button>` : ''}
                            </div>
                        `}

                        <!-- Timeline -->
                        <div class="text-sm font-bold text-muted mb-16 uppercase tracking-wide">${t('log.timeline')}</div>
                        
                        <div class="timeline ml-8 relative pt-4">
                            <div class="absolute left-[1px] top-0 bottom-0 w-[2px] bg-border z-0"></div>
        `;

        crop.cycle.forEach(c => {
            const stepDate = new Date(sowTime + c.day * 24 * 60 * 60 * 1000);
            const stepStr = stepDate.toISOString().split('T')[0];
            const isDone = isCompleted || stepStr < todayStr;
            const isToday = !isCompleted && stepStr === todayStr;

            let statusClass = '';
            if (isDone) statusClass = 'completed';
            else if (isToday) statusClass = 'active';

            const stepIcons = { water: '💧', fertilizer: '🌱', pest: '🐛', info: 'ℹ️' };
            const icon = stepIcons[c.type] || '👉';

            html += `
                <div class="timeline-item ${statusClass} pl-16 pb-24 relative z-10">
                    <div class="absolute w-12 h-12 rounded-full border-2 bg-card top-2 -translate-x-[22px] z-10
                        ${isDone ? 'border-success bg-success' : isToday ? 'border-accent shadow-[0_0_0_4px_rgba(232,163,23,0.2)]' : 'border-muted'}"></div>
                    
                    <div class="flex justify-between items-start mb-4">
                        <div class="font-bold text-[0.95rem] ${isToday ? 'text-accent' : isDone ? 'text-text-primary' : 'text-text-secondary'}">${c.stage}</div>
                        <div class="text-xs font-mono text-muted">${stepDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</div>
                    </div>
                    
                    <div class="bg-surface p-10 rounded-md border border-border mt-8 flex gap-8">
                        <span class="text-lg leading-none mt-1">${icon}</span>
                        <div class="text-[0.85rem] text-text-secondary leading-snug">${c.desc}</div>
                    </div>
                </div>
            `;
        });

        html += `
                        </div>
                    </div>
                    
                    ${!isCompleted ? `
                    <div class="p-16 border-t bg-card sticky bottom-0 z-20 shadow-[0_-4px_16px_rgba(0,0,0,0.2)]">
                        <button class="btn btn-primary btn-block" onclick="LogbookPage.markHarvested('${journeyId}')">
                            <span class="text-lg mr-8">🚜</span> ${t('log.markHarvested')}
                        </button>
                    </div>
                    ` : ''}

                </div>
            </div>
        `;

        area.innerHTML = html;
    },

    // ─── Journey Input Modal ───
    showAddInputForJourney: (journeyId) => {
        const journey = window.StorageService.getJourneyById(journeyId);
        if (!journey) return;

        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.id = 'addJourneyInputModal';
        modal.style.zIndex = '400';
        modal.innerHTML = `
            <div class="modal-content" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <div class="modal-title">📦 ${t('log.logInputForJourney')}</div>
                    <button class="icon-btn btn-sm" onclick="document.getElementById('addJourneyInputModal').remove()">✕</button>
                </div>
                <div class="modal-body">
                    <div class="text-xs text-muted mb-12">${journey.cropName}</div>
                    <div class="form-group">
                        <label class="form-label">${t('inp.productName')}</label>
                        <input type="text" id="jInputName" class="form-input" placeholder="${I18n.lang === 'hi' ? 'जैसे IFFCO यूरिया 45kg' : 'e.g., IFFCO Urea 45kg'}">
                    </div>
                    <div class="grid-2">
                        <div class="form-group">
                            <label class="form-label">${t('inp.type')}</label>
                            <select id="jInputType" class="form-select">
                                <option value="seed">🌱 ${t('inp.seed')}</option>
                                <option value="fertilizer">🧪 ${t('inp.fertilizer')}</option>
                                <option value="pesticide">🐛 ${t('inp.pesticide')}</option>
                                <option value="herbicide">🌿 ${t('inp.herbicide')}</option>
                                <option value="water">💧 ${t('inp.water')}</option>
                                <option value="other">📦 ${t('inp.other')}</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">${t('inp.cost')}</label>
                            <input type="number" id="jInputCost" class="form-input" placeholder="1200">
                        </div>
                    </div>
                    <div class="grid-2">
                        <div class="form-group">
                            <label class="form-label">${t('inp.quantity')}</label>
                            <input type="text" id="jInputQty" class="form-input" placeholder="${I18n.lang === 'hi' ? 'जैसे 2 बोरी' : 'e.g., 2 bags'}">
                        </div>
                        <div class="form-group">
                            <label class="form-label">${t('inp.batchNumber')}</label>
                            <input type="text" id="jInputBatch" class="form-input" placeholder="${I18n.lang === 'hi' ? 'वैकल्पिक' : 'Optional'}">
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Notes</label>
                        <textarea id="jInputNotes" class="form-input" rows="2" placeholder="${I18n.lang === 'hi' ? 'विवरण (वैकल्पिक)' : 'Any additional details (optional)'}"></textarea>
                    </div>
                    <button class="btn btn-primary btn-block mt-16" onclick="LogbookPage.saveJourneyInput('${journeyId}')">💾 ${t('inp.save')}</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    },

    saveJourneyInput: (journeyId) => {
        const name = document.getElementById('jInputName').value.trim();
        const type = document.getElementById('jInputType').value;
        const cost = document.getElementById('jInputCost').value;
        const quantity = document.getElementById('jInputQty').value.trim();
        const batchNumber = document.getElementById('jInputBatch').value.trim();
        const notes = document.getElementById('jInputNotes').value.trim();

        if (!name || !cost) {
            window.App.showToast(I18n.lang === 'hi' ? 'उत्पाद का नाम और लागत भरें' : 'Please enter product name and cost', 'warning');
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
            notes,
            date: new Date().toISOString().split('T')[0],
            timestamp: Date.now()
        };

        window.StorageService.saveInput(input);
        document.getElementById('addJourneyInputModal').remove();
        window.App.showToast(I18n.lang === 'hi' ? 'इनपुट दर्ज हो गया!' : 'Input logged!', 'success');

        // Re-render the journey view
        LogbookPage.viewJourney(journeyId);
    },

    deleteJourneyInput: (inputId, journeyId) => {
        if (confirm(t('inp.deleteConfirm'))) {
            window.StorageService.deleteInput(inputId);
            LogbookPage.viewJourney(journeyId);
            window.App.showToast(I18n.lang === 'hi' ? 'हटा दिया' : 'Deleted', 'info');
        }
    },

    deleteJourney: (id) => {
        if (confirm(t('log.deleteConfirm'))) {
            window.StorageService.deleteJourney(id);
            document.getElementById('logbookModalArea').innerHTML = '';
            window.App.showToast(I18n.lang === 'hi' ? 'यात्रा हटाई गई' : 'Journey deleted', 'info');
            LogbookPage.render(document.getElementById('appContent'));
        }
    },

    markHarvested: (id) => {
        if (confirm(t('log.harvestConfirm'))) {
            const journey = window.StorageService.getJourneyById(id);
            journey.status = 'completed';
            window.StorageService.saveJourney(journey);
            document.getElementById('logbookModalArea').innerHTML = '';
            window.App.showToast(I18n.lang === 'hi' ? 'कटाई दर्ज! बधाई! 🎉' : 'Harvest recorded! Congratulations! 🎉', 'success');
            LogbookPage.render(document.getElementById('appContent'));
        }
    }
};

window.LogbookPage = LogbookPage;
