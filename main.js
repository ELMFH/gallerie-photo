  const gallery = document.getElementById('gallery');
  const figures = Array.from(gallery.querySelectorAll('figure'));
  let focusedIndex = 0;

  // Modal elements
  const modalWrap = document.getElementById('modal');
  const modalOverlay = document.getElementById('modal-overlay');
  const modalImage = document.getElementById('modal-image');
  const modalCaption = document.getElementById('modal-caption');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const closeBtn = document.getElementById('close-btn');

  let lastFocusedElement = null;

  window.addEventListener('load', () => {
    figures.forEach((fig, index) => {
      if (!fig.hasAttribute('tabindex')) {
        fig.setAttribute('tabindex', '0');
      }
      fig.setAttribute('role', 'button');
      fig.setAttribute('aria-pressed', 'false');
      fig.addEventListener('click', () => openModal(index));
      fig.addEventListener('keydown', (e) => handleFigureKeydown(e, index));
      const img = fig.querySelector('.thumb');
      fig.addEventListener('mousemove', (ev) => parallax(ev, img));
      fig.addEventListener('mouseleave', () => img.style.transform = '');
    });

    // initial focus indicator
    setFocused(0);
  });

  function parallax(event, img) {
    const rect = img.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    const tx = x * 6; // tension
    const ty = y * 6;
    img.style.transform = `translate(${tx}px, ${ty}px) scale(1.02)`;
  }

  function setFocused(index) {
    focusedIndex = (index + figures.length) % figures.length;
    figures.forEach((f, i) => {
      if (i === focusedIndex) {
        f.classList.add('focused');
        f.setAttribute('aria-pressed', 'true');
        f.setAttribute('aria-current', 'true');
        f.querySelector('figcaption').insertAdjacentHTML('beforeend', `<span class="badge-focus ms-2">Sélection</span>`);
      } else {
        f.classList.remove('focused');
        f.setAttribute('aria-pressed', 'false');
        f.removeAttribute('aria-current');
        const badge = f.querySelector('.badge-focus');
        if (badge) badge.remove();
      }
    });
    // move browser focus
    figures[focusedIndex].focus();
  }

  function handleFigureKeydown(e, index) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setFocused(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setFocused(index - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal(index);
    }
  }

  function openModal(index) {
    lastFocusedElement = document.activeElement;
    const fig = figures[index];
    const img = fig.querySelector('img');
    const caption = fig.querySelector('figcaption').innerText.trim();

    modalImage.src = img.src;
    modalImage.alt = img.alt;
    modalCaption.textContent = caption;
    showModal();
    // save index
    focusedIndex = index;
  }

  function showModal() {
    modalWrap.classList.remove('visually-hidden');
    modalWrap.setAttribute('aria-hidden', 'false');
    // move focus to close button
    closeBtn.focus();
    // add listeners
    document.addEventListener('keydown', modalKeydown);
    prevBtn.addEventListener('click', prevImage);
    nextBtn.addEventListener('click', nextImage);
    closeBtn.addEventListener('click', hideModal);
    modalOverlay.addEventListener('click', overlayClick);
  }

  function hideModal() {
    modalWrap.classList.add('visually-hidden');
    modalWrap.setAttribute('aria-hidden', 'true');
    // remove listeners
    document.removeEventListener('keydown', modalKeydown);
    prevBtn.removeEventListener('click', prevImage);
    nextBtn.removeEventListener('click', nextImage);
    closeBtn.removeEventListener('click', hideModal);
    modalOverlay.removeEventListener('click', overlayClick);
    // restore focus
    if (lastFocusedElement) lastFocusedElement.focus();
  }

  function overlayClick(e) {
    if (e.target === modalOverlay) {
      hideModal();
    }
  }

  function modalKeydown(e) {
    if (e.key === 'Escape') {
      hideModal();
    } else if (e.key === 'ArrowLeft') {
      prevImage();
    } else if (e.key === 'ArrowRight') {
      nextImage();
    } else if (e.key === 'Tab') {
      // focus trap inside modal dialog
      trapTabKey(e);
    }
  }

  function prevImage() {
    focusedIndex = (focusedIndex - 1 + figures.length) % figures.length;
    const f = figures[focusedIndex];
    const img = f.querySelector('img');
    modalImage.src = img.src;
    modalImage.alt = img.alt;
    modalCaption.textContent = f.querySelector('figcaption').innerText.trim();
  }

  function nextImage() {
    focusedIndex = (focusedIndex + 1) % figures.length;
    const f = figures[focusedIndex];
    const img = f.querySelector('img');
    modalImage.src = img.src;
    modalImage.alt = img.alt;
    modalCaption.textContent = f.querySelector('figcaption').innerText.trim();
  }

  // Focus trap helper
  function trapTabKey(e) {
    const focusable = Array.from(modalWrap.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
                           .filter(el => !el.hasAttribute('disabled'));
    if (focusable.length === 0) {
      e.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) {
        last.focus();
        e.preventDefault();
      }
    } else {
      if (document.activeElement === last) {
        first.focus();
        e.preventDefault();
      }
    }
  }

  document.addEventListener('keydown', (e) => {
    // ignore if focus is inside an input or textarea
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setFocused(focusedIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setFocused(focusedIndex - 1);
    }
  });

  function rescanFigures() {
    const newFigures = Array.from(document.querySelectorAll('#gallery figure'));
    newFigures.forEach((fig) => {
      if (!fig.hasAttribute('tabindex')) {
        fig.setAttribute('tabindex', '0');
      }
      if (!fig.hasAttribute('role')) {
        fig.setAttribute('role', 'button');
      }
    });
  }

  window.galleryAPI = {
    rescanFigures,
    openModalByIndex: (i) => openModal(i % figures.length),
    nextImage,
    prevImage
  };