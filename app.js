/* Babulal Ice Cream — website behaviour: live menu, reels, outlets map, animations. */
(function () {
  'use strict';
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {get(k){try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}}, set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};

  // ------------------------------------------------------------------ outlets
  const OUTLETS = window.BABULAL_OUTLETS || [];

  const phonesOf = o => (o.phones || []).filter(p => /^[6-9]\d{9}$/.test(String(p[1] || '').replace(/\D/g, ''))).map(p => [p[0], String(p[1]).replace(/\D/g, '')]);
  // Google finds an outlet most reliably by name plus street address (the "| Town" form of the listing name can miss).
  const mapQuery = o => 'Babulal Ice cream, ' + o.address;
  const dirUrl = o => o.dir || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(mapQuery(o));
  const embedUrl = o => o.embed || 'https://maps.google.com/maps?q=' + encodeURIComponent(mapQuery(o)) + '&z=16&hl=en&output=embed';

  function renderOutlets() {
    const grid = $('#outletGrid');
    if (!grid) return;
    // Build the layout: an illustrated "trail" map on one side, outlet cards on the other.
    const wrap = document.createElement('div');
    wrap.className = 'outlet-layout';
    grid.parentNode.insertBefore(wrap, grid);
    const trail = document.createElement('div');
    trail.className = 'trail';
    const box = $('#mapBox');
    wrap.appendChild(trail);
    wrap.appendChild(grid);
    const W = 600, H = 440, x = lng => 40 + (lng - 77.95) / (79.45 - 77.95) * (W - 80), y = lat => 40 + (21.3 - lat) / (21.3 - 19.85) * (H - 80);
    const hub = OUTLETS[0];
    trail.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Map of Babulal outlets across Vidarbha">' +
      '<rect width="' + W + '" height="' + H + '" rx="22" fill="#fff7ea"/>' +
      '<text x="24" y="34" font-family="Fraunces, serif" font-weight="800" font-size="20" fill="#223885">The Babulal trail</text>' +
      '<text x="24" y="54" font-family="Figtree, sans-serif" font-size="12" fill="#6a7399">Every outlet is supplied from our Cream Camp in Warora</text>' +
      OUTLETS.slice(1).map(o => '<path class="road" d="M' + x(hub.lng) + ' ' + y(hub.lat) + ' Q ' + ((x(hub.lng) + x(o.lng)) / 2 + 30) + ' ' + ((y(hub.lat) + y(o.lat)) / 2 - 30) + ' ' + x(o.lng) + ' ' + y(o.lat) + '"/>').join('') +
      OUTLETS.map((o, i) => {
        const px = x(o.lng), py = y(o.lat), main = i === 0;
        return '<g class="pin' + (main ? ' main' : '') + '" data-id="' + o.id + '" tabindex="0" role="button" aria-label="' + esc(o.name) + '" transform="translate(' + px + ' ' + py + ')">' +
          '<circle class="halo" r="16"/>' +
          '<g class="pin-body"><path class="drop" d="M0 0 C -14 -16 -16 -24 -16 -30 A16 16 0 1 1 16 -30 C 16 -24 14 -16 0 0Z" fill="' + (main ? '#223885' : '#e8006f') + '"/>' +
          '<circle cy="-30" r="7" fill="#fff"/></g>' +
          (function(){ const L = {WANI:[-22, 10, 'end'], CHANDRAPUR:[20, 8, 'start'], WARORA:[20, -30, 'start'], NAGPUR:[20, -30, 'start']}[o.id] || [20, -24, 'start']; return '<text x="' + L[0] + '" y="' + L[1] + '" text-anchor="' + L[2] + '">' + esc(o.name) + (main ? ' · Cream Camp' : '') + '</text>'; })() + '</g>';
      }).join('') + '</svg>';
    if (box) { box.className = 'map-frame'; trail.appendChild(box); }
    grid.innerHTML = OUTLETS.map(o => '<article class="outlet" data-id="' + o.id + '" tabindex="0">' +
      '<span class="kind">' + esc(o.kind) + '</span><h3>' + esc(o.name) + '</h3><p>' + esc(o.address) + '</p>' +
      '<p class="phones">' + (phonesOf(o).length ? phonesOf(o).map(p => '<a href="tel:+91' + p[1] + '">' + esc(p[0] ? p[0] + ' · ' : '📞 ') + p[1].replace(/(\d{5})(\d{5})/, '$1 $2') + '</a>').join('<br>') : '<span class="soon-phone">Phone number coming soon</span>') + '</p>' +
      (o.fssai ? '<p class="fssai">FSSAI Lic. No. ' + esc(o.fssai) + '</p>' : '') +
      '<div class="acts"><a class="dir" href="' + esc(dirUrl(o)) + '" target="_blank" rel="noopener">Directions</a>' +
      (phonesOf(o).length ? '<a href="tel:+91' + phonesOf(o)[0][1] + '">Call</a><a href="https://wa.me/91' + phonesOf(o)[0][1] + '" target="_blank" rel="noopener">WhatsApp</a>' : '') +
      (o.apps ? '<a href="https://www.swiggy.com/city/nagpur/babulal-icecream-bajaj-nagar-rest1070391" target="_blank" rel="noopener">Swiggy</a>' : '') +
      (/^https:\/\/www\.instagram\.com\//.test(o.insta || '') ? '<a href="' + esc(o.insta) + '" target="_blank" rel="noopener">Instagram</a>' : '') +
      '<a href="#menu" data-menu="' + o.id + '">Menu</a></div></article>').join('');
    let mapOn = false;
    const pick = (id, scroll) => {
      const o = OUTLETS.find(v => v.id === id) || OUTLETS[0];
      $$('.outlet', grid).forEach(c => c.classList.toggle('active', c.dataset.id === o.id));
      $$('.pin', trail).forEach(p => p.classList.toggle('active', p.dataset.id === o.id));
      if (mapOn && box) box.innerHTML = '<iframe title="Map of Babulal Ice Cream ' + esc(o.name) + '" src="' + esc(embedUrl(o)) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>';
      else if (box) box.innerHTML = '<div><button class="btn btn-navy" id="mapLoad">Show ' + esc(o.name) + ' on Google Maps</button><p class="tiny" style="margin-top:8px">The map loads from Google when you ask for it.</p></div>';
      const btn = $('#mapLoad');
      if (btn) btn.onclick = () => { mapOn = true; pick(o.id); };
      if (scroll && window.innerWidth < 1100) trail.scrollIntoView({behavior:reduced ? 'auto' : 'smooth', block:'center'});
    };
    grid.addEventListener('click', e => {
      const m = e.target.closest('[data-menu]');
      if (m) { setOutlet(m.dataset.menu); return; }
      if (e.target.closest('a')) return;
      const c = e.target.closest('.outlet');
      if (c) pick(c.dataset.id, true);
    });
    grid.addEventListener('keydown', e => { const c = e.target.closest('.outlet'); if (c && e.key === 'Enter' && e.target === c) pick(c.dataset.id, true); });
    trail.addEventListener('click', e => { const p = e.target.closest('.pin'); if (p) pick(p.dataset.id); });
    trail.addEventListener('keydown', e => { const p = e.target.closest('.pin'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(p.dataset.id); } });
    pick('WARORA');
  }

  // ------------------------------------------------------------------ menu
  const GROUPS = [
    {key:'scoops', name:'Scoops', photo:'cat-scoops', art:'cup', test:/premium|international|dry ?fruit|fruit ice|ice creams?$/i},
    {key:'sundaes', name:'Sundaes', photo:'cat-sundaes', art:'bowl', test:/sundae|fudge|bowl cake|fruit salad|shots/i},
    {key:'shakes', name:'Shakes & Lassi', photo:'cat-shakes', art:'glass', test:/shake|lassi|mastani|cocktail/i},
    {key:'desi', name:'Falooda & desi', photo:'cat-desi', art:'falooda', test:/falooda|kulfi|rabdi|shrikhand/i},
    {key:'home', name:'Take home', photo:'cat-takehome', art:'tub', test:/tub|family|bulk|carry|cone|bar|pack/i}
  ];
  const CAT_PHOTO = [[/premium/i,'cat-premium'],[/international/i,'cat-international'],[/dry ?fruit|fruit ice/i,'cat-scoops'],[/triple|double|single/i,'cat-triple'],
    [/sundae|fudge|bowl|shots|salad/i,'cat-sundaes'],[/thick|signature|gourmet|cocktail|mastani/i,'cat-shakes'],[/lassi/i,'cat-lassi'],[/falooda|rabdi|shrikhand|kulfi/i,'cat-desi'],[/tub/i,'cat-tubs'],[/family|bulk|carry|bar|pack/i,'cat-takehome']];
  const FLAVOURS = [
    [/choc|brownie|fudge|coffee|mocha|rocher|ferrero|nutella|oreo|cookie|cocoa|kitkat|black forest/i,'#c79a7c','#6b3c25'],
    [/pista|pistachio|paan|mint|kiwi|green|guava|tender|coconut/i,'#eef7d2','#9fc35a'],
    [/mango|kesar|saffron|orange|alphonso|butterscotch|caramel|biscoff|lotus|baklava|honey|rajbhog|mastani/i,'#ffefc4','#f2a71b'],
    [/straw|rose|lychee|litchi|berry|rasp|gulkand|pink|watermelon|bubble|falooda/i,'#ffe0ec','#ff4f9a'],
    [/black ?currant|jamun|grape|blueberry/i,'#eadcf6','#7d3fa8'],
    [/sitaf|sitaph|vanilla|badam|almond|rabdi|malai|kulfi|kaju|anjeer|dry ?fruit|cream|shrikhand|lassi|milk/i,'#fff8e6','#e9cf98']
  ];
  function flavour(name) { for (const f of FLAVOURS) if (f[0].test(name)) return [f[1], f[2]]; return ['#e9edff', '#8f9fe0']; }
  function artFor(cat, name) {
    if (/kulfi|bar|candy/i.test(cat + ' ' + name)) return 'stick';
    if (/tub|family|bulk|pack/i.test(cat)) return 'tub';
    if (/cone/i.test(cat)) return 'cone';
    const g = GROUPS.find(x => x.test.test(cat));
    return g ? g.art : 'cup';
  }
  const ART = {
    cup: c => '<svg viewBox="0 0 120 120"><path d="M30 64 L40 108 H80 L90 64Z" fill="#fff"/><path d="M30 64 L40 108 H80 L90 64Z" fill="none" stroke="#223885" stroke-width="3"/><rect x="40" y="84" width="40" height="8" fill="#e8006f"/><circle cx="60" cy="50" r="27" fill="' + c[1] + '"/><circle cx="51" cy="41" r="9" fill="#fff" opacity=".35"/><path d="M33 62 q7 8 14 0 q7 8 13 0 q7 8 14 0 q7 8 13 0" fill="' + c[1] + '"/></svg>',
    bowl: c => '<svg viewBox="0 0 120 120"><circle cx="42" cy="56" r="18" fill="' + c[1] + '"/><circle cx="76" cy="54" r="19" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="3"/><circle cx="60" cy="40" r="17" fill="#e8006f"/><circle cx="62" cy="20" r="6" fill="#b3001f"/><path d="M14 66 H106 Q100 104 60 104 Q20 104 14 66Z" fill="#fff" stroke="#223885" stroke-width="3"/><path d="M50 32 q6 10 14 2" stroke="#5a3522" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
    glass: c => '<svg viewBox="0 0 120 120"><path d="M34 22 H86 L80 108 H40Z" fill="' + c[0] + '" stroke="#223885" stroke-width="3"/><path d="M36 48 H84 L80 108 H40Z" fill="' + c[1] + '"/><path d="M34 22 q8 8 17 0 q8 8 17 0 q9 8 18 0" fill="#fff"/><rect x="66" y="2" width="6" height="40" rx="3" fill="#e8006f" transform="rotate(14 69 22)"/><circle cx="52" cy="70" r="5" fill="#fff" opacity=".4"/></svg>',
    falooda: c => '<svg viewBox="0 0 120 120"><path d="M36 30 H84 L78 108 H42Z" fill="#fff" stroke="#223885" stroke-width="3"/><path d="M38 52 H82 L80 72 H40Z" fill="#ffd0e4"/><path d="M40 72 H80 L78 108 H42Z" fill="' + c[1] + '"/><path d="M44 86 q8 -6 16 0 t16 0" stroke="#fff" stroke-width="2.5" fill="none"/><circle cx="60" cy="26" r="17" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="3"/><circle cx="60" cy="8" r="5" fill="#b3001f"/></svg>',
    tub: c => '<svg viewBox="0 0 120 120"><path d="M22 44 H98 L90 104 H30Z" fill="#fff" stroke="#223885" stroke-width="3"/><rect x="26" y="62" width="68" height="18" fill="#223885"/><text x="60" y="76" text-anchor="middle" font-family="Fraunces,serif" font-weight="800" font-size="13" fill="#ffd200">Babulal</text><ellipse cx="60" cy="44" rx="40" ry="10" fill="' + c[1] + '"/><path d="M26 38 q34 -26 68 0" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="3"/></svg>',
    stick: c => '<svg viewBox="0 0 120 120"><rect x="54" y="78" width="12" height="36" rx="5" fill="#d9a35b"/><rect x="38" y="10" width="44" height="76" rx="20" fill="' + c[1] + '"/><rect x="46" y="20" width="8" height="40" rx="4" fill="#fff" opacity=".35"/><path d="M38 40 q22 10 44 0" stroke="' + c[0] + '" stroke-width="5" fill="none"/></svg>',
    cone: c => '<svg viewBox="0 0 120 120"><path d="M36 50 L60 114 L84 50Z" fill="#e0a35a" stroke="#b47128" stroke-width="3"/><path d="M42 62 L78 62 M48 78 L72 78" stroke="#b47128" stroke-width="3"/><circle cx="60" cy="40" r="26" fill="' + c[1] + '"/><circle cx="52" cy="32" r="8" fill="#fff" opacity=".35"/></svg>'
  };

  let photos = {items:{}, categories:{}};
  let current = {outlet:'WARORA', group:'scoops', q:'', data:null, live:false};
  const posUrl = () => String((window.BABULAL_MENU && window.BABULAL_MENU.posUrl) || '').trim();

  function jsonp(url) {
    return new Promise((resolve, reject) => {
      const cb = 'bbMenu' + Math.random().toString(36).slice(2);
      const s = document.createElement('script');
      const t = setTimeout(() => { cleanup(); reject(new Error('timeout')); }, 12000);
      function cleanup() { clearTimeout(t); delete window[cb]; s.remove(); }
      window[cb] = d => { cleanup(); resolve(d); };
      s.onerror = () => { cleanup(); reject(new Error('load')); };
      s.src = url + (url.indexOf('?') >= 0 ? '&' : '?') + 'callback=' + cb;
      document.head.appendChild(s);
    });
  }
  async function loadLive(id) {
    const base = posUrl();
    if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(base)) throw new Error('no feed');
    const url = base + '?menu=' + encodeURIComponent(id) + '&format=json';
    let d;
    try { const r = await fetch(url, {redirect:'follow'}); d = await r.json(); }
    catch (e) { d = await jsonp(url); }
    if (!d || !Array.isArray(d.Categories)) throw new Error((d && d.Error) || 'bad feed');
    store.set('bbMenu:' + id, {at:Date.now(), d:d});
    return d;
  }
  let fallback = null;
  async function loadFallback(id) {
    if (!fallback) { const r = await fetch('assets/menu-fallback.json'); fallback = await r.json(); }
    const key = fallback.outlets[id] ? id : (fallback.same && fallback.same[id]) || 'WARORA';
    return {Categories:fallback.outlets[key].map(c => ({Name:c.Name, Items:c.Items.map(i => ({Name:i.Name, Veg:i.Veg}))}))};
  }
  function status(html, live) { const s = $('#menuStatus'); if (s) { s.innerHTML = '<span class="live-dot"></span> ' + html; s.classList.toggle('live', !!live); } }
  function ago(t) { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.round(m / 60) + ' h ago'; }

  async function setOutlet(id) {
    current.outlet = id;
    $$('#outletTabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.id === id)));
    const name = (OUTLETS.find(o => o.id === id) || {}).name || id;
    const cached = store.get('bbMenu:' + id);
    // show something straight away: the saved menu, or the built-in list, then swap in the live one
    if (cached && cached.d) { current.data = cached.d; current.live = true; status('Menu for ' + esc(name) + ' · updated ' + ago(cached.at) + ' · checking for changes…', true); render(); }
    else { try { current.data = await loadFallback(id); current.live = false; if (current.outlet === id) { status('Menu for ' + esc(name) + ' · checking today\'s list…'); render(); } } catch (e) { status('Loading the ' + esc(name) + ' menu…'); } }
    try {
      const d = await loadLive(id);
      if (current.outlet !== id) return;
      current.data = d; current.live = true;
      status('Live from the ' + esc(name) + ' counter', true);
    } catch (e) {
      if (current.outlet !== id) return;
      if (!current.live || !cached) {
        try { current.data = current.data || await loadFallback(id); } catch (e2) { current.data = {Categories:[]}; }
        current.live = false;
        status('Menu for ' + esc(name));
      }
    }
    render();
  }


  // ---- menu names: shown exactly as the POS names them, with spelling slips tidied and sizes grouped
  const NAME_FIXES = [[/black cuarrant/ig,'Black Currant'],[/buttrscotch|buttersctch|butter scotch/ig,'Butterscotch'],[/banofee alomnd/ig,'Banoffee Almond'],[/kollkata/ig,'Kolkata'],
    [/\bthik\b/ig,'Thick'],[/\bnuty\b/ig,'Nutty'],[/old vanila\b/ig,'Old Vanilla'],[/hazelnut mouse\b/ig,'Hazelnut Mousse'],[/\bsandae\b/ig,'Sundae'],[/\bkeshar\b/ig,'Kesar'],
    [/limata\s*\{lime flavour\}/ig,'Limata (Lime)'],[/\brrr\b/ig,'RRR'],[/choco-\s*nut/ig,'Choco-Nut'],[/choco-almond/ig,'Choco-Almond'],[/goraspakh/ig,'Goras Pak'],[/baklawa/ig,'Baklava'],
    [/dryfruit/ig,'Dry Fruit'],[/pine apple/ig,'Pineapple'],[/icecream/ig,'Ice Cream'],[/\(ice cream\)/ig,'(Ice Cream)'],[/\(b\/c\)/ig,'(B/C)'],[/vanilla\+malai\+lassi/ig,'Vanilla Malai Lassi'],
    [/chocolae/ig,'Chocolate'],[/pancharatna/ig,'Panchratna'],[/\brabadi\b/ig,'Rabdi'],[/sitaphal/ig,'Sitafal'],[/raj bhog/ig,'Rajbhog'],[/milk shake/ig,'Milkshake'],[/cookie & cream/ig,'Cookies & Cream'],
    [/freakshake/ig,'Freak Shake'],[/\bkitkat\b/ig,'KitKat'],[/\bchocobar\b/ig,'Choco Bar'],[/\bchoconut\b/ig,'Choco-Nut'],[/\s{2,}/g,' ']];
  function cleanName(n) { let v = String(n || '').trim(); NAME_FIXES.forEach(f => { v = v.replace(f[0], f[1]); }); return v.replace(/ Ice Cream Ice Cream/i, ' Ice Cream'); }
  function sizeLabel(t) {
    let v = String(t).trim(), inner = (v.match(/\(([^()]*)\)/) || [])[1];
    if (inner && /kg|pav|mini/i.test(inner) && !/^\d+\s*g$/i.test(inner)) v = /kg/i.test(inner) ? inner : v.replace(/\s*\(([^()]*)\)/, ' ($1)');
    v = v.replace(/1000\s*ml/i, '1 litre').replace(/\b1\s*l\b/i, '1 litre').replace(/(\d)\s*ml\b/i, '$1 ml').replace(/(\d)\s*g\b/i, '$1 g').replace(/(\d|½|¾|\/\d)\s*kg\b/i, '$1 kg').replace(/half kg/i, '½ kg').replace(/1\/2/, '½').replace(/3\/4/, '¾');
    return v.replace(/\(1 pav\)/i, '(1 pav)').replace(/\(mini\)/i, '(mini)');
  }
  function splitSize(name) {
    let m = name.match(/^(.*?)\s*\(((\d+\s*(g|kg|ml|l|lit|litre))\b[^()]*(\([^()]*\))?)\)\s*$/i);
    if (m) return [m[1], sizeLabel(m[2])];
    m = name.match(/^(.*?)\s+(half kg)$/i); if (m) return [m[1], '½ kg'];
    m = name.match(/^(.*?)\s+(\d+\s*(ml|l|litre|kg|g))$/i); if (m) return [m[1], sizeLabel(m[2])];
    return [name, ''];
  }
  function prepareCats(cats) {
    const tubCat = cats.find(c => /tub/i.test(c.Name));
    const out = cats.map(c => ({Name:c.Name, Items:[]}));
    cats.forEach((c, ci) => c.Items.forEach(i => {
      const nm = cleanName(i.Name);
      const target = (tubCat && /\btub$/i.test(nm) && !/tub/i.test(c.Name)) ? out[cats.indexOf(tubCat)] : out[ci];
      const [base, size] = splitSize(nm);
      let g = target.Items.find(x => x.Name.toLowerCase() === base.toLowerCase());
      if (!g) { g = {Name:base, Veg:i.Veg, Price:0, Sizes:[]}; target.Items.push(g); }
      if (size || g.Sizes.length || g.Price) g.Sizes.push({Size:size || 'Regular', Price:Number(i.Price || 0)});
      if (!g.Price || (Number(i.Price) && Number(i.Price) < g.Price)) g.Price = Number(i.Price || 0);
      if (!size && g.Sizes.length === 1 && !g._one) { g._one = true; }
    }));
    out.forEach(c => c.Items.forEach(g => { if (g.Sizes.length === 1 && g.Sizes[0].Size === 'Regular') g.Sizes = []; g.Sizes.sort((a, b) => a.Price - b.Price); }));
    return out.filter(c => c.Items.length);
  }
  function visibleCats() {
    const raw = ((current.data && current.data.Categories) || []).filter(c => !/^\s*(packaging|carry ?bag)/i.test(c.Name) && c.Items && c.Items.length)
      .map(c => ({Name:c.Name, Items:c.Items.filter(i => !/^(packaged )?(drinking )?water\b/i.test(String(i.Name)))})).filter(c => c.Items.length);
    return prepareCats(raw);
  }
  function groupOf(cat) { const g = GROUPS.find(x => x.test.test(cat)); return g ? g.key : 'other'; }
  function catPhoto(cat) {
    if (photos.categories[cat]) return 'assets/menu/' + photos.categories[cat];
    const m = CAT_PHOTO.find(p => p[0].test(cat));
    return 'assets/menu/' + (m ? m[1] : 'cat-scoops') + '.webp';
  }
  const CAT_NAMES = [[/^4 lit bulk pack$/i,'Bulk Pack (4 litre)'],[/^500 ml family pack$/i,'Family Packs'],[/^700 ml family pack$/i,'Family Packs (700 ml)'],[/^500 ml tub$/i,'Tubs (500 ml)'],[/^water$/i,'Floats'],[/^bar$/i,'Ice Cream Bars'],[/^double sundae$/i,'Double Sundae Delight']];
  function niceCat(c) { const f = CAT_NAMES.find(x => x[0].test(String(c).trim())); return f ? f[1] : String(c).toLowerCase().replace(/\b\w/g, ch => ch.toUpperCase()).replace(/\bMl\b/g, 'ml').replace(/\bLit\b/g, 'Litre'); }

  function renderGroups() {
    const box = $('#menuGroups');
    const cats = visibleCats();
    const has = {};
    cats.forEach(c => { has[groupOf(c.Name)] = (has[groupOf(c.Name)] || 0) + c.Items.length; });
    const list = GROUPS.filter(g => has[g.key]).concat(has.other ? [{key:'other', name:'More', photo:'cat-scoops'}] : []);
    if (!list.some(g => g.key === current.group) && list[0]) current.group = list[0].key;
    box.innerHTML = list.map(g => '<button role="tab" data-g="' + g.key + '" aria-selected="' + (g.key === current.group && !current.q) + '"><img src="assets/menu/' + g.photo + '.webp" alt="" loading="lazy" width="44" height="44">' + esc(g.name) + ' <small>' + has[g.key] + '</small></button>').join('');
  }
  function render() {
    renderGroups();
    const grid = $('#menuGrid');
    const q = current.q.trim().toLowerCase();
    const cats = visibleCats().map(c => ({Name:c.Name, Items:c.Items.filter(i => !q || (i.Name + ' ' + c.Name).toLowerCase().indexOf(q) >= 0)}))
      .filter(c => c.Items.length && (q || groupOf(c.Name) === current.group));
    if (!cats.length) { grid.innerHTML = '<p class="menu-empty">' + (q ? 'Nothing matches “' + esc(current.q) + '”. Try another word.' : 'The menu will be here shortly.') + '</p>'; return; }
    let n = 0;
    grid.innerHTML = cats.map(c => '<section class="cat"><div class="cat-head"><img class="cat-photo" src="' + esc(catPhoto(c.Name)) + '" alt="" loading="lazy" width="84" height="84"><div><h3>' + esc(niceCat(c.Name)) + '</h3><small>' + c.Items.length + ' item' + (c.Items.length === 1 ? '' : 's') + '</small></div></div>' +
      '<div class="items">' + c.Items.map(i => {
        const col = flavour(i.Name + ' ' + c.Name);
        const photo = photos.items[i.Name];
        const art = photo ? '<img src="assets/menu/' + esc(photo) + '" alt="' + esc(i.Name) + '" loading="lazy">' : ART[artFor(c.Name, i.Name)](col);
        return '<article class="item" style="--i:' + Math.min(n++, 24) + ';--c1:' + col[0] + ';--c2:' + col[1] + '"><div class="item-art">' + art + '</div>' +
          '<div class="item-body"><span class="veg' + (i.Veg === false ? ' non' : '') + '" title="' + (i.Veg === false ? 'Contains egg' : 'Vegetarian') + '"></span><span class="item-name">' + esc(i.Name) + '</span>' +
          '</div>' +
          (i.Sizes.length ? '<div class="sizes">' + i.Sizes.map(z => '<span>' + esc(z.Size) + '</span>').join('') + '</div>' : '') + '</article>';
      }).join('') + '</div></section>').join('');
    $('#menuFoot').textContent = 'Pictures are illustrations unless marked. Ask at the counter for today\'s flavours.';
  }
  function initMenu() {
    const tabs = $('#outletTabs');
    tabs.innerHTML = OUTLETS.map(o => '<button role="tab" data-id="' + o.id + '" aria-selected="false">' + esc(o.name) + '</button>').join('');
    tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setOutlet(b.dataset.id); });
    $('#menuGroups').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; current.group = b.dataset.g; current.q = ''; $('#menuSearch').value = ''; render(); });
    let t;
    $('#menuSearch').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { current.q = e.target.value; render(); }, 150); });
    fetch('assets/menu/photos.json').then(r => r.ok ? r.json() : null).then(p => { if (p) { photos = {items:p.items || {}, categories:p.categories || {}}; if (current.data) render(); } }).catch(() => {});
    setOutlet(store.get('bbOutlet') || 'WARORA');
    tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) store.set('bbOutlet', b.dataset.id); });
  }

  // ------------------------------------------------------------------ reels
  function initReels() {
    const track = $('#reelTrack');
    const alts = ['Babulal Badam Shake and Kesar flavours', 'A guest tasting at Babulal', 'Scooping chocolate chip at the counter', 'Shakes being made', 'Inside Babulal Nagpur', 'A night-time scoop', 'Babulal outlet and guests', 'Chocolate sundae on brownie', 'Babulal special triple scoop'];
    track.innerHTML = alts.map((a, i) => '<div class="reel"><video muted playsinline loop preload="none" data-poster="assets/video/reel-' + (i + 1) + '.jpg" aria-label="' + esc(a) + '"><source src="assets/video/reel-' + (i + 1) + '.mp4" type="video/mp4"></video><button class="sound" aria-label="Turn sound on">🔇</button></div>').join('');
    const vids = $$('video', track);
    const posterVids = $$('video[data-poster]', track);
    if ('IntersectionObserver' in window) { const po = new IntersectionObserver((es, o) => { if (!es.some(e => e.isIntersecting)) return; o.disconnect(); posterVids.forEach(v => { v.poster = v.dataset.poster; }); }, { rootMargin: '700px 0px' }); po.observe(track); }
    else posterVids.forEach(v => { v.poster = v.dataset.poster; });
    if ('IntersectionObserver' in window && !reduced) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        const v = e.target;
        if (e.isIntersecting && e.intersectionRatio > .7) { v.play().then(() => v.parentNode.classList.add('playing')).catch(() => {}); }
        else { v.pause(); v.parentNode.classList.remove('playing'); }
      }), {threshold:[0, .7, 1]});
      vids.forEach(v => io.observe(v));
    }
    track.addEventListener('click', e => {
      const r = e.target.closest('.reel'); if (!r) return;
      const v = $('video', r), b = $('.sound', r);
      vids.forEach(o => { if (o !== v) { o.muted = true; const ob = $('.sound', o.parentNode); ob.textContent = '🔇'; } });
      if (v.paused) v.play().catch(() => {});
      v.muted = !v.muted; b.textContent = v.muted ? '🔇' : '🔊'; b.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off');
    });
    $$('.reel-nav button').forEach(b => b.addEventListener('click', () => track.scrollBy({left:Number(b.dataset.dir) * 300, behavior:'smooth'})));
  }

  // ------------------------------------------------------------------ header, nav, modal
  function initChrome() {
    const top = $('#top');
    const onScroll = () => top.classList.toggle('scrolled', window.scrollY > 30);
    window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
    const burger = $('#burger'), nav = $('#nav');
    burger.addEventListener('click', () => { const open = !nav.classList.contains('open'); nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open)); });
    $$('a', nav).forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }));
    if ('IntersectionObserver' in window) {
      const links = $$('a', nav);
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id)); }), {rootMargin:'-45% 0px -50% 0px'});
      ['story', 'family', 'real', 'menu', 'reels', 'outlets', 'franchise'].forEach(id => { const s = document.getElementById(id); if (s) io.observe(s); });
      const lab = $('.labels');
      if (lab) new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { lab.classList.add('in'); o.disconnect(); } }), {threshold:.4}).observe(lab);
    } else { const lab = $('.labels'); if (lab) lab.classList.add('in'); }
    const modal = $('#franchiseModal');
    $('#franchiseOpen').addEventListener('click', () => {
      const body = $('#franchiseBody');
      if (!body.firstChild) body.innerHTML = '<iframe title="Franchise enquiry form" src="https://docs.google.com/forms/d/e/1FAIpQLSdkGha5ZNhVn7KyvpDvKC_PE4EaGfVmkc4A1ITrQcF7ohdVVg/viewform?embedded=true" loading="lazy">Loading…</iframe>';
      if (modal.showModal) modal.showModal(); else window.open('https://docs.google.com/forms/d/e/1FAIpQLSdkGha5ZNhVn7KyvpDvKC_PE4EaGfVmkc4A1ITrQcF7ohdVVg/viewform', '_blank');
    });
    $('#franchiseClose').addEventListener('click', () => modal.close());
    modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
    // sprinkles
    const sp = $('.sprinkles');
    const cols = ['#e8006f', '#ffd200', '#223885', '#9fc35a', '#ff8fc0', '#6b3c25'];
    let html = '';
    for (let i = 0; i < 34; i++) html += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;--c:' + cols[i % cols.length] + ';--r:' + Math.round(Math.random() * 180) + 'deg;--w:' + (10 + Math.round(Math.random() * 10)) + 'px" data-depth="' + (0.2 + Math.random()).toFixed(2) + '"></i>';
    sp.innerHTML = html;
    const sl = $('.slivers');
    if (sl) { let h = ''; for (let i = 0; i < 24; i++) h += '<i style="left:' + (2 + Math.random() * 96).toFixed(1) + '%;background:' + (i % 3 === 0 ? '#9fc35a' : i % 3 === 1 ? '#f1dfbb' : '#d9a878') + ';animation-duration:' + (10 + Math.random() * 10).toFixed(1) + 's;animation-delay:-' + (Math.random() * 14).toFixed(1) + 's"></i>'; sl.innerHTML = h; }
    // the 3D scenes load only when the story comes near, so the page opens fast
    const fam = document.getElementById('family');
    if (fam && 'IntersectionObserver' in window) {
      const io3 = new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect();
        import('./assets/js/made3d.js?v=1225c').then(m => { setTimeout(() => { try { m.kancha(document.getElementById('kancha3d')); } catch (e) {} setTimeout(() => { try { m.adkitta(document.getElementById('adkitta3d')); } catch (e) {} }, 120); }, 30); }).catch(() => {});
      }, { rootMargin: '450px 0px' });
      io3.observe(fam);
    }
    // gentle 3D tilt on signature cards
    if (!reduced && window.matchMedia('(hover:hover)').matches) $$('.sig').forEach(card => {
      card.addEventListener('mousemove', e => { const r = card.getBoundingClientRect(); const dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5; card.style.transform = 'perspective(700px) rotateY(' + (dx * 10) + 'deg) rotateX(' + (-dy * 10) + 'deg)'; });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  // ------------------------------------------------------------------ animations (GSAP when available)
  function counters() {
    $$('[data-count]').forEach(el => {
      const end = Number(el.dataset.count);
      if (reduced || !window.gsap || end < 1) { el.textContent = String(end); return; }
      const o = {v:el.dataset.plain ? 1900 : 0};
      gsap.to(o, {v:end, duration:1.8, ease:'power2.out', scrollTrigger:{trigger:el, start:'top 90%', once:true}, onUpdate:() => { el.textContent = String(Math.round(o.v)); }});
    });
  }
  function animate() {
    if (reduced || !window.gsap || !window.ScrollTrigger) { counters(); return; }
    gsap.registerPlugin(ScrollTrigger);
    // hero intro
    const tl = gsap.timeline({defaults:{ease:'power3.out'}});
    tl.from('.hero-title .line>span', {yPercent:110, duration:.9, stagger:.12})
      .from('.hero .eyebrow, .hero-lede, .hero-ctas, .fr-pill', {y:24, opacity:0, duration:.7, stagger:.1}, '-=.5')
      .from('.cone-svg .cone', {y:160, opacity:0, duration:.7, ease:'back.out(1.4)'}, .2)
      .from(['.cone-svg .s1', '.cone-svg .s2', '.cone-svg .s3', '.cone-svg .s4'], {y:-420, opacity:0, duration:.75, ease:'bounce.out', stagger:.22}, .45)
      .from('.cone-svg .cherry', {y:-300, scale:.4, opacity:0, duration:.7, ease:'elastic.out(1,.45)'}, '-=.2')
      .from('.cone-svg .drip', {scaleY:0, duration:1.1, ease:'power1.in'}, '-=.1')
      .from('.badge-spin', {scale:0, rotate:-120, duration:.8, ease:'back.out(2)'}, '-=1')
      .from('.sprinkles i', {scale:0, opacity:0, duration:.5, stagger:{each:.02, from:'random'}}, .3);
    gsap.to('.cone-svg .scoop.s4, .cone-svg .cherry', {rotate:3, transformOrigin:'50% 100%', duration:1.6, yoyo:true, repeat:-1, ease:'sine.inOut', delay:3});
    gsap.to('.cone-svg', {yPercent:-12, rotate:-4, ease:'none', scrollTrigger:{trigger:'.hero', start:'top top', end:'bottom top', scrub:true}});
    gsap.to('.hero-year', {xPercent:-18, ease:'none', scrollTrigger:{trigger:'.hero', start:'top top', end:'bottom top', scrub:true}});
    $$('.sprinkles i').forEach(s => gsap.to(s, {y:-160 * Number(s.dataset.depth), ease:'none', scrollTrigger:{trigger:'.hero', start:'top top', end:'bottom top', scrub:true}}));
    const hero = $('.hero');
    hero.addEventListener('mousemove', e => {
      const dx = e.clientX / window.innerWidth - .5, dy = e.clientY / window.innerHeight - .5;
      gsap.to('.sprinkles', {x:dx * 30, y:dy * 20, duration:.8, overwrite:'auto'});
      gsap.to('.hero-art', {x:dx * -16, y:dy * -10, duration:.8, overwrite:'auto'});
    });
    // marquee speeds up with scrolling
    const mq = $('.marquee-track');
    if (mq && mq.getAnimations) {
      const a = mq.getAnimations()[0];
      if (a) ScrollTrigger.create({onUpdate:self => { a.playbackRate = 1 + Math.min(6, Math.abs(self.getVelocity()) / 400); gsap.delayedCall(.3, () => { a.playbackRate = 1; }); }});
    }
    counters();
    gsap.from('.stat', {y:40, opacity:0, duration:.7, stagger:.08, scrollTrigger:{trigger:'.stats', start:'top 85%'}});
    // the newspaper spins in, like an old film headline
    gsap.fromTo('.paper', {rotate:-540, scale:.18, opacity:0}, {rotate:0, scale:1, opacity:1, ease:'power2.out', scrollTrigger:{trigger:'.paper', start:'top 95%', end:'top 25%', scrub:.6}});
    gsap.from('.story-intro h2', {y:60, opacity:0, duration:.9, scrollTrigger:{trigger:'.story', start:'top 75%'}});
    // made by hand: words rise, the two story cards swing up in 3D, the people pop in, "thank you" is written out
    const mh = $('.made h2');
    if (mh && !mh.dataset.split) {
      mh.dataset.split = '1';
      mh.innerHTML = mh.innerHTML.split(/(<em>.*?<\/em>|\s+)/).map(p => !p.trim() ? p : '<span class="w"><span>' + p + '</span></span>').join('');
    }
    gsap.from('.made h2 .w > span', {yPercent:110, rotate:4, duration:.9, stagger:.07, ease:'power4.out', scrollTrigger:{trigger:'.made', start:'top 75%'}});
    gsap.from('.made .eyebrow, .made .lede', {y:30, opacity:0, duration:.8, stagger:.12, scrollTrigger:{trigger:'.made', start:'top 70%'}});
    gsap.utils.toArray('.story-card').forEach((card, i) => {
      gsap.from(card, {rotateX:28, rotateY:i ? -10 : 10, y:140, opacity:0, transformPerspective:1100, transformOrigin:'50% 100%', duration:1.2, ease:'power3.out', scrollTrigger:{trigger:'.duo', start:'top 82%'}, delay:i * .18});
      gsap.from(card.querySelectorAll('.txt > *'), {y:26, opacity:0, duration:.7, stagger:.1, scrollTrigger:{trigger:card, start:'top 65%'}});
      gsap.to(card.querySelector('.txt'), {y:-24, ease:'none', scrollTrigger:{trigger:card, start:'top bottom', end:'bottom top', scrub:true}});
      const st = card.querySelector('.stage');
      if (st) gsap.from(st, {scale:1.12, opacity:0, duration:1.4, ease:'power2.out', scrollTrigger:{trigger:card, start:'top 75%'}});
    });
    gsap.from('.women', {y:80, opacity:0, duration:1, ease:'power3.out', scrollTrigger:{trigger:'.women', start:'top 85%'}});
    gsap.fromTo('.women .person', {scale:0, rotate:() => gsap.utils.random(-25, 25), opacity:0}, {scale:1, rotate:0, opacity:1, duration:.7, stagger:.08, ease:'back.out(2)', clearProps:'transform,scale,rotate', scrollTrigger:{trigger:'.women', start:'top 70%'}});
    gsap.fromTo('.thanks', {clipPath:'inset(0 100% 0 0)'}, {clipPath:'inset(0 0% 0 0)', duration:1.8, ease:'power1.inOut', scrollTrigger:{trigger:'.thanks', start:'top 90%'}});
    gsap.from('.tree .family-card', {y:60, opacity:0, duration:.7, stagger:.15, ease:'back.out(1.3)', scrollTrigger:{trigger:'.tree', start:'top 80%'}});
    // timeline: all milestones visible; a line draws across and the cards pop in one after another
    gsap.from('.timeline', {'--draw':0, duration:1.4, ease:'power2.out', scrollTrigger:{trigger:'.timeline-wrap', start:'top 80%'}});
    gsap.from('.tl-card', {y:60, opacity:0, duration:.7, stagger:.18, ease:'back.out(1.4)', scrollTrigger:{trigger:'.timeline-wrap', start:'top 85%'}});
    gsap.from('.label-card.plain', {x:-80, rotate:-12, opacity:0, duration:.9, scrollTrigger:{trigger:'.labels', start:'top 80%'}});
    gsap.from('.label-card.babulal', {x:80, rotate:12, opacity:0, duration:.9, delay:.15, scrollTrigger:{trigger:'.labels', start:'top 80%'}});
    gsap.from('.real-copy > *', {y:30, opacity:0, duration:.6, stagger:.08, scrollTrigger:{trigger:'.real', start:'top 75%'}});
    gsap.from('.sig', {y:70, opacity:0, rotate:() => gsap.utils.random(-6, 6), duration:.8, stagger:.08, ease:'back.out(1.4)', scrollTrigger:{trigger:'.sig-grid', start:'top 85%'}});
    $$('.section-head h2').forEach(h => gsap.from(h, {y:40, opacity:0, duration:.8, scrollTrigger:{trigger:h, start:'top 88%'}}));
    gsap.from('.reel', {y:80, opacity:0, rotate:() => gsap.utils.random(-8, 8), duration:.8, stagger:.06, ease:'back.out(1.3)', scrollTrigger:{trigger:'.reel-track', start:'top 85%'}});
    gsap.from('.review', {y:50, opacity:0, duration:.7, stagger:.1, scrollTrigger:{trigger:'.review-row', start:'top 85%'}});
    gsap.from('.trail .pin', {y:-80, opacity:0, duration:.7, stagger:.1, ease:'bounce.out', scrollTrigger:{trigger:'.trail', start:'top 80%'}});
    gsap.from('.trail .road', {strokeDashoffset:300, opacity:0, duration:1.4, stagger:.1, scrollTrigger:{trigger:'.trail', start:'top 80%'}});
    gsap.from('.outlet', {y:40, opacity:0, duration:.6, stagger:.06, scrollTrigger:{trigger:'.outlet-grid', start:'top 85%'}});
    gsap.from('.fr-steps li', {x:60, opacity:0, duration:.7, stagger:.12, scrollTrigger:{trigger:'.fr-steps', start:'top 80%'}});
    gsap.from('.fr-points li', {y:20, opacity:0, duration:.5, stagger:.08, scrollTrigger:{trigger:'.fr-points', start:'top 85%'}});
    gsap.to('.foot-big', {backgroundSize:'100% 100%', ease:'none', scrollTrigger:{trigger:'.foot', start:'top 90%', end:'top 30%', scrub:true}});
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  // A computer usually cannot dial a tel: link, so there the Call buttons show the number to copy instead.
  function initCall() {
    const canDial = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && window.matchMedia('(pointer:coarse)').matches);
    if (canDial) return;
    const box = document.createElement('div');
    box.className = 'call-pop'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-live', 'polite'); box.hidden = true;
    document.body.appendChild(box);
    let t;
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="tel:"]');
      if (!a) return;
      e.preventDefault();
      const num = a.getAttribute('href').replace('tel:', '');
      const nice = num.replace(/^\+91/, '').replace(/(\d{5})(\d{5})/, '$1 $2');
      box.innerHTML = '<b>Call us on</b><span class="num">+91 ' + esc(nice) + '</span><div><button type="button" class="btn btn-pink" data-copy="' + esc(num) + '">Copy number</button><a class="btn btn-ghost" href="https://wa.me/' + esc(num.replace('+', '')) + '" target="_blank" rel="noopener">WhatsApp</a><button type="button" class="round" data-close aria-label="Close">✕</button></div><small>On a phone, this button rings the number straight away.</small>';
      box.hidden = false; clearTimeout(t); t = setTimeout(() => { box.hidden = true; }, 15000);
    });
    box.addEventListener('click', e => {
      if (e.target.closest('[data-close]')) { box.hidden = true; return; }
      const c = e.target.closest('[data-copy]');
      if (c) { const v = c.dataset.copy; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => { c.textContent = 'Copied ✓'; }).catch(() => { c.textContent = v; }); }
    });
  }

  function start() {
    initCall();
    initChrome();
    renderOutlets();
    initMenu();
    initReels();
    animate();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
