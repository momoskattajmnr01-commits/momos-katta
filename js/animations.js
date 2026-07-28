// animations.js - Apple style and GSAP-like animations without libraries

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Loader ---
    const loader = document.getElementById('loader');
    if (loader) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                loader.style.opacity = '0';
                loader.style.visibility = 'hidden';
            }, 800); // Small delay to show off the loader
        });
    }

    // --- 2. Cursor Glow Effect (Desktop Only) ---
    const cursorGlow = document.getElementById('cursor-glow');
    if (cursorGlow && window.innerWidth > 768) {
        document.addEventListener('mousemove', (e) => {
            requestAnimationFrame(() => {
                cursorGlow.style.left = e.clientX + 'px';
                cursorGlow.style.top = e.clientY + 'px';
            });
        });

        // Increase glow size on clickable elements
        const clickables = document.querySelectorAll('a, button, .menu-card, .premium-card');
        clickables.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursorGlow.style.width = '400px';
                cursorGlow.style.height = '400px';
                cursorGlow.style.background = 'radial-gradient(circle, rgba(255,193,7,0.25) 0%, rgba(0,0,0,0) 70%)';
            });
            el.addEventListener('mouseleave', () => {
                cursorGlow.style.width = '300px';
                cursorGlow.style.height = '300px';
                cursorGlow.style.background = 'radial-gradient(circle, rgba(255,193,7,0.15) 0%, rgba(0,0,0,0) 70%)';
            });
        });
    }

    // --- 3. Sticky Header ---
    const header = document.getElementById('header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // --- 4. Intersection Observer for Scroll Animations ---
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: Stop observing once animated
                // observer.unobserve(entry.target); 
            }
        });
    }, observerOptions);

    // Add animation classes to elements
    const animateElements = () => {
        document.querySelectorAll('.section-header').forEach(el => {
            el.classList.add('fade-up');
            scrollObserver.observe(el);
        });
        
        document.querySelectorAll('.about-text').forEach(el => {
            el.classList.add('slide-right');
            scrollObserver.observe(el);
        });
        
        document.querySelectorAll('.about-stats .stat-card').forEach((el, index) => {
            el.classList.add('fade-up', `stagger-${(index % 4) + 1}`);
            scrollObserver.observe(el);
        });
        
        document.querySelectorAll('.premium-card').forEach((el, index) => {
            el.classList.add('scale-in', `stagger-${(index % 2) + 1}`);
            scrollObserver.observe(el);
        });
        
        document.querySelectorAll('.contact-info').forEach(el => {
            el.classList.add('slide-right');
            scrollObserver.observe(el);
        });
        
        document.querySelectorAll('.contact-map').forEach(el => {
            el.classList.add('slide-left');
            scrollObserver.observe(el);
        });
    };
    animateElements();

    // --- 5. Counter Animation ---
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const finalValue = parseInt(target.getAttribute('data-target'));
                let startValue = 0;
                const duration = 2000;
                const increment = finalValue / (duration / 16); // 60fps
                
                const updateCounter = () => {
                    startValue += increment;
                    if (startValue < finalValue) {
                        target.innerText = Math.ceil(startValue) + "+";
                        requestAnimationFrame(updateCounter);
                    } else {
                        target.innerText = finalValue + "+";
                    }
                };
                updateCounter();
                counterObserver.unobserve(target);
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.counter').forEach(el => {
        counterObserver.observe(el);
    });

    // --- 6. Card Hover Glow Effect ---
    document.querySelectorAll('.premium-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    // --- 7. Ripple Effect on Buttons ---
    document.querySelectorAll('.ripple').forEach(btn => {
        btn.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const circle = document.createElement('span');
            circle.classList.add('ripple-span');
            circle.style.left = `${x}px`;
            circle.style.top = `${y}px`;
            
            this.appendChild(circle);
            
            setTimeout(() => {
                circle.remove();
            }, 600);
        });
    });

    // --- 8. Parallax and Hero Animations ---
    const heroSection = document.querySelector('.hero-section');
    const heroImage = document.querySelector('.hero-image');
    
    // Parallax animation removed as per user request

    // --- 9. Generate Particles and Steam ---
    const particlesContainer = document.getElementById('particles');
    if (particlesContainer) {
        for (let i = 0; i < 20; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            p.style.width = Math.random() * 8 + 2 + 'px';
            p.style.height = p.style.width;
            p.style.left = Math.random() * 100 + '%';
            p.style.animationDelay = Math.random() * 5 + 's';
            p.style.animationDuration = Math.random() * 10 + 10 + 's';
            particlesContainer.appendChild(p);
        }
    }

    const steamContainer = document.getElementById('steam-container');
    if (steamContainer) {
        setInterval(() => {
            const steam = document.createElement('div');
            steam.className = 'steam';
            steam.style.left = (50 + Math.random() * 20) + '%';
            steamContainer.appendChild(steam);
            
            setTimeout(() => {
                steam.remove();
            }, 4000);
        }, 800);
    }
});
