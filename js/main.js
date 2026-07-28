// main.js - Core functionality — fetches menu & categories from backend API

document.addEventListener('DOMContentLoaded', () => {

    // ── Wait for config to be ready, then inject contact data ─────────
    function applyConfig(cfg) {
        // Phone
        ['header-call', 'float-call', 'sticky-call'].forEach(id => {
            const el = document.getElementById(id);
            if (el && el.tagName === 'A') el.href = `tel:${cfg.phone}`;
        });
        const contactPhone = document.getElementById('contact-phone');
        if (contactPhone) contactPhone.textContent = cfg.phone;
        const footerPhone = document.getElementById('footer-phone');
        if (footerPhone) footerPhone.innerHTML = `<i class="fa-solid fa-phone"></i> ${cfg.phone}`;

        // WhatsApp
        ['header-whatsapp', 'float-whatsapp', 'sticky-whatsapp', 'contact-btn-whatsapp', 'footer-whatsapp'].forEach(id => {
            const el = document.getElementById(id);
            if (el && el.tagName === 'A') {
                el.href = `https://wa.me/${cfg.whatsapp.replace('+', '')}`;
                el.target = '_blank';
            }
        });

        // Social Links
        ['header-instagram', 'footer-instagram'].forEach(id => {
            const el = document.getElementById(id);
            if (el) { el.href = (cfg.instagram && cfg.instagram !== '#') ? cfg.instagram : 'https://www.instagram.com/momoskattajamner/'; el.target = '_blank'; }
        });
        ['header-facebook', 'footer-facebook'].forEach(id => {
            const el = document.getElementById(id);
            if (el) { el.href = cfg.facebook; el.target = '_blank'; }
        });

        // Location & Email
        const loc = document.getElementById('contact-location');
        if (loc) loc.textContent = cfg.location;
        const email = document.getElementById('footer-email');
        if (email) email.innerHTML = `<i class="fa-solid fa-envelope"></i> ${cfg.email}`;

        // Map embed URL
        if (cfg.mapEmbedUrl) {
            const mapIframe = document.getElementById('map-iframe');
            if (mapIframe) mapIframe.src = cfg.mapEmbedUrl;
        }

        // Stats
        const statCounters = document.querySelectorAll('.about-stats .counter');
        if (statCounters.length >= 4) {
            statCounters[0].setAttribute('data-target', cfg.statYears || 1);
            statCounters[1].setAttribute('data-target', cfg.statCustomers || 100);
            statCounters[2].setAttribute('data-target', cfg.statOrders || 100);
            statCounters[3].setAttribute('data-target', cfg.statReviews || 100);
            
            // if already text has been populated and animated, we might need to reset it 
            // but usually this runs before observer triggers
            statCounters[0].textContent = (cfg.statYears || 1) + '+';
            statCounters[1].textContent = (cfg.statCustomers || 100) + '+';
            statCounters[2].textContent = (cfg.statOrders || 100) + '+';
            statCounters[3].textContent = (cfg.statReviews || 100) + '+';
        }

        // Menu Card
        if (cfg.menuCardUrl) {
            const viewMenuBtn = document.getElementById('hero-view-menu');
            if (viewMenuBtn) viewMenuBtn.href = cfg.menuCardUrl;
        }

        // Hero Image
        if (cfg.heroImageUrl) {
            const heroImageDisplay = document.getElementById('hero-image-display');
            if (heroImageDisplay) heroImageDisplay.src = cfg.heroImageUrl;
        }
    }

    // Listen for config loaded event
    document.addEventListener('configLoaded', (e) => {
        applyConfig(e.detail);
    });

    // If config already loaded before this listener (rare), apply directly
    if (window.CONFIG && window.CONFIG.phone) {
        applyConfig(window.CONFIG);
    }

    // ── Mobile Menu Toggle ─────────────────────────────────────────────
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks  = document.querySelector('.nav-links');

    if (mobileBtn && navLinks) {
        const closeBtn = document.createElement('button');
        closeBtn.className = 'close-menu';
        closeBtn.innerHTML = '&times;';
        navLinks.prepend(closeBtn);

        mobileBtn.addEventListener('click', () => {
            navLinks.classList.add('active');
            document.body.style.overflow = 'hidden';
        });

        closeBtn.addEventListener('click', () => {
            navLinks.classList.remove('active');
            document.body.style.overflow = '';
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 768) {
                    navLinks.classList.remove('active');
                    document.body.style.overflow = '';
                }
            });
        });
    }

    // No fallback data — menu is dynamically populated from API only
    const menuGrid = document.getElementById('menu-grid');
    let currentMenuData = [];
    let currentFilter   = 'all';

    function renderMenu(filter = 'all') {
        currentFilter = filter;
        if (!menuGrid) return;
        menuGrid.innerHTML = '';

        const whatsappNum = (window.CONFIG && window.CONFIG.whatsapp)
            ? window.CONFIG.whatsapp.replace('+', '')
            : '918459523940';

        const filtered = filter === 'all'
            ? currentMenuData
            : currentMenuData.filter(item => item.category === filter);

        if (filtered.length === 0) {
            menuGrid.innerHTML = '<p style="text-align:center;color:#555;padding:40px;width:100%;">No items in this category.</p>';
            return;
        }

        filtered.forEach((item, index) => {
            const card = document.createElement('div');
            card.className = `menu-card scale-in stagger-${(index % 6) + 1}`;
            const textStr = `Hi, I want to order ${item.name} (${item.price}).%0AMy delivery address is: `;
            const whatsappUrl = `https://wa.me/${whatsappNum}?text=${textStr}`;
            const imgSrc = item.image || 'assets/images/veg-momo.png';

            card.innerHTML = `
                <div class="menu-img">
                    <img src="${imgSrc}" alt="${item.name}" loading="lazy">
                </div>
                <div class="menu-info">
                    <div class="menu-header">
                        <div class="menu-title">${item.name}</div>
                        <div class="menu-price">${item.price}</div>
                    </div>
                    <a href="${whatsappUrl}" target="_blank" class="btn btn-primary btn-sm w-100 ripple"
                       style="width:100%;display:flex;align-items:center;justify-content:center;gap:8px;">
                        <i class="fa-brands fa-whatsapp"></i> Order Now
                    </a>
                </div>
            `;
            menuGrid.appendChild(card);

            setTimeout(() => card.classList.add('visible'), 100);
        });
    }

    function buildCategoryFilters(categories) {
        const container = document.querySelector('.menu-categories');
        if (!container) return;
        container.innerHTML = '';

        // Add "All" button first
        const allBtn = document.createElement('button');
        allBtn.className = 'category-btn active';
        allBtn.dataset.filter = 'all';
        allBtn.textContent = 'All';
        container.appendChild(allBtn);

        categories.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = 'category-btn';
            btn.dataset.filter = cat.slug;
            btn.textContent = cat.name;
            container.appendChild(btn);
        });

        // Wire up filter events
        const filterBtns = container.querySelectorAll('.category-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                renderMenu(e.target.dataset.filter);
            });
        });
    }

    // Fetch live data from API
    async function loadMenuData() {
        try {
            const [menuRes, catRes] = await Promise.all([
                fetch(`${window.API_BASE_URL}/api/menu`),
                fetch(`${window.API_BASE_URL}/api/categories`)
            ]);

            if (menuRes.ok) {
                currentMenuData = await menuRes.json();
            } else {
                currentMenuData = [];
            }

            if (catRes.ok) {
                const apiCats = await catRes.json();
                buildCategoryFilters(apiCats);
            } else {
                buildCategoryFilters([]);
            }
        } catch (e) {
            // Backend not running — clear data
            console.info('ℹ️  Menu backend not running');
            currentMenuData = [];
            buildCategoryFilters([]);
        }

        renderMenu(currentFilter);
    }

    async function loadOffersData() {
        try {
            const res = await fetch(`${window.API_BASE_URL}/api/offers`);
            if (res.ok) {
                const offers = await res.json();
                const offersSection = document.getElementById('offers');
                const offersGrid = document.getElementById('offers-grid');
                if (offers.length > 0 && offersSection && offersGrid) {
                    offersSection.style.display = 'block'; // Show section if there are offers
                    offersGrid.innerHTML = '';
                    
                    const whatsappNum = (window.CONFIG && window.CONFIG.whatsapp)
                        ? window.CONFIG.whatsapp.replace('+', '')
                        : '918459523940';

                    offers.forEach(offer => {
                        const card = document.createElement('div');
                        card.className = 'special-card premium-card';
                        card.style.minWidth = '300px';
                        card.style.flexShrink = '0';
                        
                        const textStr = `Hi, I want to order the offer: ${offer.title} (${offer.price}).%0AMy delivery address is: `;
                        const whatsappUrl = `https://wa.me/${whatsappNum}?text=${textStr}`;
                        const imgSrc = offer.image || 'assets/images/veg-momo.png';

                        card.innerHTML = `
                            <div class="glow-effect"></div>
                            <div class="card-image">
                                <img src="${imgSrc}" alt="${offer.title}" loading="lazy" style="height:200px;object-fit:cover;">
                                <div style="position:absolute;top:10px;right:10px;background:var(--primary-color);color:#000;padding:5px 10px;border-radius:20px;font-weight:bold;">
                                    ${offer.price}
                                </div>
                            </div>
                            <div class="card-content">
                                <h3>${offer.title}</h3>
                                <p style="font-size:0.9rem;color:#ccc;margin-bottom:5px;">${offer.category}</p>
                                <p>${offer.description}</p>
                                <a href="${whatsappUrl}" target="_blank" class="btn btn-primary btn-sm" style="margin-top:10px;display:inline-block;">Claim Offer</a>
                            </div>
                        `;
                        offersGrid.appendChild(card);
                    });
                } else if (offersSection) {
                    offersSection.style.display = 'none';
                }
            }
        } catch (e) {
            console.info('ℹ️  Offers backend not running');
        }
    }

    if (menuGrid) loadMenuData();
    loadOffersData();
});
