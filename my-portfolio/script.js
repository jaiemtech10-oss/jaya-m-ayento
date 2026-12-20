document.addEventListener('DOMContentLoaded', () => {
  /* -----------------------------------
     1. PRELOADER CURTAIN
  ------------------------------------ */
  const preloader = document.getElementById('preloader');
  const hidePreloader = () => {
    if (preloader) {
      preloader.classList.add('is-done');
    }
  };
  window.addEventListener('load', () => setTimeout(hidePreloader, 750));
  setTimeout(hidePreloader, 1800);

  /* -----------------------------------
     2. MOBILE NAVIGATION MENU
  ------------------------------------ */
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* -----------------------------------
     3. SPOTLIGHT RADIAL GLOW ON CARDS
  ------------------------------------ */
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });

  /* -----------------------------------
     4. ABOUT APPROACH FOLDER
  ------------------------------------ */
  const approachToggle = document.getElementById('aboutApproachToggle');
  const approachPanel = document.getElementById('aboutApproachPanel');

  if (approachToggle && approachPanel) {
    approachToggle.addEventListener('click', () => {
      const isExpanded = approachToggle.getAttribute('aria-expanded') === 'true';
      const shouldExpand = !isExpanded;

      approachToggle.setAttribute('aria-expanded', String(shouldExpand));
      approachPanel.setAttribute('aria-hidden', String(!shouldExpand));
      approachPanel.inert = !shouldExpand;
      approachPanel.classList.toggle('is-open', shouldExpand);
    });
  }

  /* -----------------------------------
     5. SKILLS CARD DECK
  ------------------------------------ */
  const skillsDeck = document.getElementById('skillsDeck');

  if (skillsDeck) {
    const skillCards = Array.from(skillsDeck.querySelectorAll('.skill-card'));
    const skillCounter = document.getElementById('skillsCounter');
    const previousSkill = document.getElementById('previousSkill');
    const nextSkill = document.getElementById('nextSkill');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let activeSkill = 0;
    let gesture = null;
    let swipeInProgress = false;

    const renderSkills = () => {
      skillCards.forEach((card, index) => {
        const offset = (index - activeSkill + skillCards.length) % skillCards.length;
        const state = offset === 0 ? 'active' : offset === 1 ? 'next' : offset === 2 ? 'next-two' : 'hidden';

        card.classList.remove('is-dragging', 'is-swipe-left', 'is-swipe-right');
        card.style.removeProperty('transform');
        card.dataset.state = state;
        card.setAttribute('aria-hidden', String(state !== 'active'));
        card.setAttribute('aria-label', `${index + 1} of ${skillCards.length}`);
      });

      const activeTitle = skillCards[activeSkill].querySelector('h3').textContent.trim();
      skillsDeck.setAttribute('aria-label', `Skill ${activeSkill + 1} of ${skillCards.length}: ${activeTitle}`);

      if (skillCounter) {
        skillCounter.textContent = `${String(activeSkill + 1).padStart(2, '0')} / ${String(skillCards.length).padStart(2, '0')}`;
        skillCounter.setAttribute('aria-label', `Skill ${activeSkill + 1} of ${skillCards.length}: ${activeTitle}`);
      }
    };

    const moveBy = (direction) => {
      if (swipeInProgress || skillCards.length < 2) {
        return;
      }

      activeSkill = (activeSkill + direction + skillCards.length) % skillCards.length;
      renderSkills();
    };

    const swipeAway = (card, direction) => {
      if (swipeInProgress) {
        return;
      }

      if (prefersReducedMotion) {
        moveBy(direction);
        return;
      }

      swipeInProgress = true;
      card.classList.remove('is-dragging');
      card.classList.add(direction > 0 ? 'is-swipe-left' : 'is-swipe-right');

      let finished = false;
      let fallbackTimer;
      const finish = () => {
        if (finished) {
          return;
        }

        finished = true;
        window.clearTimeout(fallbackTimer);
        card.removeEventListener('transitionend', onTransitionEnd);
        card.classList.add('is-no-transition');
        activeSkill = (activeSkill + direction + skillCards.length) % skillCards.length;
        renderSkills();
        swipeInProgress = false;

        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => card.classList.remove('is-no-transition'));
        });
      };
      const onTransitionEnd = (event) => {
        if (event.target === card && event.propertyName === 'transform') {
          finish();
        }
      };

      card.addEventListener('transitionend', onTransitionEnd);
      fallbackTimer = window.setTimeout(finish, 700);
      window.requestAnimationFrame(() => card.style.removeProperty('transform'));
    };

    const clearGesture = () => {
      if (!gesture) {
        return;
      }

      const { card } = gesture;
      gesture = null;
      card.classList.remove('is-dragging');
      card.style.removeProperty('transform');
    };

    skillsDeck.addEventListener('pointerdown', (event) => {
      const card = event.target.closest('.skill-card[data-state="active"]');
      if (!card || event.button !== 0 || !event.isPrimary || swipeInProgress) {
        return;
      }

      gesture = {
        card,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        deltaX: 0,
        isHorizontal: false,
      };
      card.classList.add('is-dragging');
      card.setPointerCapture(event.pointerId);
    });

    skillsDeck.addEventListener('pointermove', (event) => {
      if (!gesture || event.pointerId !== gesture.pointerId) {
        return;
      }

      const deltaX = event.clientX - gesture.startX;
      const deltaY = event.clientY - gesture.startY;
      if (!gesture.isHorizontal && Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 8) {
        return;
      }

      if (!gesture.isHorizontal && Math.abs(deltaY) > Math.abs(deltaX)) {
        clearGesture();
        return;
      }

      gesture.isHorizontal = true;
      gesture.deltaX = deltaX;
      event.preventDefault();
      gesture.card.style.transform = `translate3d(${deltaX}px, 0, 0) rotate(${deltaX * 0.035}deg)`;
    });

    skillsDeck.addEventListener('pointerup', (event) => {
      if (!gesture || event.pointerId !== gesture.pointerId) {
        return;
      }

      const { card, deltaX, isHorizontal } = gesture;
      const threshold = Math.max(70, skillsDeck.clientWidth * 0.16);
      if (isHorizontal && Math.abs(deltaX) >= threshold) {
        gesture = null;
        swipeAway(card, deltaX < 0 ? 1 : -1);
      } else {
        clearGesture();
      }
    });

    skillsDeck.addEventListener('pointercancel', clearGesture);
    skillsDeck.addEventListener('lostpointercapture', clearGesture);
    skillsDeck.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        moveBy(event.key === 'ArrowRight' ? 1 : -1);
      }
    });
    if (previousSkill) {
      previousSkill.addEventListener('click', () => moveBy(-1));
    }
    if (nextSkill) {
      nextSkill.addEventListener('click', () => moveBy(1));
    }

    renderSkills();
  }

  /* -----------------------------------
     6. SCROLL REVEAL OBSERVER
  ------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* -----------------------------------
     7. PROJECT MODAL & FORMSUBMIT AJAX
  ------------------------------------ */
  const modal = document.getElementById('projectModal');
  const openButtons = document.querySelectorAll('[data-open-project]');
  const closeElements = document.querySelectorAll('[data-close-project]');
  const projectForm = document.getElementById('projectForm');
  const formStatus = document.getElementById('formStatus');

  const openModal = () => {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  openButtons.forEach((btn) => btn.addEventListener('click', openModal));
  closeElements.forEach((el) => el.addEventListener('click', closeModal));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('is-open')) {
      closeModal();
    }
  });

  if (projectForm) {
    projectForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (formStatus) formStatus.textContent = 'Sending your inquiry...';

      const formData = new FormData(projectForm);

      try {
        const response = await fetch(projectForm.action, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        });

        if (response.ok) {
          if (formStatus) {
            formStatus.textContent = 'Inquiry sent! Thank you for reaching out.';
          }
          projectForm.reset();
          setTimeout(() => {
            closeModal();
            if (formStatus) formStatus.textContent = '';
          }, 1600);
        } else {
          if (formStatus) {
            formStatus.textContent = 'Could not send via AJAX—submitting directly...';
          }
          projectForm.submit();
        }
      } catch {
        if (formStatus) {
          formStatus.textContent = 'Network issue—please email jaiemtech10@gmail.com directly.';
        }
      }
    });
  }

  /* -----------------------------------
     8. GENERATIVE AMBIENT CANVAS
  ------------------------------------ */
  const canvas = document.getElementById('ambientCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let pointerOffsetX = 0;
    let pointerOffsetY = 0;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    window.addEventListener('mousemove', (e) => {
      pointerOffsetX = (e.clientX / width - 0.5) * 40;
      pointerOffsetY = (e.clientY / height - 0.5) * 40;
    });

    const motes = Array.from({ length: 36 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.5,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.45 + 0.12,
    }));

    let tick = 0;
    const renderCanvas = () => {
      tick += 0.008;
      ctx.clearRect(0, 0, width, height);

      // Subtle gold ribbon wave
      ctx.beginPath();
      for (let x = 0; x <= width; x += 24) {
        const y =
          height * 0.35 +
          Math.sin(x * 0.003 + tick) * 45 +
          Math.cos(x * 0.0015 - tick * 0.7) * 30 +
          pointerOffsetY * 0.35;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(229, 193, 88, 0.06)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Drifting gold dust motes
      motes.forEach((m) => {
        m.x += m.vx;
        m.y += m.vy;
        if (m.x < 0) m.x = width;
        if (m.x > width) m.x = 0;
        if (m.y < 0) m.y = height;
        if (m.y > height) m.y = 0;

        ctx.beginPath();
        ctx.arc(m.x + pointerOffsetX * 0.2, m.y + pointerOffsetY * 0.2, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(229, 193, 88, ${m.alpha})`;
        ctx.fill();
      });

      requestAnimationFrame(renderCanvas);
    };
    renderCanvas();
  }
});