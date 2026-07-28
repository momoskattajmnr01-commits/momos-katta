// config.js — Fetches live settings from the backend API
// Falls back to default values if the API is unreachable

// ─── API CONFIGURATION ────────────────────────────────────────────────────────
// Change this to your Render URL when deploying to Vercel
// Example: window.API_BASE_URL = 'https://momoskatta-backend.onrender.com';
window.API_BASE_URL = window.location.hostname === 'localhost' ? 'http://localhost:3000' : 'https://YOUR-RENDER-URL.onrender.com';

const CONFIG_DEFAULTS = {
    phone:        '+918459523940',
    whatsapp:     '+918459523940',
    instagram:    'https://www.instagram.com/momoskattajamner/',
    facebook:     '#',
    email:        'momoskatta54@gmail.com',
    location:     'Mahavir Nagar, Jamner',
    primaryColor: '#FFC107',
    primaryLight: '#FFD54F',
    accentColor:  '#FF5722',
    statYears: 7,
    statCustomers: 5000,
    statOrders: 10000,
    statReviews: 1500
};

// Will be populated after API fetch
window.CONFIG = { ...CONFIG_DEFAULTS };

// Helper: convert hex color to rgba string
function hexToRgba(hex, alpha = 0.3) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function applyTheme(data) {
    const root = document.documentElement;
    const pc = data.primaryColor || '#FFC107';
    const pl = data.primaryLight || '#FFD54F';
    const ac = data.accentColor  || '#FF5722';

    // Core color tokens
    root.style.setProperty('--primary-color', pc);
    root.style.setProperty('--primary-light', pl);
    root.style.setProperty('--accent-color',  ac);

    // Glow / shadow tokens (used in hover states)
    root.style.setProperty('--primary-glow', hexToRgba(pc, 0.3));
    root.style.setProperty('--accent-glow',  hexToRgba(ac, 0.3));

    // Cursor glow radial gradient
    const glowEl = document.querySelector('.cursor-glow');
    if (glowEl) {
        glowEl.style.background = `radial-gradient(circle, ${hexToRgba(pc, 0.15)} 0%, rgba(0,0,0,0) 70%)`;
    }
}

(async function loadConfig() {
    try {
        const res = await fetch(`${window.API_BASE_URL}/api/settings`);
        if (!res.ok) throw new Error('API unavailable');
        const data = await res.json();

        // Merge with defaults
        window.CONFIG = { ...CONFIG_DEFAULTS, ...data };

        // Apply CSS theme
        applyTheme(window.CONFIG);

        // Hide gallery if disabled
        if (window.CONFIG.galleryVisible === false) {
            const gallerySection = document.getElementById('gallery');
            const galleryNav = document.querySelector('a[href="#gallery"]');
            const footerNav = document.querySelector('.footer-links a[href="#gallery"]');
            
            if (gallerySection) gallerySection.style.display = 'none';
            if (galleryNav) galleryNav.style.display = 'none';
            if (footerNav && footerNav.parentElement) footerNav.parentElement.style.display = 'none';
        }

        // Dispatch event so main.js knows config is ready
        document.dispatchEvent(new CustomEvent('configLoaded', { detail: window.CONFIG }));
    } catch (e) {
        // API not running — use defaults
        console.info('ℹ️  Using default config (backend not running)');
        window.CONFIG = { ...CONFIG_DEFAULTS };
        document.dispatchEvent(new CustomEvent('configLoaded', { detail: window.CONFIG }));
    }
})();
