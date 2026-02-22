// js/data/crops.js
// Indian Crops Database — Expanded with MSP data and comprehensive guidance

const CROPS = [
    {
        id: "wheat",
        name: { en: "Wheat", hi: "गेहूँ" },
        emoji: "🌾",
        category: "rabi",
        durationDays: 120,
        idealYieldAcre: 15,
        msp: 2275, // ₹ per quintal (2024-25)
        states: ["Punjab", "Haryana", "UP", "MP", "Rajasthan"],
        guidance: {
            soil: "Well-drained loamy soil, pH 6.0–7.5",
            water: "4-6 irrigations at critical growth stages",
            pests: "Aphids, Stem Borer, Yellow Rust, Karnal Bunt",
            seedVarieties: [
                { name: "HD 2967", desc: "High yielding, yellow rust resistant" },
                { name: "PBW 343", desc: "Popular in Northern plains" },
                { name: "HI 1544", desc: "Good for central India" }
            ]
        },
        cycle: [
            { day: 0, stage: "Sowing", desc: "Seed treatment with standard fungicides." },
            { day: 21, stage: "Crown Root Initiation", desc: "Crucial first watering needed.", type: "water" },
            { day: 42, stage: "Tillering", desc: "Apply first dose of Nitrogen fertilizer.", type: "fertilizer" },
            { day: 55, stage: "Late Tillering", desc: "Second irrigation. Scout for aphids.", type: "water" },
            { day: 70, stage: "Jointing/Boot", desc: "Third irrigation. Apply second Nitrogen dose.", type: "fertilizer" },
            { day: 85, stage: "Heading/Flowering", desc: "Fourth irrigation. Critical yield-determining stage.", type: "water" },
            { day: 105, stage: "Milking/Dough", desc: "Final watering stage.", type: "water" },
            { day: 120, stage: "Harvesting", desc: "Grain moisture should be below 14%." }
        ]
    },
    {
        id: "rice",
        name: { en: "Rice/Paddy", hi: "धान" },
        emoji: "🍚",
        category: "kharif",
        durationDays: 140,
        idealYieldAcre: 20,
        msp: 2320,
        states: ["West Bengal", "UP", "Punjab", "AP", "Tamil Nadu"],
        guidance: {
            soil: "Clayey/heavy soils, standing water possible",
            water: "Continuous flooding or alternate wet-dry",
            pests: "Stem Borer, BPH, Blast, Sheath Blight",
            seedVarieties: [
                { name: "Pusa Basmati 1121", desc: "Long grain aromatic, high market value" },
                { name: "IR-64", desc: "High yield non-basmati" },
                { name: "Swarna (MTU 7029)", desc: "Widely adapted, semi-dwarf" }
            ]
        },
        cycle: [
            { day: 0, stage: "Nursery/Sowing", desc: "Prepare raised nursery beds." },
            { day: 25, stage: "Transplanting", desc: "Transplant 21-25 day old seedlings at 2-3 per hill." },
            { day: 40, stage: "Active Tillering", desc: "Apply Nitrogen. Maintain 5cm water.", type: "fertilizer" },
            { day: 55, stage: "Max Tillering", desc: "Apply second dose of Nitrogen.", type: "fertilizer" },
            { day: 70, stage: "Panicle Initiation", desc: "Critical water stage. Apply Potash.", type: "water" },
            { day: 90, stage: "Booting", desc: "Spray for Stem Borer if needed.", type: "pest" },
            { day: 110, stage: "Flowering", desc: "Keep 5cm standing water." },
            { day: 140, stage: "Harvesting", desc: "Drain water 10 days before harvest." }
        ]
    },
    {
        id: "cotton",
        name: { en: "Cotton", hi: "कपास" },
        emoji: "☁️",
        category: "kharif",
        durationDays: 160,
        idealYieldAcre: 8,
        msp: 7121,
        states: ["Gujarat", "Maharashtra", "Telangana", "MP", "Haryana"],
        guidance: {
            soil: "Black cotton soil, well-drained, pH 6.5–8.0",
            water: "Drip irrigation preferred; 6-8 irrigations",
            pests: "Pink Bollworm, Whitefly, American Bollworm, Jassids",
            seedVarieties: [
                { name: "Bt Cotton (BG-II)", desc: "Bollworm resistant, high yield" },
                { name: "Suraj", desc: "Non-Bt, suitable for organic farming" },
                { name: "NH-44", desc: "Hybrid, good fiber quality" }
            ]
        },
        cycle: [
            { day: 0, stage: "Sowing", desc: "Treat seeds, sow at 90x60cm spacing." },
            { day: 20, stage: "Germination", desc: "Gap filling within 10 days of emergence." },
            { day: 40, stage: "Squaring", desc: "First top dressing of Nitrogen.", type: "fertilizer" },
            { day: 55, stage: "Early Flowering", desc: "Monitor for Whitefly. Spray if needed.", type: "pest" },
            { day: 75, stage: "Peak Flowering", desc: "Ensure adequate irrigation.", type: "water" },
            { day: 100, stage: "Boll Formation", desc: "Watch for Pink Bollworm. Apply pheromone traps.", type: "pest" },
            { day: 120, stage: "Boll Development", desc: "Requires adequate moisture. Apply K.", type: "fertilizer" },
            { day: 160, stage: "Picking", desc: "Pick when bolls open fully." }
        ]
    },
    {
        id: "sugarcane",
        name: { en: "Sugarcane", hi: "गन्ना" },
        emoji: "🎍",
        category: "annual",
        durationDays: 365,
        idealYieldAcre: 350,
        msp: 340, // FRP
        states: ["UP", "Maharashtra", "Karnataka", "Tamil Nadu", "Gujarat"],
        guidance: {
            soil: "Deep, well-drained loam; pH 6.0–7.5",
            water: "Heavy water crop; 30-40 irrigations or drip",
            pests: "Woolly Aphid, Top Borer, Red Rot, Pyrilla",
            seedVarieties: [
                { name: "Co 0238", desc: "High sugar content, early maturing" },
                { name: "CoM 0265", desc: "Good for Maharashtra, drought tolerant" },
                { name: "Co 86032", desc: "Widely adapted, high yielding" }
            ]
        },
        cycle: [
            { day: 0, stage: "Planting", desc: "Plant 2-3 budded setts end-to-end in furrows." },
            { day: 35, stage: "Germination", desc: "Gap filling with pre-sprouted setts." },
            { day: 60, stage: "Tillering Phase", desc: "Earthing up and fertilizer application.", type: "fertilizer" },
            { day: 120, stage: "Grand Growth", desc: "Heavy nitrogen and irrigation needed.", type: "water" },
            { day: 180, stage: "Elongation", desc: "Propping to prevent lodging." },
            { day: 240, stage: "Active Growth", desc: "Continue irrigation. Watch for borers.", type: "pest" },
            { day: 300, stage: "Maturation", desc: "Stop irrigation 1 month before harvest." },
            { day: 365, stage: "Harvesting", desc: "Harvest close to ground level." }
        ]
    },
    {
        id: "mustard",
        name: { en: "Mustard", hi: "सरसों" },
        emoji: "🌼",
        category: "rabi",
        durationDays: 110,
        idealYieldAcre: 8,
        msp: 5650,
        states: ["Rajasthan", "MP", "UP", "Haryana", "Gujarat"],
        guidance: {
            soil: "Sandy loam, well-drained, pH 6.0–7.0",
            water: "2-3 irrigations; drought-tolerant",
            pests: "Aphids, Painted Bug, Alternaria Blight, White Rust",
            seedVarieties: [
                { name: "Pusa Bold", desc: "Bold seeded, good oil content" },
                { name: "RH 749", desc: "High yielding, resistant to alternaria" },
                { name: "NRCHB 101", desc: "Canola quality, low erucic acid" }
            ]
        },
        cycle: [
            { day: 0, stage: "Sowing", desc: "Sow in rows 30-45cm apart, 3-4cm deep." },
            { day: 20, stage: "Thinning", desc: "Thin plants to 15cm spacing." },
            { day: 35, stage: "Pre-Bloom", desc: "Apply irrigation if rain absent.", type: "water" },
            { day: 50, stage: "Flowering", desc: "Monitor for aphid infestation.", type: "pest" },
            { day: 65, stage: "Pod Formation", desc: "Spray for downy mildew if spotted.", type: "pest" },
            { day: 80, stage: "Siliqua Formation", desc: "Second irrigation if winter is dry.", type: "water" },
            { day: 110, stage: "Harvesting", desc: "Harvest when 75% siliquae turn yellow." }
        ]
    },
    {
        id: "soybean",
        name: { en: "Soybean", hi: "सोयाबीन" },
        emoji: "🌱",
        category: "kharif",
        durationDays: 100,
        idealYieldAcre: 10,
        msp: 4892,
        states: ["MP", "Maharashtra", "Rajasthan", "Karnataka", "Telangana"],
        guidance: {
            soil: "Well-drained loamy, pH 6.0–7.0; avoid waterlogging",
            water: "Monsoon rain dependent; protective irrigation in dry spells",
            pests: "Yellow Mosaic Virus (YMV), Stem Fly, Caterpillars, Pod borer",
            seedVarieties: [
                { name: "JS 335", desc: "Most popular, moderate yield" },
                { name: "JS 9560", desc: "YMV resistant, early maturing" },
                { name: "NRC 37", desc: "High oil content, Madhya Pradesh adapted" }
            ]
        },
        cycle: [
            { day: 0, stage: "Sowing", desc: "Inoculate seeds with Rhizobium. Sow with monsoon onset." },
            { day: 15, stage: "Germination", desc: "Thin and weed between rows." },
            { day: 25, stage: "Vegetative Growth", desc: "Apply basal fertilizer (DAP recommended).", type: "fertilizer" },
            { day: 40, stage: "Flowering", desc: "Most critical for water. Do not let stress occur.", type: "water" },
            { day: 55, stage: "Podding", desc: "Spray for Helicoverpa if threshold exceeded.", type: "pest" },
            { day: 65, stage: "Pod Filling", desc: "Most critical for water. Monitor for caterpillars.", type: "pest" },
            { day: 100, stage: "Harvesting", desc: "Harvest when leaves drop and pods turn brown." }
        ]
    },
    // ─── NEW CROPS (based on document analysis) ───
    {
        id: "maize",
        name: { en: "Maize", hi: "मक्का" },
        emoji: "🌽",
        category: "kharif",
        durationDays: 105,
        idealYieldAcre: 25,
        msp: 2225,
        states: ["Karnataka", "AP", "Bihar", "MP", "Rajasthan", "UP"],
        guidance: {
            soil: "Well-drained sandy loam to clay loam, pH 5.5–7.5",
            water: "4-5 critical irrigations; drought-sensitive at tasseling",
            pests: "Fall Armyworm, Stem Borer, Turcicum Leaf Blight",
            seedVarieties: [
                { name: "DHM 117", desc: "Hybrid, high yield, widely adapted" },
                { name: "HQPM 1", desc: "Quality protein maize, nutritionally superior" },
                { name: "Bio 9681", desc: "Private hybrid, excellent cob size" }
            ]
        },
        cycle: [
            { day: 0, stage: "Sowing", desc: "Sow at 60x20cm spacing. Treat seeds with Imidacloprid." },
            { day: 12, stage: "Emergence", desc: "Gap filling. Apply pre-emergence herbicide." },
            { day: 25, stage: "Knee-High (V6)", desc: "First top dressing of Nitrogen (Urea).", type: "fertilizer" },
            { day: 40, stage: "Rapid Growth (V10)", desc: "Second Nitrogen dose. Earthing up.", type: "fertilizer" },
            { day: 55, stage: "Tasseling", desc: "Most critical water stage. Irrigate immediately if dry.", type: "water" },
            { day: 65, stage: "Silking/Pollination", desc: "Do NOT spray insecticides. Monitor for Fall Armyworm.", type: "pest" },
            { day: 80, stage: "Grain Filling", desc: "Ensure adequate moisture for kernel weight.", type: "water" },
            { day: 105, stage: "Harvesting", desc: "Harvest at 20-25% grain moisture. Dry to 12-14%." }
        ]
    },
    {
        id: "urad",
        name: { en: "Urad Dal (Black Gram)", hi: "उड़द" },
        emoji: "🫘",
        category: "kharif",
        durationDays: 80,
        idealYieldAcre: 5,
        msp: 6950,
        states: ["MP", "UP", "Rajasthan", "AP", "Tamil Nadu", "Maharashtra"],
        guidance: {
            soil: "Sandy loam to heavy clay, pH 6.5–7.8; tolerates moderate salinity",
            water: "Rainfed; 1-2 protective irrigations if monsoon fails",
            pests: "Yellow Mosaic Virus (YMV), Pod borer, Powdery Mildew",
            seedVarieties: [
                { name: "T-9", desc: "Short duration, resistant to YMV" },
                { name: "Pant U-31", desc: "High yield, UP adapted" },
                { name: "IPU 2-43", desc: "Bold seeds, good market price" }
            ]
        },
        cycle: [
            { day: 0, stage: "Sowing", desc: "Inoculate with Rhizobium. Sow at 30x10cm spacing." },
            { day: 12, stage: "Germination", desc: "Thin to maintain population of 3-4 lakh/ha." },
            { day: 25, stage: "Vegetative Growth", desc: "Apply light phosphorus fertilizer.", type: "fertilizer" },
            { day: 35, stage: "Branching", desc: "Scout for YMV symptoms — golden yellow patches.", type: "pest" },
            { day: 45, stage: "Flowering", desc: "Protective irrigation if soil is very dry.", type: "water" },
            { day: 60, stage: "Podding", desc: "Spray for pod borer if exceeding threshold.", type: "pest" },
            { day: 80, stage: "Harvesting", desc: "Harvest when 80% pods turn black. Thresh immediately." }
        ]
    },
    {
        id: "moong",
        name: { en: "Moong Dal (Green Gram)", hi: "मूँग" },
        emoji: "🟢",
        category: "kharif",
        durationDays: 65,
        idealYieldAcre: 4,
        msp: 8682,
        states: ["Rajasthan", "MP", "Maharashtra", "Karnataka", "AP", "Bihar"],
        guidance: {
            soil: "Sandy loam, well-drained, pH 6.2–7.2",
            water: "Low water requirement; 1-2 irrigations only if very dry",
            pests: "Whitefly (YMV vector), Pod borer, Cercospora leaf spot",
            seedVarieties: [
                { name: "IPM 02-3", desc: "Very short duration (55-60 days), YMV resistant" },
                { name: "Virat", desc: "Bold seeded, good for Zaid season" },
                { name: "SML 668", desc: "High yielding, Punjab adapted" }
            ]
        },
        cycle: [
            { day: 0, stage: "Sowing", desc: "Sow at 30x10cm. Can be grown as catch crop in Zaid." },
            { day: 10, stage: "Germination", desc: "Gap filling within first week." },
            { day: 20, stage: "Vegetative Growth", desc: "Light weeding. Apply DAP if not given at sowing.", type: "fertilizer" },
            { day: 30, stage: "Pre-Flowering", desc: "Scout for whitefly — vector of YMV.", type: "pest" },
            { day: 40, stage: "Flowering", desc: "Most sensitive to drought stress.", type: "water" },
            { day: 50, stage: "Pod Formation", desc: "Monitor for Maruca pod borer.", type: "pest" },
            { day: 65, stage: "Harvesting", desc: "Pick mature pods in 2-3 harvests as they ripen." }
        ]
    },
    {
        id: "chickpea",
        name: { en: "Chickpea (Chana)", hi: "चना" },
        emoji: "🟤",
        category: "rabi",
        durationDays: 110,
        idealYieldAcre: 8,
        msp: 5440,
        states: ["MP", "Rajasthan", "Maharashtra", "UP", "Karnataka", "AP"],
        guidance: {
            soil: "Sandy loam to clay loam, pH 6.0–8.0; must be well-drained",
            water: "1-2 irrigations; excess water causes wilt and root rot",
            pests: "Pod borer (Helicoverpa), Fusarium Wilt, Ascochyta Blight",
            seedVarieties: [
                { name: "JG 11", desc: "Desi type, wilt resistant, most popular" },
                { name: "KAK 2", desc: "Kabuli type, large seeded, high market value" },
                { name: "Pusa 256", desc: "Desi, drought tolerant, central India" }
            ]
        },
        cycle: [
            { day: 0, stage: "Sowing", desc: "Treat seeds with Trichoderma + Rhizobium. Sow at 30x10cm." },
            { day: 15, stage: "Germination", desc: "Check for Wilt symptoms in early seedlings." },
            { day: 30, stage: "Vegetative Growth", desc: "Apply light phosphorus. Avoid excess nitrogen.", type: "fertilizer" },
            { day: 45, stage: "Branching", desc: "First irrigation if winter is dry.", type: "water" },
            { day: 60, stage: "Flowering", desc: "DO NOT irrigate during active flowering." },
            { day: 75, stage: "Podding", desc: "Install pheromone traps for Helicoverpa.", type: "pest" },
            { day: 90, stage: "Grain Filling", desc: "Second irrigation if soil moisture is very low.", type: "water" },
            { day: 110, stage: "Harvesting", desc: "Harvest when plants turn yellow and pods are mature." }
        ]
    },
    {
        id: "groundnut",
        name: { en: "Groundnut", hi: "मूँगफली" },
        emoji: "🥜",
        category: "kharif",
        durationDays: 120,
        idealYieldAcre: 10,
        msp: 6377,
        states: ["Gujarat", "Rajasthan", "AP", "Tamil Nadu", "Karnataka", "MP"],
        guidance: {
            soil: "Light sandy loam, well-drained, pH 5.5–7.0; calcium-rich preferred",
            water: "5-6 critical irrigations; drought-sensitive during pegging",
            pests: "White Grub, Leaf Miner, Tikka Disease, Collar Rot",
            seedVarieties: [
                { name: "TAG 24", desc: "Bunch type, bold pods, high oil content" },
                { name: "TG 37A", desc: "Spanish bunch, 100-110 days, good yield" },
                { name: "ICGS 76", desc: "Virginia type, spreading, large kernels" }
            ]
        },
        cycle: [
            { day: 0, stage: "Sowing", desc: "Treat kernels with Thiram. Sow at 30x10cm, 5cm deep." },
            { day: 12, stage: "Emergence", desc: "Gap filling. Apply gypsum as calcium source.", type: "fertilizer" },
            { day: 25, stage: "Vegetative Growth", desc: "First weeding and earthing up." },
            { day: 40, stage: "Flowering", desc: "Critical water stage. Apply life-saving irrigation.", type: "water" },
            { day: 55, stage: "Pegging", desc: "Gypsum application (200 kg/ha) for pod development.", type: "fertilizer" },
            { day: 70, stage: "Pod Formation", desc: "Monitor for White Grub and Leaf Miner.", type: "pest" },
            { day: 90, stage: "Pod Filling", desc: "Maintain soil moisture. Avoid waterlogging.", type: "water" },
            { day: 120, stage: "Harvesting", desc: "Pull test: 75% pods show dark inner pericarp." }
        ]
    }
];

// Provide helper functions
window.CropData = {
    getAll: () => CROPS,
    getById: (id) => CROPS.find(c => c.id === id),
    search: (query) => {
        if (!query) return CROPS;
        const q = query.toLowerCase();
        return CROPS.filter(c =>
            c.name.en.toLowerCase().includes(q) ||
            c.name.hi.includes(q) ||
            c.id.includes(q) ||
            c.category.includes(q) ||
            (c.states && c.states.some(s => s.toLowerCase().includes(q)))
        );
    },
    getByCategory: (cat) => CROPS.filter(c => c.category === cat),
    getCategories: () => [...new Set(CROPS.map(c => c.category))]
};
