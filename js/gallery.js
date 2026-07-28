// gallery.js - Gallery fetches live images from backend API
// Testimonial slider remains with auto-scroll

document.addEventListener('DOMContentLoaded', () => {

    // ── 1. Gallery — Load from API ────────────────────────────────────────────
    const masonryGrid  = document.getElementById('masonry-grid');
    const lightbox     = document.getElementById('lightbox');
    const lightboxImg  = document.getElementById('lightbox-img');
    const closeLightbox = document.querySelector('.close-lightbox');

    const observerOptions = {
        root:       null,
        rootMargin: '0px',
        threshold:  0.10
    };

    const galleryObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('visible');
        });
    }, observerOptions);

    function renderGalleryItems(images) {
        if (!masonryGrid) return;
        masonryGrid.innerHTML = '';

        if (images.length === 0) {
            masonryGrid.innerHTML = '<p style="text-align:center;color:#555;padding:40px;width:100%;">Gallery coming soon...</p>';
            return;
        }

        images.forEach((imgData, index) => {
            const imgSrc = imgData.image || imgData; // support both object and plain string
            const title  = imgData.title || `Gallery Image ${index + 1}`;

            const item = document.createElement('div');
            item.className = `gallery-item fade-up stagger-${(index % 6) + 1}`;
            
            const overlayIcon = imgData.videoUrl ? '<i class="fa-solid fa-play"></i>' : '<i class="fa-solid fa-magnifying-glass-plus"></i>';
            
            item.innerHTML = `
                <img src="${imgSrc}" alt="${title}" loading="lazy">
                <div class="gallery-overlay">
                    ${overlayIcon}
                </div>
            `;

            item.addEventListener('click', () => {
                if (lightbox) {
                    const lightboxVideo = document.getElementById('lightbox-video');
                    if (imgData.videoUrl) {
                        lightboxImg.style.display = 'none';
                        if (lightboxVideo) {
                            lightboxVideo.style.display = 'block';
                            let embedUrl = imgData.videoUrl;
                            const match = imgData.videoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/);
                            if (match && match[1]) embedUrl = `https://www.youtube.com/embed/${match[1]}?autoplay=1`;
                            lightboxVideo.src = embedUrl;
                        }
                    } else {
                        if (lightboxVideo) {
                            lightboxVideo.style.display = 'none';
                            lightboxVideo.src = '';
                        }
                        lightboxImg.style.display = 'block';
                        lightboxImg.src = imgSrc;
                    }
                    lightbox.classList.add('active');
                    document.body.style.overflow = 'hidden';
                }
            });

            masonryGrid.appendChild(item);
            galleryObserver.observe(item);
        });
    }

    async function loadGallery() {
        try {
            const res = await fetch(`${window.API_BASE_URL}/api/gallery`);
            if (!res.ok) throw new Error('API error');
            const images = await res.json();
            renderGalleryItems(images);
        } catch (e) {
            // If backend is not running, show nothing (no dummy images)
            console.info('ℹ️  Gallery: backend not reachable');
            if (masonryGrid) masonryGrid.innerHTML = '';
        }
    }

    if (masonryGrid) loadGallery();

    // ── Lightbox controls ─────────────────────────────────────────────────────
    if (lightbox) {
        const lightboxVideo = document.getElementById('lightbox-video');
        
        const closeLightboxModal = () => {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
            if (lightboxVideo) lightboxVideo.src = ''; // stop video
        };
        
        if (closeLightbox) {
            closeLightbox.addEventListener('click', closeLightboxModal);
        }
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightboxModal();
            }
        });
    }

    // ── 2. Testimonial Slider ─────────────────────────────────────────────────
    const track = document.getElementById('testimonial-track');
    if (track) {
        // Clone cards for infinite loop
        const cards = Array.from(track.children);
        cards.forEach(card => track.appendChild(card.cloneNode(true)));

        let scrollPos = 0;
        let animationId;
        const scrollSpeed = 0.8;

        const autoScroll = () => {
            scrollPos += scrollSpeed;
            if (scrollPos >= track.scrollWidth / 2) scrollPos = 0;
            track.style.transform = `translateX(-${scrollPos}px)`;
            animationId = requestAnimationFrame(autoScroll);
        };

        animationId = requestAnimationFrame(autoScroll);

        track.addEventListener('mouseenter', () => cancelAnimationFrame(animationId));
        track.addEventListener('mouseleave', () => {
            animationId = requestAnimationFrame(autoScroll);
        });

        // Touch support
        let isDown = false, startX, scrollLeft;

        track.addEventListener('touchstart', (e) => {
            cancelAnimationFrame(animationId);
            isDown = true;
            startX = e.touches[0].pageX - track.offsetLeft;
            scrollLeft = scrollPos;
        });
        track.addEventListener('touchend', () => {
            isDown = false;
            animationId = requestAnimationFrame(autoScroll);
        });
        track.addEventListener('touchmove', (e) => {
            if (!isDown) return;
            const x = e.touches[0].pageX - track.offsetLeft;
            scrollPos = scrollLeft - (x - startX) * 2;
            track.style.transform = `translateX(-${scrollPos}px)`;
        });
    }
});
