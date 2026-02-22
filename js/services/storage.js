// js/services/storage.js
// Handles data persistence — IndexedDB (async) + LocalStorage (sync fallback)
// Provides both sync and async APIs for backward compatibility

const STORAGE_KEYS = {
    JOURNEYS: 'aikosh_journeys',
    PREFS: 'aikosh_prefs',
    USER: 'aikosh_user',
    INPUTS: 'aikosh_inputs',
    SEEDS: 'aikosh_seeds',
    KNOWLEDGE: 'aikosh_knowledge',
    MARKET_CACHE: 'aikosh_market_cache'
};

const defaultPrefs = {
    lang: 'en',
    voiceEnabled: true,
    notifications: true
};

// ─── IndexedDB Promise Wrapper ───
const IDB = {
    db: null,
    DB_NAME: 'CropLogbookDB',
    DB_VERSION: 2,

    async open() {
        if (this.db) return this.db;
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);
            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains('journeys')) {
                    db.createObjectStore('journeys', { keyPath: 'id' });
                }
                if (!db.objectStoreNames.contains('prefs')) {
                    db.createObjectStore('prefs', { keyPath: 'key' });
                }
                if (!db.objectStoreNames.contains('inputs')) {
                    db.createObjectStore('inputs', { keyPath: 'id' });
                }
                if (!db.objectStoreNames.contains('seeds')) {
                    db.createObjectStore('seeds', { keyPath: 'id' });
                }
                if (!db.objectStoreNames.contains('knowledge')) {
                    db.createObjectStore('knowledge', { keyPath: 'id' });
                }
                if (!db.objectStoreNames.contains('marketCache')) {
                    db.createObjectStore('marketCache', { keyPath: 'commodity' });
                }
                if (!db.objectStoreNames.contains('syncQueue')) {
                    db.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true });
                }
            };
            request.onsuccess = (e) => {
                this.db = e.target.result;
                resolve(this.db);
            };
            request.onerror = (e) => {
                console.warn('[IDB] Failed to open:', e);
                reject(e);
            };
        });
    },

    async getAll(storeName) {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result || []);
            request.onerror = () => reject(request.error);
        });
    },

    async get(storeName, key) {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const request = store.get(key);
            request.onsuccess = () => resolve(request.result || null);
            request.onerror = () => reject(request.error);
        });
    },

    async put(storeName, data) {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, 'readwrite');
            const store = tx.objectStore(storeName);
            const request = store.put(data);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    async delete(storeName, key) {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, 'readwrite');
            const store = tx.objectStore(storeName);
            const request = store.delete(key);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    },

    async clear(storeName) {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, 'readwrite');
            const store = tx.objectStore(storeName);
            const request = store.clear();
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
};

// ─── Main Storage Service (sync API using localStorage for backward compat) ───
window.StorageService = {

    // --- Preferences ---
    getPrefs: () => {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.PREFS);
            return data ? JSON.parse(data) : { ...defaultPrefs };
        } catch {
            return { ...defaultPrefs };
        }
    },

    savePrefs: (prefs) => {
        localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify({ ...StorageService.getPrefs(), ...prefs }));
    },

    // --- Crop Journeys ---
    getJourneys: () => {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.JOURNEYS);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    },

    getJourneyById: (id) => {
        const journeys = StorageService.getJourneys();
        return journeys.find(j => j.id === id);
    },

    saveJourney: (journey) => {
        const journeys = StorageService.getJourneys();
        const index = journeys.findIndex(j => j.id === journey.id);

        if (index > -1) {
            journeys[index] = journey;
        } else {
            journeys.unshift(journey);
        }

        localStorage.setItem(STORAGE_KEYS.JOURNEYS, JSON.stringify(journeys));
        // Async mirror to IndexedDB
        IDB.put('journeys', journey).catch(() => { });
        return journey;
    },

    deleteJourney: (id) => {
        const journeys = StorageService.getJourneys();
        const filtered = journeys.filter(j => j.id !== id);
        localStorage.setItem(STORAGE_KEYS.JOURNEYS, JSON.stringify(filtered));
        IDB.delete('journeys', id).catch(() => { });
    },

    // --- Input Purchases ---
    getInputs: () => {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.INPUTS);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    },

    saveInput: (input) => {
        const inputs = StorageService.getInputs();
        const index = inputs.findIndex(i => i.id === input.id);
        if (index > -1) {
            inputs[index] = input;
        } else {
            inputs.unshift(input);
        }
        localStorage.setItem(STORAGE_KEYS.INPUTS, JSON.stringify(inputs));
        IDB.put('inputs', input).catch(() => { });
        return input;
    },

    deleteInput: (id) => {
        const inputs = StorageService.getInputs();
        const filtered = inputs.filter(i => i.id !== id);
        localStorage.setItem(STORAGE_KEYS.INPUTS, JSON.stringify(filtered));
        IDB.delete('inputs', id).catch(() => { });
    },

    // --- Seed Bank ---
    getSeeds: () => {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.SEEDS);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    },

    saveSeed: (seed) => {
        const seeds = StorageService.getSeeds();
        const index = seeds.findIndex(s => s.id === seed.id);
        if (index > -1) {
            seeds[index] = seed;
        } else {
            seeds.unshift(seed);
        }
        localStorage.setItem(STORAGE_KEYS.SEEDS, JSON.stringify(seeds));
        IDB.put('seeds', seed).catch(() => { });
        return seed;
    },

    deleteSeed: (id) => {
        const seeds = StorageService.getSeeds();
        const filtered = seeds.filter(s => s.id !== id);
        localStorage.setItem(STORAGE_KEYS.SEEDS, JSON.stringify(filtered));
        IDB.delete('seeds', id).catch(() => { });
    },

    // --- Knowledge Feed ---
    getKnowledge: () => {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.KNOWLEDGE);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    },

    saveKnowledgePost: (post) => {
        const posts = StorageService.getKnowledge();
        posts.unshift(post);
        // Keep only latest 50
        const trimmed = posts.slice(0, 50);
        localStorage.setItem(STORAGE_KEYS.KNOWLEDGE, JSON.stringify(trimmed));
        IDB.put('knowledge', post).catch(() => { });
        return post;
    },

    // --- Market Cache ---
    getMarketCache: () => {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.MARKET_CACHE);
            return data ? JSON.parse(data) : null;
        } catch {
            return null;
        }
    },

    saveMarketCache: (data) => {
        localStorage.setItem(STORAGE_KEYS.MARKET_CACHE, JSON.stringify(data));
    },

    // --- Computed Helpers ---
    getActiveReminders: () => {
        const journeys = StorageService.getJourneys();
        const reminders = [];
        const todayStr = new Date().toISOString().split('T')[0];
        const todayTime = new Date(todayStr).getTime();

        journeys.forEach(j => {
            if (j.status !== 'active') return;

            const crop = window.CropData.getById(j.cropId);
            if (!crop) return;

            const sowDate = new Date(j.sowDate).getTime();

            crop.cycle.forEach(c => {
                const stepDate = new Date(sowDate + c.day * 24 * 60 * 60 * 1000);
                const stepTime = stepDate.getTime();

                const diffDays = (stepTime - todayTime) / (1000 * 60 * 60 * 24);

                if (diffDays >= -3 && diffDays <= 7) {
                    reminders.push({
                        journeyId: j.id,
                        cropName: j.cropName,
                        emoji: crop.emoji,
                        stage: c.stage,
                        desc: c.desc,
                        type: c.type || 'info',
                        date: stepDate.toISOString().split('T')[0],
                        daysAway: diffDays
                    });
                }
            });
        });

        return reminders.sort((a, b) => a.daysAway - b.daysAway);
    },

    // --- Input Cost Summary ---
    getInputCostSummary: () => {
        const inputs = StorageService.getInputs();
        const summary = { total: 0, byType: {}, byJourney: {} };

        inputs.forEach(inp => {
            const cost = parseFloat(inp.cost) || 0;
            summary.total += cost;

            // By type
            const type = inp.type || 'other';
            summary.byType[type] = (summary.byType[type] || 0) + cost;

            // By journey
            if (inp.journeyId) {
                summary.byJourney[inp.journeyId] = (summary.byJourney[inp.journeyId] || 0) + cost;
            }
        });

        return summary;
    },

    // --- Journey-specific Inputs ---
    getInputsByJourney: (journeyId) => {
        return StorageService.getInputs().filter(i => i.journeyId === journeyId);
    },

    getJourneyCostSummary: (journeyId) => {
        const inputs = StorageService.getInputsByJourney(journeyId);
        const summary = { total: 0, byType: {}, items: inputs };

        inputs.forEach(inp => {
            const cost = parseFloat(inp.cost) || 0;
            summary.total += cost;
            const type = inp.type || 'other';
            summary.byType[type] = (summary.byType[type] || 0) + cost;
        });

        return summary;
    }
};
