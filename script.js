document.addEventListener('DOMContentLoaded', () => {

  /* =======================================
     CUSTOM CURSOR
     ======================================= */
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorOutline = document.querySelector('.cursor-outline');

  if (cursorDot && cursorOutline && window.matchMedia('(pointer: fine)').matches) {
    let mouseX = 0, mouseY = 0;
    let outlineX = 0, outlineY = 0;
    let rafId = null;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.transform = `translate(calc(${mouseX}px - 50%), calc(${mouseY}px - 50%))`;
    });

    const renderCursor = () => {
      // Smooth lag for outline (~80ms)
      outlineX += (mouseX - outlineX) * 0.12;
      outlineY += (mouseY - outlineY) * 0.12;
      cursorOutline.style.transform = `translate(calc(${outlineX}px - 50%), calc(${outlineY}px - 50%))`;
      rafId = requestAnimationFrame(renderCursor);
    };
    renderCursor();

    // Hover expand on interactive elements
    const interactiveEls = document.querySelectorAll('a, button, .bento-card, .exp-card-inner, .skill-tag');
    interactiveEls.forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  }

  /* =======================================
     NAVBAR — SCROLL BACKGROUND
     ======================================= */
  const nav = document.querySelector('.nav');
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 50);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* =======================================
     MOBILE MENU
     ======================================= */
  const hamburger = document.getElementById('nav-hamburger');
  const mobileMenu = document.getElementById('mobile-menu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on mobile link click
    mobileMenu.querySelectorAll('.mobile-link').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      });
    });
  }

  /* =======================================
     HERO — STAGGERED LOAD ANIMATIONS
     ======================================= */
  const heroElements = document.querySelectorAll('.hero-animate');

  // Use RAF to ensure styles are applied before transition
  requestAnimationFrame(() => {
    heroElements.forEach(el => {
      const delay = parseInt(el.dataset.delay || '0', 10);
      setTimeout(() => {
        el.classList.add('in');
      }, delay);
    });
  });

  /* =======================================
     SCROLL REVEAL — INTERSECTION OBSERVER
     ======================================= */
  const revealElements = document.querySelectorAll('.fade-up');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  /* =======================================
     SECTION TITLE ACCENT LINE
     ======================================= */
  const sectionTitles = document.querySelectorAll('.section-title');
  sectionTitles.forEach(title => {
    // Wrap in span for the underline effect
    title.classList.add('section-title-wrap');
  });

  const titleObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Delay the underline slightly after the text appears
        setTimeout(() => entry.target.classList.add('in'), 200);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  sectionTitles.forEach(t => titleObserver.observe(t));

  /* =======================================
     STAGGERED CARD REVEALS
     ======================================= */
  // Stagger the bento cards sequentially
  const bentoCards = document.querySelectorAll('.bento-card');
  const bentoObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const cards = Array.from(bentoCards);
        cards.forEach((card, i) => {
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'none';
          }, i * 80);
        });
        bentoObserver.disconnect();
      }
    });
  }, { threshold: 0.05 });

  // Initially hide cards for stagger animation
  bentoCards.forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
  });

  if (bentoCards.length > 0) {
    bentoObserver.observe(bentoCards[0]);
  }

  /* =======================================
     EXPERIENCE CARD STAGGER
     ======================================= */
  const expCards = document.querySelectorAll('.exp-card');
  const expObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const card = entry.target;
        const idx = Array.from(expCards).indexOf(card);
        setTimeout(() => card.classList.add('in'), idx * 100);
        observer.unobserve(card);
      }
    });
  }, { threshold: 0.1 });

  expCards.forEach(card => expObserver.observe(card));

  /* =======================================
     SMOOTH SCROLL FOR NAV LINKS
     ======================================= */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const navHeight = nav ? nav.offsetHeight : 80;
        const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* =======================================
     HERO TICKER — TYPEWRITER EFFECT
     ======================================= */
  const ticker = document.getElementById('hero-ticker');
  if (ticker) {
    const text = ticker.textContent;
    ticker.textContent = '';
    ticker.style.opacity = '1';
    let i = 0;
    const type = () => {
      if (i < text.length) {
        ticker.textContent += text[i];
        i++;
        setTimeout(type, 35);
      }
    };
    // Start after hero animations load
    setTimeout(type, 900);
  }

  /* =======================================
     ACTIVE NAV LINK HIGHLIGHT
     ======================================= */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          const href = link.getAttribute('href');
          if (href === `#${id}`) {
            link.style.color = 'var(--text-primary)';
          } else {
            link.style.color = '';
          }
        });
      }
    });
  }, {
    threshold: 0.4,
    rootMargin: '-80px 0px 0px 0px'
  });

  sections.forEach(s => sectionObserver.observe(s));

});
