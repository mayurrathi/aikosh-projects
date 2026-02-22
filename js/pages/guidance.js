// js/pages/guidance.js
// Crop Guidance Page — Enhanced with Soil Health Card Integration
// Implements precision fertilizer recommendations per the SHC API strategy

const GuidancePage = {

    // Mock Soil Health Card data (represents SHC portal data for a demo plot)
    mockSoilProfile: {
        plotId: 'SHC-MP-BPL-2024-0847',
        location: 'Near Bhopal, Madhya Pradesh',
        testDate: '2024-11-15',
        nitrogen: { value: 185, unit: 'kg/ha', status: 'Low', ideal: '280-350' },
        phosphorus: { value: 28, unit: 'kg/ha', status: 'Medium', ideal: '25-50' },
        potassium: { value: 340, unit: 'kg/ha', status: 'High', ideal: '200-300' },
        organicCarbon: { value: 0.42, unit: '%', status: 'Low', ideal: '0.75-1.0' },
        pH: { value: 7.2, unit: '', status: 'Neutral', ideal: '6.5-7.5' },
        ec: { value: 0.35, unit: 'dS/m', status: 'Normal', ideal: '<1.0' },
        sulphur: { value: 8, unit: 'ppm', status: 'Deficient', ideal: '15-25' },
        zinc: { value: 0.4, unit: 'ppm', status: 'Deficient', ideal: '0.6-1.0' },
        iron: { value: 5.2, unit: 'ppm', status: 'Sufficient', ideal: '>4.5' },
    },

    render: (container) => {
        let html = `
            <div class="page" id="guidancePage">
                <div class="section-header mb-16">
                    <div class="section-title">
                        <span class="emoji">🔍</span> ${t('guide.title')}
                    </div>
                </div>

                <div class="mb-16">
                    <input type="text" id="guidanceSearch" class="form-input" placeholder="${t('guide.search')}" onkeyup="GuidancePage.filterCrops(this.value)">
                </div>

                <!-- Category Chips -->
                <div class="chip-group mb-16">
                    <button class="chip active" onclick="GuidancePage.filterByCategory('')">${t('guide.all')}</button>
                    <button class="chip" onclick="GuidancePage.filterByCategory('kharif')">🌧️ ${t('cal.kharif')}</button>
                    <button class="chip" onclick="GuidancePage.filterByCategory('rabi')">❄️ ${t('cal.rabi')}</button>
                    <button class="chip" onclick="GuidancePage.filterByCategory('annual')">🎍 ${t('cal.annual')}</button>
                </div>

                <!-- Guidance List -->
                <div id="guidanceList" class="flex-col gap-12 mb-24">
                </div>
            </div>
        `;

        container.innerHTML = html;
        GuidancePage.renderList(window.CropData.getAll());
    },

    renderList: (crops) => {
        const list = document.getElementById('guidanceList');
        if (crops.length === 0) {
            list.innerHTML = `<div class="text-center text-muted py-24">No crops found.</div>`;
            return;
        }

        let html = '';
        crops.forEach(c => {
            const categoryBadge = c.category === 'kharif' ? 'badge-success' : c.category === 'rabi' ? 'badge-info' : 'badge-accent';
            html += `
                <div class="card cursor-pointer" onclick="GuidancePage.showDetail('${c.id}')">
                    <div class="flex justify-between items-center">
                        <div class="flex items-center gap-12">
                            <div class="text-3xl bg-surface p-8 rounded-lg">${c.emoji}</div>
                            <div>
                                <div class="font-bold text-lg">${c.name[window.I18n ? window.I18n.lang : 'en'] || c.name.en}</div>
                                <div class="text-xs text-muted">${c.durationDays} ${t('log.days')} • ${c.idealYieldAcre} Qtl/Acre</div>
                            </div>
                        </div>
                        <div class="flex items-center gap-8">
                            <span class="badge ${categoryBadge}">${c.category}</span>
                            <div class="text-muted">➔</div>
                        </div>
                    </div>
                </div>
            `;
        });
        list.innerHTML = html;
    },

    filterCrops: (query) => {
        const results = window.CropData.search(query);
        GuidancePage.renderList(results);
    },

    filterByCategory: (cat) => {
        // Update chip UI
        document.querySelectorAll('#guidancePage .chip').forEach(c => c.classList.remove('active'));
        event.target.classList.add('active');

        if (!cat) {
            GuidancePage.renderList(window.CropData.getAll());
        } else {
            GuidancePage.renderList(window.CropData.getByCategory(cat));
        }
    },

    showDetail: (cropId) => {
        const crop = window.CropData.getById(cropId);
        if (!crop) return;

        const soil = GuidancePage.mockSoilProfile;
        const fertRec = GuidancePage.calculateFertilizer(crop, soil);

        let html = `
            <div class="page animate-slide-up" style="animation: fadeIn 0.3s ease;">
                <div class="flex justify-between items-center mb-16 pb-12 border-b border-border">
                    <button class="icon-btn btn-sm" onclick="window.App.navigate('guidance')">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                    </button>
                    <div class="font-bold text-lg text-center flex-1">${crop.emoji} ${crop.name.en}</div>
                    <button class="icon-btn btn-sm" onclick="window.VoiceService.speak('Guidance for ${crop.name.en}. Soil: ${crop.guidance.soil}. Pests to watch out for: ${crop.guidance.pests}.')">🔊</button>
                </div>

                <!-- Key Stats -->
                <div class="bg-surface p-12 rounded-lg border border-border mb-16 grid-3">
                     <div class="text-center">
                         <div class="text-[0.65rem] text-muted font-bold uppercase tracking-wide mb-4">${t('guide.yield')}</div>
                         <div class="font-mono text-sm text-accent">${crop.idealYieldAcre} Qtl/Acre</div>
                     </div>
                     <div class="text-center border-l border-border">
                         <div class="text-[0.65rem] text-muted font-bold uppercase tracking-wide mb-4">${t('log.duration')}</div>
                         <div class="font-mono text-sm">${crop.durationDays} Days</div>
                     </div>
                     <div class="text-center border-l border-border">
                         <div class="text-[0.65rem] text-muted font-bold uppercase tracking-wide mb-4">MSP</div>
                         <div class="font-mono text-sm" style="color: var(--primary-light)">₹${(crop.msp || 0).toLocaleString('en-IN')}</div>
                     </div>
                </div>

                <!-- Growing Conditions -->
                <div class="text-sm font-bold text-muted mb-8 uppercase tracking-wide">${t('guide.growingConditions')}</div>
                <ul class="mb-16 flex-col gap-8">
                    <li class="bg-card p-12 border rounded-md text-[0.85rem]"><span class="mr-8">🟤</span> <strong>${t('guide.soil')}:</strong> <span class="text-muted">${crop.guidance.soil}</span></li>
                    <li class="bg-card p-12 border rounded-md text-[0.85rem]"><span class="mr-8">💧</span> <strong>${t('inp.water', 'Water')}:</strong> <span class="text-muted">${crop.guidance.water}</span></li>
                    <li class="bg-card p-12 border rounded-md text-[0.85rem]"><span class="mr-8">🐛</span> <strong>${t('guide.pests')}:</strong> <span class="text-muted">${crop.guidance.pests}</span></li>
                </ul>

                <!-- Soil Health Card Section -->
                <div class="text-sm font-bold text-muted mb-8 uppercase tracking-wide">🧪 ${t('guide.soilHealth')}</div>
                <div class="card mb-16 soil-health-card">
                    <div class="text-xs text-muted mb-8">
                        Plot: ${soil.plotId} • Tested: ${soil.testDate} • ${soil.location}
                    </div>
                    <div class="soil-nutrients-grid">
                        ${GuidancePage.renderNutrientBar('Nitrogen (N)', soil.nitrogen)}
                        ${GuidancePage.renderNutrientBar('Phosphorus (P)', soil.phosphorus)}
                        ${GuidancePage.renderNutrientBar('Potassium (K)', soil.potassium)}
                        ${GuidancePage.renderNutrientBar('Organic Carbon', soil.organicCarbon)}
                        ${GuidancePage.renderNutrientBar('pH', soil.pH)}
                        ${GuidancePage.renderNutrientBar('Sulphur (S)', soil.sulphur)}
                        ${GuidancePage.renderNutrientBar('Zinc (Zn)', soil.zinc)}
                    </div>
                </div>

                <!-- Precision Fertilizer Calculator -->
                <div class="text-sm font-bold text-muted mb-8 uppercase tracking-wide">🎯 ${t('guide.fertRec')}</div>
                <div class="card mb-16">
                    <div class="text-xs text-muted mb-12">Based on soil profile + ${crop.name.en} nutritional needs:</div>
                    ${fertRec.map(r => `
                        <div class="fert-rec-row">
                            <div class="fert-rec-icon">${r.icon}</div>
                            <div class="fert-rec-content">
                                <div class="font-bold text-sm">${r.product}</div>
                                <div class="text-xs text-muted">${r.reason}</div>
                            </div>
                            <div class="fert-rec-dose">
                                <div class="font-mono font-bold text-accent">${r.dose}</div>
                                <div class="text-[0.6rem] text-muted">${r.unit}</div>
                            </div>
                        </div>
                    `).join('')}
                    ${soil.organicCarbon.status === 'Low' ? `
                        <div class="crisis-alert mt-12">
                            <div class="crisis-alert-icon">⚠️</div>
                            <div>
                                <div class="crisis-alert-title">Low Organic Carbon Warning</div>
                                <div class="crisis-alert-text">Your soil OC is ${soil.organicCarbon.value}% (ideal: ${soil.organicCarbon.ideal}%). Consider adding FYM/compost at 5-10 tonnes/acre and practicing crop residue retention instead of burning.</div>
                            </div>
                        </div>
                    ` : ''}
                </div>

                <!-- Recommended Seeds -->
                <div class="text-sm font-bold text-muted mb-8 uppercase tracking-wide">${t('guide.recSeeds')}</div>
                <div class="flex-col gap-8 mb-16">
        `;

        crop.guidance.seedVarieties.forEach(sv => {
            html += `
                <div class="variety-card">
                    <div class="variety-name">${sv.name}</div>
                    <div class="variety-detail">${sv.desc}</div>
                </div>
            `;
        });

        html += `
                </div>

                <!-- States -->
                ${crop.states ? `
                    <div class="text-sm font-bold text-muted mb-8 uppercase tracking-wide">${t('guide.growingRegions')}</div>
                    <div class="chip-group mb-16">
                        ${crop.states.map(s => `<span class="chip" style="cursor:default">${s}</span>`).join('')}
                    </div>
                ` : ''}
                
                <button class="btn btn-primary btn-block mb-24" onclick="window.App.navigate('logbook'); setTimeout(()=>LogbookPage.startJourneySetup('${crop.id}'), 100);">
                    <span class="mr-8">📝</span> ${t('guide.startWith')} ${crop.name[window.I18n ? window.I18n.lang : 'en'] || crop.name.en}
                </button>
            </div>
        `;

        document.getElementById('appContent').innerHTML = html;
        window.scrollTo(0, 0);
    },

    renderNutrientBar(label, nutrient) {
        const statusColors = {
            'Low': 'var(--danger)',
            'Deficient': 'var(--danger)',
            'Medium': 'var(--warning)',
            'High': 'var(--success)',
            'Sufficient': 'var(--success)',
            'Normal': 'var(--success)',
            'Neutral': 'var(--primary-light)'
        };
        const color = statusColors[nutrient.status] || 'var(--text-muted)';
        const statusBadge = nutrient.status === 'Low' || nutrient.status === 'Deficient' ? 'badge-danger' :
            nutrient.status === 'Medium' ? 'badge-warning' : 'badge-success';

        return `
            <div class="nutrient-row">
                <div class="nutrient-label">${label}</div>
                <div class="nutrient-value" style="color: ${color}">${nutrient.value}${nutrient.unit ? ' ' + nutrient.unit : ''}</div>
                <span class="badge ${statusBadge}" style="font-size: 0.6rem; padding: 2px 6px;">${nutrient.status}</span>
            </div>
        `;
    },

    calculateFertilizer(crop, soil) {
        const recs = [];

        // Nitrogen recommendation
        if (soil.nitrogen.status === 'Low') {
            const nDose = crop.category === 'kharif' ? '120' : '80';
            recs.push({
                icon: '🧪',
                product: 'Urea (46% N)',
                dose: `${nDose}`,
                unit: 'kg/acre',
                reason: `Soil N is low (${soil.nitrogen.value} kg/ha). Apply in 2-3 split doses.`
            });
        }

        // Phosphorus
        if (soil.phosphorus.status === 'Low' || soil.phosphorus.status === 'Medium') {
            recs.push({
                icon: '🧫',
                product: 'DAP (18-46-0)',
                dose: '50',
                unit: 'kg/acre',
                reason: `Soil P is ${soil.phosphorus.status.toLowerCase()} (${soil.phosphorus.value} kg/ha). Apply at sowing.`
            });
        }

        // Potassium — skip if high
        if (soil.potassium.status !== 'High') {
            recs.push({
                icon: '⚗️',
                product: 'MOP (60% K₂O)',
                dose: '30',
                unit: 'kg/acre',
                reason: `Soil K is ${soil.potassium.status.toLowerCase()} (${soil.potassium.value} kg/ha).`
            });
        } else {
            recs.push({
                icon: '✅',
                product: 'Potassium — Not Needed',
                dose: '0',
                unit: 'kg/acre',
                reason: `Soil K is already high (${soil.potassium.value} kg/ha). Skip K fertilizer this season.`
            });
        }

        // Micronutrient deficiencies
        if (soil.zinc.status === 'Deficient') {
            recs.push({
                icon: '💎',
                product: 'Zinc Sulphate (ZnSO₄)',
                dose: '10',
                unit: 'kg/acre',
                reason: `Zinc deficient (${soil.zinc.value} ppm). Critical for grain formation.`
            });
        }

        if (soil.sulphur.status === 'Deficient') {
            recs.push({
                icon: '🔶',
                product: 'Gypsum / Bentonite Sulphur',
                dose: '20',
                unit: 'kg/acre',
                reason: `Sulphur deficient (${soil.sulphur.value} ppm). Important for oil content in oilseed crops.`
            });
        }

        // Organic amendment
        if (soil.organicCarbon.status === 'Low') {
            recs.push({
                icon: '🌿',
                product: 'FYM / Vermicompost',
                dose: '5-8',
                unit: 'tonnes/acre',
                reason: `Organic carbon critically low (${soil.organicCarbon.value}%). Helps soil structure and water retention.`
            });
        }

        return recs;
    }
};

window.GuidancePage = GuidancePage;
