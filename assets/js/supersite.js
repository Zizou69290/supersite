(() => {
  const one = (selector, scope = document) => scope.querySelector(selector);
  const all = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const menu = one('#menu');
  const toggle = one('#menu-toggle');
  const compact = window.matchMedia('(max-width: 700px)');
  const page = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  const section = page.startsWith('watch-parter') ? 'watch-parter-watchlist'
    : page.startsWith('top') ? 'tops' : page.startsWith('review') ? 'index' : page;
  const active = one('#menu > li > a[href="' + section + '.html"]');
  if (active) active.classList.add('current-section');

  if (menu && toggle) {
    toggle.setAttribute('aria-controls', 'menu');
    const sync = () => {
      const open = menu.classList.contains('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    };
    new MutationObserver(sync).observe(menu, {attributes:true, attributeFilter:['class']});
    sync();
    const close = () => { menu.classList.remove('open'); sync(); };
    compact.addEventListener('change', close);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        close();
        toggle.focus();
      }
    });
  }

  const currentTab = one('.ss-tabs [aria-current]');
  if (currentTab) currentTab.parentElement.scrollLeft = Math.max(0, currentTab.offsetLeft - currentTab.parentElement.offsetWidth / 2);
  const watch = one('#filmList');
  if (watch) {
    const modalTitle = one('#modalTitle');
    const info = one('.film-modal-infos');
    if (modalTitle && info) {
      const link = document.createElement('a');
      link.className = 'action-btn secondary';
      link.textContent = 'Voir dans la collection';
      link.hidden = true;
      info.append(link);
      new MutationObserver(() => {
        const name = modalTitle.textContent.split(/\s\(\d{4}\)(?:\s|$)/)[0].trim();
        link.hidden = !name;
        link.href = 'collection.html#ajout=' + encodeURIComponent(name);
      }).observe(modalTitle,{childList:true});
    }
    const field = one('#filmInput');
    if (field) field.setAttribute('aria-label', 'Ajouter un titre');
    const update = () => {
      const n = all('li',watch).filter(li => !li.hidden && li.style.display !== 'none').length;
      const count = one('#ss-watch-count');
      if (count) count.textContent = n ? n + (n > 1 ? ' titres' : ' titre') : '';
      all('.delete-btn:not([aria-label])',watch).forEach(b=>b.setAttribute('aria-label','Retirer ' + (one('span',b.closest('li'))?.textContent || 'ce titre')));
      const search = one('.watchparter-search-input');
      if (search) search.setAttribute('aria-label', 'Rechercher dans la liste');
      all('.poster-wrapper > img:first-child:not([tabindex])',watch).forEach(img => {
        img.tabIndex = 0;
        img.setAttribute('role','button');
        img.setAttribute('aria-label','Détails de ' + (img.closest('li').querySelector('span')?.textContent || img.alt));
        img.addEventListener('keydown',event => {
          if (['Enter',' '].includes(event.key)) { event.preventDefault(); img.click(); }
        });
      });
    };
    new MutationObserver(update).observe(watch,{childList:true,subtree:true,attributes:true,attributeFilter:['style','hidden']});
    update();
  }

  const grid = one('.reviews-grid');
  if (!grid) return;
  const storageKey = 'supersite-view-' + grid.id;
  const layout = mode => {
    grid.classList.toggle('ss-list', mode === 'list');
    all('[data-layout]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.layout === mode)));
  };
  try { layout(localStorage.getItem(storageKey) || "grid"); } catch { layout('grid'); }
  all('[data-layout]').forEach(button => button.addEventListener('click', () => {
    layout(button.dataset.layout);
    try { localStorage.setItem(storageKey,button.dataset.layout); } catch {}
  }));
  const feature = one('#ss-feature');
  const title = one('#ss-title');
  const cover = one('#ss-image');
  const controller = one('#ss-slides');
  let items = [], index = 0;
  function show(i) {
    if (!items.length) return;
    index = (i + items.length) % items.length;
    const card = items[index];
    title.textContent = one('h3',card).textContent;
    cover.src = one('img',card).src;
    one('#ss-summary').textContent = one('.card-body > p:not(.meta)',card)?.textContent || '';
    one('#ss-byline').textContent = one('.meta',card)?.textContent || '';
    one('#ss-open').href = card.dataset.permalink;
    one('#ss-position').textContent = (index+1) + ' / ' + items.length;
    controller.hidden = items.length < 2;
  }
  one('#ss-prev').onclick = () => show(index-1);
  one('#ss-next').onclick = () => show(index+1);
  let start;
  feature.addEventListener('touchstart',e=>{start=e.touches[0];},{passive:true});
  feature.addEventListener('touchend',e=>{
    if(!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    if(Math.abs(dx)>65 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY)) show(index+(dx<0?1:-1));
    start=null;
  },{passive:true});
  function refresh() {
    const cards = all('.review-card:not(.skeleton)',grid);
    one('#ss-total').textContent = cards.length ? String(cards.length) : '';
    all('.filter-btn').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('active'))));
    const filtered = one('.listing-selects input[type=search]')?.value.trim() ||
      one('.filters .active:not([data-filter=all])') || all('.listing-selects select').some(el => el.selectedIndex > 0);
    items = cards.filter(el => el.dataset.permalink && !el.classList.contains('is-draft') && one('img',el)?.getAttribute('src')).slice(0,5);
    feature.hidden = Boolean(filtered || !items.length);
    if (!feature.hidden) show(0);
  }
  new MutationObserver(refresh).observe(grid,{childList:true});
  refresh();
})();