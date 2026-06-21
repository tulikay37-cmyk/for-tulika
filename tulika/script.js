// Premium Romantic Website Controller for Tulika

// ----------------------------------------------------
// 1. Audio Syncing Engine
// ----------------------------------------------------
const AUDIO_URLS = [
  'https://archive.org/download/FredericChopinNocturneNo.2InEFlatMajorOp.9No.2FromBlueLagoon/FredericChopin-NocturneNo.2InE-flatMajorOp.9No.2.mp3', // Chopin Nocturne Op. 9 No. 2
  'https://www.chosic.com/wp-content/uploads/2021/04/Warm-Memories-Emotional-Inspiring-Piano.mp3' // Fallback: Warm Memories Piano
];

let audio = null;
let currentAudioIndex = 0;
let saveStateInterval = null;

function initAudio() {
  if (audio) return;

  audio = new Audio(AUDIO_URLS[currentAudioIndex]);
  audio.loop = true;
  audio.volume = 0.45; // Soft background level

  // Sync state loaded from localStorage
  const savedTime = parseFloat(localStorage.getItem('romantic_music_time') || '0');
  const shouldPlay = localStorage.getItem('romantic_music_playing') === 'true';

  audio.currentTime = savedTime;

  // Handle source errors by falling back to other links
  audio.addEventListener('error', () => {
    console.warn(`Audio source ${AUDIO_URLS[currentAudioIndex]} failed to load. Trying fallback...`);
    currentAudioIndex++;
    if (currentAudioIndex < AUDIO_URLS.length) {
      const savedTimeTemp = audio.currentTime;
      audio.src = AUDIO_URLS[currentAudioIndex];
      audio.currentTime = savedTimeTemp;
      if (shouldPlay) {
        audio.play().catch(e => console.log('Autoplay blocked on fallback'));
      }
    }
  });

  // Track playback time update
  audio.addEventListener('timeupdate', () => {
    localStorage.setItem('romantic_music_time', audio.currentTime.toString());
  });

  // If it was playing, try playing. If blocked, wait for first user interaction.
  if (shouldPlay) {
    playAudio();
  }

  updateAudioUI();
}

function playAudio() {
  if (!audio) return;
  audio.play()
    .then(() => {
      localStorage.setItem('romantic_music_playing', 'true');
      updateAudioUI();
    })
    .catch((error) => {
      console.log('Autoplay blocked. Waiting for user interaction to start audio.');
      // Wait for interaction
      const startOnInteraction = () => {
        audio.play().then(() => {
          localStorage.setItem('romantic_music_playing', 'true');
          updateAudioUI();
          document.removeEventListener('click', startOnInteraction);
          document.removeEventListener('touchstart', startOnInteraction);
        });
      };
      document.addEventListener('click', startOnInteraction);
      document.addEventListener('touchstart', startOnInteraction);
    });
}

function pauseAudio() {
  if (!audio) return;
  audio.pause();
  localStorage.setItem('romantic_music_playing', 'false');
  updateAudioUI();
}

function toggleAudio() {
  if (!audio) return;
  if (audio.paused) {
    playAudio();
  } else {
    pauseAudio();
  }
}

function updateAudioUI() {
  const soundwave = document.querySelector('.soundwave');
  const audioBtn = document.querySelector('.audio-btn i');
  
  if (!soundwave || !audioBtn) return;

  if (audio && !audio.paused) {
    soundwave.classList.add('playing');
    audioBtn.className = 'fas fa-pause';
  } else {
    soundwave.classList.remove('playing');
    audioBtn.className = 'fas fa-music';
  }
}

// ----------------------------------------------------
// 2. Page Transitions & Navigation
// ----------------------------------------------------
function initPageTransitions() {
  const overlay = document.querySelector('.page-transition-overlay');
  
  // Fade out overlay on load
  if (overlay) {
    setTimeout(() => {
      overlay.classList.add('fade-out');
    }, 100);
  }

  // Intercept links to apply smooth fade out
  document.querySelectorAll('a').forEach(link => {
    // Only intercept local relative page links
    const href = link.getAttribute('href');
    if (href && (href.endsWith('.html') || href === 'index.html' || href === './' || href.startsWith('/'))) {
      link.addEventListener('click', (e) => {
        // Skip links that just direct to sections
        if (href.includes('#')) return;

        e.preventDefault();
        if (overlay) {
          overlay.classList.remove('fade-out');
          overlay.classList.add('fade-in');
        }

        setTimeout(() => {
          window.location.href = href;
        }, 600); // Wait for transition duration
      });
    }
  });

  // Highlight active link in navbar based on current filename
  const currentPath = window.location.pathname;
  const pageName = currentPath.substring(currentPath.lastIndexOf('/') + 1) || 'index.html';
  
  document.querySelectorAll('.nav-links a').forEach(link => {
    const linkHref = link.getAttribute('href');
    if (linkHref === pageName || (pageName === 'index.html' && linkHref === './')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// Mobile Navbar Hamburger Toggle
function initMobileMenu() {
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('active');
    });

    // Close menu when clicking links
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
      });
    });
  }
}

// ----------------------------------------------------
// 3. Floating Hearts Background Effect
// ----------------------------------------------------
function startFloatingHearts() {
  const container = document.getElementById('hearts-container');
  if (!container) return;

  const heartColors = ['#ff758f', '#ff85a1', '#ff99b6', '#b5179e', '#c77dff', '#e0aaff'];
  
  const createHeart = () => {
    const heart = document.createElement('div');
    heart.className = 'heart-particle';
    
    const size = Math.random() * 15 + 10; // 10px to 25px
    const startX = Math.random() * 100; // 0% to 100% width
    const duration = Math.random() * 6 + 6; // 6s to 12s
    const delay = Math.random() * 2;
    const color = heartColors[Math.floor(Math.random() * heartColors.length)];
    
    heart.style.left = `${startX}vw`;
    heart.style.width = `${size}px`;
    heart.style.height = `${size}px`;
    heart.style.animationDuration = `${duration}s`;
    heart.style.animationDelay = `${delay}s`;
    
    // Inject SVG Heart shape
    heart.innerHTML = `
      <svg viewBox="0 0 32 29.6" style="fill: ${color}; width: 100%; height: 100%; filter: drop-shadow(0 0 3px rgba(255,117,143,0.3));">
        <path d="M23.6,0c-3.4,0-6.3,2.7-7.6,5.6C14.7,2.7,11.8,0,8.4,0C3.8,0,0,3.8,0,8.4c0,9.4,9.5,11.9,16,21.2c6.1-9.3,16-12.1,16-21.2C32,3.8,28.2,0,23.6,0z"/>
      </svg>
    `;

    container.appendChild(heart);

    // Remove heart after animation completes
    setTimeout(() => {
      heart.remove();
    }, (duration + delay) * 1000);
  };

  // Initial hearts count
  for (let i = 0; i < 15; i++) {
    createHeart();
  }

  // Continuously spawn hearts
  setInterval(createHeart, 600);
}

// ----------------------------------------------------
// 4. Welcome Page Functions (index.html)
// ----------------------------------------------------
const WELCOME_IMAGES = [
  'images/pic1.jpeg', 'images/pic2.jpeg', 'images/pic3.jpeg', 'images/pic4.jpeg',
  'images/pic5.jpeg', 'images/pic6.jpeg', 'images/pic7.jpeg', 'images/pic8.jpeg'
];

const ROMANTIC_QUOTES = [
  "\"In all the world, there is no heart for me like yours. In all the world, there is no love for you like mine.\"",
  "\"You are my today and all of my tomorrows.\"",
  "\"Misunderstandings may test us, but my love for you will always guide us back together.\"",
  "\"Every love story is beautiful, but ours is my absolute favorite.\"",
  "\"Four beautiful years of laughter, growth, and loving you more each single day.\"",
  "\"I only want your companionship, and to make you feel as special as you truly are.\""
];

function initWelcomePage() {
  const slideshowContainer = document.querySelector('.slideshow-container');
  const quoteContainer = document.querySelector('.quote-container');

  if (!slideshowContainer || !quoteContainer) return;

  // Render Slideshow Images
  WELCOME_IMAGES.forEach((src, index) => {
    const img = document.createElement('img');
    img.src = src;
    img.className = 'slide-img';
    img.alt = `Tulika pic ${index + 1}`;
    if (index === 0) img.classList.add('active');
    slideshowContainer.appendChild(img);
  });

  // Render Quote Container
  ROMANTIC_QUOTES.forEach((quote, index) => {
    const q = document.createElement('div');
    q.className = 'romantic-quote';
    q.innerHTML = quote;
    if (index === 0) q.classList.add('active');
    quoteContainer.appendChild(q);
  });

  // Cycle Slideshow
  let currentSlide = 0;
  setInterval(() => {
    const slides = document.querySelectorAll('.slide-img');
    if (slides.length === 0) return;
    
    slides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + 1) % slides.length;
    slides[currentSlide].classList.add('active');
  }, 4000);

  // Cycle Quotes
  let currentQuote = 0;
  setInterval(() => {
    const quotes = document.querySelectorAll('.romantic-quote');
    if (quotes.length === 0) return;

    quotes[currentQuote].classList.remove('active');
    currentQuote = (currentQuote + 1) % quotes.length;
    quotes[currentQuote].classList.add('active');
  }, 5500);
}

// ----------------------------------------------------
// 5. Memories Page Functions (memories.html)
// ----------------------------------------------------
const GALLERY_ITEMS_DATA = [
  { src: 'images/pic1.jpeg', caption: "Our first smile together ✨" },
  { src: 'images/pic2.jpeg', caption: "Warmth in your embrace ❤️" },
  { src: 'images/pic3.jpeg', caption: "Every second is magic with you 🌟" },
  { src: 'images/pic4.jpeg', caption: "Your laughter, my favorite sound 🎵" },
  { src: 'images/pic5.jpeg', caption: "Through every ups and downs 🌹" },
  { src: 'images/pic6.jpeg', caption: "Hand in hand, always 🤝" },
  { src: 'images/pic7.jpeg', caption: "My safe haven, my home 🏡" },
  { src: 'images/pic8.jpeg', caption: "Four years, a lifetime to go ♾️" }
];

let activeLightboxIndex = 0;

function initMemoriesPage() {
  const grid = document.querySelector('.masonry-grid');
  if (!grid) return;

  // Build Gallery
  GALLERY_ITEMS_DATA.forEach((item, index) => {
    const container = document.createElement('div');
    container.className = 'gallery-item';
    container.dataset.index = index;
    
    container.innerHTML = `
      <img src="${item.src}" alt="${item.caption}">
      <div class="gallery-overlay">
        <span class="gallery-caption">${item.caption}</span>
      </div>
    `;

    container.addEventListener('click', () => {
      openLightbox(index);
    });

    grid.appendChild(container);
  });

  // Setup Lightbox Event Handlers
  const lightbox = document.getElementById('lightbox');
  const closeBtn = document.querySelector('.lightbox-close');
  const prevBtn = document.querySelector('.lightbox-prev');
  const nextBtn = document.querySelector('.lightbox-next');

  if (lightbox) {
    closeBtn.addEventListener('click', closeLightbox);
    prevBtn.addEventListener('click', showPrevImage);
    nextBtn.addEventListener('click', showNextImage);
    
    // Close on overlay background click
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('active')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrevImage();
      if (e.key === 'ArrowRight') showNextImage();
    });
  }

  // Timeline Scroll Animation observer
  initTimelineScrollObserver();
}

function openLightbox(index) {
  const lightbox = document.getElementById('lightbox');
  const img = lightbox.querySelector('.lightbox-img');
  const caption = lightbox.querySelector('.lightbox-caption');

  activeLightboxIndex = index;
  img.src = GALLERY_ITEMS_DATA[index].src;
  caption.textContent = GALLERY_ITEMS_DATA[index].caption;

  lightbox.classList.add('active');
  document.body.style.overflow = 'hidden'; // Stop page scroll behind
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  lightbox.classList.remove('active');
  document.body.style.overflow = 'auto'; // Resume scroll
}

function showPrevImage() {
  activeLightboxIndex = (activeLightboxIndex - 1 + GALLERY_ITEMS_DATA.length) % GALLERY_ITEMS_DATA.length;
  updateLightboxContent();
}

function showNextImage() {
  activeLightboxIndex = (activeLightboxIndex + 1) % GALLERY_ITEMS_DATA.length;
  updateLightboxContent();
}

function updateLightboxContent() {
  const lightbox = document.getElementById('lightbox');
  const img = lightbox.querySelector('.lightbox-img');
  const caption = lightbox.querySelector('.lightbox-caption');

  img.src = GALLERY_ITEMS_DATA[activeLightboxIndex].src;
  caption.textContent = GALLERY_ITEMS_DATA[activeLightboxIndex].caption;
}

function initTimelineScrollObserver() {
  const items = document.querySelectorAll('.timeline-item');
  if (items.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.15, // Trigger when 15% visible
    rootMargin: '0px 0px -50px 0px'
  });

  items.forEach(item => observer.observe(item));
}

// ----------------------------------------------------
// 6. Love Letter Page Functions (letter.html)
// ----------------------------------------------------
const LOVE_LETTER_TEXT = `Dearest Tulika,

I hope you can feel the warmth and sincerity with which I write this letter. Lately, our misunderstandings have been weighing heavily on my chest. When I look back, I realize that it doesn't matter how or why the arguments started, or who was right. Both of us were responsible for the silence that grew between us, and for that, I am truly sorry.

I sincerely apologize for the moments I didn't listen closely enough, or when my actions hurt your feelings. Please know that I value your emotions above everything else. I don't want to win arguments anymore, Tulika. There is no victory in winning a fight if it means creating a distance between us. I only want your companionship.

You are, and will always be, the most special person in my life. The past 4 years have been the most beautiful years of my existence, and they've shown me how much brightness you bring into my world. My love for you is deep, genuine, and absolute.

Thank you for your patience, your kindness, and for sharing your heart with me. I love you, now and forever.

Yours,
Jayant`;

function initLetterPage() {
  const letterBody = document.querySelector('.letter-body');
  const signature = document.querySelector('.letter-signature');
  const footer = document.querySelector('.letter-footer');

  if (!letterBody) return;

  let charIndex = 0;
  letterBody.textContent = ''; // Clear container

  // Custom typing speeds for natural rhythm
  function typeChar() {
    if (charIndex < LOVE_LETTER_TEXT.length) {
      const char = LOVE_LETTER_TEXT[charIndex];
      letterBody.textContent += char;
      charIndex++;

      // Dynamic pauses based on punctuation
      let delay = 35; // Standard speed
      if (char === '.' || char === '!' || char === '?') {
        delay = 450; // Pause at end of sentence
      } else if (char === ',') {
        delay = 200; // Short pause
      } else if (char === '\n') {
        delay = 350; // Line break pause
      }

      setTimeout(typeChar, delay);
    } else {
      // Typewriter finished, reveal signature and footer button
      if (signature) signature.classList.add('visible');
      if (footer) footer.classList.add('visible');
    }
  }

  // Delay start of typewriter slightly for page transition to finish
  setTimeout(typeChar, 800);
}

// ----------------------------------------------------
// 7. Surprise Page Functions (surprise.html)
// ----------------------------------------------------
function initSurprisePage() {
  const surpriseBtn = document.getElementById('surprise-btn');
  const revealMsg = document.getElementById('reveal-msg');
  const sky = document.querySelector('.night-stars');

  if (sky) {
    // Generate twinkling stars
    for (let i = 0; i < 70; i++) {
      const star = document.createElement('div');
      star.className = 'star';
      
      const size = Math.random() * 2 + 1; // 1px to 3px
      const x = Math.random() * 100;
      const y = Math.random() * 70; // Stars in upper 70% of viewport
      const delay = Math.random() * 4;
      const duration = Math.random() * 3 + 2;

      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${x}%`;
      star.style.top = `${y}%`;
      star.style.animationDelay = `${delay}s`;
      star.style.animationDuration = `${duration}s`;

      sky.appendChild(star);
    }
  }

  if (surpriseBtn && revealMsg) {
    surpriseBtn.addEventListener('click', (e) => {
      const rect = surpriseBtn.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      // Trigger heart particle explosion
      triggerHeartExplosion(centerX, centerY);

      // Fade out button
      surpriseBtn.style.opacity = '0';
      surpriseBtn.style.pointerEvents = 'none';

      // Show reveal message with romantic zoom-in
      setTimeout(() => {
        surpriseBtn.style.display = 'none';
        revealMsg.classList.add('visible');
        
        // Continuous gentle petal/heart fall on screen
        startRosePetals();
      }, 500);
    });
  }
}

// Canvas 2D Particle System for Heart Explosion
function triggerHeartExplosion(originX, originY) {
  const canvas = document.getElementById('explosion-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];
  const colors = ['#ff4d6d', '#ff758f', '#ff85a1', '#ffccd5', '#b5179e', '#7209b7', '#f72585'];

  class Particle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      
      // Velocity in circular spread
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 8 + 3;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed - 2; // Slight upward bias
      
      this.size = Math.random() * 15 + 8; // 8px to 23px
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.alpha = 1;
      this.decay = Math.random() * 0.015 + 0.01;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotSpeed = (Math.random() - 0.5) * 0.1;
      this.gravity = 0.12;
      this.friction = 0.98;
    }

    update() {
      this.vx *= this.friction;
      this.vy *= this.friction;
      this.vy += this.gravity;
      this.x += this.vx;
      this.y += this.vy;
      this.rotation += this.rotSpeed;
      this.alpha -= this.decay;
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      
      // Draw Heart Shape on Canvas
      ctx.beginPath();
      const topCurveHeight = this.size * 0.3;
      ctx.moveTo(0, topCurveHeight);
      
      // Top left curve
      ctx.bezierCurveTo(
        -this.size / 2, -topCurveHeight, 
        -this.size, topCurveHeight, 
        0, this.size
      );
      
      // Top right curve
      ctx.bezierCurveTo(
        this.size, topCurveHeight, 
        this.size / 2, -topCurveHeight, 
        0, topCurveHeight
      );
      
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // Populate particles
  for (let i = 0; i < 120; i++) {
    particles.push(new Particle(originX, originY));
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    let activeParticles = false;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.alpha > 0) {
        p.update();
        p.draw();
        activeParticles = true;
      }
    }

    if (activeParticles) {
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  // Handle window resize while animating
  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });

  animate();
}

// Continuous falling rose petals/hearts after reveal
function startRosePetals() {
  const container = document.querySelector('.surprise-wrapper');
  if (!container) return;

  const colors = ['rgba(255, 77, 109, 0.45)', 'rgba(255, 117, 143, 0.45)', 'rgba(181, 23, 158, 0.35)'];

  const spawnPetal = () => {
    const petal = document.createElement('div');
    petal.style.position = 'absolute';
    petal.style.zIndex = '1';
    petal.style.pointerEvents = 'none';
    
    const size = Math.random() * 12 + 8;
    const startX = Math.random() * 100;
    const duration = Math.random() * 5 + 6; // 6s to 11s
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    petal.style.top = '-20px';
    petal.style.left = `${startX}%`;
    petal.style.width = `${size}px`;
    petal.style.height = `${size}px`;
    
    petal.innerHTML = `
      <svg viewBox="0 0 32 29.6" style="fill: ${color}; width: 100%; height: 100%;">
        <path d="M23.6,0c-3.4,0-6.3,2.7-7.6,5.6C14.7,2.7,11.8,0,8.4,0C3.8,0,0,3.8,0,8.4c0,9.4,9.5,11.9,16,21.2c6.1-9.3,16-12.1,16-21.2C32,3.8,28.2,0,23.6,0z"/>
      </svg>
    `;

    // Drift Animation using keyframes dynamically
    petal.animate([
      { transform: 'translateY(0) translateX(0) rotate(0deg)', opacity: 0 },
      { opacity: 0.8, offset: 0.1 },
      { opacity: 0.8, offset: 0.9 },
      { transform: `translateY(110vh) translateX(${Math.random() * 150 - 75}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }
    ], {
      duration: duration * 1000,
      easing: 'linear'
    });

    container.appendChild(petal);
    setTimeout(() => petal.remove(), duration * 1000);
  };

  // Spawn petal every 350ms
  setInterval(spawnPetal, 350);
}

// ----------------------------------------------------
// 8. Dom Load Initialization
// ----------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  // Initialize general page setups
  initPageTransitions();
  initMobileMenu();
  startFloatingHearts();
  
  // Set up persistent audio click handler on navbar controls
  const audioBtn = document.querySelector('.audio-btn');
  const soundwave = document.querySelector('.soundwave');
  
  if (audioBtn) audioBtn.addEventListener('click', toggleAudio);
  if (soundwave) soundwave.addEventListener('click', toggleAudio);

  // Initialize audio state
  initAudio();

  // Initialize page specific logics
  const bodyId = document.body.id;
  if (bodyId === 'page-welcome') {
    initWelcomePage();
  } else if (bodyId === 'page-memories') {
    initMemoriesPage();
  } else if (bodyId === 'page-letter') {
    initLetterPage();
  } else if (bodyId === 'page-surprise') {
    initSurprisePage();
  }
});
