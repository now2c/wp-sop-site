document.addEventListener('DOMContentLoaded', () => {

  // Header scroll effect
  const header = document.getElementById('masthead');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
  });

  // Mobile menu toggle
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileNavOverlay = document.getElementById('mobileNavOverlay');
  if (mobileToggle && mobileNavOverlay) {
    mobileToggle.addEventListener('click', () => {
      mobileToggle.classList.toggle('active');
      mobileNavOverlay.classList.toggle('open');
      document.body.classList.toggle('nav-open');
    });
    mobileNavOverlay.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileToggle.classList.remove('active');
        mobileNavOverlay.classList.remove('open');
        document.body.classList.remove('nav-open');
      });
    });
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const headerHeight = header.offsetHeight;
        const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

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
          other.classList.remove('active');
        }
      });

      btn.setAttribute('aria-expanded', !isOpen);
      detail.classList.toggle('open', !isOpen);
      item.classList.toggle('active', !isOpen);
    });
  });

  // Code tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + tab).classList.add('active');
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
          other.classList.remove('open');
        }
      });

      btn.setAttribute('aria-expanded', !isOpen);
      item.classList.toggle('open', !isOpen);
    });
  });

  // Deployment checklist with localStorage
  const CHECKLIST_KEY = 'wp-sop-checklist';
  const checkboxes = document.querySelectorAll('.checklist-item input[type="checkbox"]');
  const progressFill = document.getElementById('progressFill');
  const progressText = document.getElementById('progressText');
  const resetBtn = document.getElementById('checklistReset');

  function loadChecklist() {
    const saved = JSON.parse(localStorage.getItem(CHECKLIST_KEY) || '{}');
    checkboxes.forEach(cb => {
      cb.checked = !!saved[cb.dataset.check];
    });
    updateProgress();
  }

  function saveChecklist() {
    const state = {};
    checkboxes.forEach(cb => { state[cb.dataset.check] = cb.checked; });
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(state));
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
      checkboxes.forEach(cb => { cb.checked = false; });
      saveChecklist();
      updateProgress();
    });
  }

  loadChecklist();

  // Copy prompt to clipboard
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const promptKey = btn.dataset.prompt;
      const promptBlock = btn.closest('.prompt-block');
      const codeEl = promptBlock.querySelector('code');
      const text = codeEl.textContent;

      navigator.clipboard.writeText(text).then(() => {
        const origText = btn.textContent;
        const lang = localStorage.getItem('wp-sop-lang') || 'zh';
        btn.textContent = lang === 'zh' ? '已複製' : 'Copied';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = origText;
          btn.classList.remove('copied');
        }, 2000);
      }).catch(() => {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        const origText = btn.textContent;
        const lang = localStorage.getItem('wp-sop-lang') || 'zh';
        btn.textContent = lang === 'zh' ? '已複製' : 'Copied';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = origText;
          btn.classList.remove('copied');
        }, 2000);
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

});
