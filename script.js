// List of sentences for typing animation
var _CONTENT = [ 
	"Ben kodluyorum.", 
	"Ben tasarlıyorum.", 
	"Ben çiziyorum."
];

// Variables for typing effect
var _PART = 0;
var _PART_INDEX = 0;
var _INTERVAL_VAL;
var _ELEMENT = null;
var _CURSOR = null;

// Initialize typing effect
function initTypingEffect() {
  _ELEMENT = document.querySelector("#text");
  _CURSOR = document.querySelector("#cursor");
  
  if (_ELEMENT && _CURSOR) {
    _PART = 0;
    _PART_INDEX = 0;
    if (_INTERVAL_VAL) {
      clearInterval(_INTERVAL_VAL);
    }
    _INTERVAL_VAL = setInterval(Type, 100);
  }
}

// Implements typing effect
function Type() { 
  if (!_ELEMENT || !_CURSOR) return;
  
	// Get substring with 1 character added
	var text = _CONTENT[_PART].substring(0, _PART_INDEX + 1);
	_ELEMENT.innerHTML = text;
	_PART_INDEX++;

	// If full sentence has been displayed then start to delete the sentence after some time
	if(text === _CONTENT[_PART]) {
		// Hide the cursor
		_CURSOR.style.display = 'none';

		clearInterval(_INTERVAL_VAL);
		setTimeout(function() {
			_INTERVAL_VAL = setInterval(Delete, 50);
		}, 1000);
	}
}

// Implements deleting effect
function Delete() {
  if (!_ELEMENT || !_CURSOR) return;
  
	// Get substring with 1 character deleted
	var text = _CONTENT[_PART].substring(0, _PART_INDEX - 1);
	_ELEMENT.innerHTML = text;
	_PART_INDEX--;

	// If sentence has been deleted then start to display the next sentence
	if(text === '') {
		clearInterval(_INTERVAL_VAL);

		// If current sentence was last then display the first one, else move to the next
		if(_PART == (_CONTENT.length - 1))
			_PART = 0;
		else
			_PART++;
		
		_PART_INDEX = 0;

		// Start to display the next sentence after some time
		setTimeout(function() {
			_CURSOR.style.display = 'inline-block';
			_INTERVAL_VAL = setInterval(Type, 100);
		}, 200);
	}
}

// Reveal animations when scrolling
function revealOnScroll() {
  const sections = document.querySelectorAll('.section-fade');
  
  sections.forEach(section => {
    const sectionTop = section.getBoundingClientRect().top;
    const windowHeight = window.innerHeight;
    
    if (sectionTop < windowHeight - 150) {
      section.classList.add('appear');
    }
  });
}

// Page loader
window.addEventListener('load', function() {
  setTimeout(function() {
    document.getElementById('pageLoader').style.opacity = '0';
    setTimeout(function() {
      document.getElementById('pageLoader').style.display = 'none';
    }, 300);
  }, 500);
  
  // Make sure a page is loaded on initial page load
  if (!location.hash && location.pathname === '/index.html') {
    location.hash = '#home';
  }
});

// Document ready function
document.addEventListener('DOMContentLoaded', function() {
  // Initialize AOS
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      once: true
    });
  }
  
  // Initialize GLightbox if available
  if (typeof GLightbox !== 'undefined') {
    const lightbox = GLightbox({
      touchNavigation: true,
      loop: true,
      autoplayVideos: true
    });
    if (typeof siteText === 'function') {
      lightbox.on('open', () => {
        for (const [selector, label] of Object.entries({
          '.gclose': 'Galeriyi kapat',
          '.gprev': 'Önceki görsel',
          '.gnext': 'Sonraki görsel'
        })) {
          document.querySelector(selector)?.setAttribute('aria-label', siteText(label));
        }
      });
    }
  }
  
  // Initialize typing effect if on home page
  if (document.getElementById('text') && document.getElementById('cursor')) {
    initTypingEffect();
  }
  
  // Theme toggle functionality
  const themeToggleButtons = document.querySelectorAll('#themeToggle, #mobileThemeToggle');
  const sunIcon = document.querySelector('.sun-icon');
  const moonIcon = document.querySelector('.moon-icon');
  
  // Check if user has a saved theme preference
  const savedTheme = localStorage.getItem('theme') || 'dark'; // Default to dark theme
  
  // Apply the saved theme on page load
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  // Only call updateThemeIcons if we're on a page with theme toggle buttons
  if (themeToggleButtons.length && (sunIcon || moonIcon)) {
    updateThemeIcons(savedTheme);
  }
  
  // Handle theme toggle click
  themeToggleButtons.forEach(button => {
    button.addEventListener('click', function() {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      
      // Apply the new theme
      document.documentElement.setAttribute('data-theme', newTheme);
      
      // Update icons visibility if they exist
      if (sunIcon || moonIcon) {
        updateThemeIcons(newTheme);
      }
      
      // Save user preference
      localStorage.setItem('theme', newTheme);
    });
  });
  
  function updateThemeIcons(theme) {
    // Get all theme icons in the page
    const sunIcons = document.querySelectorAll('.sun-icon');
    const moonIcons = document.querySelectorAll('.moon-icon');
    
    if (theme === 'light') {
      sunIcons.forEach(icon => icon.classList.add('hidden'));
      moonIcons.forEach(icon => icon.classList.remove('hidden'));
    } else {
      sunIcons.forEach(icon => icon.classList.remove('hidden'));
      moonIcons.forEach(icon => icon.classList.add('hidden'));
    }
  }

  const header = document.querySelector('header');
  const siteNavigation = header?.classList.contains('site-header');

  // The local stylesheet keeps the drawer closed before this script runs.
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const closeMenu = document.getElementById('closeMenu');
  const mobileNav = document.getElementById('mobileNav');

  if (siteNavigation && mobileMenuToggle && closeMenu && mobileNav) {
    function setMenuOpen(open, restoreFocus = true) {
      mobileNav.classList.add('is-ready');
      mobileNav.classList.toggle('is-open', open);
      mobileNav.inert = !open;
      mobileMenuToggle.setAttribute('aria-expanded', String(open));
      if (open) closeMenu.focus();
      else if (restoreFocus) mobileMenuToggle.focus();
    }

    mobileMenuToggle.addEventListener('click', () => setMenuOpen(true));
    closeMenu.addEventListener('click', () => setMenuOpen(false));
    mobileNav.addEventListener('keydown', event => {
      if (event.key === 'Escape') setMenuOpen(false);
    });
    mobileNav.addEventListener('click', event => {
      if (event.target.closest('a[href]')) setMenuOpen(false, false);
    });
    const desktop = window.matchMedia('(min-width: 768px)');
    desktop.addEventListener('change', event => {
      if (event.matches) setMenuOpen(false, false);
    });
  }

  if (header) {
    const logoContainer = header.querySelector('.logo-container');
    const headerLogo = header.querySelector('.header-logo');
    const headerTitle = header.querySelector('.header-title');
    const navLinks = header.querySelector('.nav-links');

    function updateHeader() {
      const scrolled = window.scrollY > 50;
      header.classList.toggle('py-2', scrolled);
      header.classList.toggle('shadow-lg', scrolled);
      logoContainer.classList.toggle('mx-auto', !scrolled);
      headerLogo.classList.toggle('hidden', !scrolled);
      headerTitle.classList.toggle('hidden', scrolled);
      navLinks.classList.toggle('justify-end', scrolled);
    }

    if (siteNavigation) updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  // The archived single-page site still uses Tailwind and in-page links.
  if (!siteNavigation) {
    mobileMenuToggle?.addEventListener('click', () => mobileNav?.classList.remove('translate-x-full'));
    closeMenu?.addEventListener('click', () => mobileNav?.classList.add('translate-x-full'));

    // Update active nav link based on scroll position
    window.addEventListener('scroll', function() {
      const sections = document.querySelectorAll('section');
      const navLinks = document.querySelectorAll('.nav-link');

      sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.clientHeight;
        const scrollPosition = window.scrollY;

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
          const sectionId = section.getAttribute('id');
          navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${sectionId}` || link.getAttribute('href').endsWith(`#${sectionId}`)) {
              link.classList.add('active');
            }
          });
        }
      });
    });
  }

  revealOnScroll();
});
