/* Shared layout and dynamic product rendering */
const CATEGORIES = [
  { id: 'lcd', name: 'LCD', description: 'Reliable monochrome and color character displays for embedded systems.', image: '/assets/images/lcd.jpg' },
  { id: 'tft', name: 'TFT', description: 'Bright, high-resolution TFT modules for modern UI applications.', image: '/assets/images/tft.jpg' },
  { id: 'camera', name: 'Camera', description: 'Compact camera modules for machine vision, IoT, and robotics.', image: '/assets/images/camera.jpg' },
  { id: 'fingerprint', name: 'Fingerprint', description: 'Secure biometric fingerprint sensors for authentication products.', image: '/assets/images/fingerprint.jpg' },
  { id: 'epaper', name: 'E-paper Display', description: 'Ultra-low power e-paper displays for static and readable signage.', image: '/assets/images/epaper.jpg' }
];

function injectLayout() {
  const header = document.querySelector('[data-component="header"]');
  const footer = document.querySelector('[data-component="footer"]');

  if (header) {
    const path = window.location.pathname;
    const inCategory = path.includes('/categories/');
    const base = inCategory ? '..' : '.';

    header.innerHTML = `
      <header class="site-header">
        <div class="container nav-wrap">
          <a class="brand" href="${base}/index.html">ElectroCatalog</a>
          <nav class="nav-links">
            <a href="${base}/index.html" data-nav="index.html">Home</a>
            <a href="${base}/products.html" data-nav="products.html">Products</a>
            <a href="${base}/contact.html" data-nav="contact.html">Contact</a>
          </nav>
        </div>
      </header>
    `;

    const currentPage = path.split('/').pop() || 'index.html';
    header.querySelectorAll('[data-nav]').forEach(link => {
      if (link.dataset.nav === currentPage) link.classList.add('active');
    });
  }

  if (footer) {
    footer.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          © ${new Date().getFullYear()} ElectroCatalog Components. All rights reserved.
        </div>
      </footer>
    `;
  }
}

function safeImage(image, fallback = 'https://placehold.co/640x400?text=No+Image') {
  return image || fallback;
}

function createProductCard(product) {
  const specs = product.specs && typeof product.specs === 'object' ? Object.entries(product.specs).slice(0, 4) : [];
  const specList = specs.length
    ? `<ul class="spec-list">${specs.map(([k, v]) => `<li><strong>${k}:</strong> ${v}</li>`).join('')}</ul>`
    : '<p><em>Specifications will be updated soon.</em></p>';

  return `
    <article class="card">
      <div class="image-wrap">
        <img src="${safeImage(product.image)}" alt="${product.name || 'Product'}" loading="lazy"
          onerror="this.onerror=null;this.src='https://placehold.co/640x400?text=Image+Unavailable';">
      </div>
      <div class="card-content">
        <h3>${product.name || 'Unnamed Product'}</h3>
        ${specList}
        <p>${product.description || 'No description provided yet.'}</p>
      </div>
    </article>
  `;
}

function renderCategoryCards(containerSelector, isCategoryFolder = false) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  const base = isCategoryFolder ? '..' : '.';
  container.innerHTML = CATEGORIES.map(cat => `
    <article class="card">
      <div class="image-wrap">
        <img src="${safeImage(cat.image)}" alt="${cat.name}" onerror="this.onerror=null;this.src='https://placehold.co/640x400?text=${encodeURIComponent(cat.name)}';">
      </div>
      <div class="card-content">
        <h3>${cat.name}</h3>
        <p>${cat.description}</p>
        <a class="btn" href="${base}/categories/${cat.id}.html">Explore</a>
      </div>
    </article>
  `).join('');
}

async function initCategoryPage() {
  const list = document.querySelector('[data-product-list]');
  if (!list) return;

  const category = list.dataset.category;
  const searchInput = document.querySelector('[data-product-search]');
  const loader = document.querySelector('[data-loader]');

  try {
    if (loader) loader.hidden = false;
    const response = await fetch(`../data/${category}.json`);
    if (!response.ok) throw new Error('Failed to fetch products');

    const products = await response.json();
    let filtered = Array.isArray(products) ? products : [];

    const paint = (items) => {
      if (!items.length) {
        list.innerHTML = '<div class="notice">No products found in this category yet.</div>';
        return;
      }
      list.innerHTML = items.map(createProductCard).join('');
    };

    paint(filtered);

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase().trim();
        filtered = products.filter(product => {
          const text = `${product.name || ''} ${product.description || ''} ${JSON.stringify(product.specs || {})}`.toLowerCase();
          return text.includes(term);
        });
        paint(filtered);
      });
    }
  } catch (error) {
    list.innerHTML = '<div class="notice">Unable to load products right now. Please try again later.</div>';
    console.error(error);
  } finally {
    if (loader) loader.hidden = true;
  }
}

function initContactSuccessMessage() {
  const form = document.querySelector('[data-contact-form]');
  const success = document.querySelector('[data-success-message]');
  if (!form || !success) return;

  const params = new URLSearchParams(window.location.search);
  if (params.get('success') === 'true') {
    success.style.display = 'block';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  injectLayout();
  renderCategoryCards('[data-category-grid]', false);
  renderCategoryCards('[data-home-categories]', false);
  initCategoryPage();
  initContactSuccessMessage();
});
