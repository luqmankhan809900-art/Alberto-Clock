// Modal mein us card ki detail daalein jis ka BUY dabaya
document.getElementById('buyModal')?.addEventListener('show.bs.modal', e => {
  const card = e.relatedTarget.closest('.card');
  const get = s => card.querySelector(s);
  const modal = e.target;
  modal.querySelector('.modal-title').textContent = get('.card-title').textContent;
  modal.querySelector('.modal-text').textContent = get('.card-text').textContent;
  modal.querySelector('.price').textContent = get('.price').textContent;
  modal.querySelector('.modal-img').src = get('img').src;
});

// Contact form: message phone ki SMS app mein kholein
document.getElementById('contactForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const v = id => document.getElementById(id).value;
  const text = `Name: ${v('cName')}\nWatch: ${v('cWatch')}\n${v('cMsg')}`;
  location.href = 'sms:033595440?body=' + encodeURIComponent(text);
});

// Search: isi page ke watch cards filter karein, warna Products page par jayein
const searchForm = document.querySelector('form[role="search"]');
if (searchForm) {
  const input = searchForm.querySelector('input');
  const cards = [...document.querySelectorAll('.card')].filter(c => c.querySelector('.card-title'));
  const filter = () => {
    const q = input.value.trim().toLowerCase();
    cards.forEach(c => (c.closest('[class*="col"]') || c).hidden = !c.textContent.toLowerCase().includes(q));
  };
  searchForm.addEventListener('submit', e => {
    e.preventDefault();
    if (cards.length) filter();
    else location.href = './products.html?q=' + encodeURIComponent(input.value.trim());
  });
  input.addEventListener('input', () => cards.length && filter());
  input.value = new URLSearchParams(location.search).get('q') || '';
  if (input.value) filter();
}

// Date and time ticker: har page ke neeche
const ticker = document.createElement('div');
ticker.className = 'ticker-container';
ticker.innerHTML = '<div class="ticker-text" id="datetime"></div>';
document.body.appendChild(ticker);
const updateTicker = () => { document.getElementById('datetime').textContent = new Date().toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'medium' }); };
updateTicker();
setInterval(updateTicker, 1000);


// Visitor counter: is browser mein kitni dafa site khuli (har session mein ek dafa)
try {
  let visits = Number(localStorage.getItem('visitorCount')) || 0;
  if (!sessionStorage.getItem('counted')) { visits++; localStorage.setItem('visitorCount', visits); sessionStorage.setItem('counted', '1'); }
  const countEl = document.getElementById('count');
  if (countEl) countEl.textContent = visits;
} catch (e) {}

// Map: visitor ki current location (Leaflet)
const mapEl = document.getElementById('map');
if (mapEl && window.L) {
  const note = document.getElementById('mapNote');
  if (!navigator.geolocation) note.textContent = 'Your browser does not support location.';
  else navigator.geolocation.getCurrentPosition(pos => {
    const { latitude, longitude } = pos.coords;
    const map = L.map('map').setView([latitude, longitude], 13);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
    L.marker([latitude, longitude]).addTo(map).bindPopup('Your Current Location').openPopup();
    note.textContent = 'This is where your device is right now.';
  }, () => { note.textContent = 'Location is blocked. Allow location access in your browser to see the map.'; });
}

// WhatsApp button: har page par
// Apna number yahan likhein, 92 ke saath, bina + aur 0 ke (misal: 923001234567)
const whatsappNumber = '';

const icons = document.createElement('link');
icons.rel = 'stylesheet';
icons.href = 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css';
document.head.appendChild(icons);

const whatsapp = document.createElement('a');
whatsapp.className = 'whatsapp-btn';
whatsapp.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hello, I want to ask about a watch.')}`;
whatsapp.target = '_blank';
whatsapp.rel = 'noopener';
whatsapp.setAttribute('aria-label', 'Chat on WhatsApp');
whatsapp.innerHTML = '<i class="bi bi-whatsapp"></i>';
document.body.appendChild(whatsapp);

// Cart: navbar mein icon, list browser mein save hoti hai
const buyModal = document.getElementById('buyModal');
let cart = [];
try { cart = JSON.parse(localStorage.getItem('cart')) || []; } catch (e) {}

const cartBtn = document.createElement('button');
cartBtn.type = 'button';
cartBtn.className = 'btn cart-btn ms-auto me-2 ms-lg-3 me-lg-0 order-lg-last';
cartBtn.setAttribute('aria-label', 'Open cart');
cartBtn.setAttribute('data-bs-toggle', 'modal');
cartBtn.setAttribute('data-bs-target', '#cartModal');
cartBtn.innerHTML = '<i class="bi bi-cart3"></i> <span class="badge" id="cartCount"></span>';
document.querySelector('.navbar-toggler')?.before(cartBtn);

document.body.insertAdjacentHTML('beforeend', `
<div class="modal fade" id="cartModal" tabindex="-1">
  <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
    <div class="modal-content">
      <div class="modal-header"><h5 class="modal-title">Your Cart</h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
      <div class="modal-body"><ul class="list-group" id="cartList"></ul><p class="mt-3 mb-0 fw-semibold" id="cartTotal"></p></div>
      <div class="modal-footer"><a class="btn btn-buy" id="cartOrder" target="_blank" rel="noopener">Order on WhatsApp</a></div>
    </div>
  </div>
</div>`);

const showCart = () => {
  document.getElementById('cartCount').textContent = cart.length;
  const list = document.getElementById('cartList');
  list.textContent = '';
  let total = 0;
  cart.forEach((item, i) => {
    total += Number(item.price.replace('Rs.', '').replace(/,/g, '').trim()) || 0;
    const li = document.createElement('li');
    li.className = 'list-group-item d-flex justify-content-between align-items-center gap-2';
    li.textContent = `${item.name} - ${item.price}`;
    const remove = document.createElement('button');
    remove.className = 'btn btn-sm btn-outline-danger';
    remove.textContent = 'Remove';
    remove.onclick = () => { cart.splice(i, 1); saveCart(); };
    li.appendChild(remove);
    list.appendChild(li);
  });
  const onCall = cart.some(item => item.price === 'Price on call');
  document.getElementById('cartTotal').textContent = cart.length
    ? `Total: Rs. ${total}${onCall ? ' (price on call items not included)' : ''}`
    : 'Your cart is empty.';
  const order = document.getElementById('cartOrder');
  order.hidden = !cart.length;
  order.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hello, I want to order:\n' + cart.map(item => `${item.name} - ${item.price}`).join('\n'))}`;
};
const saveCart = () => {
  try { localStorage.setItem('cart', JSON.stringify(cart)); } catch (e) {}
  showCart();
};

// BUY popup mein Add to Cart button
if (buyModal) {
  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'btn btn-buy';
  add.textContent = 'Add to Cart';
  add.setAttribute('data-bs-dismiss', 'modal');
  add.onclick = () => {
    cart.push({ name: buyModal.querySelector('.modal-title').textContent, price: buyModal.querySelector('.price').textContent });
    saveCart();
  };
  buyModal.querySelector('.modal-footer').appendChild(add);
}
showCart();
