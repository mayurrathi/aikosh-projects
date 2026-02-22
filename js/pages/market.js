// js/pages/market.js
// Mandi Market Prices — Agmarknet/e-NAM style price discovery with MSP comparison

const MarketPage = {
    selectedCrop: null,
    selectedRadius: 100,

    // Mock Agmarknet-style data (realistic format matching data.gov.in API)
    mockMandiData: {
        soybean: [
            { market: "Indore", district: "Indore", state: "MP", minPrice: 3800, maxPrice: 4600, modalPrice: 4200, arrivals: 12500, date: "2026-02-20" },
            { market: "Dewas", district: "Dewas", state: "MP", minPrice: 3600, maxPrice: 4400, modalPrice: 4050, arrivals: 8200, date: "2026-02-20" },
            { market: "Ujjain", district: "Ujjain", state: "MP", minPrice: 3500, maxPrice: 4300, modalPrice: 3900, arrivals: 6700, date: "2026-02-20" },
            { market: "Khandwa", district: "Khandwa", state: "MP", minPrice: 3400, maxPrice: 4100, modalPrice: 3750, arrivals: 4500, date: "2026-02-20" },
            { market: "Nagpur", district: "Nagpur", state: "Maharashtra", minPrice: 3700, maxPrice: 4500, modalPrice: 4100, arrivals: 9800, date: "2026-02-20" },
            { market: "Latur", district: "Latur", state: "Maharashtra", minPrice: 3550, maxPrice: 4350, modalPrice: 3950, arrivals: 7600, date: "2026-02-20" },
        ],
        wheat: [
            { market: "Bhopal", district: "Bhopal", state: "MP", minPrice: 2100, maxPrice: 2400, modalPrice: 2275, arrivals: 15000, date: "2026-02-20" },
            { market: "Hoshangabad", district: "Narmadapuram", state: "MP", minPrice: 2050, maxPrice: 2350, modalPrice: 2200, arrivals: 11000, date: "2026-02-20" },
            { market: "Karnal", district: "Karnal", state: "Haryana", minPrice: 2200, maxPrice: 2500, modalPrice: 2350, arrivals: 22000, date: "2026-02-20" },
            { market: "Hapur", district: "Hapur", state: "UP", minPrice: 2150, maxPrice: 2450, modalPrice: 2300, arrivals: 18000, date: "2026-02-20" },
        ],
        rice: [
            { market: "Karnal", district: "Karnal", state: "Haryana", minPrice: 2200, maxPrice: 3800, modalPrice: 2650, arrivals: 28000, date: "2026-02-20" },
            { market: "Amritsar", district: "Amritsar", state: "Punjab", minPrice: 2300, maxPrice: 3600, modalPrice: 2550, arrivals: 35000, date: "2026-02-20" },
            { market: "Burdwan", district: "Burdwan", state: "West Bengal", minPrice: 2100, maxPrice: 2800, modalPrice: 2400, arrivals: 15000, date: "2026-02-20" },
        ],
        maize: [
            { market: "Davangere", district: "Davangere", state: "Karnataka", minPrice: 1900, maxPrice: 2400, modalPrice: 2150, arrivals: 9000, date: "2026-02-20" },
            { market: "Bahraich", district: "Bahraich", state: "UP", minPrice: 1800, maxPrice: 2300, modalPrice: 2050, arrivals: 6000, date: "2026-02-20" },
            { market: "Patna", district: "Patna", state: "Bihar", minPrice: 1850, maxPrice: 2250, modalPrice: 2100, arrivals: 7500, date: "2026-02-20" },
        ],
        chickpea: [
            { market: "Latur", district: "Latur", state: "Maharashtra", minPrice: 5000, maxPrice: 5800, modalPrice: 5400, arrivals: 12000, date: "2026-02-20" },
            { market: "Indore", district: "Indore", state: "MP", minPrice: 5100, maxPrice: 5700, modalPrice: 5350, arrivals: 9500, date: "2026-02-20" },
            { market: "Jaipur", district: "Jaipur", state: "Rajasthan", minPrice: 5200, maxPrice: 5900, modalPrice: 5500, arrivals: 11000, date: "2026-02-20" },
        ],
        groundnut: [
            { market: "Rajkot", district: "Rajkot", state: "Gujarat", minPrice: 5800, maxPrice: 6600, modalPrice: 6200, arrivals: 18000, date: "2026-02-20" },
            { market: "Junagadh", district: "Junagadh", state: "Gujarat", minPrice: 5700, maxPrice: 6500, modalPrice: 6100, arrivals: 14000, date: "2026-02-20" },
            { market: "Anantapur", district: "Anantapur", state: "AP", minPrice: 5500, maxPrice: 6300, modalPrice: 5900, arrivals: 8500, date: "2026-02-20" },
        ],
        mustard: [
            { market: "Alwar", district: "Alwar", state: "Rajasthan", minPrice: 5200, maxPrice: 5800, modalPrice: 5500, arrivals: 14000, date: "2026-02-20" },
            { market: "Bharatpur", district: "Bharatpur", state: "Rajasthan", minPrice: 5100, maxPrice: 5700, modalPrice: 5400, arrivals: 11000, date: "2026-02-20" },
        ],
        cotton: [
            { market: "Rajkot", district: "Rajkot", state: "Gujarat", minPrice: 6800, maxPrice: 7300, modalPrice: 7050, arrivals: 22000, date: "2026-02-20" },
            { market: "Adilabad", district: "Adilabad", state: "Telangana", minPrice: 6600, maxPrice: 7100, modalPrice: 6850, arrivals: 9000, date: "2026-02-20" },
        ],
        urad: [
            { market: "Indore", district: "Indore", state: "MP", minPrice: 6200, maxPrice: 7200, modalPrice: 6800, arrivals: 4500, date: "2026-02-20" },
            { market: "Bhopal", district: "Bhopal", state: "MP", minPrice: 6100, maxPrice: 7000, modalPrice: 6600, arrivals: 3800, date: "2026-02-20" },
        ],
        moong: [
            { market: "Jaipur", district: "Jaipur", state: "Rajasthan", minPrice: 7500, maxPrice: 9000, modalPrice: 8200, arrivals: 3200, date: "2026-02-20" },
            { market: "Jodhpur", district: "Jodhpur", state: "Rajasthan", minPrice: 7400, maxPrice: 8800, modalPrice: 8100, arrivals: 2800, date: "2026-02-20" },
        ],
        sugarcane: [
            { market: "Lucknow", district: "Lucknow", state: "UP", minPrice: 320, maxPrice: 355, modalPrice: 340, arrivals: 45000, date: "2026-02-20" },
        ]
    },

    // Mock e-NAM live auction data
    mockAuctions: [
        { lot: "SYB-2026-4481", commodity: "Soybean", mandi: "Indore", qty: "50 Qtl", bidPrice: 4250, status: "Live", time: "10:45 AM" },
        { lot: "WHT-2026-7812", commodity: "Wheat", mandi: "Karnal", qty: "120 Qtl", bidPrice: 2380, status: "Live", time: "11:02 AM" },
        { lot: "CHN-2026-3295", commodity: "Chana", mandi: "Latur", qty: "30 Qtl", bidPrice: 5450, status: "Sold", time: "09:30 AM" },
        { lot: "GNT-2026-1158", commodity: "Groundnut", mandi: "Rajkot", qty: "80 Qtl", bidPrice: 6350, status: "Live", time: "11:15 AM" },
        { lot: "MST-2026-5543", commodity: "Mustard", mandi: "Alwar", qty: "45 Qtl", bidPrice: 5520, status: "Bidding", time: "10:58 AM" },
    ],

    render(container) {
        const crops = window.CropData.getAll();
        const activeCrop = this.selectedCrop || (crops.length > 0 ? crops[0].id : null);
        this.selectedCrop = activeCrop;

        let cropChips = '';
        const lang = window.I18n ? window.I18n.lang : 'en';
        crops.forEach(c => {
            const isActive = c.id === activeCrop ? 'active' : '';
            cropChips += `<button class="chip ${isActive}" onclick="MarketPage.selectCrop('${c.id}')">${c.emoji} ${c.name[lang] || c.name.en}</button>`;
        });

        container.innerHTML = `
            <div class="page" id="marketPage">
                <div class="section-header mb-16">
                    <div class="section-title">
                        <span class="emoji">📊</span> ${t('mkt.title')}
                    </div>
                    <button class="btn btn-sm btn-outline" onclick="MarketPage.speakTopPrices()">🔊 ${t('mkt.read')}</button>
                </div>

                <!-- Shared Location Bar -->
                ${window.LocationService.getLocationBar("MarketPage.changeCity()")}

                <div class="market-info-banner mb-16">
                    <span>📡</span>
                    <span>${t('mkt.dataSource')}</span>
                </div>

                <!-- Crop Selection -->
                <div class="chip-group mb-16" id="marketCropChips">
                    ${cropChips}
                </div>

                <!-- MSP Alert -->
                <div id="mspAlert"></div>

                <!-- Price Cards -->
                <div id="mandiPriceCards" class="flex-col gap-12 mb-24"></div>

                <!-- e-NAM Live Auctions -->
                <div class="section-header mb-12">
                    <div class="section-title">
                        <span class="emoji">🏪</span> ${t('mkt.liveAuctions')}
                    </div>
                    <span class="badge badge-success">● LIVE</span>
                </div>
                <div id="enamAuctions" class="flex-col gap-8 mb-24"></div>
            </div>
        `;

        this.renderPrices(activeCrop);
        this.renderAuctions();
    },

    changeCity() {
        window.LocationService.showCityPicker((picked) => {
            MarketPage.render(document.getElementById('appContent'));
        });
    },

    selectCrop(cropId) {
        this.selectedCrop = cropId;
        // Update chip UI
        document.querySelectorAll('#marketCropChips .chip').forEach(chip => {
            chip.classList.toggle('active', chip.textContent.includes(window.CropData.getById(cropId).name.en));
        });
        this.renderPrices(cropId);
    },

    renderPrices(cropId) {
        const crop = window.CropData.getById(cropId);
        if (!crop) return;

        const data = this.mockMandiData[cropId] || [];
        const msp = crop.msp || 0;
        const container = document.getElementById('mandiPriceCards');
        const alertDiv = document.getElementById('mspAlert');
        const lang = window.I18n ? window.I18n.lang : 'en';

        // Filter / prioritize by user's state
        const userState = window.LocationService.getState();
        const stateAbbrevs = {
            'Maharashtra': 'Maharashtra', 'Madhya Pradesh': 'MP', 'Uttar Pradesh': 'UP',
            'Rajasthan': 'Rajasthan', 'Gujarat': 'Gujarat', 'Haryana': 'Haryana',
            'Punjab': 'Punjab', 'Karnataka': 'Karnataka', 'Bihar': 'Bihar',
            'West Bengal': 'West Bengal', 'Telangana': 'Telangana', 'Andhra Pradesh': 'AP',
            'Chhattisgarh': 'Chhattisgarh', 'Jharkhand': 'Jharkhand', 'Odisha': 'Odisha',
            'Tamil Nadu': 'Tamil Nadu', 'Kerala': 'Kerala', 'Assam': 'Assam', 'Delhi': 'Delhi'
        };
        const userStateAbbrev = stateAbbrevs[userState] || userState;
        // Sort: local state first, then by price
        const sorted = [...data].sort((a, b) => {
            const aLocal = (a.state === userState || a.state === userStateAbbrev) ? 1 : 0;
            const bLocal = (b.state === userState || b.state === userStateAbbrev) ? 1 : 0;
            if (bLocal !== aLocal) return bLocal - aLocal;
            return b.modalPrice - a.modalPrice;
        });

        // MSP Alert
        const belowMSP = data.filter(d => d.modalPrice < msp);
        if (belowMSP.length > 0 && msp > 0) {
            alertDiv.innerHTML = `
                <div class="crisis-alert mb-16">
                    <div class="crisis-alert-icon">⚠️</div>
                    <div>
                        <div class="crisis-alert-title">${t('mkt.belowMsp')}</div>
                        <div class="crisis-alert-text">${belowMSP.length} of ${data.length} mandis trading below MSP of ₹${msp.toLocaleString('en-IN')}/Qtl for ${crop.name[lang] || crop.name.en}</div>
                    </div>
                </div>
            `;
        } else {
            alertDiv.innerHTML = msp > 0 ? `
                <div class="card mb-16" style="border-color: var(--success); background: var(--success-light);">
                    <div class="flex items-center gap-8">
                        <span>✅</span>
                        <span class="text-sm font-bold" style="color: var(--success);">${t('mkt.aboveMsp')} (₹${msp.toLocaleString('en-IN')}/Qtl)</span>
                    </div>
                </div>
            ` : '';
        }

        if (data.length === 0) {
            container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">📭</div><div class="empty-state-title">${t('mkt.noData')} — ${crop.name[lang] || crop.name.en}</div></div>`;
            return;
        }

        let html = '';

        sorted.forEach((m, i) => {
            const isLocal = (m.state === userState || m.state === userStateAbbrev);
            const isBelowMSP = msp > 0 && m.modalPrice < msp;
            const priceDiff = msp > 0 ? ((m.modalPrice - msp) / msp * 100).toFixed(1) : null;
            const diffClass = isBelowMSP ? 'danger' : 'success';
            const diffSign = isBelowMSP ? '' : '+';
            const rankBadge = i === 0 ? `<span class="badge badge-accent">${lang === 'hi' ? 'सर्वोच्च' : 'Best Price'}</span>` : isLocal ? `<span class="badge badge-info">📍 ${lang === 'hi' ? 'स्थानीय' : 'Local'}</span>` : '';

            html += `
                <div class="card mandi-card ${isBelowMSP ? 'mandi-below-msp' : ''}">
                    <div class="flex justify-between items-center mb-8">
                        <div>
                            <div class="font-bold text-lg">${m.market}</div>
                            <div class="text-xs text-muted">${m.district}, ${m.state}</div>
                        </div>
                        ${rankBadge}
                    </div>
                    <div class="grid-3 mb-8">
                        <div class="text-center">
                            <div class="text-[0.65rem] text-muted uppercase font-bold">${t('mkt.min')}</div>
                            <div class="font-mono text-sm">₹${m.minPrice.toLocaleString('en-IN')}</div>
                        </div>
                        <div class="text-center">
                            <div class="text-[0.65rem] text-muted uppercase font-bold">${t('mkt.modal')}</div>
                            <div class="font-mono text-lg font-bold" style="color: ${isBelowMSP ? 'var(--danger)' : 'var(--accent)'}">₹${m.modalPrice.toLocaleString('en-IN')}</div>
                        </div>
                        <div class="text-center">
                            <div class="text-[0.65rem] text-muted uppercase font-bold">${t('mkt.max')}</div>
                            <div class="font-mono text-sm">₹${m.maxPrice.toLocaleString('en-IN')}</div>
                        </div>
                    </div>
                    <div class="flex justify-between items-center text-xs text-muted">
                        <span>${t('mkt.arrivals')}: ${m.arrivals.toLocaleString('en-IN')} Qtl</span>
                        ${priceDiff !== null ? `<span class="badge badge-${diffClass}">${diffSign}${priceDiff}% ${t('mkt.vsMsp')}</span>` : ''}
                    </div>
                    <!-- Mini sparkline placeholder -->
                    <div class="sparkline-bar mt-8">
                        <div class="sparkline-fill" style="width: ${Math.min(100, (m.modalPrice / m.maxPrice) * 100)}%"></div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    renderAuctions() {
        const container = document.getElementById('enamAuctions');
        let html = '';

        this.mockAuctions.forEach(a => {
            const statusClass = a.status === 'Live' ? 'success' : a.status === 'Sold' ? 'warning' : 'info';
            html += `
                <div class="card auction-card">
                    <div class="flex justify-between items-center">
                        <div>
                            <div class="font-bold text-sm">${a.commodity} — ${a.mandi}</div>
                            <div class="text-xs text-muted">Lot: ${a.lot} • ${a.qty}</div>
                        </div>
                        <div class="text-right">
                            <div class="font-mono font-bold" style="color: var(--accent)">₹${a.bidPrice.toLocaleString('en-IN')}</div>
                            <span class="badge badge-${statusClass}">${a.status} • ${a.time}</span>
                        </div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    speakTopPrices() {
        const crop = window.CropData.getById(this.selectedCrop);
        if (!crop) return;

        const data = this.mockMandiData[this.selectedCrop] || [];
        const sorted = [...data].sort((a, b) => b.modalPrice - a.modalPrice);
        const top3 = sorted.slice(0, 3);

        if (top3.length === 0) {
            window.VoiceService.speak(`No price data available for ${crop.name.en}`);
            return;
        }

        const lang = window.I18n ? window.I18n.lang : 'en';

        if (lang === 'hi') {
            let speech = `आज ${crop.name.hi || crop.name.en} के बेहतरीन भाव। `;
            top3.forEach((m, i) => {
                speech += `नंबर ${i + 1}: ${m.market} मंडी में ${m.modalPrice} रुपये प्रति क्विंटल। `;
            });
            if (crop.msp) speech += `MSP ${crop.msp} रुपये प्रति क्विंटल है।`;
            window.VoiceService.speak(speech);
        } else {
            let speech = `Today's top prices for ${crop.name.en}. `;
            top3.forEach((m, i) => {
                speech += `Number ${i + 1}: ${m.market} mandi at ${m.modalPrice} rupees per quintal. `;
            });
            if (crop.msp) speech += `The MSP is ${crop.msp} rupees per quintal.`;
            window.VoiceService.speak(speech);
        }
    }
};

window.MarketPage = MarketPage;
