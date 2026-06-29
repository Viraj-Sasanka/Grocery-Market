  // ── DATA ──
  const products = [
    { id:1, name:'Tuscan Kale', cat:'Vegetables', emoji:'🥬', weight:'200g', price:3.49, badge:'New' },
    { id:2, name:'Heirloom Tomatoes', cat:'Vegetables', emoji:'🍅', weight:'500g', price:5.99, badge:null },
    { id:3, name:'Sweet Carrots', cat:'Vegetables', emoji:'🥕', weight:'1kg', price:4.29, badge:'Popular' },
    { id:4, name:'Purple Cabbage', cat:'Vegetables', emoji:'🫑', weight:'700g', price:3.79, badge:null },
    { id:5, name:'Fuji Apples', cat:'Fruits', emoji:'🍎', weight:'6 pack', price:6.49, badge:'Popular' },
    { id:6, name:'Medjool Dates', cat:'Fruits', emoji:'🌴', weight:'250g', price:8.99, badge:null },
    { id:7, name:'Blueberries', cat:'Fruits', emoji:'🫐', weight:'300g', price:5.29, badge:'New' },
    { id:8, name:'Mango', cat:'Fruits', emoji:'🥭', weight:'2 pack', price:4.79, badge:null },
    { id:9, name:'Farm Fresh Eggs', cat:'Dairy', emoji:'🥚', weight:'12 eggs', price:7.49, badge:'Popular' },
    { id:10, name:'Oat Milk', cat:'Dairy', emoji:'🥛', weight:'1L', price:4.49, badge:null },
    { id:11, name:'Greek Yoghurt', cat:'Dairy', emoji:'🍶', weight:'500g', price:5.99, badge:null },
    { id:12, name:'Quinoa', cat:'Grains', emoji:'🌾', weight:'500g', price:6.99, badge:'New' },
    { id:13, name:'Rolled Oats', cat:'Grains', emoji:'🫙', weight:'1kg', price:4.99, badge:null },
    { id:14, name:'Chia Seeds', cat:'Grains', emoji:'⚫', weight:'300g', price:5.49, badge:'Popular' },
  ];

  let cart = [];
  let activeFilter = 'All';
  let discount = 0;

  // ── NAVIGATION ──
  function showPage(id) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + id).classList.add('active');
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    const navEl = document.getElementById('nav-' + id);
    if (navEl) navEl.classList.add('active');
    if (id === 'cart') renderCart();
    window.scrollTo(0, 0);
  }

  // ── SHOP ──
  function renderProducts() {
    const grid = document.getElementById('products-grid');
    const filtered = activeFilter === 'All' ? products : products.filter(p => p.cat === activeFilter);
    document.getElementById('products-count').textContent = filtered.length + ' products';
    grid.innerHTML = filtered.map(p => `
      <div class="product-card">
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
        <div class="product-img">${p.emoji}</div>
        <p class="product-tag">${p.cat}</p>
        <h3 class="product-name">${p.name}</h3>
        <p class="product-weight">${p.weight}</p>
        <div class="product-footer">
          <span class="product-price">$${p.price.toFixed(2)}</span>
          <button class="add-btn" onclick="addToCart(${p.id})">+</button>
        </div>
      </div>
    `).join('');
  }

  function setFilter(btn, cat) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = cat;
    renderProducts();
  }

  function filterShop(cat) {
    showPage('shop');
    activeFilter = cat;
    document.querySelectorAll('.filter-btn').forEach(b => {
      b.classList.toggle('active', b.textContent === cat);
    });
    renderProducts();
  }

  // ── CART ──
  function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existing = cart.find(i => i.id === id);
    if (existing) existing.qty++;
    else cart.push({ ...product, qty: 1 });
    updateCartCount();
    showToast(`${product.emoji} ${product.name} added to cart`);
  }

  function updateCartCount() {
    const total = cart.reduce((a, i) => a + i.qty, 0);
    document.getElementById('cart-count').textContent = `(${total})`;
  }

  function renderCart() {
    const container = document.getElementById('cart-items-container');
    const checkoutForm = document.getElementById('checkout-form');
    if (cart.length === 0) {
      container.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Add some organic goodness to get started.</p>
          <button class="btn-primary" onclick="showPage('shop')">Browse the Shop</button>
        </div>`;
      checkoutForm.style.display = 'none';
    } else {
      container.innerHTML = cart.map(item => `
        <div class="cart-item">
          <div class="cart-item-img">${item.emoji}</div>
          <div>
            <p class="cart-item-name">${item.name}</p>
            <p class="cart-item-meta">${item.weight} · ${item.cat}</p>
            <div class="qty-control">
              <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
              <span class="qty-num">${item.qty}</span>
              <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
            </div>
            <button class="remove-btn" onclick="removeItem(${item.id})">Remove</button>
          </div>
          <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
        </div>
      `).join('');
    }
    updateSummary();
  }

  function changeQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) removeItem(id, true);
    else { updateCartCount(); renderCart(); }
  }

  function removeItem(id, silent) {
    cart = cart.filter(i => i.id !== id);
    updateCartCount();
    renderCart();
    if (!silent) showToast('Item removed from cart');
  }

  function updateSummary() {
    const subtotal = cart.reduce((a, i) => a + i.price * i.qty, 0);
    const total = subtotal + (cart.length > 0 ? 4.99 : 0) - discount;
    document.getElementById('summary-subtotal').textContent = '$' + subtotal.toFixed(2);
    document.getElementById('summary-total').textContent = '$' + Math.max(0, total).toFixed(2);
    document.getElementById('summary-discount').textContent = discount > 0 ? '-$' + discount.toFixed(2) : '—';
  }

  function applyPromo() {
    const code = document.getElementById('promo-input').value.trim().toUpperCase();
    if (code === 'ROOT10') { discount = 5; showToast('✓ Promo applied — $5.00 off'); }
    else showToast('Invalid promo code');
    updateSummary();
  }

  function showCheckout() {
    if (cart.length === 0) { showToast('Add items to your cart first'); return; }
    document.getElementById('checkout-form').style.display = 'block';
    document.getElementById('checkout-btn').textContent = 'Edit Order';
    document.getElementById('checkout-btn').onclick = hideCheckout;
    document.getElementById('checkout-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function hideCheckout() {
    document.getElementById('checkout-form').style.display = 'none';
    document.getElementById('checkout-btn').textContent = 'Proceed to Checkout';
    document.getElementById('checkout-btn').onclick = showCheckout;
  }

  function placeOrder() {
    cart = [];
    discount = 0;
    updateCartCount();
    showToast('🎉 Order placed! Thank you for shopping with Rootwell.');
    hideCheckout();
    renderCart();
  }

  // ── CONTACT ──
  function sendMessage() {
    showToast('✓ Message sent! We\'ll be in touch soon.');
  }

  // ── TOAST ──
  function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
  }

  // ── INIT ──
  renderProducts();
