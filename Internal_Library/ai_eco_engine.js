/**
 * AI-EcoTable Core Engine Library
 * (C) 2026 ChoiGPT Corp. - Internal Library
 * 
 * This library contains core logic for fetching meal data from NICE API,
 * categorizing menus using NLP-like keyword analysis, and calculating
 * carbon footprint / food waste metrics.
 */

const AI_ECO_CONFIG = {
    ATPT_OFCDC_SC_CODE: 'B10',
    SD_SCHUL_CODE: '7010057',
    STUDENT_COUNT: 850,
    CATEGORIES: {
        VEG: { keywords: ['나물', '무침', '샐러드', '채소', '김치'], wasteKg: 0.055, carbonF: 0.48 },
        SOUP: { keywords: ['국', '찌개', '탕'], wasteKg: 0.040, carbonF: 0.85 },
        RICE: { keywords: ['밥', '볶음밥', '죽'], wasteKg: 0.025, carbonF: 1.21 },
        MEAT: { keywords: ['고기', '닭', '돼지', '소', '생선', '구이', '튀김'], wasteKg: 0.015, carbonF: 15.52 },
        OTHER: { keywords: [], wasteKg: 0.010, carbonF: 0.45 }
    }
};

/**
 * Cleans raw menu string from NICE API (removes allergy numbers and special chars)
 * @param {string} rawName 
 * @returns {string}
 */
function cleanMenuName(rawName) {
    return rawName.replace(/[^가-힣a-zA-Z0-9\s]/g, '').replace(/[0-9]/g, '').trim();
}

/**
 * Categorizes menu item based on pre-defined keywords
 * @param {string} menuName 
 * @returns {string} Category Key (VEG, SOUP, RICE, MEAT, OTHER)
 */
function categorizeMenu(menuName) {
    for (let [cat, data] of Object.entries(AI_ECO_CONFIG.CATEGORIES)) {
        if (data.keywords.some(k => menuName.includes(k))) return cat;
    }
    return 'OTHER';
}

/**
 * Calculates estimated waste and carbon footprint
 * @param {string} category 
 * @returns {object} { waste: kg, carbon: kg-CO2eq }
 */
function calculateImpact(category) {
    const data = AI_ECO_CONFIG.CATEGORIES[category] || AI_ECO_CONFIG.CATEGORIES.OTHER;
    const waste = AI_ECO_CONFIG.STUDENT_COUNT * data.wasteKg;
    const carbon = waste * data.carbonF;
    return { waste, carbon };
}

// Export for module systems if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AI_ECO_CONFIG, cleanMenuName, categorizeMenu, calculateImpact };
}
