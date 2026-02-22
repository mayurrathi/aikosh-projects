// js/services/i18n.js
// Internationalization — Hindi / English translation service

const I18n = {
    _lang: 'en',

    strings: {
        // ─── Navigation ───
        'nav.home': { en: 'Home', hi: 'होम' },
        'nav.logbook': { en: 'Logbook', hi: 'लॉगबुक' },
        'nav.market': { en: 'Market', hi: 'मंडी' },
        'nav.guidance': { en: 'Guidance', hi: 'मार्गदर्शन' },
        'nav.more': { en: 'More', hi: 'अधिक' },

        // ─── Drawer ───
        'drawer.title': { en: '🌾 More Options', hi: '🌾 अन्य विकल्प' },
        'drawer.analytics': { en: 'Analytics & Trends', hi: 'विश्लेषण और रुझान' },
        'drawer.weather': { en: 'Weather Forecast', hi: 'मौसम पूर्वानुमान' },
        'drawer.news': { en: 'Agri News & Alerts', hi: 'कृषि समाचार और अलर्ट' },
        'drawer.inputs': { en: 'Input Tracker', hi: 'इनपुट ट्रैकर' },
        'drawer.community': { en: 'Community Hub', hi: 'समुदाय केंद्र' },
        'drawer.chat': { en: 'AI Chat Assistant', hi: 'AI चैट सहायक' },

        // ─── Dashboard ───
        'dash.greeting': { en: 'Namaste, Kisan!', hi: 'नमस्ते, किसान!' },
        'dash.season.kharif': { en: 'Kharif Season', hi: 'खरीफ मौसम' },
        'dash.season.rabi': { en: 'Rabi Season', hi: 'रबी मौसम' },
        'dash.season.zaid': { en: 'Zaid (Summer) Season', hi: 'जायद (ग्रीष्म) मौसम' },
        'dash.activeCrops': { en: 'Active Crops', hi: 'सक्रिय फसलें' },
        'dash.harvested': { en: 'Harvested', hi: 'कटाई पूर्ण' },
        'dash.inputSpend': { en: 'Input Spend', hi: 'इनपुट खर्च' },
        'dash.quickActions': { en: 'Quick Actions', hi: 'त्वरित कार्य' },
        'dash.marketPrices': { en: 'Market Prices', hi: 'मंडी भाव' },
        'dash.logInput': { en: 'Log Input', hi: 'इनपुट दर्ज' },
        'dash.weather': { en: 'Weather', hi: 'मौसम' },
        'dash.community': { en: 'Community', hi: 'समुदाय' },
        'dash.smartReminders': { en: 'Smart Reminders', hi: 'स्मार्ट रिमाइंडर' },
        'dash.upcoming': { en: 'upcoming', hi: 'आगामी' },
        'dash.noReminders': { en: 'No active reminders. Start a crop journey!', hi: 'कोई सक्रिय रिमाइंडर नहीं। फसल यात्रा शुरू करें!' },
        'dash.sowingCalendar': { en: 'Sowing Calendar', hi: 'बुवाई कैलेंडर' },
        'dash.emergencySms': { en: 'Emergency SMS', hi: 'आपातकालीन SMS' },
        'dash.sendDistressSms': { en: 'Send Crop Distress SMS', hi: 'फसल संकट SMS भेजें' },
        'dash.smsNote': { en: 'Send crop distress SMS via your phone\'s messaging app (works without internet, 2G only):', hi: 'अपने फ़ोन के मैसेजिंग ऐप से फसल संकट SMS भेजें (बिना इंटरनेट, सिर्फ 2G):' },
        'dash.today': { en: 'Today', hi: 'आज' },
        'dash.daysAgo': { en: 'd ago', hi: 'दिन पहले' },
        'dash.inDays': { en: 'In', hi: '' },

        // ─── Dashboard crisis ───
        'dash.overdueActions': { en: 'Overdue Action', hi: 'विलंबित कार्य' },
        'dash.pestAlert': { en: 'Pest Alert — Action Required', hi: 'कीट अलर्ट — कार्रवाई आवश्यक' },
        'dash.monsoonOnset': { en: 'Monsoon Onset — Kharif Sowing Window', hi: 'मानसून आगमन — खरीफ बुवाई का समय' },
        'dash.monsoonText': { en: 'Prepare for Kharif sowing. Ensure seeds are treated and field is ready for monsoon planting.', hi: 'खरीफ बुवाई की तैयारी करें। बीज उपचारित करें और खेत मानसून रोपण के लिए तैयार रखें।' },

        // ─── Calendar seasons ───
        'cal.kharif': { en: 'Kharif', hi: 'खरीफ' },
        'cal.rabi': { en: 'Rabi', hi: 'रबी' },
        'cal.zaid': { en: 'Zaid', hi: 'जायद' },
        'cal.annual': { en: 'Annual', hi: 'वार्षिक' },
        'cal.yearRound': { en: 'Year-round', hi: 'पूरे साल' },

        // ─── Logbook ───
        'log.title': { en: 'Crop Logbook', hi: 'फसल लॉगबुक' },
        'log.welcome': { en: 'Welcome to your Logbook', hi: 'आपकी लॉगबुक में स्वागत है' },
        'log.welcomeText': { en: 'Track your crop from sowing to harvest and get smart reminders along the way.', hi: 'बुवाई से कटाई तक अपनी फसल ट्रैक करें और रास्ते में स्मार्ट रिमाइंडर पाएं।' },
        'log.startJourney': { en: 'Start New Journey', hi: 'नई यात्रा शुरू करें' },
        'log.activeCrops': { en: 'Active Crops', hi: 'सक्रिय फसलें' },
        'log.pastHarvests': { en: 'Past Harvests', hi: 'पिछली कटाई' },
        'log.selectCrop': { en: 'Select Crop', hi: 'फसल चुनें' },
        'log.searchCrops': { en: 'Search crops...', hi: 'फसल खोजें...' },
        'log.cropName': { en: 'Crop Name / Plot', hi: 'फसल का नाम / प्लॉट' },
        'log.sowingDate': { en: 'Sowing Date', hi: 'बुवाई तिथि' },
        'log.area': { en: 'Area (Acres)', hi: 'क्षेत्र (एकड़)' },
        'log.estHarvest': { en: 'Estimated Harvest', hi: 'अनुमानित कटाई' },
        'log.duration': { en: 'Duration', hi: 'अवधि' },
        'log.days': { en: 'days', hi: 'दिन' },
        'log.createLogbook': { en: 'Create Logbook', hi: 'लॉगबुक बनाएं' },
        'log.sown': { en: 'Sown', hi: 'बुवाई' },
        'log.active': { en: 'Active', hi: 'सक्रिय' },
        'log.harvestedBadge': { en: 'Harvested', hi: 'कटाई पूर्ण' },
        'log.timeline': { en: 'Journey Timeline', hi: 'यात्रा समयरेखा' },
        'log.markHarvested': { en: 'Mark as Harvested', hi: 'कटाई के रूप में चिह्नित करें' },
        'log.harvestDone': { en: 'Harvested!', hi: 'कटाई पूर्ण!' },
        'log.journeyComplete': { en: 'Journey completed.', hi: 'यात्रा पूरी हुई।' },
        'log.fillDetails': { en: 'Please fill all details.', hi: 'कृपया सभी विवरण भरें।' },
        'log.deleteConfirm': { en: 'Are you sure you want to delete this logbook entry? This cannot be undone.', hi: 'क्या आप इस लॉगबुक प्रविष्टि को हटाना चाहते हैं? यह पूर्ववत नहीं किया जा सकता।' },
        'log.harvestConfirm': { en: 'Are you ready to harvest? This will close the journey.', hi: 'क्या आप कटाई के लिए तैयार हैं? यह यात्रा बंद हो जाएगी।' },

        // ─── Logbook Input Tracking ───
        'log.inputCosts': { en: 'Input Costs', hi: 'इनपुट खर्च' },
        'log.addInput': { en: 'Add Input', hi: 'इनपुट जोड़ें' },
        'log.totalSpent': { en: 'Total Spent', hi: 'कुल खर्च' },
        'log.perAcre': { en: 'per acre', hi: 'प्रति एकड़' },
        'log.noInputs': { en: 'No inputs logged yet', hi: 'अभी तक कोई इनपुट दर्ज नहीं' },
        'log.logInputForJourney': { en: 'Log Input for Journey', hi: 'यात्रा के लिए इनपुट दर्ज करें' },

        // ─── Market ───
        'mkt.title': { en: 'Mandi Market Prices', hi: 'मंडी बाज़ार भाव' },
        'mkt.dataSource': { en: 'Data source: Agmarknet (data.gov.in) • Updated daily', hi: 'डेटा स्रोत: एगमार्कनेट (data.gov.in) • दैनिक अपडेट' },
        'mkt.read': { en: 'Read', hi: 'सुनें' },
        'mkt.belowMsp': { en: 'Price Below MSP', hi: 'भाव MSP से कम' },
        'mkt.aboveMsp': { en: 'All mandis trading at or above MSP', hi: 'सभी मंडियों में MSP या उससे ऊपर भाव' },
        'mkt.min': { en: 'Min', hi: 'न्यूनतम' },
        'mkt.modal': { en: 'Modal', hi: 'मॉडल' },
        'mkt.max': { en: 'Max', hi: 'अधिकतम' },
        'mkt.arrivals': { en: 'Arrivals', hi: 'आवक' },
        'mkt.bestPrice': { en: 'Best Price', hi: 'सर्वोत्तम भाव' },
        'mkt.vsMsp': { en: 'vs MSP', hi: 'MSP से' },
        'mkt.liveAuctions': { en: 'e-NAM Live Auctions', hi: 'e-NAM लाइव नीलामी' },
        'mkt.noData': { en: 'No price data available', hi: 'कोई मूल्य डेटा उपलब्ध नहीं' },

        // ─── Weather ───
        'wx.title': { en: 'Weather Forecast', hi: 'मौसम पूर्वानुमान' },
        'wx.searchCity': { en: 'Search city name (e.g. Lucknow, Nagpur...)', hi: 'शहर का नाम खोजें (जैसे लखनऊ, नागपुर...)' },
        'wx.fetching': { en: 'Fetching weather...', hi: 'मौसम प्राप्त हो रहा है...' },
        'wx.loading': { en: 'Loading weather for', hi: 'मौसम लोड हो रहा है' },
        'wx.farmingAdvisory': { en: 'Farming Advisory', hi: 'कृषि सलाह' },
        'wx.forecast7day': { en: '7-Day Forecast', hi: '7-दिन पूर्वानुमान' },
        'wx.sprayWindow': { en: 'Spray Window', hi: 'छिड़काव अवसर' },
        'wx.today': { en: 'Today', hi: 'आज' },
        'wx.unavailable': { en: 'Weather Unavailable', hi: 'मौसम उपलब्ध नहीं' },
        'wx.checkInternet': { en: 'Please check your internet connection or search for a city above.', hi: 'कृपया अपना इंटरनेट कनेक्शन जांचें या ऊपर शहर खोजें।' },
        'wx.noCities': { en: 'No cities found', hi: 'कोई शहर नहीं मिला' },

        // ─── News ───
        'news.title': { en: 'Agri News & Alerts', hi: 'कृषि समाचार और अलर्ट' },
        'news.liveNews': { en: 'Live News', hi: 'ताज़ा समाचार' },
        'news.cropAlerts': { en: 'Crop Alerts', hi: 'फसल अलर्ट' },
        'news.policy': { en: 'Policy', hi: 'नीतियां' },
        'news.fetching': { en: 'Fetching latest agriculture news...', hi: 'नवीनतम कृषि समाचार प्राप्त हो रहे हैं...' },
        'news.retry': { en: 'Retry', hi: 'पुनः प्रयास' },
        'news.noNews': { en: 'No News Available', hi: 'कोई समाचार उपलब्ध नहीं' },
        'news.globalAlert': { en: 'Global Supply Alert', hi: 'वैश्विक आपूर्ति अलर्ट' },
        'news.govSchemes': { en: 'Government schemes and farmer welfare policies', hi: 'सरकारी योजनाएं और किसान कल्याण नीतियां' },

        // ─── Chat ───
        'chat.title': { en: 'Kisan Mitra', hi: 'किसान मित्र' },
        'chat.geminiAi': { en: 'Gemini AI', hi: 'जेमिनी AI' },
        'chat.offlineKb': { en: 'Offline KB', hi: 'ऑफ़लाइन KB' },
        'chat.change': { en: 'Change', hi: 'बदलें' },
        'chat.addApiKey': { en: '+ Add API Key', hi: '+ API Key जोड़ें' },
        'chat.askAbout': { en: 'Ask about crops, prices, weather...', hi: 'फसल, भाव, मौसम के बारे में पूछें...' },
        'chat.mandiPrice': { en: 'Mandi Price', hi: 'मंडी भाव' },
        'chat.seeds': { en: 'Seeds', hi: 'बीज' },
        'chat.schemes': { en: 'Schemes', hi: 'योजनाएं' },
        'chat.pestHelp': { en: 'Pest Help', hi: 'कीट सहायता' },
        'chat.water': { en: 'Water', hi: 'पानी' },

        // ─── Inputs ───
        'inp.title': { en: 'Input Tracker', hi: 'इनपुट ट्रैकर' },
        'inp.add': { en: '+ Add', hi: '+ जोड़ें' },
        'inp.totalSpent': { en: 'Total Spent', hi: 'कुल खर्च' },
        'inp.purchases': { en: 'Purchases', hi: 'खरीदारी' },
        'inp.types': { en: 'Types', hi: 'प्रकार' },
        'inp.purchaseLog': { en: 'Purchase Log', hi: 'खरीदारी लॉग' },
        'inp.verifyProduct': { en: 'Verify Product', hi: 'उत्पाद जांचें' },
        'inp.nearbyDealers': { en: 'Nearby Dealers', hi: 'नज़दीकी डीलर' },
        'inp.noInputs': { en: 'No Input Purchases Logged', hi: 'कोई इनपुट खरीदारी दर्ज नहीं' },
        'inp.trackExpenses': { en: 'Track your fertilizer, pesticide, and seed expenses to monitor per-acre costs.', hi: 'प्रति एकड़ लागत निगरानी के लिए अपने उर्वरक, कीटनाशक और बीज खर्च ट्रैक करें।' },
        'inp.logFirst': { en: '+ Log First Purchase', hi: '+ पहली खरीदारी दर्ज करें' },
        'inp.logPurchase': { en: 'Log Input Purchase', hi: 'इनपुट खरीदारी दर्ज करें' },
        'inp.productName': { en: 'Product Name', hi: 'उत्पाद का नाम' },
        'inp.type': { en: 'Type', hi: 'प्रकार' },
        'inp.cost': { en: 'Cost (₹)', hi: 'लागत (₹)' },
        'inp.quantity': { en: 'Quantity', hi: 'मात्रा' },
        'inp.batchNumber': { en: 'Batch Number', hi: 'बैच नंबर' },
        'inp.linkJourney': { en: 'Link to Journey', hi: 'यात्रा से जोड़ें' },
        'inp.noJourney': { en: '— No journey linked —', hi: '— कोई यात्रा नहीं जुड़ी —' },
        'inp.save': { en: 'Save Purchase', hi: 'खरीदारी सहेजें' },
        'inp.fertilizer': { en: 'Fertilizer', hi: 'उर्वरक' },
        'inp.pesticide': { en: 'Pesticide', hi: 'कीटनाशक' },
        'inp.herbicide': { en: 'Herbicide', hi: 'खरपतवारनाशी' },
        'inp.seed': { en: 'Seed', hi: 'बीज' },
        'inp.other': { en: 'Other', hi: 'अन्य' },
        'inp.water': { en: 'Water/Irrigation', hi: 'पानी/सिंचाई' },
        'inp.deleteConfirm': { en: 'Delete this purchase record?', hi: 'क्या इस खरीदारी रिकॉर्ड को हटाएं?' },

        // ─── Guidance ───
        'guide.title': { en: 'Crop Guidance', hi: 'फसल मार्गदर्शन' },
        'guide.search': { en: 'Search for a crop...', hi: 'फसल खोजें...' },
        'guide.all': { en: 'All', hi: 'सभी' },
        'guide.yield': { en: 'Yield', hi: 'उपज' },
        'guide.growingConditions': { en: 'Growing Conditions', hi: 'उपज की स्थिति' },
        'guide.soil': { en: 'Soil', hi: 'मिट्टी' },
        'guide.pests': { en: 'Pests', hi: 'कीट' },
        'guide.soilHealth': { en: 'Soil Health Analysis', hi: 'मिट्टी स्वास्थ्य विश्लेषण' },
        'guide.fertRec': { en: 'Precision Fertilizer Recommendation', hi: 'सटीक उर्वरक अनुशंसा' },
        'guide.recSeeds': { en: 'Recommended Seeds', hi: 'अनुशंसित बीज' },
        'guide.growingRegions': { en: 'Growing Regions', hi: 'उत्पादन क्षेत्र' },
        'guide.startWith': { en: 'Start Journey with', hi: 'यात्रा शुरू करें' },

        // ─── Analytics ───
        'anl.title': { en: 'Analytics & Trends', hi: 'विश्लेषण और रुझान' },
        'anl.yieldTrends': { en: 'Historical Yield Trends', hi: 'ऐतिहासिक उपज रुझान' },
        'anl.stateComparison': { en: 'State Comparison', hi: 'राज्य तुलना' },

        // ─── Community ───
        'comm.title': { en: 'Community Hub', hi: 'समुदाय केंद्र' },

        // ─── Common ───
        'common.readAloud': { en: 'Read Aloud', hi: 'पढ़कर सुनाएं' },
        'common.cancel': { en: 'Cancel', hi: 'रद्द करें' },
        'common.save': { en: 'Save', hi: 'सहेजें' },
        'common.delete': { en: 'Delete', hi: 'हटाएं' },
        'common.retry': { en: 'Retry', hi: 'पुनः प्रयास' },
        'common.close': { en: 'Close', hi: 'बंद करें' },
        'common.loading': { en: 'Loading...', hi: 'लोड हो रहा है...' },
        'common.day': { en: 'Day', hi: 'दिन' },
        'common.of': { en: 'of', hi: 'में से' },
        'common.acre': { en: 'Acre(s)', hi: 'एकड़' },
    },

    init() {
        const prefs = window.StorageService ? window.StorageService.getPrefs() : {};
        this._lang = prefs.lang || 'en';
    },

    get lang() {
        return this._lang;
    },

    set lang(val) {
        this._lang = val;
        this.updateStaticElements();
    },

    // Main translation function
    t(key, fallback) {
        const entry = this.strings[key];
        if (!entry) return fallback || key;
        return entry[this._lang] || entry['en'] || fallback || key;
    },

    // Update static HTML elements with data-i18n attributes
    updateStaticElements() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.dataset.i18n;
            el.textContent = this.t(key);
        });
    }
};

window.I18n = I18n;
// Shorthand
window.t = (key, fallback) => I18n.t(key, fallback);
