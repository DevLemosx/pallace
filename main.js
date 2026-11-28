const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
if (menuButton && mobileMenu) {
  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Abrir menu');
    mobileMenu.classList.remove('is-open');
    mobileMenu.inert = true;
  };
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.inert = !open;
  });
  mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
}

// Para incluir uma mídia nova, coloque o arquivo em public/assets/ e adicione
// seus dados nesta lista. Reels apontam para a publicação original no Instagram.
const galleryMedia = [
  { src: 'public/assets/corte-01.webp', alt: 'Corte realizado na Pallace Barbearia', caption: 'Precisão no acabamento' },
  { src: 'public/assets/corte-02.webp', alt: 'Trabalho de barbearia da Pallace', caption: 'Seu estilo, bem cuidado' },
  { src: 'public/assets/corte-instagram-01.webp', alt: 'Corte degradê feito na Pallace', caption: 'Degradê na régua' },
  { src: 'public/assets/corte-instagram-02.webp', alt: 'Corte com cabelo cacheado feito na Pallace', caption: 'Textura e precisão' },
  { src: 'public/assets/corte-instagram-03.webp', alt: 'Corte cacheado com desenho feito na Pallace', caption: 'Acabamento de perto' },
  { type: 'video', src: 'public/assets/reel-instagram-01.jpg', alt: 'Prévia de vídeo de um corte sendo feito na Pallace', caption: 'Um corte em movimento', href: 'https://www.instagram.com/rennanbarbeiro___/reel/DYIkUdWh1JF/' },
  { type: 'video', src: 'public/assets/reel-instagram-02.jpg', alt: 'Prévia de vídeo de acabamento de barbearia', caption: 'Precisão no acabamento', href: 'https://www.instagram.com/rennanbarbeiro___/reel/DDhupwSxNiM/' },
];

const gallery = document.querySelector('[data-gallery]');
if (gallery) {
  const viewport = gallery.querySelector('.work-gallery__viewport');
  const track = gallery.querySelector('.work-gallery__track');
  const counter = gallery.querySelector('.work-gallery__count');
  const previous = gallery.querySelector('[data-gallery-prev]');
  const next = gallery.querySelector('[data-gallery-next]');
  const cards = galleryMedia.map((media, index) => {
    const isVideo = media.type === 'video';
    const figure = document.createElement(isVideo ? 'a' : 'figure');
    figure.className = `work-photo${isVideo ? ' work-photo--video' : ''}`;
    figure.setAttribute('aria-label', isVideo ? `Assistir: ${media.caption}` : `Foto ${index + 1} de ${galleryMedia.length}`);
    if (isVideo) {
      figure.href = media.href;
      figure.target = '_blank';
      figure.rel = 'noreferrer';
    }
    const image = document.createElement('img');
    image.src = media.src;
    image.alt = media.alt;
    image.loading = index < 2 ? 'eager' : 'lazy';
    image.decoding = 'async';
    const caption = document.createElement('figcaption');
    caption.innerHTML = `<span>${media.caption}</span><span>${isVideo ? 'Assistir reel' : `${String(index + 1).padStart(2, '0')} / PALLACE`}</span>`;
    if (isVideo) {
      const play = document.createElement('span');
      play.className = 'work-photo__play';
      play.setAttribute('aria-hidden', 'true');
      play.innerHTML = '<svg viewBox="0 0 24 24"><path d="m9 6 10 6-10 6z" /></svg>';
      figure.append(image, play, caption);
    } else figure.append(image, caption);
    track.append(figure);
    return figure;
  });

  let activeIndex = 0;
  const setActive = index => {
    activeIndex = Math.max(0, Math.min(cards.length - 1, index));
    if (counter) counter.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')} mídias`;
    if (previous) previous.disabled = activeIndex === 0;
    if (next) next.disabled = activeIndex === cards.length - 1;
  };
  const goTo = index => {
    const target = Math.max(0, Math.min(cards.length - 1, index));
    if (!cards[target]) return;
    const left = cards[target].getBoundingClientRect().left - viewport.getBoundingClientRect().left + viewport.scrollLeft;
    viewport.scrollTo({ left, behavior: reduceMotion ? 'auto' : 'smooth' });
    setActive(target);
  };
  let updateFrame = 0;
  viewport.addEventListener('scroll', () => {
    if (updateFrame) return;
    updateFrame = requestAnimationFrame(() => {
      updateFrame = 0;
      const left = viewport.getBoundingClientRect().left;
      const closest = cards.reduce((best, card, index) => {
        const distance = Math.abs(card.getBoundingClientRect().left - left);
        return distance < best.distance ? { index, distance } : best;
      }, { index: 0, distance: Infinity });
      setActive(closest.index);
    });
  }, { passive: true });
  previous?.addEventListener('click', () => goTo(activeIndex - 1));
  next?.addEventListener('click', () => goTo(activeIndex + 1));
  viewport.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') { event.preventDefault(); goTo(activeIndex + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(activeIndex - 1); }
  });
  setActive(0);
}

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -4% 0px' });
  revealItems.forEach(item => revealObserver.observe(item));
} else revealItems.forEach(item => item.classList.add('is-visible'));

const hero = document.querySelector('.hero');
const artWrap = document.querySelector('.hero__art-wrap');
if (hero && artWrap && !reduceMotion) {
  let frame = 0;
  let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
  let touchingLogo = false;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const resetTilt = () => { targetX = 0; targetY = 0; if (!frame) frame = requestAnimationFrame(animateTilt); };
  const animateTilt = () => {
    currentX += (targetX - currentX) * 0.075;
    currentY += (targetY - currentY) * 0.075;
    artWrap.style.transform = `rotateX(${-currentY * 8}deg) rotateY(${currentX * 10}deg) translate3d(${currentX * 10}px,${currentY * 8}px,0)`;
    if (Math.abs(targetX - currentX) + Math.abs(targetY - currentY) > 0.002) frame = requestAnimationFrame(animateTilt);
    else frame = 0;
  };
  const pointLogo = event => {
    const rect = artWrap.getBoundingClientRect();
    targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - .5) * 2));
    targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - .5) * 2));
    if (!frame) frame = requestAnimationFrame(animateTilt);
  };
  artWrap.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse' && finePointer) pointLogo(event); });
  artWrap.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' && finePointer) pointLogo(event);
    if (event.pointerType === 'touch' && touchingLogo) pointLogo(event);
  });
  artWrap.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') resetTilt(); });
  artWrap.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch') return;
    touchingLogo = true;
    pointLogo(event);
  });
  const releaseTouch = event => { if (event.pointerType !== 'touch') return; touchingLogo = false; resetTilt(); };
  artWrap.addEventListener('pointerup', releaseTouch);
  artWrap.addEventListener('pointercancel', releaseTouch);
}

const manifesto = document.querySelector('.manifesto');
if (manifesto && !reduceMotion) {
  const lines = [...manifesto.querySelectorAll('.manifesto__line')];
  const mark = manifesto.querySelector('.manifesto__mark');
  const halo = manifesto.querySelector('.manifesto__halo');
  const progressLine = manifesto.querySelector('.manifesto__progress i');
  let scheduled = false;
  const updateManifesto = () => {
    const rect = manifesto.getBoundingClientRect();
    const range = rect.height - window.innerHeight;
    const progress = Math.max(0, Math.min(1, -rect.top / range));
    const step = progress < .32 ? 0 : progress < .66 ? 1 : 2;
    lines.forEach((line, index) => line.classList.toggle('is-active', index === step));
    if (mark) mark.style.transform = `translateY(${5 - progress * 18}%) scale(${.8 + progress * .38})`;
    if (halo) halo.style.transform = `scale(${.74 + progress * .28})`;
    if (progressLine) progressLine.style.width = `${progress * 100}%`;
    scheduled = false;
  };
  const schedule = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(updateManifesto); } };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  updateManifesto();
}
