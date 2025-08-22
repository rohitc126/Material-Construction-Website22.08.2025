// Mobile menu functionality
// Counter animation function
function animateCounter(element, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const current = Math.floor(progress * (end - start) + start);
        element.textContent = current.toLocaleString();
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Intersection Observer for counters
const observeCounters = () => {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-target'));
                animateCounter(counter, 0, target, 2000);
                observer.unobserve(counter);
            }
        });
    }, { threshold: 0.5 });

    document.querySelectorAll('.counter').forEach(counter => {
        observer.observe(counter);
    });
};

// Theme switching functionality
function setTheme(themeName) {
    // Remove active class from all buttons
    document.querySelectorAll('.color-option').forEach(btn => {
        btn.classList.remove('active');
    });

    // Add active class to selected theme button
    const selectedBtn = document.querySelector(`.color-option[data-theme="${themeName}"]`);
    if (selectedBtn) {
        selectedBtn.classList.add('active');
    }

    // Apply theme
    document.documentElement.removeAttribute('data-theme');
    if (themeName !== 'default') {
        document.documentElement.setAttribute('data-theme', themeName);
    }

    // Save theme preference
    localStorage.setItem('theme', themeName);
}

// Load saved theme
function loadSavedTheme() {
    const savedTheme = localStorage.getItem('theme') || 'default';
    setTheme(savedTheme);
}

// Carousel functionality
function initCarousel() {
    const carousel = document.querySelector('.carousel');
    const slides = carousel.querySelectorAll('.carousel-slide');
    const prevBtn = carousel.querySelector('.carousel-prev');
    const nextBtn = carousel.querySelector('.carousel-next');
    const nav = carousel.querySelector('.carousel-nav');
    let currentSlide = 0;
    let autoplayInterval;

    // Create navigation dots
    slides.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.classList.add('carousel-dot');
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(index));
        nav.appendChild(dot);
    });

    const dots = nav.querySelectorAll('.carousel-dot');

    function goToSlide(index) {
        slides[currentSlide].classList.remove('active');
        dots[currentSlide].classList.remove('active');
        
        currentSlide = index;
        
        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
        
        resetAutoplay();
    }

    function nextSlide() {
        goToSlide((currentSlide + 1) % slides.length);
    }

    function prevSlide() {
        goToSlide((currentSlide - 1 + slides.length) % slides.length);
    }

    // Event listeners
    prevBtn.addEventListener('click', prevSlide);
    nextBtn.addEventListener('click', nextSlide);

    // Touch events for mobile
    let touchStartX = 0;
    carousel.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].screenX;
    });

    carousel.addEventListener('touchend', e => {
        const touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
            if (diff > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
        }
    });

    function startAutoplay() {
        autoplayInterval = setInterval(nextSlide, 5000);
    }

    function resetAutoplay() {
        clearInterval(autoplayInterval);
        startAutoplay();
    }

    // Start autoplay
    startAutoplay();
}

document.addEventListener('DOMContentLoaded', function() {
    // Mobile menu toggle
    const menuBtn = document.getElementById('menuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    
    menuBtn?.addEventListener('click', () => {
        mobileMenu?.classList.toggle('hidden');
    });

    // Product Showcase functionality
    function initProductShowcase() {
        const showcase = document.querySelector('.product-showcase');
        if (!showcase) return;

        const slides = showcase.querySelectorAll('.product-slide');
        const dotsContainer = showcase.querySelector('.product-dots');
        const prevBtn = showcase.querySelector('.prev-btn');
        const nextBtn = showcase.querySelector('.next-btn');
        let currentSlide = 0;
        let isAnimating = false;
        let autoplayInterval;

        // Create dots
        const dots = [];
        slides.forEach((_, i) => {
            const dot = document.createElement('button');
            dot.classList.add('product-dot');
            if (i === 0) dot.classList.add('active');
            dot.addEventListener('click', () => goToSlide(i));
            dotsContainer.appendChild(dot);
            dots.push(dot);
        });

        function goToSlide(index) {
            if (isAnimating || index === currentSlide) return;
            isAnimating = true;

            slides[currentSlide].classList.remove('active');
            dots[currentSlide].classList.remove('active');
            
            currentSlide = index;
            
            slides[currentSlide].classList.add('active');
            dots[currentSlide].classList.add('active');

            setTimeout(() => {
                isAnimating = false;
            }, 500);

            resetAutoplay();
        }

        function nextSlide() {
            goToSlide((currentSlide + 1) % slides.length);
        }

        function prevSlide() {
            goToSlide((currentSlide - 1 + slides.length) % slides.length);
        }

        function resetAutoplay() {
            clearInterval(autoplayInterval);
            autoplayInterval = setInterval(nextSlide, 5000);
        }

        // Event listeners
        prevBtn.addEventListener('click', prevSlide);
        nextBtn.addEventListener('click', nextSlide);

        // Touch support with improved handling
        let touchStartX = 0;
        let touchStartTime = 0;

        showcase.addEventListener('touchstart', e => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartTime = Date.now();
        }, { passive: true });

        showcase.addEventListener('touchend', e => {
            const touchEndX = e.changedTouches[0].screenX;
            const touchEndTime = Date.now();
            const touchDuration = touchEndTime - touchStartTime;
            const swipeDistance = touchEndX - touchStartX;

            // Only trigger swipe if gesture was quick enough and distance was sufficient
            if (touchDuration < 250 && Math.abs(swipeDistance) > 50) {
                if (swipeDistance < 0) {
                    nextSlide();
                } else {
                    prevSlide();
                }
            }
        }, { passive: true });

        // Start autoplay
        resetAutoplay();

        // Pause autoplay when tab is not visible
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                clearInterval(autoplayInterval);
            } else {
                resetAutoplay();
            }
        });
    }

    // Initialize all functionality
    loadSavedTheme();
    initCarousel();
    initProductShowcase();
    observeCounters();
});

// Initialize counters
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const target = parseInt(entry.target.getAttribute('data-target'));
            const duration = 2000; // 2 seconds
            const increment = target / (duration / 16); // 60fps
            let current = 0;

            const updateCounter = () => {
                current += increment;
                if (current < target) {
                    entry.target.textContent = Math.ceil(current);
                    requestAnimationFrame(updateCounter);
                } else {
                    entry.target.textContent = target;
                }
            };

            requestAnimationFrame(updateCounter);
            observer.unobserve(entry.target);
        }
    });
});

document.querySelectorAll('.counter').forEach(counter => observer.observe(counter));

// Form handling
function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    
    // Show loading state
    submitBtn.classList.add('loading');
    submitBtn.textContent = 'Sending...';

    // Collect form data
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    // TODO: Replace with your actual API endpoint
    console.log('Form submission data:', data);
    
    // Simulate API call
    setTimeout(() => {
        submitBtn.classList.remove('loading');
        submitBtn.textContent = 'Send Enquiry';
        alert('Thank you! Your enquiry was submitted. We will contact you soon.');
        form.reset();
    }, 1000);
}

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
            // Close mobile menu if open
            document.getElementById('mobileMenu')?.classList.add('hidden');
        }
    });
});
