const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

$$('[data-language-switch]').forEach(select => select.addEventListener('change', () => {
  if (select.value) location.href = select.value;
}));

const header = $('.site-header');
const menuButton = $('.menu-toggle');
const setHeader = () => header?.classList.toggle('scrolled', window.scrollY > 24);
setHeader();
window.addEventListener('scroll', setHeader, { passive: true });
menuButton?.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  menuButton.setAttribute('aria-expanded', String(open));
});
$$('.desktop-nav a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

$$('.faq-question').forEach(button => button.addEventListener('click', () => {
  const item = button.closest('.faq-item');
  const open = item.classList.toggle('open');
  button.setAttribute('aria-expanded', String(open));
}));

const faqSearch = $('#faq-search');
if (faqSearch) {
  faqSearch.addEventListener('input', () => {
    const query = faqSearch.value.trim().toLowerCase();
    let visible = 0;
    $$('[data-qa]').forEach(entry => {
      const show = !query || entry.textContent.toLowerCase().includes(query);
      entry.hidden = !show;
      if (show) visible++;
    });
    $('.qa-count').textContent = `${visible} question${visible === 1 ? '' : 's'} shown`;
    $('.qa-empty')?.classList.toggle('visible', visible === 0);
  });
}

$$('.comparison-tab').forEach(tab => tab.addEventListener('click', () => {
  const group = tab.closest('.comparison');
  $$('.comparison-tab', group).forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
  $$('.comparison-panel', group).forEach(p => p.classList.remove('active'));
  tab.classList.add('active');
  tab.setAttribute('aria-selected', 'true');
  $(`#${tab.dataset.target}`, group)?.classList.add('active');
}));

$$('[data-product-rail]').forEach(rail => {
  let down = false, startX = 0, startScroll = 0, moved = false;
  rail.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return;
    down = true; moved = false; startX = e.clientX; startScroll = rail.scrollLeft;
    rail.classList.add('dragging'); rail.setPointerCapture(e.pointerId);
  });
  rail.addEventListener('pointermove', e => {
    if (!down) return;
    const delta = e.clientX - startX;
    if (Math.abs(delta) > 5) moved = true;
    rail.scrollLeft = startScroll - delta;
  });
  rail.addEventListener('pointerup', () => { down = false; rail.classList.remove('dragging'); });
  rail.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
  const scope = rail.closest('section') || document;
  $$('[data-rail-direction]', scope).forEach(button => button.addEventListener('click', () => {
    rail.scrollBy({ left: Number(button.dataset.railDirection) * rail.clientWidth * .72, behavior: 'smooth' });
  }));
});

const catalog = $('[data-catalog]');
if (catalog) {
  const cards = $$('.product-card', catalog);
  const buttons = $$('.filter-button');
  const search = $('#product-search');
  const count = $('.catalog-count');
  const empty = $('.catalog-empty');
  const params = new URLSearchParams(location.search);
  let category = params.get('category') || 'all';
  if (search && params.get('q')) search.value = params.get('q');
  const apply = () => {
    const q = (search?.value || '').trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const show = (category === 'all' || card.dataset.category === category) && (!q || card.textContent.toLowerCase().includes(q));
      card.hidden = !show;
      if (show) visible++;
    });
    buttons.forEach(b => b.classList.toggle('active', b.dataset.filter === category));
    if (count) count.textContent = `${visible} machine${visible === 1 ? '' : 's'} shown`;
    empty?.classList.toggle('visible', visible === 0);
  };
  buttons.forEach(button => button.addEventListener('click', () => {
    category = button.dataset.filter;
    const url = new URL(location.href);
    category === 'all' ? url.searchParams.delete('category') : url.searchParams.set('category', category);
    history.replaceState({}, '', url);
    apply();
  }));
  search?.addEventListener('input', apply);
  apply();
}

const newsGrid = $('[data-news-grid]');
if (newsGrid) {
  const cards = $$('.news-card', newsGrid);
  const buttons = $$('[data-news-filter]');
  const search = $('#news-search');
  let type = 'all';
  const apply = () => {
    const query = (search?.value || '').trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const show = (type === 'all' || card.dataset.newsType === type) && (!query || card.dataset.newsSearch.includes(query));
      card.hidden = !show;
      if (show) visible++;
    });
    buttons.forEach(button => button.classList.toggle('active', button.dataset.newsFilter === type));
    $('.news-count').textContent = `${visible} article${visible === 1 ? '' : 's'} shown`;
    $('.news-empty')?.classList.toggle('visible', visible === 0);
  };
  buttons.forEach(button => button.addEventListener('click', () => { type = button.dataset.newsFilter; apply(); }));
  search?.addEventListener('input', apply);
  apply();
}

const guide = $('#door-guide');
if (guide) {
  const update = () => {
    const data = new FormData(guide);
    const thickness = Number(data.get('thickness'));
    const pattern = data.get('pattern');
    const size = data.get('size');
    let range = thickness <= .8 && pattern === 'standard' ? '2000–2500T' : thickness <= 1.2 ? '2500–3000T' : '3000–3600T+';
    if (pattern === 'deep' || size === 'oversize') range = thickness <= .8 ? '2500–3600T' : '3000–4500T';
    $('.result-capacity').textContent = range;
    $('.result-note').textContent = `${size === 'oversize' ? 'Oversize' : 'Standard'} panel · ${thickness} mm sheet · ${pattern === 'deep' ? 'deep / complex pattern' : 'standard pattern'}. Indicative starting range only; LEAD engineers will confirm force, daylight, table and action from your drawing and die.`;
  };
  guide.addEventListener('input', update);
  guide.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(guide);
    const message = `Door embossing machine inquiry\n\nPanel size: ${data.get('size')}\nSheet thickness: ${data.get('thickness')} mm\nMaterial: ${data.get('material')}\nPattern: ${data.get('pattern')}\nIndicative range shown: ${$('.result-capacity').textContent}\n\nPlease review my application and recommend a configuration.`;
    location.href = `mailto:zhongjie@lead-group.cn?subject=${encodeURIComponent('Door embossing machine selection inquiry')}&body=${encodeURIComponent(message)}`;
    $('.form-status', guide).textContent = 'Your email application is opening with the specification summary.';
  });
  update();
}

const requestedProduct = new URLSearchParams(location.search).get('product');
if (requestedProduct && $('#message')) {
  $('#message').value = `I am interested in the ${requestedProduct}.\n\nPart / panel dimensions:\nMaterial and thickness:\nProcess or pattern:\nTarget output:\nVoltage:\nDestination port:`;
  if ($('#capacity')) $('#capacity').value = requestedProduct.match(/\d{2,4}T/)?.[0] || 'Need advice';
}

$$('.js-quote').forEach(form => form.addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(form);
  const lines = [];
  for (const [key, value] of data.entries()) if (String(value).trim()) lines.push(`${key}: ${value}`);
  const subject = data.get('product') ? `Hydraulic press inquiry — ${data.get('product')}` : 'Hydraulic press project inquiry';
  location.href = `mailto:zhongjie@lead-group.cn?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  const status = $('.form-status', form);
  if (status) status.textContent = 'Your email application is opening. You can also write directly to zhongjie@lead-group.cn.';
}));

// Product gallery with crossfade, keyboard navigation and a native accessible lightbox.
$$('[data-gallery]').forEach(gallery => {
  const thumbs = $$('.gallery-thumb', gallery);
  const main = $('#gallery-main-image', gallery);
  const count = $('.gallery-count b', gallery);
  const lightbox = $('.lightbox');
  const lightboxImage = $('.lightbox-stage img', lightbox);
  const lightboxCaption = $('.lightbox-caption', lightbox);
  let current = 0;
  const show = (index, animate = true) => {
    current = (index + thumbs.length) % thumbs.length;
    const selected = thumbs[current];
    const update = () => {
      main.src = selected.dataset.full;
      main.alt = $('img', selected).alt;
      main.classList.remove('changing');
    };
    if (animate) { main.classList.add('changing'); setTimeout(update, 130); } else update();
    thumbs.forEach((t,i) => t.classList.toggle('active', i === current));
    count.textContent = String(current + 1).padStart(2,'0');
    lightboxImage.src = selected.dataset.full;
    lightboxCaption.textContent = `${String(current + 1).padStart(2,'0')} / ${String(thumbs.length).padStart(2,'0')}`;
  };
  thumbs.forEach((thumb,i) => thumb.addEventListener('click', () => show(i)));
  $('[data-gallery-open]', gallery)?.addEventListener('click', () => { show(current,false); lightbox.showModal(); document.body.style.overflow = 'hidden'; });
  const close = () => { lightbox.close(); document.body.style.overflow = ''; };
  $('.lightbox-close', lightbox)?.addEventListener('click', close);
  lightbox?.addEventListener('click', e => { if (e.target === lightbox) close(); });
  lightbox?.addEventListener('cancel', () => { document.body.style.overflow = ''; });
  $('.lightbox-prev', lightbox)?.addEventListener('click', () => show(current - 1));
  $('.lightbox-next', lightbox)?.addEventListener('click', () => show(current + 1));
  document.addEventListener('keydown', e => {
    if (!lightbox.open) return;
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
});

// Restrained, staggered section transitions; skipped when reduced motion is requested.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.section-head, .engineering-item, .process-step, .principle-point, .detail-feature').forEach((el,i) => {
    el.classList.add('reveal');
    el.style.setProperty('--delay', `${(i % 4) * 55}ms`);
    observer.observe(el);
  });
}
