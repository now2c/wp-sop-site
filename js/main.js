document.addEventListener('DOMContentLoaded', () => {

  // Header scroll effect (throttled with rAF)
  const header = document.getElementById('masthead');
  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      requestAnimationFrame(() => {
        header.classList.toggle('scrolled', window.scrollY > 50);
        backToTopBtn.classList.toggle('visible', window.scrollY > 300);
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  });

  // Build mobile & footer navs from header nav (single source of truth)
  const headerNavLinks = document.querySelectorAll('.header-nav .nav-menu a');
  const mobileNavUl = document.querySelector('.mobile-nav ul');
  const footerNav = document.querySelector('.footer-nav');

  if (mobileNavUl) {
    headerNavLinks.forEach(link => {
      const li = document.createElement('li');
      const a = link.cloneNode(true);
      li.appendChild(a);
      mobileNavUl.appendChild(li);
    });
  }

  if (footerNav) {
    headerNavLinks.forEach(link => {
      footerNav.appendChild(link.cloneNode(true));
    });
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const headerHeight = header.offsetHeight;
        const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // Mobile menu toggle with focus trap
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileNavOverlay = document.getElementById('mobileNavOverlay');

  function openMobileMenu() {
    mobileToggle.classList.add('active');
    mobileToggle.setAttribute('aria-expanded', 'true');
    mobileNavOverlay.classList.add('open');
    document.body.classList.add('nav-open');
    const firstLink = mobileNavOverlay.querySelector('a');
    if (firstLink) firstLink.focus();
  }

  function closeMobileMenu() {
    mobileToggle.classList.remove('active');
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileNavOverlay.classList.remove('open');
    document.body.classList.remove('nav-open');
    mobileToggle.focus();
  }

  if (mobileToggle && mobileNavOverlay) {
    mobileToggle.setAttribute('aria-expanded', 'false');

    mobileToggle.addEventListener('click', () => {
      if (mobileNavOverlay.classList.contains('open')) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    mobileNavOverlay.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });

    mobileNavOverlay.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMobileMenu();
        return;
      }
      if (e.key === 'Tab') {
        const focusable = mobileNavOverlay.querySelectorAll('a, button');
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  // Timeline accordion
  document.querySelectorAll('.timeline-header').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.timeline-item');
      const detail = item.querySelector('.timeline-detail');
      const isOpen = btn.getAttribute('aria-expanded') === 'true';

      document.querySelectorAll('.timeline-item').forEach(other => {
        if (other !== item) {
          other.querySelector('.timeline-header').setAttribute('aria-expanded', 'false');
          other.querySelector('.timeline-detail').classList.remove('open');
          other.querySelector('.timeline-toggle').textContent = '+';
          other.classList.remove('active');
        }
      });

      btn.setAttribute('aria-expanded', String(!isOpen));
      detail.classList.toggle('open', !isOpen);
      item.classList.toggle('active', !isOpen);
      btn.querySelector('.timeline-toggle').textContent = !isOpen ? '−' : '+';
    });
  });

  // Code tabs (ARIA tab pattern with keyboard navigation)
  const tabBtns = document.querySelectorAll('.tab-btn[role="tab"]');
  const tabPanels = document.querySelectorAll('.tab-panel[role="tabpanel"]');

  function activateTab(tab) {
    tabBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
      b.setAttribute('tabindex', '-1');
    });
    tabPanels.forEach(p => p.classList.remove('active'));

    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    tab.setAttribute('tabindex', '0');
    tab.focus();

    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    if (panel) panel.classList.add('active');
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => activateTab(btn));

    btn.addEventListener('keydown', (e) => {
      const tabs = Array.from(tabBtns);
      const index = tabs.indexOf(btn);
      let newIndex;

      if (e.key === 'ArrowRight') {
        newIndex = (index + 1) % tabs.length;
      } else if (e.key === 'ArrowLeft') {
        newIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (e.key === 'Home') {
        newIndex = 0;
      } else if (e.key === 'End') {
        newIndex = tabs.length - 1;
      }

      if (newIndex !== undefined) {
        e.preventDefault();
        activateTab(tabs[newIndex]);
      }
    });
  });

  // FAQ accordion
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = btn.getAttribute('aria-expanded') === 'true';

      document.querySelectorAll('.faq-item').forEach(other => {
        if (other !== item) {
          other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
          other.querySelector('.faq-toggle').textContent = '+';
          other.classList.remove('open');
        }
      });

      btn.setAttribute('aria-expanded', String(!isOpen));
      item.classList.toggle('open', !isOpen);
      btn.querySelector('.faq-toggle').textContent = !isOpen ? '−' : '+';
    });
  });

  // Deployment checklist with safe localStorage
  const CHECKLIST_KEY = 'wp-sop-checklist';
  const checkboxes = document.querySelectorAll('.checklist-item input[type="checkbox"]');
  const progressFill = document.getElementById('progressFill');
  const progressText = document.getElementById('progressText');
  const resetBtn = document.getElementById('checklistReset');

  function loadChecklist() {
    try {
      const saved = JSON.parse(localStorage.getItem(CHECKLIST_KEY) || '{}');
      checkboxes.forEach(cb => {
        cb.checked = !!saved[cb.dataset.check];
      });
    } catch (e) { /* noop */ }
    updateProgress();
  }

  function saveChecklist() {
    try {
      const state = {};
      checkboxes.forEach(cb => { state[cb.dataset.check] = cb.checked; });
      localStorage.setItem(CHECKLIST_KEY, JSON.stringify(state));
    } catch (e) { /* noop */ }
  }

  function updateProgress() {
    const total = checkboxes.length;
    const checked = document.querySelectorAll('.checklist-item input:checked').length;
    const pct = (checked / total) * 100;
    progressFill.style.width = pct + '%';
    progressText.textContent = checked + ' / ' + total;
  }

  checkboxes.forEach(cb => {
    cb.addEventListener('change', () => { saveChecklist(); updateProgress(); });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const lang = safeGetStorage('wp-sop-lang') || 'zh';
      const msg = (typeof translations !== 'undefined' && translations[lang] && translations[lang].checklist_confirm)
        ? translations[lang].checklist_confirm
        : 'Are you sure you want to reset the checklist?';
      if (!confirm(msg)) return;
      checkboxes.forEach(cb => { cb.checked = false; });
      saveChecklist();
      updateProgress();
    });
  }

  loadChecklist();

  // Copy prompt to clipboard
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const promptBlock = btn.closest('.prompt-block');
      const codeEl = promptBlock.querySelector('code');
      const text = codeEl.textContent;
      const lang = safeGetStorage('wp-sop-lang') || 'zh';
      const copiedText = (typeof translations !== 'undefined' && translations[lang] && translations[lang].copied_btn)
        ? translations[lang].copied_btn
        : 'Copied';

      function showCopied() {
        const origText = btn.textContent;
        btn.textContent = copiedText;
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = origText;
          btn.classList.remove('copied');
        }, 2000);
      }

      navigator.clipboard.writeText(text).then(showCopied).catch(() => {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.cssText = 'position:fixed;opacity:0;';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showCopied();
      });
    });
  });

  // Scroll animation (intersection observer)
  const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.section, .overview-card, .tech-card, .context-card').forEach(el => {
    el.classList.add('animate-ready');
    observer.observe(el);
  });

  // Back to top button
  const backToTopBtn = document.getElementById('backToTop');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

});
