document.addEventListener('DOMContentLoaded', () => {
  // Dynamic Year in Footer
  const yearSpan = document.getElementById('year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // Scroll progress and back-to-top control
  const progressBar = document.querySelector('.scroll-progress span');
  const backToTop = document.querySelector('.back-to-top');

  const updateScrollUI = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progressBar) progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    backToTop?.classList.toggle('visible', window.scrollY > 420);
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  updateScrollUI();

  // Mobile Navigation Toggle
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  
  navToggle?.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true' || false;
    navToggle.setAttribute('aria-expanded', !expanded);
    navLinks.classList.toggle('active');
    
    if (window.innerWidth <= 900) {
      document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    }
  });
  
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('active');
      navToggle?.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 900 && 
        navLinks.classList.contains('active') && 
        !e.target.closest('.nav-links') && 
        !e.target.closest('.nav-toggle')) {
      navLinks.classList.remove('active');
      navToggle?.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  // Scroll Animations
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));

  // Lightbox Logic
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCaption = document.getElementById('lightbox-caption');
  const lbClose = document.querySelector('.lightbox-close');

  document.querySelectorAll('.filter-btn').forEach(button => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;

      document.querySelectorAll('.filter-btn').forEach(item => {
        item.classList.toggle('active', item === button);
      });

      document.querySelectorAll('.project-card').forEach(card => {
        const visible = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !visible);
      });
    });
  });

  document.querySelectorAll('.project-card').forEach(card => {
    const openProject = () => {
      const projectImg = card.querySelector('.project-img img');
      const title = card.dataset.title || card.querySelector('h3')?.textContent || 'Project Preview';
      
      if (projectImg && projectImg.complete && projectImg.naturalWidth > 0) {
        lbImg.src = projectImg.src;
        lbImg.alt = title;
        lbImg.style.display = 'block';
      } else {
        lbImg.removeAttribute('src');
        lbImg.alt = '';
        lbImg.style.display = 'none';
      }
      
      lbCaption.textContent = title;
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    card.addEventListener('click', openProject);
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openProject();
      }
    });
  });

  const closeLightbox = () => {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    lbImg.src = '';
  };

  lbClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => { 
    if (e.target === lightbox) closeLightbox(); 
  });
  document.addEventListener('keydown', (e) => { 
    if (e.key === 'Escape' && lightbox?.classList.contains('active')) {
      closeLightbox();
    }
  });

  // SPA-like Section Switching
  const sections = [...document.querySelectorAll('main > section')];
  const sectionLinks = [...document.querySelectorAll('.nav-links a, a[href^="#"]')];

  const showSection = (sectionId, updateHistory = true) => {
    const target = sections.find(section => section.id === sectionId) || sections[0];
    const activeId = target.id;

    sections.forEach(section => {
      const isActive = section === target;
      section.classList.toggle('active-section', isActive);
      section.setAttribute('aria-hidden', String(!isActive));

      if (isActive) {
        section.querySelectorAll('.animate-on-scroll').forEach(element => {
          element.classList.add('is-visible');
        });
      }
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
      const isCurrent = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('active', isCurrent);
      if (isCurrent) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    if (updateHistory && location.hash !== `#${activeId}`) {
      history.pushState(null, '', `#${activeId}`);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const selectSection = event => {
    const link = event.currentTarget;
    const targetId = link.getAttribute('href')?.slice(1);
    if (!targetId || !document.getElementById(targetId)) return;

    event.preventDefault();
    showSection(targetId);
    navLinks?.classList.remove('active');
    navToggle?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  sectionLinks.forEach(link => link.addEventListener('click', selectSection));
  window.addEventListener('popstate', () => showSection(location.hash.slice(1), false));
  showSection(location.hash.slice(1) || 'home', false);

  // Form Submission (Fixed Popup Blocker Issue)
  const form = document.getElementById('contact-form');
  const waScreen = document.getElementById('wa-transition');
  
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = form.querySelector('[name="name"]')?.value.trim() || '';
      const whatsapp = form.querySelector('[name="WhatsApp"]')?.value.trim() || '';
      const subject = form.querySelector('[name="subject"]')?.value.trim() || '';
      const message = form.querySelector('[name="message"]')?.value.trim() || '';

      const text = `Hello Alan!%0AName: ${encodeURIComponent(name)}%0AWhatsApp: ${encodeURIComponent(whatsapp)}%0ANeed: ${encodeURIComponent(subject)}%0ADetails: ${encodeURIComponent(message)}`;
      const waUrl = `https://wa.me/233597288418?text=${text}`;

      if (navigator.vibrate) {
        navigator.vibrate([50, 100, 50]);
      }

      // Show transition screen immediately
      waScreen.classList.add('show');

      // Open WhatsApp IMMEDIATELY to prevent browser popup blockers.
      // The transition screen will still be visible in the original tab.
      window.open(waUrl, '_blank');
      
      form.reset();
      
      // Hide transition screen after animation completes
      setTimeout(() => {
        waScreen.classList.remove('show');
      }, 1500);
    });
  }

  // Resize Handler
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth > 900) {
        navLinks.classList.remove('active');
        navToggle?.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    }, 250);
  });
});