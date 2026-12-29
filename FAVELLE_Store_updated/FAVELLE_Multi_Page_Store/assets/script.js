/* ===== FAVÉLLE — store script ===== */
/* Put your WhatsApp number here (country code, digits only), e.g. '923001234567'.
   While it still contains X, the "Send on WhatsApp" button is hidden. */
const WHATSAPP_NUMBER = '92XXXXXXXXXX';

const KEY = { cart: 'favelle_cart', wish: 'favelle_wish', orders: 'favelle_orders' };
const load = k => { try { const v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const clean = list => list.filter(i => i && typeof i.id === 'string' && Number.isFinite(i.price));
let cart = clean(load(KEY.cart)).map(i => ({ ...i, qty: Math.max(1, parseInt(i.qty) || 1) }));
let wish = clean(load(KEY.wish));

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
const fmt = n => 'Rs. ' + Number(n).toLocaleString('en-PK');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const total = () => cart.reduce((s, i) => s + i.price * i.qty, 0);
const count = () => cart.reduce((s, i) => s + i.qty, 0);

/* ---------- menu ---------- */
function toggleMenu() {
  const nav = $('.nav'), btn = $('.menu-btn');
  btn.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
}
$$('.nav a').forEach(a => a.addEventListener('click', () => {
  $('.nav').classList.remove('open');
  $('.menu-btn').setAttribute('aria-expanded', 'false');
}));

/* ---------- toast ---------- */
let toastTimer;
function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- product helpers ---------- */
function productFromCard(card) {
  const img = $('.product-image img', card);
  return { id: card.dataset.id, name: card.dataset.name, price: Number(card.dataset.price), tag: card.dataset.tag || '', img: img ? img.src : '' };
}

/* ---------- cart ---------- */
function addToCart(p, qty = 1) {
  const found = cart.find(i => i.id === p.id);
  if (found) found.qty += qty; else cart.push({ ...p, qty });
  persist(); toast(p.name + ' added to your Glam Cart');
}
function changeQty(id, d) {
  const it = cart.find(i => i.id === id); if (!it) return;
  it.qty += d; if (it.qty < 1) cart = cart.filter(i => i.id !== id);
  persist();
}
function removeFromCart(id) { cart = cart.filter(i => i.id !== id); persist(); }
function clearCart() { cart = []; persist(); }

/* ---------- wishlist ---------- */
const inWish = id => wish.some(i => i.id === id);
function toggleWish(p) {
  if (inWish(p.id)) { wish = wish.filter(i => i.id !== p.id); toast('Removed from your Dream List'); }
  else { wish.push(p); toast('Saved to your Dream List'); }
  persist();
}
function moveToCart(id) {
  const p = wish.find(i => i.id === id); if (!p) return;
  wish = wish.filter(i => i.id !== id); addToCart(p);
}

function persist() { save(KEY.cart, cart); save(KEY.wish, wish); renderAll(); }

/* ---------- rendering ---------- */
function bump(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function renderCounts() {
  $$('[data-cart-count]').forEach(e => { const n = count(); if (e.textContent != n) bump(e); e.textContent = n; });
  $$('[data-wish-count]').forEach(e => { if (e.textContent != wish.length) bump(e); e.textContent = wish.length; });
}
function rowImg(i) {
  const art = /^(clothing|heels|perfumes)-[a-z0-9-]+$/.test(i.id) ? 'images/art/' + i.id + '.svg' : '';
  const fail = art ? `this.onerror=null;this.src='${art}'` : "this.style.visibility='hidden'";
  return `<img src="${esc(i.img)}" alt="${esc(i.name)}" onerror="${fail}">`;
}

function renderCart() {
  const box = $('#bag-items');
  if (box) {
    box.innerHTML = cart.length ? cart.map(i => `
      <div class="cart-row">${rowImg(i)}
        <div class="info"><div class="nm">${esc(i.name)}</div><div class="pr">${fmt(i.price)}</div></div>
        <div class="qty"><button data-act="dec" data-id="${esc(i.id)}" aria-label="Decrease quantity">−</button><span>${i.qty}</span><button data-act="inc" data-id="${esc(i.id)}" aria-label="Increase quantity">+</button></div>
        <button class="mini-btn del" data-act="remove" data-id="${esc(i.id)}">Remove</button>
      </div>`).join('') : '<p class="empty">Your Glam Cart is empty. Explore the collections to get started.</p>';
  }
  const t = $('#bag-total'); if (t) t.textContent = fmt(total());
  const go = $('#go-checkout'); if (go) go.style.display = cart.length ? '' : 'none';
}

function renderWish() {
  const box = $('#wish-items'); if (!box) return;
  box.innerHTML = wish.length ? wish.map(i => `
    <div class="cart-row">${rowImg(i)}
      <div class="info"><div class="nm">${esc(i.name)}</div><div class="pr">${fmt(i.price)}</div></div>
      <button class="mini-btn" data-act="wish-to-cart" data-id="${esc(i.id)}">Add to Cart</button>
      <button class="mini-btn del" data-act="wish-remove" data-id="${esc(i.id)}" aria-label="Remove from wishlist">✕</button>
    </div>`).join('') : '<p class="empty">Tap the ♡ on any product to save it here.</p>';
}

const DELIVERY_NOTE = 'Confirmed by our team';
function renderCheckout() {
  const list = $('#checkout-list'); if (!list) return;
  list.innerHTML = cart.length ? cart.map((i, n) => `
    <div class="cart-row">
      <span style="color:var(--accent-d);font-size:12px;width:18px">${n + 1}.</span>${rowImg(i)}
      <div class="info"><div class="nm">${esc(i.name)}</div><div class="pr">${fmt(i.price)} × ${i.qty}</div></div>
      <div class="qty"><button data-act="dec" data-id="${esc(i.id)}" aria-label="Decrease quantity">−</button><span>${i.qty}</span><button data-act="inc" data-id="${esc(i.id)}" aria-label="Increase quantity">+</button></div>
      <div class="line">${fmt(i.price * i.qty)}</div>
    </div>`).join('') : '<p class="empty">Nothing to check out yet. Add products to your Glam Cart first.</p>';
  const sub = $('#co-sub'); if (sub) sub.textContent = fmt(total());
  const items = $('#co-items'); if (items) items.textContent = count();
  const tot = $('#co-total'); if (tot) tot.textContent = fmt(total());
  const btn = $('#confirm-btn'); if (btn) btn.disabled = !cart.length;
}

function renderAll() { renderCounts(); renderCart(); renderWish(); renderCheckout(); syncWishButtons(); syncLightbox(); }
function syncWishButtons() {
  $$('.product-card').forEach(c => {
    const b = $('.wish-btn', c); if (!b) return;
    const on = inWish(c.dataset.id);
    b.classList.toggle('on', on); b.innerHTML = HEART;
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + c.dataset.name + (on ? ' from' : ' to') + ' wishlist');
  });
}

/* ---------- lightbox (image opens on click) ---------- */
let lbCards = [], lbIndex = -1, lbOpener = null;
function ensureLightbox() {
  let o = $('#lightbox'); if (o) return o;
  o = document.createElement('div'); o.id = 'lightbox'; o.className = 'overlay';
  o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Product preview');
  o.innerHTML = `<div class="lb">
    <button class="x-btn" data-lb="close" aria-label="Close">×</button>
    <button class="nav-arrow prev" data-lb="prev" aria-label="Previous product">‹</button>
    <button class="nav-arrow next" data-lb="next" aria-label="Next product">›</button>
    <div class="lb-img"><img alt=""></div>
    <div class="lb-info">
      <span class="lb-count"></span><span class="tag"></span>
      <h2></h2><p class="price"></p>
      <p class="desc">Save it to your Dream List, or add it straight to your Glam Cart.</p>
      <div class="lb-btns"><button class="add-btn" data-lb="cart">Add to Glam Cart</button><button class="ghost-btn" data-lb="wish">Save to Dream List</button></div>
    </div></div>`;
  o.addEventListener('click', e => { if (e.target === o) closeLightbox(); });
  document.body.appendChild(o); return o;
}
function openLightbox(card) {
  lbCards = $$('.product-card[data-id]', card.closest('.view') || document); lbIndex = lbCards.indexOf(card);
  lbOpener = document.activeElement;
  ensureLightbox().classList.add('open'); document.body.style.overflow = 'hidden';
  syncLightbox(); $('#lightbox [data-lb=close]').focus();
}
function closeLightbox() {
  const o = $('#lightbox'); if (!o || !o.classList.contains('open')) return;
  o.classList.remove('open'); document.body.style.overflow = ''; lbIndex = -1;
  if (lbOpener && lbOpener.focus) lbOpener.focus();
}
function stepLightbox(d) { if (!lbCards.length) return; lbIndex = (lbIndex + d + lbCards.length) % lbCards.length; syncLightbox(); }
function syncLightbox() {
  const o = $('#lightbox'); if (!o || !o.classList.contains('open') || lbIndex < 0) return;
  const p = productFromCard(lbCards[lbIndex]);
  const img = $('.lb-img img', o); img.src = p.img; img.alt = p.name;
  $('h2', o).textContent = p.name; $('.price', o).textContent = fmt(p.price);
  $('.tag', o).textContent = p.tag; $('.lb-count', o).textContent = (lbIndex + 1) + ' / ' + lbCards.length + '  ';
  const w = $('[data-lb=wish]', o); const on = inWish(p.id);
  w.classList.toggle('on', on); w.textContent = on ? 'Saved to Dream List' : 'Save to Dream List';
  $$('.nav-arrow', o).forEach(b => b.style.display = lbCards.length > 1 ? '' : 'none');
}

/* ---------- checkout / confirm order ---------- */
function orderText(o) {
  return 'Hello FAVÉLLE, I would like to confirm my order ' + o.no + ':\n' +
    o.items.map(i => `• ${i.name} × ${i.qty} — ${fmt(i.price * i.qty)}`).join('\n') +
    `\nTotal: ${fmt(o.total)}\n\nName: ${o.name}\nPhone: ${o.phone}\nCity: ${o.city}\nAddress: ${o.address}\nPayment: ${o.payment}` +
    (o.notes ? `\nNotes: ${o.notes}` : '');
}
function confirmOrder(e) {
  e.preventDefault();
  const f = e.target;
  if (!cart.length) { toast('Your Glam Cart is empty'); return; }
  const v = n => f.elements[n].value.trim();
  let ok = true;
  const check = (name, valid, msg) => {
    const el = f.elements[name], err = $('#err-' + name);
    el.classList.toggle('invalid', !valid); if (err) err.textContent = valid ? '' : msg;
    if (!valid && ok) { el.focus(); } if (!valid) ok = false;
  };
  check('name', v('name').length >= 2, 'Please enter your full name.');
  check('phone', v('phone').replace(/\D/g, '').length >= 10, 'Enter a valid phone number (10+ digits).');
  check('city', v('city').length >= 2, 'Please enter your city.');
  check('address', v('address').length >= 8, 'Please enter your full delivery address.');
  if (!ok) return;
  const order = {
    no: 'FV-' + Date.now().toString(36).toUpperCase().slice(-6),
    date: new Date().toISOString(),
    items: cart.map(i => ({ name: i.name, price: i.price, qty: i.qty })),
    total: total(), name: v('name'), phone: v('phone'), city: v('city'), address: v('address'),
    payment: f.elements.payment.value, notes: v('notes')
  };
  const orders = load(KEY.orders); orders.push(order); save(KEY.orders, orders.slice(-20));
  showConfirmation(order);
  clearCart(); f.reset();
}
function showConfirmation(o) {
  let m = $('#confirm-overlay');
  if (!m) { m = document.createElement('div'); m.id = 'confirm-overlay'; m.className = 'overlay'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Order confirmed'); document.body.appendChild(m); }
  const wa = !WHATSAPP_NUMBER.includes('X');
  m.innerHTML = `<div class="confirm-modal">
    <div class="big">✓</div><h2>Order Confirmed</h2>
    <p style="color:var(--muted)">Thank you, ${esc(o.name)} — your order summary is below.</p>
    <div class="order-no">ORDER ${esc(o.no)}</div>
    <div class="receipt">${o.items.map(i => `<div class="sum-line"><span>${esc(i.name)} × ${i.qty}</span><span>${fmt(i.price * i.qty)}</span></div>`).join('')}
      <div class="sum-line grand"><span>Total</span><span>${fmt(o.total)}</span></div></div>
    <div class="ship"><b>Deliver to:</b> ${esc(o.address)}, ${esc(o.city)}<br><b>Phone:</b> ${esc(o.phone)}<br><b>Payment:</b> ${esc(o.payment)}</div>
    <div class="cart-actions" style="justify-content:center">
      ${wa ? '<button class="gold-btn" data-act="wa">Send order on WhatsApp</button>' : ''}
      <button class="add-btn" data-act="close-confirm">Continue shopping</button></div></div>`;
  m._order = o; m.classList.add('open'); document.body.style.overflow = 'hidden';
  $('[data-act=close-confirm]', m).focus();
}
function closeConfirmation() {
  const m = $('#confirm-overlay'); if (m) { m.classList.remove('open'); document.body.style.overflow = ''; }
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  const act = t.closest('[data-act]');
  if (act) {
    const id = act.dataset.id;
    switch (act.dataset.act) {
      case 'inc': changeQty(id, 1); break;
      case 'dec': changeQty(id, -1); break;
      case 'remove': removeFromCart(id); break;
      case 'clear': clearCart(); break;
      case 'wish-to-cart': moveToCart(id); break;
      case 'wish-remove': wish = wish.filter(i => i.id !== id); persist(); break;
      case 'close-confirm': closeConfirmation(); break;
      case 'wa': { const m = $('#confirm-overlay'); window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(orderText(m._order)), '_blank', 'noopener'); break; }
    }
    return;
  }
  const lb = t.closest('[data-lb]');
  if (lb) {
    const a = lb.dataset.lb;
    if (a === 'close') closeLightbox();
    else if (a === 'prev') stepLightbox(-1);
    else if (a === 'next') stepLightbox(1);
    else if (lbIndex > -1) {
      const p = productFromCard(lbCards[lbIndex]);
      if (a === 'cart') { addToCart(p); } else if (a === 'wish') toggleWish(p);
    }
    return;
  }
  const card = t.closest('.product-card[data-id]');
  if (!card) return;
  if (t.closest('.wish-btn')) { toggleWish(productFromCard(card)); return; }
  if (t.closest('.add-btn')) {
    const b = t.closest('.add-btn'); addToCart(productFromCard(card));
    b.classList.add('added'); const old = b.dataset.label || b.textContent; b.dataset.label = old; b.textContent = 'Added ✓';
    setTimeout(() => { b.classList.remove('added'); b.textContent = old; }, 1200); return;
  }
  if (t.closest('.product-image')) openLightbox(card);
});
document.addEventListener('keydown', e => {
  const open = $('#lightbox.open');
  if (e.key === 'Escape') { closeLightbox(); closeConfirmation(); }
  if (open && e.key === 'ArrowLeft') stepLightbox(-1);
  if (open && e.key === 'ArrowRight') stepLightbox(1);
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('product-image')) {
    e.preventDefault(); openLightbox(e.target.closest('.product-card'));
  }
});
window.addEventListener('storage', ev => { if (ev.key === KEY.cart) cart = clean(load(KEY.cart)); if (ev.key === KEY.wish) wish = clean(load(KEY.wish)); renderAll(); });

/* broken images: clothing, heels and perfumes try your own photo (images/<product-id>.jpg),
   then the built-in illustration (images/art/). Other sections show a sparkle placeholder. */
const HAS_ART = /^(clothing|heels|perfumes)-/;
$$('.product-image img, .cat-img img, .hero-img img').forEach(img => {
  const card = img.closest('.product-card');
  const id = card ? card.dataset.id : img.parentElement.dataset.art || '';
  const backups = HAS_ART.test(id) ? (card ? ['images/' + id + '.jpg'] : []).concat('images/art/' + id + '.svg') : [];
  const fail = () => {
    if (backups.length) { img.src = backups.shift(); return; }
    img.parentElement.classList.add('noimg'); img.style.visibility = 'hidden';
  };
  img.addEventListener('error', fail); if (img.complete && img.naturalWidth === 0) fail();
});
const form = $('#checkout-form'); if (form) form.addEventListener('submit', confirmOrder);
$$('#checkout-form input, #checkout-form textarea').forEach(el => el.addEventListener('input', () => { el.classList.remove('invalid'); const er = $('#err-' + el.name); if (er) er.textContent = ''; }));

/* ---------- glitter: soft sparkle background + click burst ---------- */
(function sparkles() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colors = ['#e3b95f', '#ee6fb0', '#9b6cf0', '#f6a8d0', '#d9a441'];
  const c = document.createElement('canvas'); c.id = 'sparkle-canvas'; c.setAttribute('aria-hidden', 'true');
  document.body.prepend(c); const ctx = c.getContext('2d'); if (!ctx) return;
  let w, h, stars = [], raf = 0;
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight;
    c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(55, Math.max(18, w * h / 22000)));
    stars = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.2, s: .4 + Math.random() * 1.1, p: Math.random() * 6.28, vy: .06 + Math.random() * .16, col: colors[(Math.random() * colors.length) | 0] }));
  }
  function star(x, y, r) {
    ctx.beginPath(); ctx.moveTo(x, y - r * 2.4); ctx.quadraticCurveTo(x, y, x + r * 2.4, y); ctx.quadraticCurveTo(x, y, x, y + r * 2.4); ctx.quadraticCurveTo(x, y, x - r * 2.4, y); ctx.quadraticCurveTo(x, y, x, y - r * 2.4); ctx.fill();
  }
  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      ctx.globalAlpha = reduce ? .55 : .2 + .7 * Math.abs(Math.sin(t / 1000 * s.s + s.p));
      ctx.fillStyle = s.col; ctx.shadowColor = s.col; ctx.shadowBlur = 6; star(s.x, s.y, s.r);
      if (!reduce) { s.y += s.vy; if (s.y > h + 10) { s.y = -10; s.x = Math.random() * w; } }
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    raf = (!reduce && !document.hidden) ? requestAnimationFrame(frame) : 0;
  }
  size(); raf = requestAnimationFrame(frame);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); if (reduce) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } }, 150); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !reduce) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } });
})();
function burst(x, y) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cols = ['#e3b95f', '#ee6fb0', '#9b6cf0', '#f6a8d0'];
  for (let i = 0; i < 9; i++) {
    const s = document.createElement('span'); s.className = 'burst'; s.textContent = '✦';
    const a = Math.random() * 6.28, d = 28 + Math.random() * 38;
    s.style.cssText = `left:${x}px;top:${y}px;color:${cols[i % 4]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
    s.addEventListener('animationend', () => s.remove()); document.body.appendChild(s);
  }
}
document.addEventListener('click', e => {
  const b = e.target.closest('.add-btn, .wish-btn, .btn, .gold-btn'); if (!b) return;
  let x = e.clientX, y = e.clientY;
  if (!x && !y) { const r = b.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
  burst(x, y);
}, true);

renderAll();
