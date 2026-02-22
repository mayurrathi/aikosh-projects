// js/pages/news.js
// Agriculture News & Alerts — Live from Knowivate API + Fallback Mock Data

const NewsPage = {
    cachedNews: null,

    render: async (container) => {
        container.innerHTML = `
            <div class="page" id="newsPage">
                <div class="section-header mb-16">
                    <div class="section-title">
                        <span class="emoji">📰</span> ${t('news.title')}
                    </div>
                </div>

                <!-- Shared Location Bar -->
                ${window.LocationService.getLocationBar("NewsPage.changeCity()")}

                <!-- Tabs -->
                <div class="tabs mb-16">
                    <button class="tab active" data-tab="live" onclick="NewsPage.switchTab('live')">🔴 ${t('news.liveNews')}</button>
                    <button class="tab" data-tab="alerts" onclick="NewsPage.switchTab('alerts')">🚨 ${t('news.cropAlerts')}</button>
                    <button class="tab" data-tab="policy" onclick="NewsPage.switchTab('policy')">🏛️ ${t('news.policy')}</button>
                </div>

                <div id="newsContent">
                    <div class="text-center py-24"><div class="text-3xl animate-pulse">⏳</div><div class="text-xs text-muted mt-8">${t('news.fetching')}</div></div>
                </div>
            </div>
        `;

        await NewsPage.loadLiveNews();
    },

    changeCity() {
        window.LocationService.showCityPicker((picked) => {
            NewsPage.render(document.getElementById('appContent'));
        });
    },

    switchTab: (tab) => {
        // Update tab UI
        document.querySelectorAll('#newsPage .tab').forEach(t => {
            t.classList.toggle('active', t.dataset.tab === tab);
        });

        if (tab === 'live') {
            NewsPage.renderLiveTab();
        } else if (tab === 'alerts') {
            NewsPage.renderAlertsTab();
        } else if (tab === 'policy') {
            NewsPage.renderPolicyTab();
        }
    },

    loadLiveNews: async () => {
        try {
            // Try Knowivate Free Agriculture News API (No key required)
            const res = await fetch('https://api.knowivate.com/api/agriculture');
            if (!res.ok) throw new Error('API response not ok');
            const data = await res.json();

            if (data && data.articles && data.articles.length > 0) {
                NewsPage.cachedNews = data.articles.slice(0, 20);
                console.log('✅ Loaded live news from Knowivate API:', NewsPage.cachedNews.length, 'articles');
            } else if (data && Array.isArray(data) && data.length > 0) {
                NewsPage.cachedNews = data.slice(0, 20);
                console.log('✅ Loaded live news from Knowivate API (array format):', NewsPage.cachedNews.length, 'articles');
            } else {
                throw new Error('No articles found');
            }
        } catch (error) {
            console.warn('⚠️ Live news API failed, using fallback mock data:', error.message);
            NewsPage.cachedNews = NewsPage.getFallbackNews();
        }

        NewsPage.renderLiveTab();
    },

    renderLiveTab: () => {
        const contentDiv = document.getElementById('newsContent');
        const articles = NewsPage.cachedNews || NewsPage.getFallbackNews();

        if (articles.length === 0) {
            contentDiv.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📰</div>
                    <div class="empty-state-title">${t('news.noNews')}</div>
                    <div class="empty-state-text">${t('wx.checkInternet')}</div>
                    <button class="btn btn-primary btn-sm mt-16" onclick="NewsPage.loadLiveNews()">${t('common.retry')}</button>
                </div>
            `;
            return;
        }

        let html = `
            <div class="text-xs text-muted mb-12 flex items-center gap-4">
                <span style="width: 6px; height: 6px; border-radius: 50%; background: var(--danger); display: inline-block; animation: pulse-generic 2s ease-in-out infinite;"></span>
                ${articles === NewsPage.getFallbackNews() ? 'Showing cached updates' : 'Live from Agriculture sources'}
                • ${articles.length} articles
            </div>
        `;

        articles.forEach(article => {
            const title = article.title || article.headline || 'Untitled';
            const desc = article.description || article.summary || article.content || '';
            const source = article.source || article.sourceName || article.publisher || 'Agriculture News';
            const date = article.publishedAt || article.date || article.time || '';
            const url = article.url || article.link || '#';
            const imageUrl = article.image || article.urlToImage || article.imageUrl || null;

            // Format date
            let formattedDate = date;
            try {
                if (date) {
                    const d = new Date(date);
                    if (!isNaN(d.getTime())) {
                        formattedDate = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
                    }
                }
            } catch (e) { /* keep original */ }

            html += `
                <div class="news-card" style="cursor: pointer;" onclick="window.open('${url}', '_blank')">
                    ${imageUrl ? `<img src="${imageUrl}" alt="" style="width: 100%; height: 140px; object-fit: cover; border-radius: var(--radius-sm); margin-bottom: 10px;" onerror="this.style.display='none'">` : ''}
                    <div class="news-tag">${source}</div>
                    <div class="news-title">${title}</div>
                    ${desc ? `<div class="text-xs text-muted mt-4 leading-relaxed" style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${desc}</div>` : ''}
                    <div class="flex justify-between items-center mt-12">
                        <div class="news-meta">${formattedDate}</div>
                        <button class="icon-btn" style="width: 28px; height: 28px; min-height: 28px;" onclick="event.stopPropagation(); window.VoiceService.speak('${title.replace(/'/g, "")}')" title="Read aloud">🔊</button>
                    </div>
                </div>
            `;
        });

        contentDiv.innerHTML = html;
    },

    renderAlertsTab: () => {
        const contentDiv = document.getElementById('newsContent');
        const alerts = [
            { crop: "Wheat", type: "Price Surge", badge: "badge-success", text: "Wheat prices soar by ₹200/qtl in UP mandis due to strong export demand. Consider holding stock.", date: "Today" },
            { crop: "Soybean", type: "Weather Alert", badge: "badge-danger", text: "Heavy unseasonal rain in MP expected to disrupt soybean harvest. Protect stored grain from moisture.", date: "Today" },
            { crop: "Cotton", type: "MSP Update", badge: "badge-info", text: "New MSP for Cotton announced by Central Govt for 2025-26. Minimum support price raised by 6% to ₹7,521/qtl.", date: "2 days ago" },
            { crop: "Mustard", type: "Pest Warning", badge: "badge-warning", text: "High incidence of Mustard Aphid in Northern Rajasthan. Spray Dimethoate 30 EC (2ml/L) immediately.", date: "3 days ago" },
            { crop: "Rice", type: "Export Alert", badge: "badge-info", text: "Government lifts partial ban on non-basmati rice exports. Expected to boost paddy prices by 8-12%.", date: "This week" },
            { crop: "Sugarcane", type: "Govt Scheme", badge: "badge-success", text: "Sugarcane FRP increased to ₹340/quintal for season 2025-26 linked to 10.25% sugar recovery.", date: "This week" }
        ];

        let html = `
            <div class="bg-surface p-16 rounded-xl border border-warning/30 border-l-4 border-l-warning mb-24">
                <div class="flex items-center gap-8 mb-8">
                    <span class="text-xl">🚨</span>
                    <h4 class="font-bold text-sm text-warning m-0">${t('news.globalAlert')}</h4>
                </div>
                <p class="text-xs text-muted leading-relaxed">Global fertilizer prices showing volatility due to supply chain constraints. DAP prices up 15% this quarter. Recommended to plan procurement early for Kharif 2025-26.</p>
            </div>
        `;

        alerts.forEach(a => {
            html += `
                <div class="news-card">
                    <div class="flex justify-between items-start mb-8">
                        <div class="badge ${a.badge}">${a.type}</div>
                        <div style="font-size: 0.65rem;" class="font-mono text-muted">${a.date}</div>
                    </div>
                    <div class="news-title">${a.text}</div>
                    <div class="flex justify-between items-center mt-12">
                        <div class="text-xs font-bold text-primary-light">🌾 ${a.crop}</div>
                        <button class="icon-btn" style="width: 28px; height: 28px; min-height: 28px;" onclick="window.VoiceService.speak('${a.text.replace(/'/g, "")}')">🔊</button>
                    </div>
                </div>
            `;
        });

        contentDiv.innerHTML = html;
    },

    renderPolicyTab: () => {
        const contentDiv = document.getElementById('newsContent');
        const policies = [
            { title: "PM-KISAN 19th Installment Released", desc: "₹2,000 transferred to 9.5 crore farmer families under PM-KISAN scheme. Check your beneficiary status on pmkisan.gov.in.", date: "This week", source: "Ministry of Agriculture", badge: "badge-success" },
            { title: "Digital Agriculture Mission Approved", desc: "Cabinet approves AgriStack DPI with ₹2,817 crore budget. Farmer Registry to provide unique digital ID to 11 crore farmers for better scheme access.", date: "February 2025", source: "Union Cabinet", badge: "badge-info" },
            { title: "Bharat VISTAAR AI Advisory Launched", desc: "ICAR and IMD data integrated into AI-powered multilingual advisory system. Farmers can call 155261 for real-time crop advice without internet.", date: "January 2025", source: "AgriStack / ICAR", badge: "badge-accent" },
            { title: "Crop Insurance Enrollment Open", desc: "PMFBY 2025-26 enrollment deadline extended. Register through CSC centres or pmfby.gov.in. Premium subsidized up to 95% by Govt.", date: "Ongoing", source: "PMFBY", badge: "badge-warning" },
            { title: "Free Soil Health Cards", desc: "Soil Health Card scheme continues. Get your soil tested free at nearest KVK or agriculture department. Cards valid for 2 years.", date: "Ongoing", source: "Soil Health Mission", badge: "badge-info" }
        ];

        let html = `
            <div class="text-xs text-muted mb-12">${t('news.govSchemes')}</div>
        `;

        policies.forEach(p => {
            html += `
                <div class="news-card">
                    <div class="flex justify-between items-start mb-8">
                        <div class="badge ${p.badge}">${p.source}</div>
                        <div style="font-size: 0.65rem;" class="font-mono text-muted">${p.date}</div>
                    </div>
                    <div class="news-title mb-4">${p.title}</div>
                    <div class="text-xs text-muted leading-relaxed">${p.desc}</div>
                    <div class="flex justify-end mt-8">
                        <button class="icon-btn" style="width: 28px; height: 28px; min-height: 28px;" onclick="window.VoiceService.speak('${p.title}. ${p.desc.replace(/'/g, "")}')">🔊</button>
                    </div>
                </div>
            `;
        });

        contentDiv.innerHTML = html;
    },

    // Fallback data in case API is unreachable
    getFallbackNews: () => [
        { title: "India's agriculture sector growth at 3.5% in Q3 2025-26", description: "The agriculture sector showed resilient growth despite climate challenges, driven by record Rabi production.", source: "Economic Times", publishedAt: "2026-02-20", url: "#" },
        { title: "Wheat procurement crosses 250 LMT mark — highest in 5 years", description: "Government agencies have procured over 250 lakh metric tonnes of wheat at MSP, benefiting 45 lakh farmers.", source: "PIB India", publishedAt: "2026-02-19", url: "#" },
        { title: "AgriStack farmer registry covers 8 crore farmers", description: "The AgriStack digital registry now has verified digital IDs for over 8 crore farmers across 28 states.", source: "Ministry of Agriculture", publishedAt: "2026-02-18", url: "#" },
        { title: "Kharif 2025-26: MSP for paddy increased by ₹117 per quintal", description: "The Cabinet Committee on Economic Affairs approved an increase in MSP for all Kharif crops for the marketing season 2025-26.", source: "CCEA", publishedAt: "2026-02-17", url: "#" },
        { title: "Global soybean prices rise on South American crop concerns", description: "Soybean futures surged as dry weather conditions in Brazil raised concerns about crop yields, potentially impacting Indian oilseed markets.", source: "Reuters Agri", publishedAt: "2026-02-16", url: "#" },
        { title: "Natural farming initiative expands to 10 lakh hectares", description: "The government's zero-chemical natural farming programme has expanded rapidly, covering cotton, pulses, and vegetables.", source: "Down To Earth", publishedAt: "2026-02-15", url: "#" }
    ]
};

window.NewsPage = NewsPage;
