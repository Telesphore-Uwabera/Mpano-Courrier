// Test function for carousel (can be called from HTML)
function testCarousel(direction) {
  console.log('Test carousel function called with direction:', direction);
  
  const track = document.querySelector('.services-track');
  if (!track) {
    console.log('Track not found');
    return;
  }
  
  const currentTransform = track.style.transform || 'translateX(0px)';
  console.log('Current transform:', currentTransform);
  
  let currentX = 0;
  if (currentTransform !== 'translateX(0px)') {
    const match = currentTransform.match(/translateX\((-?\d+)px\)/);
    if (match) {
      currentX = parseInt(match[1]);
    }
  }
  
  console.log('Current X position:', currentX);
  
  if (direction === 'next') {
    currentX -= 960; // Move 3 items (3 * 320px)
  } else if (direction === 'prev') {
    currentX += 960; // Move back 3 items
  }
  
  // Don't go beyond bounds
  if (currentX > 0) currentX = 0;
  if (currentX < -1920) currentX = -1920; // Max 6 items
  
  console.log('New X position:', currentX);
  track.style.transform = `translateX(${currentX}px)`;
}

// Enhanced Animation System for Mpano Services
class AnimationController {
  constructor() {
    this.init();
  }

  init() {
    this.setupScrollProgress();
    this.setupIntersectionObserver();
    this.setupSmoothScrolling();
    this.setupParallaxEffects();
    this.setupHoverAnimations();
    this.setupFormAnimations();
    this.setupGalleryAnimations();
    this.setupNavbarAnimations();
    this.setupLoadingAnimations();
    this.setupStaggeredAnimations();
    this.setupMobileNavigation();
    
    // Delay carousel setup to ensure DOM is fully loaded
    setTimeout(() => {
      this.setupServicesCarousel();
    }, 500);
  }

  // Scroll Progress Bar
  setupScrollProgress() {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    document.body.appendChild(progressBar);

    window.addEventListener('scroll', () => {
      const scrollTop = window.pageYOffset;
      const docHeight = document.body.scrollHeight - window.innerHeight;
      const scrollPercent = (scrollTop / docHeight) * 100;
      progressBar.style.width = scrollPercent + '%';
    });
  }

  // Intersection Observer for Scroll Animations
  setupIntersectionObserver() {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          
          // Add delay for staggered animations
          if (entry.target.classList.contains('stagger-animate')) {
            this.animateStaggered(entry.target);
          }
        }
      });
    }, observerOptions);

    // Observe all animation elements
    const animatedElements = document.querySelectorAll(
      '.animate-on-scroll, .animate-left, .animate-right, .animate-scale, .stagger-animate'
    );
    
    animatedElements.forEach(el => observer.observe(el));
  }

  // Staggered Animation for Cards
  animateStaggered(container) {
    const cards = container.querySelectorAll('.card');
    cards.forEach((card, index) => {
      setTimeout(() => {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, index * 100);
    });
  }

  // Smooth Scrolling for Navigation Links
  setupSmoothScrolling() {
    const navLinks = document.querySelectorAll('a[href^="#"]');
    
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        const targetElement = document.querySelector(targetId);
        
        if (targetElement) {
          targetElement.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      });
    });
  }

  // Parallax Effects
  setupParallaxEffects() {
    const parallaxElements = document.querySelectorAll('.parallax');
    
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset;
      
      parallaxElements.forEach(element => {
        const speed = element.dataset.speed || 0.5;
        const yPos = -(scrolled * speed);
        element.style.transform = `translateY(${yPos}px)`;
      });
    });
  }

  // Enhanced Hover Animations
  setupHoverAnimations() {
    // Service Cards
    const serviceCards = document.querySelectorAll('#services .card');
    serviceCards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-15px) scale(1.03)';
        this.addFloatingEffect(card);
      });
      
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateY(0) scale(1)';
        this.removeFloatingEffect(card);
      });
    });

    // Gallery Items
    const galleryItems = document.querySelectorAll('.gallery-item');
    galleryItems.forEach(item => {
      item.addEventListener('mouseenter', () => {
        this.addFloatingEffect(item);
      });
      
      item.addEventListener('mouseleave', () => {
        this.removeFloatingEffect(item);
      });
    });
  }

  // Floating Effect
  addFloatingEffect(element) {
    element.style.animation = 'float 2s ease-in-out infinite';
  }

  removeFloatingEffect(element) {
    element.style.animation = 'none';
  }

  // Form Animations
  setupFormAnimations() {
    const formInputs = document.querySelectorAll('input, textarea, select');
    
    formInputs.forEach(input => {
      input.addEventListener('focus', () => {
        input.parentElement.classList.add('focused');
        this.addRippleEffect(input);
      });
      
      input.addEventListener('blur', () => {
        input.parentElement.classList.remove('focused');
      });
      
      input.addEventListener('input', () => {
        if (input.value.length > 0) {
          input.classList.add('has-content');
        } else {
          input.classList.remove('has-content');
        }
      });
    });

    // Form submission animation
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
      form.addEventListener('submit', (e) => {
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
          this.animateButtonClick(submitBtn);
        }
      });
    });
  }

  // Button Click Animation
  animateButtonClick(button) {
    button.style.transform = 'scale(0.95)';
    button.style.transition = 'transform 0.1s ease';
    
    setTimeout(() => {
      button.style.transform = 'scale(1)';
    }, 100);
  }

  // Ripple Effect
  addRippleEffect(element) {
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.cssText = `
      position: absolute;
      border-radius: 50%;
      background: rgba(25, 135, 84, 0.3);
      transform: scale(0);
      animation: ripple 0.6s linear;
      pointer-events: none;
    `;
    
    element.style.position = 'relative';
    element.appendChild(ripple);
    
    setTimeout(() => {
      ripple.remove();
    }, 600);
  }

  // Gallery Animations
  setupGalleryAnimations() {
    const galleryContainer = document.querySelector('.gallery');
    if (!galleryContainer) return;

    // Masonry-like layout with animations
    const items = galleryContainer.querySelectorAll('.gallery-item');
    
    items.forEach((item, index) => {
      item.style.animationDelay = `${index * 0.1}s`;
      item.classList.add('animate-on-scroll');
    });

    // Lightbox effect
    items.forEach(item => {
      item.addEventListener('click', () => {
        this.openLightbox(item.querySelector('img').src);
      });
    });
  }

  // Lightbox
  openLightbox(imageSrc) {
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.innerHTML = `
      <div class="lightbox-content">
        <img src="${imageSrc}" alt="Gallery Image">
        <button class="lightbox-close">&times;</button>
      </div>
    `;
    
    lightbox.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.9);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      opacity: 0;
      transition: opacity 0.3s ease;
    `;
    
    document.body.appendChild(lightbox);
    
    setTimeout(() => {
      lightbox.style.opacity = '1';
    }, 10);
    
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-close')) {
        lightbox.style.opacity = '0';
        setTimeout(() => {
          lightbox.remove();
        }, 300);
      }
    });
  }

  // Navbar Animations
  setupNavbarAnimations() {
    const navbar = document.querySelector('.navbar');
    let lastScrollTop = 0;
    
    window.addEventListener('scroll', () => {
      const scrollTop = window.pageYOffset;
      
      if (scrollTop > 100) {
        navbar.classList.add('navbar-scrolled');
      } else {
        navbar.classList.remove('navbar-scrolled');
      }
      
      // Hide/show navbar on scroll
      if (scrollTop > lastScrollTop && scrollTop > 200) {
        navbar.style.transform = 'translateY(-100%)';
      } else {
        navbar.style.transform = 'translateY(0)';
      }
      
      lastScrollTop = scrollTop;
    });

    // Mobile menu animations
    const navbarToggler = document.querySelector('.navbar-toggler');
    const navbarCollapse = document.querySelector('.navbar-collapse');
    
    if (navbarToggler && navbarCollapse) {
      navbarToggler.addEventListener('click', () => {
        navbarCollapse.classList.toggle('show');
        
        if (navbarCollapse.classList.contains('show')) {
          this.animateMobileMenu(navbarCollapse);
        }
      });
    }
  }

  // Mobile Menu Animation
  animateMobileMenu(menu) {
    const menuItems = menu.querySelectorAll('.nav-item');
    
    menuItems.forEach((item, index) => {
      item.style.opacity = '0';
      item.style.transform = 'translateX(-20px)';
      
      setTimeout(() => {
        item.style.transition = 'all 0.3s ease';
        item.style.opacity = '1';
        item.style.transform = 'translateX(0)';
      }, index * 100);
    });
  }

  // Loading Animations and Image Optimization
  setupLoadingAnimations() {
    // Page load animation
    window.addEventListener('load', () => {
      document.body.classList.add('loaded');
      
      // Animate hero section
      const hero = document.querySelector('.hero');
      if (hero) {
        hero.classList.add('hero-loaded');
      }
    });

    // Enhanced Lazy Loading for Images
    this.setupLazyLoading();
    
    // Image Loading Optimization
    this.optimizeImages();
    
    // Preload Critical Images
    this.preloadCriticalImages();
  }

  // Enhanced Lazy Loading
  setupLazyLoading() {
    const images = document.querySelectorAll('img[data-src], img[data-lazy]');
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          this.loadImage(img);
        }
      });
    }, {
      rootMargin: '50px 0px',
      threshold: 0.1
    });

    images.forEach(img => imageObserver.observe(img));
  }

  // Load Image with Animation
  loadImage(img) {
    const src = img.dataset.src || img.dataset.lazy;
    if (!src) return;

    // Show loading state
    img.classList.add('image-loading');
    
    // Create new image for preloading
    const tempImg = new Image();
    
    tempImg.onload = () => {
      // Remove loading state
      img.classList.remove('image-loading');
      
      // Set source and animate in
      img.src = src;
      img.classList.add('loaded');
      
      // Remove data attributes
      img.removeAttribute('data-src');
      img.removeAttribute('data-lazy');
      
      // Trigger animation
      img.classList.add('image-animated');
    };

    tempImg.onerror = () => {
      // Handle error - show placeholder
      img.classList.remove('image-loading');
      img.classList.add('image-placeholder');
      img.alt = 'Image not available';
    };

    tempImg.src = src;
  }

  // Image Optimization
  optimizeImages() {
    const images = document.querySelectorAll('img:not([data-src]):not([data-lazy])');
    
    images.forEach(img => {
      // Add loading animation class
      if (!img.classList.contains('image-animated')) {
        img.classList.add('image-animated');
      }
      
      // Add error handling
      img.addEventListener('error', () => {
        img.classList.add('image-placeholder');
        img.alt = 'Image not available';
      });
      
      // Add loading state
      if (!img.complete) {
        img.classList.add('image-loading');
        img.addEventListener('load', () => {
          img.classList.remove('image-loading');
        });
      }
    });
  }

  // Preload Critical Images
  preloadCriticalImages() {
    const criticalImages = [
      'images/logo.png',
      'images/hero-bg.jpg',
      'images/anniversary-logo.png'
    ];

    criticalImages.forEach(src => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = src;
      document.head.appendChild(link);
    });
  }

  // Services Carousel Functionality
  setupServicesCarousel() {
    console.log('Setting up services carousel...');
    
    const track = document.querySelector('.services-track');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const indicators = document.querySelectorAll('.indicator');
    
    console.log('Track:', track);
    console.log('Prev button:', prevBtn);
    console.log('Next button:', nextBtn);
    console.log('Indicators:', indicators);
    
    if (!track || !prevBtn || !nextBtn) {
      console.log('Carousel elements not found, retrying in 100ms...');
      setTimeout(() => this.setupServicesCarousel(), 100);
      return;
    }
    
    console.log('Carousel elements found, initializing...');
    
    // Test button functionality
    prevBtn.addEventListener('click', () => console.log('Previous button clicked!'));
    nextBtn.addEventListener('click', () => console.log('Next button clicked!'));
    
    let currentIndex = 0;
    const itemWidth = 320; // 300px item + 20px gap
    const maxIndex = Math.ceil(track.children.length / 3) - 1; // Show 3 items at once
    
    console.log('Max index:', maxIndex, 'Total items:', track.children.length);
    
    // Update carousel position
    const updateCarousel = () => {
      const translateX = -currentIndex * itemWidth * 3;
      console.log('Updating carousel to index:', currentIndex, 'translateX:', translateX);
      
      track.style.transform = `translateX(${translateX}px)`;
      
      // Update indicators
      indicators.forEach((indicator, index) => {
        indicator.classList.toggle('active', index === currentIndex);
      });
      
      // Update button states
      prevBtn.disabled = currentIndex === 0;
      nextBtn.disabled = currentIndex === maxIndex;
      
      // Visual feedback for disabled buttons
      if (prevBtn.disabled) {
        prevBtn.style.opacity = '0.5';
        prevBtn.style.cursor = 'not-allowed';
      } else {
        prevBtn.style.opacity = '1';
        prevBtn.style.cursor = 'pointer';
      }
      
      if (nextBtn.disabled) {
        nextBtn.style.opacity = '0.5';
        nextBtn.style.cursor = 'not-allowed';
      } else {
        nextBtn.style.opacity = '1';
        nextBtn.style.cursor = 'pointer';
      }
      
      console.log('Carousel updated successfully');
    };
    
    // Remove test listeners and add real functionality
    prevBtn.removeEventListener('click', () => console.log('Previous button clicked!'));
    nextBtn.removeEventListener('click', () => console.log('Next button clicked!'));
    
    // Previous button click
    prevBtn.addEventListener('click', (e) => {
      console.log('Previous button clicked, current index:', currentIndex);
      e.preventDefault();
      if (currentIndex > 0) {
        currentIndex--;
        console.log('Moving to index:', currentIndex);
        updateCarousel();
      } else {
        console.log('Already at first slide');
      }
    });
    
    // Next button click
    nextBtn.addEventListener('click', (e) => {
      console.log('Next button clicked, current index:', currentIndex);
      e.preventDefault();
      if (currentIndex < maxIndex) {
        currentIndex++;
        console.log('Moving to index:', currentIndex);
        updateCarousel();
      } else {
        console.log('Already at last slide');
      }
    });
    
    // Indicator clicks
    indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', () => {
        currentIndex = index;
        updateCarousel();
      });
    });
    
    // Touch/swipe support for mobile
    let startX = 0;
    let currentX = 0;
    
    track.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
    });
    
    track.addEventListener('touchmove', (e) => {
      currentX = e.touches[0].clientX;
    });
    
    track.addEventListener('touchend', () => {
      const diff = startX - currentX;
      const threshold = 50;
      
      if (Math.abs(diff) > threshold) {
        if (diff > 0 && currentIndex < maxIndex) {
          // Swipe left - next
          currentIndex++;
        } else if (diff < 0 && currentIndex > 0) {
          // Swipe right - previous
          currentIndex--;
        }
        updateCarousel();
      }
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        currentIndex--;
        updateCarousel();
      } else if (e.key === 'ArrowRight' && currentIndex < maxIndex) {
        currentIndex++;
        updateCarousel();
      }
    });
    
    // Initialize carousel
    updateCarousel();
    
    // Auto-play (optional - can be disabled)
    let autoPlayInterval;
    
    const startAutoPlay = () => {
      autoPlayInterval = setInterval(() => {
        if (currentIndex < maxIndex) {
          currentIndex++;
        } else {
          currentIndex = 0;
        }
        updateCarousel();
      }, 5000); // Change slide every 5 seconds
    };
    
    const stopAutoPlay = () => {
      clearInterval(autoPlayInterval);
    };
    
    // Start auto-play
    startAutoPlay();
    
    // Pause auto-play on hover
    track.addEventListener('mouseenter', stopAutoPlay);
    track.addEventListener('mouseleave', startAutoPlay);
    
    // Pause auto-play on touch
    track.addEventListener('touchstart', stopAutoPlay);
    track.addEventListener('touchend', startAutoPlay);
  }

  // Utility Functions
  static addClass(element, className) {
    element.classList.add(className);
  }

  static removeClass(element, className) {
    element.classList.remove(className);
  }

  static toggleClass(element, className) {
    element.classList.toggle(className);
  }

  // Debounce function for performance
  static debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
}

// Enhanced Navigation Toggle
class NavigationController {
  constructor() {
    this.toggleButton = document.querySelector('.navbar-toggle');
    this.navbarLinks = document.querySelector('.navbar-links ul');
    this.init();
  }

  init() {
    if (this.toggleButton && this.navbarLinks) {
      this.toggleButton.addEventListener('click', () => {
        this.toggleMenu();
      });
    }
  }

  toggleMenu() {
    this.navbarLinks.classList.toggle('active');
    
    if (this.navbarLinks.classList.contains('active')) {
      this.animateMenuOpen();
    } else {
      this.animateMenuClose();
    }
  }

  animateMenuOpen() {
    const menuItems = this.navbarLinks.querySelectorAll('li');
    
    menuItems.forEach((item, index) => {
      item.style.opacity = '0';
      item.style.transform = 'translateY(-20px)';
      
      setTimeout(() => {
        item.style.transition = 'all 0.3s ease';
        item.style.opacity = '1';
        item.style.transform = 'translateY(0)';
      }, index * 100);
    });
  }

  animateMenuClose() {
    const menuItems = this.navbarLinks.querySelectorAll('li');
    
    menuItems.forEach((item, index) => {
      item.style.transition = 'all 0.2s ease';
      item.style.opacity = '0';
      item.style.transform = 'translateY(-20px)';
    });
  }
}

// Enhanced Form Validation with Animations
class FormController {
  constructor() {
    this.forms = document.querySelectorAll('form');
    this.init();
  }

  init() {
    this.forms.forEach(form => {
      this.setupFormValidation(form);
    });
  }

  setupFormValidation(form) {
    const inputs = form.querySelectorAll('input, textarea, select');
    
    inputs.forEach(input => {
      input.addEventListener('blur', () => {
        this.validateField(input);
      });
      
      input.addEventListener('input', () => {
        this.clearFieldError(input);
      });
    });

    form.addEventListener('submit', (e) => {
      if (!this.validateForm(form)) {
        e.preventDefault();
        this.showFormError(form);
      }
    });
  }

  validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';

    // Required field validation
    if (field.hasAttribute('required') && !value) {
      isValid = false;
      errorMessage = 'This field is required';
    }

    // Email validation
    if (field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        isValid = false;
        errorMessage = 'Please enter a valid email address';
      }
    }

    // Phone validation
    if (field.type === 'tel' && value) {
      const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
      if (!phoneRegex.test(value)) {
        isValid = false;
        errorMessage = 'Please enter a valid phone number';
      }
    }

    if (!isValid) {
      this.showFieldError(field, errorMessage);
    } else {
      this.clearFieldError(field);
    }

    return isValid;
  }

  validateForm(form) {
    const inputs = form.querySelectorAll('input, textarea, select');
    let isValid = true;

    inputs.forEach(input => {
      if (!this.validateField(input)) {
        isValid = false;
      }
    });

    return isValid;
  }

  showFieldError(field, message) {
    this.clearFieldError(field);
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
      color: #dc3545;
      font-size: 12px;
      margin-top: 5px;
      animation: fadeInUp 0.3s ease;
    `;
    
    field.parentNode.appendChild(errorDiv);
    field.classList.add('error');
    
    // Shake animation for error
    field.style.animation = 'shake 0.5s ease';
    setTimeout(() => {
      field.style.animation = '';
    }, 500);
  }

  clearFieldError(field) {
    const errorDiv = field.parentNode.querySelector('.field-error');
    if (errorDiv) {
      errorDiv.remove();
    }
    field.classList.remove('error');
  }

  showFormError(form) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'form-error';
    errorDiv.textContent = 'Please correct the errors above and try again.';
    errorDiv.style.cssText = `
      color: #dc3545;
      background: #f8d7da;
      border: 1px solid #f5c6cb;
      border-radius: 5px;
      padding: 10px;
      margin-bottom: 20px;
      text-align: center;
      animation: fadeInUp 0.3s ease;
    `;
    
    form.insertBefore(errorDiv, form.firstChild);
    
    setTimeout(() => {
      errorDiv.remove();
    }, 5000);
  }
}

// Enhanced Gallery Controller
class GalleryController {
  constructor() {
    this.gallery = document.querySelector('.gallery');
    this.init();
  }

  init() {
    if (this.gallery) {
      this.setupGallery();
    }
  }

  setupGallery() {
    const items = this.gallery.querySelectorAll('.gallery-item');
    
    // Add click event for lightbox
    items.forEach(item => {
      item.addEventListener('click', () => {
        this.openLightbox(item);
      });
    });

    // Add hover effects
    items.forEach(item => {
      item.addEventListener('mouseenter', () => {
        this.addHoverEffect(item);
      });
      
      item.addEventListener('mouseleave', () => {
        this.removeHoverEffect(item);
      });
    });
  }

  addHoverEffect(item) {
    item.style.transform = 'scale(1.05) rotate(2deg)';
    item.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.3)';
  }

  removeHoverEffect(item) {
    item.style.transform = 'scale(1) rotate(0deg)';
    item.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.1)';
  }

  openLightbox(item) {
    const img = item.querySelector('img');
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    
    lightbox.innerHTML = `
      <div class="lightbox-content">
        <img src="${img.src}" alt="${img.alt}">
        <button class="lightbox-close">&times;</button>
      </div>
    `;
    
    lightbox.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.9);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      opacity: 0;
      transition: opacity 0.3s ease;
    `;
    
    document.body.appendChild(lightbox);
    
    setTimeout(() => {
      lightbox.style.opacity = '1';
    }, 10);
    
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-close')) {
        lightbox.style.opacity = '0';
        setTimeout(() => {
          lightbox.remove();
        }, 300);
      }
    });
  }

  // Mobile Navigation Ball Toggle
  setupMobileNavigation() {
    const navbarToggler = document.querySelector('.navbar-toggler');
    const navbarCollapse = document.querySelector('.navbar-collapse');
    
    if (navbarToggler && navbarCollapse) {
      // Create navigation ball
      const navBall = document.createElement('div');
      navBall.className = 'nav-ball';
      navBall.innerHTML = `
        <div class="nav-ball-content">
          <div class="nav-ball-header">
            <h6>Navigation</h6>
            <button class="nav-ball-close" type="button">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="nav-ball-links">
            <a href="#home" class="nav-ball-link">
              <i class="fas fa-home"></i>
              <span>Home</span>
            </a>
            <a href="#services" class="nav-ball-link">
              <i class="fas fa-cogs"></i>
              <span>Services</span>
            </a>
            <a href="#about" class="nav-ball-link">
              <i class="fas fa-info-circle"></i>
              <span>About</span>
            </a>
            <a href="#contact" class="nav-ball-link">
              <i class="fas fa-envelope"></i>
              <span>Contact</span>
            </a>
          </div>
        </div>
      `;
      
      document.body.appendChild(navBall);
      
      // Toggle navigation ball
      navbarToggler.addEventListener('click', (e) => {
        e.preventDefault();
        
        if (navBall.classList.contains('active')) {
          // Hide navigation ball
          navBall.classList.remove('active');
          navbarToggler.classList.remove('active');
        } else {
          // Show navigation ball
          navBall.classList.add('active');
          navbarToggler.classList.add('active');
        }
      });
      
      // Close navigation ball when close button is clicked
      const closeBtn = navBall.querySelector('.nav-ball-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          navBall.classList.remove('active');
          navbarToggler.classList.remove('active');
        });
      }
      
      // Close navigation ball when clicking outside or on any navigation link
      document.addEventListener('click', (e) => {
        // Close if clicking outside
        if (!navBall.contains(e.target) && !navbarToggler.contains(e.target)) {
          navBall.classList.remove('active');
          navbarToggler.classList.remove('active');
        }
        
        // Close if clicking on any navigation link (including main navbar links)
        if (e.target.closest('a[href^="#"]') || e.target.closest('.nav-link')) {
          navBall.classList.remove('active');
          navbarToggler.classList.remove('active');
        }
      });
      
      // Close navigation ball when navigation link is clicked
      const navBallLinks = navBall.querySelectorAll('.nav-ball-link');
      navBallLinks.forEach(link => {
        link.addEventListener('click', () => {
          navBall.classList.remove('active');
          navbarToggler.classList.remove('active');
          
          // Smooth scroll to section if it's a hash link
          const href = link.getAttribute('href');
          if (href && href.startsWith('#')) {
            const targetElement = document.querySelector(href);
            if (targetElement) {
              setTimeout(() => {
                targetElement.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start'
                });
              }, 100);
            }
          }
        });
      });
    }
  }
}

// Initialize all controllers when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Initialize animation controller
  new AnimationController();
  
  // Initialize navigation controller
  new NavigationController();
  
  // Initialize form controller
  new FormController();
  
  // Initialize gallery controller
  new GalleryController();
  
  // Add CSS animations
  document.body.classList.add('animations-ready');
});

// Add shake animation keyframes
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-5px); }
    75% { transform: translateX(5px); }
  }
  
  @keyframes ripple {
    to {
      transform: scale(4);
      opacity: 0;
    }
  }
  
  .navbar-scrolled {
    background: rgba(255, 255, 255, 0.95) !important;
    backdrop-filter: blur(10px);
    box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
  }
  
  .navbar {
    transition: all 0.3s ease;
  }
  
  .focused {
    transform: scale(1.02);
  }
  
  .has-content {
    border-color: #198754 !important;
  }
  
  .error {
    border-color: #dc3545 !important;
    box-shadow: 0 0 10px rgba(220, 53, 69, 0.3);
  }
  
  .hero-loaded {
    animation: fadeInUp 1.5s ease-out;
  }
  
  .image-loaded {
    animation: scaleIn 0.5s ease-out;
  }
  
  .animations-ready * {
    transition: all 0.3s ease;
  }
`;

document.head.appendChild(style);
