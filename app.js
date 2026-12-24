(() => {
  'use strict';

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const icons = {
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    bag: '<path d="M5 7.5h14l1 13H4l1-13Z"/><path d="M8.5 8V6a3.5 3.5 0 0 1 7 0v2"/>',
    heart: '<path d="M20.8 4.7a5.2 5.2 0 0 0-7.4 0L12 6.1l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4L12 21l8.8-8.9a5.2 5.2 0 0 0 0-7.4Z"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    sprout: '<path d="M6 21 17 5M11 14C2 15 3 6 3 6s9-1 8 8ZM15 9c-3-7 5-8 5-8s3 7-5 8ZM12 14c7-5 11 2 11 2s-8 5-11-2Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v2M12 21v2M1 12h2M21 12h2M4.2 4.2l1.4 1.4m12.8 12.8 1.4 1.4M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/>',
    drop: '<path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z"/><path d="M8 15a4 4 0 0 0 4 4"/>',
    package: '<path d="m12 2 9 5-9 5-9-5 9-5ZM3 7v10l9 5 9-5V7M12 12v10M7.5 4.5l9 5V14"/>'
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ''}</svg>`;
  function hydrateIcons(parent = document) { $$('[data-icon]', parent).forEach(el => { el.innerHTML = icon(el.dataset.icon); }); }
  const freeFrom = 300;
  const deliveryFee = 30;
  const amount = new Intl.NumberFormat('fr-MA', {maximumFractionDigits: 2});
  const money = value => amount.format(value) + ' DH';
  $$('[data-threshold]').forEach(el => el.textContent = money(freeFrom));
  const products = [
    { id: 'everyday', name: 'La Douce', type: 'HUILE D’OLIVE VIERGE EXTRA', category: 'oil', price: 85, size: '500 ml', tag: 'FRUITÉ DOUX', tone: 'dark', description: 'Douce et fruitée, idéale pour la cuisson.', details: 'Une huile ronde et délicate, à déguster sur du pain frais ou à utiliser pour faire revenir les légumes d’un tajine. Sa douceur laisse toute leur place aux épices.', notes: ['Douce', 'Fruitée', 'Cuisson'] },
    { id: 'early-harvest', name: 'L’Intense', type: 'HUILE D’OLIVE VIERGE EXTRA', category: 'oil', price: 110, size: '500 ml', tag: 'RÉCOLTE PRÉCOCE', tone: 'light', description: 'Des notes végétales et une finale poivrée.', details: 'Une huile de récolte précoce aux arômes d’herbe fraîche. Un filet au moment de servir relève les salades de tomates, les soupes et les légumes grillés.', notes: ['Poivrée', 'Fruitée', 'Assaisonnement'] },
    { id: 'table-duo', name: 'Coffret Duo', type: 'COFFRET D’HUILES D’OLIVE', category: 'gift', price: 180, size: '2 × 500 ml / Coffret cadeau', tag: 'À OFFRIR', tone: 'duo', description: 'La Douce et L’Intense réunies en coffret.', details: 'Deux bouteilles de 500 ml pour comparer les saveurs de nos huiles. Le coffret réunit La Douce pour la cuisine du quotidien et L’Intense pour la touche finale.', notes: ['Deux huiles', 'Coffret cadeau', 'Dégustation'] },
    { id: 'olive-spoon', name: 'Cuillère', type: 'ACCESSOIRE DE CUISINE', category: 'pantry', price: 45, size: '25 cm / Bois d’olivier', tag: 'BOIS D’OLIVIER', tone: 'spoon', description: 'Une cuillère en bois d’olivier pour le service.', details: 'Une cuillère en bois d’olivier pour remuer les sauces et servir les plats. Les veines du bois varient d’une pièce à l’autre. Lavez-la à la main et séchez-la après usage.', notes: ['Bois d’olivier', 'Lavage à la main'] }
  ];
  const byId = id => products.find(product => product.id === id);
  const maxQuantity = 20;
  const storageKey = 'zitounia-ma-v1';
  let state = { cart: {}, favorites: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (saved && typeof saved === 'object') {
      products.forEach(product => {
        const quantity = saved.cart?.[product.id];
        if (Number.isInteger(quantity) && quantity > 0) state.cart[product.id] = Math.min(maxQuantity, quantity);
      });
      if (Array.isArray(saved.favorites)) state.favorites = [...new Set(saved.favorites.filter(id => byId(id)))];
    }
  } catch { /* The app also works when browser storage is unavailable. */ }
  let activeFilter = 'all';
  let sort = 'featured';
  let toastTimer;
  let lastCartFocus;
  const totalQuantity = () => Object.values(state.cart).reduce((sum, quantity) => sum + quantity, 0);
  const subtotal = () => products.reduce((sum, product) => sum + product.price * (state.cart[product.id] || 0), 0);
  const shipping = () => subtotal() >= freeFrom || subtotal() === 0 ? 0 : deliveryFee;
  function persist() { try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* Storage is optional. */ } }
  function toast(message) {
    clearTimeout(toastTimer);
    const container = $('dialog[open]') || document.body;
    const notice = $('#toast');
    if (notice.parentElement !== container) container.append(notice);
    notice.textContent = message;
    $('#toast').classList.add('visible');
    toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 2800);
  }

  let graphicId = 0;
  function bottle(tone, transform = '') {
    const id = `bottle-${++graphicId}`;
    const light = tone === 'light';
    const main = light ? '#99a15d' : '#34452b';
    const edge = light ? '#65773a' : '#1d2e1b';
    const label = light ? '#e9e7c9' : '#eeebd8';
    return `<g transform="${transform}"><defs><linearGradient id="${id}" x1="0" x2="1"><stop stop-color="${edge}"/><stop offset=".18" stop-color="${main}"/><stop offset=".4" stop-color="${light ? '#aab36c' : '#536344'}"/><stop offset=".7" stop-color="${main}"/><stop offset="1" stop-color="${edge}"/></linearGradient><linearGradient id="${id}-cap"><stop stop-color="#b3a37a"/><stop offset=".28" stop-color="#e6d9ad"/><stop offset=".65" stop-color="#cebc8c"/><stop offset="1" stop-color="#9f8c62"/></linearGradient></defs><ellipse cx="60" cy="304" rx="57" ry="9" fill="#34321f" opacity=".12"/><path d="M44 37h32v38c0 13 21 19 24 38l9 168q1 18-19 19H30q-20-1-19-19l9-168c3-19 24-25 24-38Z" fill="url(#${id})"/><path d="m31 115-8 159q0 12 7 14" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="4"/><path d="m94 120 7 158" fill="none" stroke="#0c1b0d" stroke-opacity=".3" stroke-width="2"/><rect x="39" y="0" width="42" height="44" rx="3" fill="url(#${id}-cap)"/><path d="M40 35h40M40 38h40M40 41h40" stroke="#7b6a49" opacity=".45" stroke-width=".6"/><path d="M44 3v28m4-28v28m4-28v28m4-28v28m4-28v28m4-28v28m4-28v28m4-28v28m4-28v28" stroke="#fff" opacity=".15" stroke-width=".7"/><rect x="16" y="137" width="88" height="116" rx=".5" fill="${label}"/><rect x="21" y="142" width="78" height="106" rx=".5" fill="none" stroke="#a5a582" stroke-width=".35"/><path d="m55 168 11-17m-8 13c-8 1-8-7-8-7s9-2 8 7m5-6c-2-7 5-8 5-8s3 7-5 8m-3 5c7-4 10 3 10 3s-7 4-10-3" fill="#788058" stroke="none"/><text x="60" y="187" text-anchor="middle" font-family="Georgia,serif" font-size="19" letter-spacing="-1" fill="#34412c">Zitounia</text><text x="60" y="200" text-anchor="middle" font-family="Arial,sans-serif" font-size="4.3" letter-spacing="1.3" fill="#66704c">HUILES DU MAROC</text><path d="M34 210h52" stroke="#9ca17e" stroke-width=".4"/><text x="60" y="224" text-anchor="middle" font-family="Georgia,serif" font-size="9" fill="#455135">${light ? 'L’Intense' : 'La Douce'}</text><text x="60" y="234" text-anchor="middle" font-family="Arial,sans-serif" font-size="4.3" letter-spacing=".7" fill="#788060">HUILE VIERGE EXTRA</text><text x="60" y="245" text-anchor="middle" font-family="Arial,sans-serif" font-size="4.5" fill="#788060">500 ml · EXTRACTION À FROID</text><path d="M24 285q35 7 71 0" fill="none" stroke="#a6ae6d" stroke-opacity=".15" stroke-width="2"/></g>`;
  }
  function oliveBranch(transform = '') {
    return `<g transform="${transform}"><path d="M0 0C-20 50-59 110-123 163" fill="none" stroke="#797955" stroke-width="2.5"/><g fill="#7b8260"><ellipse cx="-18" cy="27" rx="10" ry="29" transform="rotate(-26 -18 27)"/><ellipse cx="-38" cy="63" rx="11" ry="31" transform="rotate(48 -38 63)"/><ellipse cx="-47" cy="81" rx="10" ry="29" transform="rotate(-32 -47 81)"/><ellipse cx="-78" cy="113" rx="9" ry="28" transform="rotate(43 -78 113)"/><ellipse cx="-89" cy="133" rx="10" ry="28" transform="rotate(-40 -89 133)"/><ellipse cx="-117" cy="155" rx="8" ry="23" transform="rotate(42 -117 155)"/></g><g fill="#adb08d" opacity=".7"><ellipse cx="-11" cy="47" rx="6" ry="24" transform="rotate(42 -11 47)"/><ellipse cx="-63" cy="98" rx="7" ry="23" transform="rotate(44 -63 98)"/></g><g fill="#4d5b37"><ellipse cx="-32" cy="88" rx="7" ry="10" transform="rotate(25 -32 88)"/><ellipse cx="-71" cy="132" rx="7" ry="10" transform="rotate(25 -71 132)"/><ellipse cx="-102" cy="145" rx="6" ry="9"/></g></g>`;
  }
  function productArt(product) {
    let drawing;
    if (product.tone === 'duo') {
      drawing = `<defs><linearGradient id="box-${++graphicId}"><stop stop-color="#c6b792"/><stop offset="1" stop-color="#e2d6b4"/></linearGradient></defs><path d="m48 95 168-20 39 27-167 22Z" fill="#cabc97"/><path d="m48 95 40 29v168l-40-31Z" fill="#a99b78"/><path d="m88 124 167-22v167L88 292Z" fill="#d7c9a8"/><path d="m94 130 154-20v151L94 282Z" fill="#e7dcc0"/><path d="m101 132 140-17v138l-140 24Z" fill="#b5ab8b"/>${bottle('dark', 'translate(90 59) scale(.64)')}${bottle('light', 'translate(165 66) scale(.64)')}<path d="m88 254 167-22v37L88 292Z" fill="#d9cbaa"/><text x="172" y="265" transform="rotate(-7 172 265)" text-anchor="middle" font-family="Georgia,serif" font-size="14" fill="#536044">Zitounia</text>`;
    } else if (product.tone === 'spoon') {
      const id = `wood-${++graphicId}`;
      drawing = `<defs><linearGradient id="${id}"><stop stop-color="#a37e47"/><stop offset=".25" stop-color="#d2b079"/><stop offset=".6" stop-color="#c29a62"/><stop offset="1" stop-color="#aa814d"/></linearGradient></defs><ellipse cx="157" cy="290" rx="75" ry="12" fill="#5f563b" opacity=".08"/><g transform="rotate(24 150 175)"><path d="M144 160c-18-5-30-26-30-56 0-35 17-57 36-57s36 22 36 57c0 30-12 51-30 56l4 131q0 10-10 10t-10-10Z" fill="url(#${id})"/><ellipse cx="150" cy="106" rx="26" ry="47" fill="#ad854f"/><ellipse cx="150" cy="105" rx="23" ry="42" fill="#c4a16b"/><path d="M146 66c-22 37-19 66 1 75m5-77c-10 32-14 52 4 76m-3 25-4 120m7-120-4 120" fill="none" stroke="#8f6c3f" stroke-opacity=".35" stroke-width="1.5"/><path d="M159 73c-6 29-6 44 4 60m-27-47c-6 21-3 35 3 43" fill="none" stroke="#e5c494" stroke-width="2"/><circle cx="150" cy="285" r="3" fill="#87653a"/></g>${oliveBranch('translate(294 270) scale(.42) rotate(-13)')}`;
    } else {
      drawing = bottle(product.tone, 'translate(96 31) scale(.9)');
    }
    return `<svg viewBox="0 0 300 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${product.name}"><defs><radialGradient id="glow-${++graphicId}"><stop stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><ellipse cx="150" cy="175" rx="150" ry="190" fill="url(#glow-${graphicId})"/>${drawing}</svg>`;
  }
  $('#hero-art').innerHTML = `<svg viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="hero-bg" x2=".9" y2="1"><stop stop-color="#eee9db"/><stop offset=".6" stop-color="#ded6c2"/><stop offset="1" stop-color="#eae5d7"/></linearGradient><linearGradient id="stone" x2=".2" y2="1"><stop stop-color="#e7dfcc"/><stop offset="1" stop-color="#bfb59b"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".065"/></feComponentTransfer><feBlend in="SourceGraphic" mode="multiply"/></filter><filter id="soft"><feGaussianBlur stdDeviation="12"/></filter></defs><path fill="url(#hero-bg)" d="M0 0h600v600H0z"/><path d="M-100 80 310 0 660 600H300Z" fill="#fffbed" opacity=".22"/><path d="M240 0h65L600 540v60Z" fill="#fff" opacity=".13"/><g filter="url(#soft)" opacity=".1" transform="translate(650 50) rotate(25)">${oliveBranch('scale(2.8)')}</g><path d="M0 480q100-38 218 38l40 82H0Z" fill="#f2ede0"/><path d="M0 515q115-13 197 85M42 493q105 6 171 107M0 547q94-10 133 53" fill="none" stroke="#d2cab6" stroke-width="3" opacity=".45"/><path d="M189 487h355v113H189Z" fill="url(#stone)"/><ellipse cx="367" cy="487" rx="178" ry="35" fill="#e9e1cf"/><ellipse cx="361" cy="480" rx="125" ry="16" fill="#8c8164" opacity=".16" filter="url(#soft)"/>${bottle('light', 'translate(216 158) rotate(-12 60 160) scale(1.01)')}${bottle('dark', 'translate(336 158) rotate(7 60 160) scale(1.07)')}${oliveBranch('translate(613 50) scale(1.27) rotate(-15)')}<g transform="translate(99 220) rotate(-12)" fill="#66704b"><path d="M-32 0h64M0-32v64M-22-22l44 44m0-44-44 44" stroke="#8d9473" stroke-width=".8"/><circle r="18" fill="#e9e4d4"/><text y="-2" text-anchor="middle" font-family="Georgia,serif" font-size="11" font-style="italic">soleil</text><text y="12" text-anchor="middle" font-family="Georgia,serif" font-size="11" font-style="italic">du Maroc</text></g><path d="M0 0h600v600H0z" fill="transparent" filter="url(#grain)" opacity=".55"/></svg>`;

  function tree(x, y, scale) {
    return `<g transform="translate(${x} ${y}) scale(${scale})"><ellipse cx="2" cy="8" rx="43" ry="8" fill="#5b623c" opacity=".12"/><path d="M-3 0 0-55l-12-17m12 32 16-29" stroke="#766c4b" stroke-width="7" fill="none"/><path d="M-40-61c-18-29 5-46 23-38 9-27 38-23 42-5 33-8 49 15 34 31 13 21-12 35-31 25-10 17-34 13-42 0-18 13-37 4-26-13Z" fill="#7c845a"/><path d="M-34-78c-2-16 14-21 25-15 12-22 34-14 37 0 16-5 29 3 28 14-22-1-31 13-47 7-15-5-25 4-43-6Z" fill="#949a71"/></g>`;
  }
  $('#story-art').innerHTML = `<svg viewBox="0 0 650 460" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#e5e4cf"/><stop offset="1" stop-color="#f1e6c9"/></linearGradient></defs><path d="M0 0h650v460H0Z" fill="url(#sky)"/><circle cx="470" cy="104" r="42" fill="#efe4ba"/><path d="M0 242Q90 141 222 219T650 185V460H0Z" fill="#b1b291"/><path d="M0 276q180-105 345 5t305-29v208H0Z" fill="#939e76"/><path d="M0 341q160-79 315-12t335-25v156H0Z" fill="#b6b38a"/><path d="M0 428q188-125 344-66t306 11v87H0Z" fill="#87946a"/><path d="M337 460q-120-79-85-112t103-57" fill="none" stroke="#d8c8a0" stroke-width="31" opacity=".8"/>${tree(94, 274, .57)}${tree(187, 282, .5)}${tree(298, 264, .43)}${tree(422, 296, .53)}${tree(554, 282, .5)}${tree(48, 367, .8)}${tree(158, 388, .9)}${tree(404, 389, .86)}${tree(554, 402, 1.02)}<path d="M0 452q62-26 123-11m328-3q97-11 199 9" fill="none" stroke="#c6c39d" stroke-width="2"/>${oliveBranch('translate(30 5) scale(1.9) rotate(-85)')}<text x="35" y="432" font-family="Arial,sans-serif" font-size="8" letter-spacing="2" fill="#f9f5e5">AU CŒUR DES OLIVERAIES</text></svg>`;

  function renderProducts() {
    const visible = products.filter(product => {
      if (activeFilter === 'favorites') return state.favorites.includes(product.id);
      return activeFilter === 'all' || product.category === activeFilter;
    });
    if (sort === 'low') visible.sort((a, b) => a.price - b.price);
    if (sort === 'high') visible.sort((a, b) => b.price - a.price);
    if (sort === 'name') visible.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    $('#catalog-count').textContent = products.length;
    $('#catalog-status').textContent = visible.length + (visible.length === 1 ? ' produit' : ' produits');
    if (!visible.length) {
      $('#product-grid').innerHTML = '<p class="empty-favorites">Aucun favori. Cliquez sur le cœur d’un produit pour le retrouver ici.</p>';
      return;
    }
    $('#product-grid').innerHTML = visible.map((product, index) => `<article class="product-card" style="animation-delay:${index * 35}ms"><div class="product-visual"><a href="#product-${product.id}" data-product="${product.id}" aria-label="Voir la fiche de ${product.name}">${productArt(product)}</a><span class="product-tag ${index === 0 ? 'green' : ''}">${product.tag}</span><button class="icon-button wishlist ${state.favorites.includes(product.id) ? 'saved' : ''}" data-favorite="${product.id}" aria-label="${state.favorites.includes(product.id) ? 'Retirer des favoris ·' : 'Ajouter aux favoris ·'} ${product.name}" aria-pressed="${state.favorites.includes(product.id)}">${icon('heart')}</button></div><p class="product-type">${product.type}</p><div class="product-title-row"><h3><a href="#product-${product.id}" data-product="${product.id}">${product.name}</a></h3><span class="product-price">${money(product.price)}</span></div><p class="product-description">${product.description}</p><div class="product-bottom"><span class="product-size">${product.size.split(' / ')[0]}</span><button class="add-button" data-add="${product.id}" aria-label="Ajouter au panier · ${product.name}">Ajouter au panier <span aria-hidden="true">+</span></button></div></article>`).join('');
  }
  function setQuantity(id, quantity) {
    if (!byId(id) || !Number.isInteger(quantity)) return;
    if (quantity <= 0) delete state.cart[id];
    else state.cart[id] = Math.min(maxQuantity, quantity);
    persist();
    renderCart();
  }
  function addToCart(id) {
    if (!byId(id)) return;
    if ((state.cart[id] || 0) >= maxQuantity) { toast('Limite de ' + maxQuantity + ' unités par article.'); return; }
    setQuantity(id, (state.cart[id] || 0) + 1);
    toast(`Dans votre panier · ${byId(id).name}`);
  }
  function renderCart() {
    const count = totalQuantity();
    $('#bag-count').textContent = count;
    $('#drawer-count').textContent = count;
    $('#cart-toggle').setAttribute('aria-label', `Ouvrir le panier, ${count} ${count === 1 ? 'article' : 'articles'}`);
    $('#shipping-progress').hidden = count === 0;
    const remaining = Math.max(0, freeFrom - subtotal());
    $('#shipping-progress').innerHTML = `${remaining ? `Encore ${money(remaining)} pour profiter de la livraison offerte.` : 'Vous bénéficiez de la livraison offerte.'}<div class="progress-track"><div style="width:${Math.min(100, subtotal() / freeFrom * 100)}%"></div></div>`;
    if (!count) {
      $('#cart-items').innerHTML = `<div class="empty-cart">${icon('bag')}<h3>Votre panier est vide.</h3><p>Découvrez nos huiles et nos coffrets.</p><button class="button primary" id="empty-continue">Voir la boutique ↗</button></div>`;
      $('#cart-summary').replaceChildren();
      $('#cart-summary').hidden = true;
      return;
    }
    $('#cart-summary').hidden = false;
    $('#cart-items').innerHTML = products.filter(product => state.cart[product.id]).map(product => `<article class="cart-item"><div class="cart-item-art">${productArt(product)}</div><div><h3>${product.name}</h3><p>${product.size}</p><div class="cart-item-meta"><div class="quantity" role="group" aria-label="Quantité de ${product.name}"><button data-quantity="${product.id}" data-change="-1" aria-label="Réduire la quantité de ${product.name}">−</button><span aria-live="polite">${state.cart[product.id]}</span><button data-quantity="${product.id}" data-change="1" ${state.cart[product.id] >= maxQuantity ? 'disabled' : ''} aria-label="Augmenter la quantité de ${product.name}">+</button></div><button class="remove-item" data-remove="${product.id}" aria-label="Retirer ${product.name}">Retirer</button><span class="item-price">${money(product.price * state.cart[product.id])}</span></div></div></article>`).join('');
    $('#cart-summary').innerHTML = `<div class="total-row"><span>Sous-total</span><strong>${money(subtotal())}</strong></div><div class="total-row"><span>Livraison</span><span>${shipping() ? money(shipping()) : 'Offerte'}</span></div><div class="total-row grand-total"><span>Total</span><span>${money(subtotal() + shipping())}</span></div><p>Prix indicatifs en dirhams marocains.</p><button class="button primary full-width" id="checkout-button">Passer commande <span aria-hidden="true">↗</span></button><p style="text-align:center;margin-bottom:0">Démonstration · Aucun paiement requis</p>`;
  }
  function openCart() {
    lastCartFocus = document.activeElement;
    $$('header, nav, main, footer, .skip-link').forEach(el => { el.inert = true; });
    $('#overlay').hidden = false;
    $('#cart-drawer').hidden = false;
    document.body.classList.add('locked');
    $('#cart-close').focus();
  }
  function closeCart(restoreFocus = true) {
    $$('header, nav, main, footer, .skip-link').forEach(el => { el.inert = false; });
    $('#overlay').hidden = true;
    $('#cart-drawer').hidden = true;
    document.body.classList.remove('locked');
    if (restoreFocus && lastCartFocus) lastCartFocus.focus({ preventScroll: true });
  }
  function openDialog(dialog) {
    if (!$('#cart-drawer').hidden) closeCart(false);
    document.body.append($('#toast'));
    $('#toast').classList.remove('visible');
    dialog.showModal();
    document.body.classList.add('locked');
  }
  function cleanUpDialog(dialog) {
    if (dialog.open) return;
    if (dialog.contains($('#toast'))) {
      $('#toast').classList.remove('visible');
      document.body.append($('#toast'));
    }
    if (!document.querySelector('dialog[open]') && $('#cart-drawer').hidden) document.body.classList.remove('locked');
    if (dialog.id === 'checkout-dialog') {
      dialog.innerHTML = '';
      $('#cart-toggle').focus({ preventScroll: true });
    }
  }
  function closeDialog(dialog) {
    dialog.close();
    cleanUpDialog(dialog);
  }
  $$('dialog').forEach(dialog => {
    dialog.addEventListener('close', () => cleanUpDialog(dialog));
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeDialog(dialog);
    });
  });
  function openProduct(id) {
    const product = byId(id);
    if (!product) return;
    if ($('#search-dialog').open) closeDialog($('#search-dialog'));
    $('#product-dialog').innerHTML = `<button class="icon-button" data-close aria-label="Fermer la fiche produit">${icon('close')}</button><div class="product-detail"><div class="detail-art">${productArt(product)}</div><div class="detail-copy"><div class="eyebrow">${product.type}</div><h2>${product.name}</h2><p>${product.details}</p><div class="detail-notes">${product.notes.map(note => `<span>${note}</span>`).join('')}</div><p class="detail-price">${money(product.price)}</p><div class="detail-size">${product.size}</div><button class="button primary full-width" data-add="${product.id}">Ajouter au panier <span aria-hidden="true">+</span></button><p>Livraison offerte dès ${money(freeFrom)}.</p></div></div>`;
    openDialog($('#product-dialog'));
  }
  function renderSearch() {
    const normalize = text => text.toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, ' ');
    const query = normalize($('#search-input').value.trim());
    const words = query.split(/\s+/).filter(Boolean);
    const matches = products.filter(product => {
      const fields = [product.name, product.type, product.tag, product.size, product.description, ...product.notes];
      const text = normalize(fields.join(' '));
      return words.every(word => text.includes(word));
    });
    $('#search-results').innerHTML = matches.length ? `${query ? `<p>${matches.length} ${matches.length === 1 ? 'résultat' : 'résultats'}</p>` : '<p>Notre sélection</p>'}${matches.map(product => `<article class="search-result"><a href="#product-${product.id}" data-product="${product.id}" class="search-result-art" aria-label="Voir la fiche de ${product.name}">${productArt(product)}</a><div><h3><a href="#product-${product.id}" data-product="${product.id}">${product.name}</a></h3><p>${money(product.price)} · ${product.size.split(' / ')[0]}</p></div><button class="icon-button" data-add="${product.id}" aria-label="Ajouter au panier · ${product.name}">+</button></article>`).join('')}` : '<p>Aucun résultat. Essayez « huile », « coffret » ou « cuillère ».</p>';
  }
  function orderLines() {
    return products.filter(product => state.cart[product.id]).map(product => {
      const qty = state.cart[product.id];
      return '<div class="total-row"><span>' + qty + ' × ' + product.name +
        '</span><span>' + money(product.price * qty) + '</span></div>';
    }).join('');
  }
  function checkout() {
    if (!totalQuantity()) return;
    $('#checkout-dialog').innerHTML = `<div class="dialog-heading"><h2 id="checkout-title">Votre <em>commande</em></h2><button class="icon-button" data-close aria-label="Fermer la commande">${icon('close')}</button></div><p class="checkout-note">Démonstration · Utilisez des coordonnées fictives. Aucune commande ne sera envoyée et aucun paiement ne sera prélevé.</p><form class="checkout-form" id="checkout-form"><label class="field wide">Adresse e-mail<input type="email" name="email" autocomplete="email" placeholder="exemple@example.com" required maxlength="120"></label><label class="field">Prénom<input name="firstName" autocomplete="given-name" placeholder="Salma" required maxlength="60" pattern=".*\\S.*"></label><label class="field">Nom<input name="lastName" autocomplete="family-name" placeholder="Bennani" required maxlength="60" pattern=".*\\S.*"></label><label class="field wide">Adresse de livraison<input name="address" autocomplete="street-address" placeholder="12, rue des Oliviers" required maxlength="180" pattern=".*\\S.*"></label><label class="field">Ville<input name="city" autocomplete="address-level2" placeholder="Casablanca" required maxlength="100" pattern=".*\\S.*"></label><label class="field">Code postal (5 chiffres)<input name="postalCode" autocomplete="postal-code" placeholder="20000" required inputmode="numeric" maxlength="5" title="Saisissez les 5 chiffres du code postal" pattern="[0-9]{5}"></label><label class="field wide">Pays<input name="country" autocomplete="country-name" value="Maroc" readonly required maxlength="80" pattern=".*\\S.*"></label><div class="checkout-totals">${orderLines()}<div class="total-row"><span>${totalQuantity()} ${totalQuantity() === 1 ? 'article' : 'articles'}</span><span>${money(subtotal())}</span></div><div class="total-row"><span>Livraison</span><span>${shipping() ? money(shipping()) : 'Offerte'}</span></div><div class="total-row grand-total"><span>Total</span><span>${money(subtotal() + shipping())}</span></div><p>Montants indicatifs en dirhams marocains.</p></div><button class="button primary" type="submit">Simuler la commande <span aria-hidden="true">↗</span></button></form>`;
    openDialog($('#checkout-dialog'));
  }
  function completeOrder(event) {
    event.preventDefault();
    const form = event.target;
    if (!form.reportValidity() || !totalQuantity()) return;
    const data = new FormData(form);
    const name = String(data.get('firstName')).trim();
    const orderId = `ZIT-${Date.now().toString(36).toUpperCase().slice(-7)}`;
    const orderTotal = subtotal() + shipping();
    const items = orderLines();
    const orderShipping = shipping();
    state.cart = {};
    persist();
    renderCart();
    $('#checkout-dialog').innerHTML = `<div class="dialog-heading"><span></span><button class="icon-button" data-close aria-label="Fermer la confirmation">${icon('close')}</button></div><div class="order-success"><div class="success-icon" aria-hidden="true">✓</div><div class="eyebrow" style="justify-content:center">SIMULATION TERMINÉE</div><h2 id="checkout-title">Merci, <em id="customer-name"></em></h2><p>La commande de démonstration <strong>${orderId}</strong> a été simulée.</p><div class="order-receipt">${items}<div class="total-row"><span>Livraison</span><span>${orderShipping ? money(orderShipping) : 'Offerte'}</span></div><div class="total-row grand-total"><span>Total</span><span>${money(orderTotal)}</span></div></div><p>Aucun paiement ni envoi de commande.<br>Vos coordonnées ont été effacées du formulaire.</p><button class="button primary full-width" data-finish>Retour à la boutique <span aria-hidden="true">↗</span></button></div>`;
    $('#customer-name').textContent = `${name}.`;
    $('[data-finish]').focus();
  }
  function info(kind) {
    const shippingInfo = kind === 'shipping';
    $('#info-dialog').innerHTML = `<div class="dialog-heading"><h2 id="info-title">${shippingInfo ? 'Livraison et retours' : 'Contacter Zitounia'}</h2><button class="icon-button" data-close aria-label="Fermer les informations">${icon('close')}</button></div><div class="info-copy">${shippingInfo ? `<p>La livraison au Maroc coûte ${money(deliveryFee)}. Elle est offerte à partir de ${money(freeFrom)} d’achat.</p><p>Ces tarifs sont indicatifs. La boutique est en démonstration. Les délais et les conditions de retour restent à préciser avant l’ouverture.</p>` : '<p>La boutique Zitounia est en démonstration. Les coordonnées du service client seront disponibles à l’ouverture.</p>'}</div>`;
    openDialog($('#info-dialog'));
  }

  document.addEventListener('click', event => {
    const add = event.target.closest('[data-add]');
    if (add) { addToCart(add.dataset.add); return; }
    const product = event.target.closest('[data-product]');
    if (product) { event.preventDefault(); openProduct(product.dataset.product); return; }
    const favorite = event.target.closest('[data-favorite]');
    if (favorite) {
      const id = favorite.dataset.favorite;
      const saved = state.favorites.includes(id);
      state.favorites = saved ? state.favorites.filter(value => value !== id) : [...state.favorites, id];
      persist();
      if (activeFilter === 'favorites') {
        renderProducts();
        $('[data-filter="favorites"]').focus();
        return;
      }
      favorite.classList.toggle('saved', !saved);
      favorite.setAttribute('aria-pressed', String(!saved));
      favorite.setAttribute('aria-label', `${saved ? 'Ajouter aux favoris ·' : 'Retirer des favoris ·'} ${byId(id).name}`);
      toast(saved ? `${byId(id).name} · Retrait des favoris` : `${byId(id).name} · Ajout aux favoris`);
      return;
    }
    const filter = event.target.closest('[data-filter]');
    if (filter) {
      activeFilter = filter.dataset.filter;
      $$('[data-filter]').forEach(button => { const active = button === filter; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
      renderProducts();
      return;
    }
    const quantity = event.target.closest('[data-quantity]');
    if (quantity) {
      const id = quantity.dataset.quantity;
      const change = Number(quantity.dataset.change);
      setQuantity(id, (state.cart[id] || 0) + change);
      const replacement = $(`[data-quantity="${id}"][data-change="${change}"]`);
      (replacement && !replacement.disabled ? replacement : (replacement?.closest('.quantity').querySelector('button:enabled') || $('#empty-continue') || $('#cart-close'))).focus();
      return;
    }
    const remove = event.target.closest('[data-remove]');
    if (remove) { setQuantity(remove.dataset.remove, 0); ($('#empty-continue') || $('#cart-close')).focus(); return; }
    const closer = event.target.closest('[data-close]');
    if (closer) { closeDialog(closer.closest('dialog')); return; }
    if (event.target.closest('#checkout-button')) { checkout(); return; }
    if (event.target.closest('#empty-continue')) { closeCart(); $('#collection').scrollIntoView({ behavior: 'auto' }); return; }
    if (event.target.closest('[data-finish]')) { closeDialog($('#checkout-dialog')); $('#collection').scrollIntoView({ behavior: 'auto' }); return; }
    const information = event.target.closest('[data-info]');
    if (information) info(information.dataset.info);
  });
  $('#sort-select').addEventListener('change', event => { sort = event.target.value; renderProducts(); });
  $('#cart-toggle').addEventListener('click', openCart);
  $('#cart-close').addEventListener('click', () => closeCart());
  $('#overlay').addEventListener('click', () => closeCart());
  $('#search-toggle').addEventListener('click', () => { $('#search-input').value = ''; renderSearch(); openDialog($('#search-dialog')); $('#search-input').focus(); });
  $('#search-input').addEventListener('input', renderSearch);
  $('#checkout-dialog').addEventListener('input', event => {
    const field = event.target;
    if (field.name === 'postalCode') {
      field.setCustomValidity(field.validity.patternMismatch ? 'Saisissez un code postal à 5 chiffres.' : '');
    } else if (field.type === 'text') {
      field.setCustomValidity(field.value && !field.value.trim() ? 'Saisissez une valeur autre que des espaces.' : '');
    }
  });
  $('#checkout-dialog').addEventListener('submit', event => { if (event.target.id === 'checkout-form') completeOrder(event); });
  function setMenu(open) {
    $('#mobile-nav').hidden = !open;
    const toggle = $('#menu-toggle');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    toggle.innerHTML = icon(open ? 'close' : 'menu');
  }
  $('#menu-toggle').addEventListener('click', () => setMenu($('#mobile-nav').hidden));
  document.addEventListener('click', event => {
    if (!$('#mobile-nav').hidden && !event.target.closest('#menu-toggle')) setMenu(false);
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !$('#mobile-nav').hidden) {
      setMenu(false);
      $('#menu-toggle').focus();
    }
  });
  matchMedia('(min-width: 761px)').addEventListener('change', () => setMenu(false));
  document.addEventListener('keydown', event => {
    if ($('#cart-drawer').hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); closeCart(); }
    if (event.key === 'Tab') {
      const focusable = $$('button:not([disabled]), a[href], input, select', $('#cart-drawer')).filter(element => element.getClientRects().length);
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  hydrateIcons();
  renderProducts();
  renderCart();
  $('#year').textContent = new Date().getFullYear();
})();
