// js/app.js
// Main Application Router and Shell Logic

const App = {
    contentDiv: null,
    navItems: null,
    currentPage: 'dashboard',
    drawerOpen: false,

    // Page modules
    pages: {
        dashboard: window.DashboardPage,
        logbook: window.LogbookPage,
        analytics: window.AnalyticsPage,
        guidance: window.GuidancePage,
        weather: window.WeatherPage,
        news: window.NewsPage,
        chat: window.ChatPage,
        market: window.MarketPage,
        inputs: window.InputsPage,
        community: window.CommunityPage
    },

    // Pages in bottom nav vs drawer
    mainNavPages: ['dashboard', 'logbook', 'market', 'guidance'],
    drawerPages: ['analytics', 'weather', 'news', 'inputs', 'community', 'chat'],

    init: () => {
        // Elements
        App.contentDiv = document.getElementById('appContent');
        App.navItems = document.querySelectorAll('.nav-item');

        const voiceBtn = document.getElementById('voiceToggleBtn');
        const langBtn = document.getElementById('langToggleBtn');

        // Init Voice
        if (window.VoiceService) {
            window.VoiceService.init();
            window.VoiceService.setButton(voiceBtn);
        }

        // Init i18n
        if (window.I18n) {
            window.I18n.init();
        }

        // Init Location tracking
        if (window.LocationService) {
            window.LocationService.init();
        }

        // Init IndexedDB (async, non-blocking)
        if (typeof IDB !== 'undefined') {
            IDB.open().catch(err => console.warn('IndexedDB init failed:', err));
        }

        // Event Listeners — Bottom Nav
        App.navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const page = e.currentTarget.dataset.page;
                if (page === 'more') {
                    App.toggleDrawer();
                } else {
                    App.navigate(page);
                }
            });
        });

        voiceBtn.addEventListener('click', () => {
            if (window.VoiceService.isListening) {
                window.VoiceService.listen();
            } else {
                if (App.currentPage !== 'chat') {
                    App.navigate('chat');
                    setTimeout(() => window.VoiceService.listen(), 500);
                } else {
                    window.VoiceService.listen();
                }
            }
        });

        langBtn.addEventListener('click', () => {
            const prefs = window.StorageService.getPrefs();
            const newLang = prefs.lang === 'en' ? 'hi' : 'en';
            window.StorageService.savePrefs({ lang: newLang });

            // Update i18n
            if (window.I18n) {
                window.I18n.lang = newLang;
            }

            langBtn.querySelector('.lang-label').textContent = newLang.toUpperCase();

            App.showToast(newLang === 'hi' ? 'भाषा हिन्दी में बदली' : 'Language switched to English', 'success');

            if (App.pages[App.currentPage] && App.pages[App.currentPage].render) {
                App.pages[App.currentPage].render(App.contentDiv);
            }
        });

        // Set initial language label
        const prefs = window.StorageService.getPrefs();
        langBtn.querySelector('.lang-label').textContent = prefs.lang.toUpperCase();

        // Load initial page (from hash or default)
        const hashPage = window.location.hash.replace('#', '');
        if (hashPage && App.pages[hashPage]) {
            App.navigate(hashPage);
        } else {
            App.navigate('dashboard');
        }
    },

    navigate: (pageId) => {
        if (!App.pages[pageId]) return;

        App.currentPage = pageId;
        window.location.hash = pageId;
        App.closeDrawer();

        // Update Nav UI
        App.navItems.forEach(item => {
            if (item.dataset.page === pageId) {
                item.classList.add('active');
            } else if (item.dataset.page === 'more' && App.drawerPages.includes(pageId)) {
                // Highlight "More" when a drawer page is active
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // Render Page
        window.scrollTo(0, 0);

        try {
            if (App.pages[pageId].render) {
                App.pages[pageId].render(App.contentDiv);
            } else {
                App.contentDiv.innerHTML = `<div class="empty-state">
                    <div class="empty-state-icon">🚧</div>
                    <div class="empty-state-title">${pageId} under construction</div>
                </div>`;
            }
        } catch (error) {
            console.error("Error rendering page:", error);
            App.contentDiv.innerHTML = `<div class="empty-state">
                <div class="empty-state-icon">⚠️</div>
                <div class="empty-state-title">Error loading page</div>
                <div class="empty-state-text">${error.message}</div>
            </div>`;
        }
    },

    // --- Drawer Menu ---
    toggleDrawer: () => {
        if (App.drawerOpen) {
            App.closeDrawer();
        } else {
            App.openDrawer();
        }
    },

    openDrawer: () => {
        App.drawerOpen = true;
        document.getElementById('drawerMenu').classList.add('open');
        document.getElementById('drawerOverlay').classList.add('open');
    },

    closeDrawer: () => {
        App.drawerOpen = false;
        const menu = document.getElementById('drawerMenu');
        const overlay = document.getElementById('drawerOverlay');
        if (menu) menu.classList.remove('open');
        if (overlay) overlay.classList.remove('open');
    },

    navigateFromDrawer: (pageId) => {
        App.closeDrawer();
        App.navigate(pageId);
    },

    showToast: (message, type = 'info') => {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        const icons = {
            success: '✅', warning: '⚠️', danger: '🚨', info: 'ℹ️'
        };

        toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;

        container.appendChild(toast);

        // Remove after 3s
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(-12px)';
            toast.style.transition = '0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);

        // Speak toast if enabled
        if (window.VoiceService && type !== 'info') {
            window.VoiceService.speak(message);
        }
    }
};

// Initialize App on DOM Load
document.addEventListener('DOMContentLoaded', App.init);
window.App = App;
