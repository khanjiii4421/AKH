// ========================================
// Global State & Configuration
// ========================================
const API_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3000/api' 
    : '/api';

let products = [];
let categories = [];
let cart = [];
let currentProduct = null;
let appliedCoupon = null;

// Coupon codes
const validCoupons = {
    'WELCOME10': { discount: 10, type: 'percentage' },
    'SAVE20': { discount: 20, type: 'percentage' },
    'FLAT500': { discount: 500, type: 'fixed' },
    'FIRSTORDER': { discount: 15, type: 'percentage' }
};

// ========================================
// DOM Elements
// ========================================
const productsGrid = document.getElementById('productsGrid');
const featuredGrid = document.getElementById('featuredGrid');
const categoriesGrid = document.getElementById('categoriesGrid');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const sortFilter = document.getElementById('sortFilter');
const clearFiltersBtn = document.getElementById('clearFilters');
const cartBtn = document.getElementById('cartBtn');
const cartBadge = document.getElementById('cartBadge');
const cartSidebar = document.getElementById('cartSidebar');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartSubtotal = document.getElementById('cartSubtotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const overlay = document.getElementById('overlay');
const productModal = document.getElementById('productModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const modalBody = document.getElementById('modalBody');
const checkoutModal = document.getElementById('checkoutModal');
const closeCheckoutBtn = document.getElementById('closeCheckoutBtn');
const checkoutForm = document.getElementById('checkoutForm');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const navMenu = document.getElementById('navMenu');

// ========================================
// Initialization
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
    // fetchCategories(); // Disabled - using static categories
    // fetchProducts(); // Disabled - using static products
    // fetchFeaturedProducts(); // Disabled - using static featured products
    initEventListeners();
    insertStructuredData();
    
    // Initialize product click handlers with a small delay to ensure DOM is fully loaded
    setTimeout(() => {
        initStaticProductsEventListeners();
    }, 100);
});

// ========================================
// Event Listeners
// ========================================
function initEventListeners() {
    // Search
    searchInput.addEventListener('input', debounce(handleSearch, 300));
    
    // Filters
    categoryFilter.addEventListener('change', handleFilters);
    sortFilter.addEventListener('change', handleFilters);
    
    // Add event listeners for size and color filters
    const sizeFilter = document.getElementById('sizeFilter');
    const colorFilter = document.getElementById('colorFilter');
    if (sizeFilter) sizeFilter.addEventListener('change', handleFilters);
    if (colorFilter) colorFilter.addEventListener('change', handleFilters);
    
    clearFiltersBtn?.addEventListener('click', clearFilters);
    
    // Cart
    cartBtn.addEventListener('click', toggleCart);
    closeCartBtn.addEventListener('click', toggleCart);
    checkoutBtn.addEventListener('click', openCheckout);
    
    // Modal
    closeModalBtn.addEventListener('click', closeProductModal);
    closeCheckoutBtn.addEventListener('click', closeCheckoutModal);
    overlay.addEventListener('click', closeAllModals);
    
    // Checkout Form
    checkoutForm.addEventListener('submit', handleCheckout);
    
    // Coupon
    document.getElementById('applyCouponBtn')?.addEventListener('click', applyCoupon);
    
    // Mobile Menu
    mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    
    // Navigation smooth scroll
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
                if (navMenu.classList.contains('active')) {
                    navMenu.classList.remove('active');
                }
            }
        });
    });
}

// ========================================
// API Functions
// ========================================
async function fetchCategories() {
    try {
        const response = await fetch(`${API_URL}/categories`);
        const data = await response.json();
        categories = data.categories;
        renderCategories(categories);
        populateCategoryFilter(categories);
    } catch (error) {
        console.error('Error fetching categories:', error);
    }
}

async function fetchProducts() {
    try {
        const params = new URLSearchParams();
        const category = categoryFilter.value;
        const search = searchInput.value;
        const sort = sortFilter.value;
        
        if (category && category !== 'all') params.append('category', category);
        if (search) params.append('search', search);
        if (sort) params.append('sort', sort);
        
        const url = `${API_URL}/products${params.toString() ? '?' + params.toString() : ''}`;
        const response = await fetch(url);
        const data = await response.json();
        
        products = data.products;
        renderProducts(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        showError('Failed to load products. Please try again.');
    }
}

async function fetchFeaturedProducts() {
    try {
        const response = await fetch(`${API_URL}/products?featured=true`);
        const data = await response.json();
        renderFeaturedProducts(data.products);
    } catch (error) {
        console.error('Error fetching featured products:', error);
    }
}

async function fetchProductById(id) {
    try {
        const response = await fetch(`${API_URL}/products/${id}`);
        const data = await response.json();
        return data.product;
    } catch (error) {
        console.error('Error fetching product:', error);
        return null;
    }
}

async function submitOrder(orderData) {
    try {
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(orderData),
        });
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error submitting order:', error);
        throw error;
    }
}

// ========================================
// Render Functions
// ========================================
function renderCategories(categories) {
    if (!categoriesGrid) return;
    
    if (categories.length === 0) {
        categoriesGrid.innerHTML = '<p>No categories available</p>';
        return;
    }
    
    categoriesGrid.innerHTML = categories.map(category => `
        <div class="category-card" onclick="filterByCategory('${category.slug}')">
            <div class="category-image">
                <img src="${category.image_url || 'https://images.unsplash.com/photo-1590739225024-33d96c3e3572?w=300'}" 
                     alt="${category.name}" 
                     onerror="this.src='https://images.unsplash.com/photo-1590739225024-33d96c3e3572?w=300'">
            </div>
            <h3 class="category-name">${category.name}</h3>
        </div>
    `).join('');
}

function populateCategoryFilter(categories) {
    if (!categoryFilter) return;
    
    const currentValue = categoryFilter.value;
    categoryFilter.innerHTML = '<option value="all">All Bags</option>';
    
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.slug;
        option.textContent = category.name;
        categoryFilter.appendChild(option);
    });
    
    categoryFilter.value = currentValue;
}

function renderFeaturedProducts(products) {
    if (!featuredGrid) return;
    
    if (products.length === 0) {
        featuredGrid.innerHTML = '<p>No featured products available</p>';
        return;
    }
    
    featuredGrid.innerHTML = products.slice(0, 6).map(product => createProductCard(product)).join('');
    
    // Add click events
    featuredGrid.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.add-to-cart-btn')) {
                const productId = card.dataset.id;
                openProductModal(productId);
            }
        });
    });
}

function renderProducts(products) {
    if (products.length === 0) {
        productsGrid.innerHTML = `
            <div class="loading">
                <i class="fas fa-search"></i>
                <p>No products found</p>
                <small>Try adjusting your filters or search terms</small>
            </div>
        `;
        return;
    }
    
    productsGrid.innerHTML = products.map(product => createProductCard(product)).join('');
    
    // Add click event to product cards
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.add-to-cart-btn')) {
                const productId = card.dataset.id;
                openProductModal(productId);
            }
        });
    });
}

function createProductCard(product) {
    return `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image">
                <img src="${product.image_url}" alt="${product.name}" loading="lazy" 
                     onerror="this.src='https://images.unsplash.com/photo-1591561954557-26941169b49e?w=500'">
                ${product.stock < 10 ? '<span class="product-badge">Low Stock</span>' : ''}
                ${product.featured ? '<span class="product-badge featured">Featured</span>' : ''}
            </div>
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description.substring(0, 80)}...</p>
                <div class="product-rating">
                    <div class="stars">${generateStars(product.rating)}</div>
                    <span class="rating-count">(${product.reviews_count})</span>
                </div>
                <div class="product-footer">
                    <span class="product-price">₹${product.price.toFixed(2)}</span>
                    <button class="add-to-cart-btn" onclick="addToCart(${product.id}, event)">
                        <i class="fas fa-cart-plus"></i>
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `;
}

function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    let stars = '';
    for (let i = 0; i < fullStars; i++) stars += '<i class="fas fa-star"></i>';
    if (hasHalfStar) stars += '<i class="fas fa-star-half-alt"></i>';
    for (let i = 0; i < emptyStars; i++) stars += '<i class="far fa-star"></i>';
    
    return stars;
}

function renderCart() {
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-bag"></i>
                <p>Your cart is empty</p>
                <small>Start adding items to your cart</small>
            </div>
        `;
        updateCartTotals(0);
        updateCartBadge();
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-image">
                <img src="${item.image_url}" alt="${item.name}">
            </div>
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">${item.price.toLocaleString()}</div>
                <div class="cart-item-controls">
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="qty-display">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">
                        <i class="fas fa-plus"></i>
                    </button>
                    <button class="remove-btn" onclick="removeFromCart(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    const total = calculateTotal();
    updateCartTotals(total);
    updateCartBadge();
}

function updateCartTotals(total) {
    if (cartTotal) cartTotal.textContent = `${total.toLocaleString()}`;
    if (cartSubtotal) cartSubtotal.textContent = `${total.toLocaleString()}`;
}

function renderCheckoutSummary() {
    const checkoutItems = document.getElementById('checkoutItems');
    const checkoutTotal = document.getElementById('checkoutTotal');
    const checkoutSubtotal = document.getElementById('checkoutSubtotal');
    
    checkoutItems.innerHTML = cart.map(item => `
        <div class="summary-item">
            <span>${item.name} × ${item.quantity}</span>
            <span>${(item.price * item.quantity).toLocaleString()}</span>
        </div>
    `).join('');
    
    const subtotal = calculateTotal();
    let total = subtotal;
    
    // Calculate multi-item discount
    // 5% for 2 items, 10% for 3+ items
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    let multiItemDiscount = 0;
    let multiItemDiscountLabel = '';
    
    if (totalItems >= 3) {
        multiItemDiscount = subtotal * 0.10;
        multiItemDiscountLabel = 'Multi-Item Discount (10%)';
        total -= multiItemDiscount;
        document.getElementById('multiItemDiscount').style.display = 'flex';
        document.getElementById('multiItemDiscount').querySelector('span:first-child').innerHTML = `<i class="fas fa-tags"></i> ${multiItemDiscountLabel}:`;
        document.getElementById('multiItemDiscountAmount').textContent = `-${multiItemDiscount.toLocaleString()}`;
    } else if (totalItems >= 2) {
        multiItemDiscount = subtotal * 0.05;
        multiItemDiscountLabel = 'Multi-Item Discount (5%)';
        total -= multiItemDiscount;
        document.getElementById('multiItemDiscount').style.display = 'flex';
        document.getElementById('multiItemDiscount').querySelector('span:first-child').innerHTML = `<i class="fas fa-tags"></i> ${multiItemDiscountLabel}:`;
        document.getElementById('multiItemDiscountAmount').textContent = `-${multiItemDiscount.toLocaleString()}`;
    } else {
        document.getElementById('multiItemDiscount').style.display = 'none';
    }
    
    // Apply coupon discount - BUT only if NOT getting 10% multi-item discount
    let couponDiscountAmount = 0;
    if (appliedCoupon && totalItems < 3) {
        // Coupon code can only be used if not getting 10% discount
        if (appliedCoupon.type === 'percentage') {
            couponDiscountAmount = total * (appliedCoupon.discount / 100);
        } else if (appliedCoupon.type === 'fixed') {
            couponDiscountAmount = appliedCoupon.discount;
        }
        total -= couponDiscountAmount;
        document.getElementById('couponDiscount').style.display = 'flex';
        document.getElementById('couponDiscountAmount').textContent = `-${couponDiscountAmount.toLocaleString()}`;
    } else if (appliedCoupon && totalItems >= 3) {
        // Show message that coupon cannot be combined with 10% discount
        document.getElementById('couponDiscount').style.display = 'none';
        showCouponMessage('Coupon code cannot be combined with 10% multi-item discount', 'error');
    } else {
        document.getElementById('couponDiscount').style.display = 'none';
    }
    
    // Make sure total doesn't go negative
    total = Math.max(0, total);
    
    if (checkoutTotal) checkoutTotal.textContent = `${Math.round(total).toLocaleString()}`;
    if (checkoutSubtotal) checkoutSubtotal.textContent = `${subtotal.toLocaleString()}`;
}

// ========================================
// Cart Functions
// ========================================
function addToCart(productId, event) {
    if (event) {
        event.stopPropagation();
    }
    
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image_url: product.image_url,
            quantity: 1
        });
    }
    
    saveCart();
    renderCart();
    showToast('Product added to cart!');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    renderCart();
    showToast('Product removed from cart');
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        saveCart();
        renderCart();
    }
}

function calculateTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function updateCartBadge() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBadge.textContent = totalItems;
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        renderCart();
    }
}

function clearCart() {
    cart = [];
    saveCart();
    renderCart();
}

// ========================================
// Modal Functions
// ========================================
async function openProductModal(productId) {
    const product = await fetchProductById(productId);
    if (!product) return;
    
    currentProduct = product;
    
    modalBody.innerHTML = `
        <div class="product-detail">
            <div class="detail-image">
                <img src="${product.image_url}" alt="${product.name}">
            </div>
            <div class="detail-info">
                <div class="product-category">${product.category.toUpperCase()}</div>
                <h2>${product.name}</h2>
                <div class="product-rating">
                    <div class="stars">${generateStars(product.rating)}</div>
                    <span class="rating-count">(${product.reviews_count} reviews)</span>
                </div>
                <div class="detail-price">₹${product.price.toFixed(2)}</div>
                <p class="detail-description">${product.description}</p>
                <div class="detail-meta">
                    <div class="meta-item">
                        <span class="meta-label">Material:</span>
                        <span>${product.material}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Color:</span>
                        <span>${product.color}</span>
                    </div>
                    ${product.dimensions ? `
                        <div class="meta-item">
                            <span class="meta-label">Dimensions:</span>
                            <span>${product.dimensions}</span>
                        </div>
                    ` : ''}
                    <div class="meta-item">
                        <span class="meta-label">Stock:</span>
                        <span class="${product.stock > 0 ? 'in-stock' : 'out-of-stock'}">
                            ${product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
                        </span>
                    </div>
                </div>
                <div class="product-features">
                    <div class="feature-badge">
                        <i class="fas fa-truck"></i> Free Delivery
                    </div>
                    <div class="feature-badge">
                        <i class="fas fa-money-bill-wave"></i> Cash on Delivery
                    </div>
                    <div class="feature-badge">
                        <i class="fas fa-undo"></i> Easy Returns
                    </div>
                </div>
                <button class="btn btn-primary btn-large" onclick="addToCart(${product.id}); closeProductModal();" style="margin-top: 2rem; width: 100%;">
                    <i class="fas fa-cart-plus"></i> Add to Cart
                </button>
            </div>
        </div>
    `;
    
    productModal.classList.add('active');
    overlay.classList.add('active');
}

function closeProductModal() {
    productModal.classList.remove('active');
    overlay.classList.remove('active');
}

function openCheckout() {
    if (cart.length === 0) {
        showToast('Your cart is empty', 'error');
        return;
    }
    
    // Close cart sidebar
    if (cartSidebar.classList.contains('active')) {
        toggleCart();
    }
    
    // Open checkout in new full-screen tab
    const checkoutWindow = window.open('', '_blank');
    
    if (checkoutWindow) {
        // Generate checkout HTML
        const checkoutHTML = generateCheckoutHTML();
        checkoutWindow.document.write(checkoutHTML);
        checkoutWindow.document.close();
        
        // Try to maximize the window (may not work in all browsers due to security)
        checkoutWindow.moveTo(0, 0);
        checkoutWindow.resizeTo(screen.width, screen.height);
    } else {
        // Fallback: if popup blocked, open in same window
        showToast('Please allow popups to open checkout page', 'error');
        // Open in modal instead
        renderCheckoutSummary();
        checkoutModal.classList.add('active');
        overlay.classList.add('active');
    }
}

function closeCheckoutModal() {
    checkoutModal.classList.remove('active');
    overlay.classList.remove('active');
}

function closeAllModals() {
    productModal.classList.remove('active');
    checkoutModal.classList.remove('active');
    overlay.classList.remove('active');
    if (cartSidebar.classList.contains('active')) {
        toggleCart();
    }
}

// ========================================
// Coupon Functions
// ========================================
function applyCoupon() {
    const couponCode = document.getElementById('couponCode').value.trim().toUpperCase();
    const couponMessage = document.getElementById('couponMessage');
    
    if (!couponCode) {
        showCouponMessage('Please enter a coupon code', 'error');
        return;
    }
    
    if (validCoupons[couponCode]) {
        appliedCoupon = validCoupons[couponCode];
        appliedCoupon.code = couponCode;
        showCouponMessage(`Coupon "${couponCode}" applied successfully! ${appliedCoupon.type === 'percentage' ? appliedCoupon.discount + '%' : appliedCoupon.discount} discount`, 'success');
        renderCheckoutSummary();
    } else {
        appliedCoupon = null;
        showCouponMessage('Invalid coupon code', 'error');
        renderCheckoutSummary();
    }
}

function showCouponMessage(message, type) {
    const couponMessage = document.getElementById('couponMessage');
    couponMessage.textContent = message;
    couponMessage.className = `coupon-message ${type}`;
    couponMessage.style.display = 'block';
}

// ========================================
// Generate Checkout HTML for New Tab
// ========================================
function generateCheckoutHTML() {
    const subtotal = calculateTotal();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Calculate multi-item discount: 5% for 2 items, 10% for 3+ items
    let multiItemDiscount = 0;
    let discountLabel = '';
    if (totalItems >= 3) {
        multiItemDiscount = subtotal * 0.10;
        discountLabel = 'Multi-Item Discount (10%)';
    } else if (totalItems >= 2) {
        multiItemDiscount = subtotal * 0.05;
        discountLabel = 'Multi-Item Discount (5%)';
    }
    let total = subtotal - multiItemDiscount;
    
    // Apply coupon discount only if NOT getting 10% multi-item discount
    let couponDiscountAmount = 0;
    if (appliedCoupon && totalItems < 3) {
        if (appliedCoupon.type === 'percentage') {
            couponDiscountAmount = total * (appliedCoupon.discount / 100);
        } else {
            couponDiscountAmount = appliedCoupon.discount;
        }
        total -= couponDiscountAmount;
    }
    
    total = Math.max(0, Math.round(total));
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Checkout - AKH Bags Collection</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="styles.css">
    <style>
        body {
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            padding: 2rem;
        }
        .checkout-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 3rem;
            border-radius: 20px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.1);
        }
        .checkout-header {
            text-align: center;
            margin-bottom: 2rem;
            padding-bottom: 1.5rem;
            border-bottom: 3px solid #02303b;
        }
        .checkout-header h1 {
            color: #02303b;
            font-size: 2.5rem;
            margin-bottom: 0.5rem;
        }
        .checkout-badge {
            background: #e75900;
            color: white;
            padding: 0.8rem 1.5rem;
            border-radius: 50px;
            display: inline-block;
            margin-top: 1rem;
            font-weight: 600;
        }
    </style>
</head>
<body>
    <div class="checkout-container">
        <div class="checkout-header">
            <h1><i class="fas fa-shopping-cart"></i> Checkout</h1>
            <div class="checkout-badge">
                <i class="fas fa-truck"></i> Cash on Delivery | No Delivery Charges
            </div>
        </div>
        
        <form id="checkoutForm" class="checkout-form">
            <div class="form-group">
                <label for="customerName"><i class="fas fa-user"></i> Full Name</label>
                <input type="text" id="customerName" name="customerName" placeholder="Enter your full name">
            </div>
            
            <div class="form-group">
                <label for="customerPhone"><i class="fas fa-phone"></i> Phone Number</label>
                <input type="tel" id="customerPhone" name="customerPhone" placeholder="+92 (300) 1234567">
            </div>
            
            <div class="form-group">
                <label for="shippingAddress"><i class="fas fa-map-marker-alt"></i> Shipping Address</label>
                <textarea id="shippingAddress" name="shippingAddress" rows="3" placeholder="House/Flat No, Street Name, Area"></textarea>
            </div>
            
            <div class="form-group">
                <label for="city"><i class="fas fa-city"></i> City</label>
                <input type="text" id="city" name="city" placeholder="City">
            </div>
            
            <div class="form-group">
                <label for="orderNotes"><i class="fas fa-sticky-note"></i> Order Notes (Optional)</label>
                <textarea id="orderNotes" name="orderNotes" rows="2" placeholder="Any special instructions or notes"></textarea>
            </div>
            
            <div class="order-summary">
                <h3><i class="fas fa-receipt"></i> Order Summary</h3>
                ${cart.map(item => `
                    <div class="summary-item">
                        <span>${item.name} × ${item.quantity}</span>
                        <span>${(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                `).join('')}
                <div class="summary-divider"></div>
                <div class="summary-row">
                    <span>Subtotal:</span>
                    <span>${subtotal.toLocaleString()}</span>
                </div>
                ${multiItemDiscount > 0 ? `
                    <div class="summary-row discount">
                        <span><i class="fas fa-tags"></i> ${discountLabel}:</span>
                        <span>-${multiItemDiscount.toLocaleString()}</span>
                    </div>
                ` : ''}
                ${appliedCoupon && totalItems < 3 ? `
                    <div class="summary-row discount">
                        <span><i class="fas fa-ticket-alt"></i> Coupon Discount (${appliedCoupon.code}):</span>
                        <span>-${couponDiscountAmount.toLocaleString()}</span>
                    </div>
                ` : ''}
                <div class="summary-row">
                    <span>Delivery Charges:</span>
                    <span class="delivery-free">FREE</span>
                </div>
                <div class="summary-row total">
                    <span>Total Amount:</span>
                    <span>${total.toLocaleString()}</span>
                </div>
                <div class="payment-method">
                    <i class="fas fa-money-bill-wave"></i>
                    <strong>Payment Method:</strong> Cash on Delivery (COD)
                </div>
            </div>
            
            <button type="submit" class="btn btn-primary btn-block btn-large">
                <i class="fas fa-check-circle"></i> Place Order
            </button>
            <p class="form-note">
                <i class="fas fa-info-circle"></i> By placing this order, you agree to our Privacy Policy and Return Policy.
            </p>
        </form>
    </div>
    
    <script>
        const cart = ${JSON.stringify(cart)};
        const appliedCoupon = ${JSON.stringify(appliedCoupon)};
        
        document.getElementById('checkoutForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const orderData = {
                customer_name: document.getElementById('customerName').value,
                customer_phone: document.getElementById('customerPhone').value,
                shipping_address: document.getElementById('shippingAddress').value,
                city: document.getElementById('city').value,
                notes: document.getElementById('orderNotes').value || '',
                items: cart,
                total_amount: ${total},
                payment_method: 'COD',
                applied_coupon: appliedCoupon ? appliedCoupon.code : null
            };
            
            alert('✅ Order Placed Successfully!\\n\\nOrder Total: ${total.toLocaleString()}\\n\\nThank you for shopping with AKH Bags Collection!\\n\\nWe will contact you shortly on ' + orderData.customer_phone);
            
            // Clear cart in parent window
            if (window.opener && !window.opener.closed) {
                window.opener.postMessage({ action: 'clearCart' }, '*');
            }
            
            window.close();
        });
    </script>
</body>
</html>`;
}

// ========================================
// Checkout Functions
// ========================================
async function handleCheckout(e) {
    e.preventDefault();
    
    const formData = new FormData(checkoutForm);
    
    // Calculate final total with discounts
    const subtotal = calculateTotal();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Calculate multi-item discount: 5% for 2 items, 10% for 3+ items
    let multiItemDiscount = 0;
    if (totalItems >= 3) {
        multiItemDiscount = subtotal * 0.10;
    } else if (totalItems >= 2) {
        multiItemDiscount = subtotal * 0.05;
    }
    let total = subtotal - multiItemDiscount;
    
    // Apply coupon discount only if NOT getting 10% multi-item discount
    let couponDiscountAmount = 0;
    if (appliedCoupon && totalItems < 3) {
        if (appliedCoupon.type === 'percentage') {
            couponDiscountAmount = total * (appliedCoupon.discount / 100);
        } else {
            couponDiscountAmount = appliedCoupon.discount;
        }
        total -= couponDiscountAmount;
    }
    
    total = Math.max(0, Math.round(total));
    
    const orderData = {
        customer_name: formData.get('customerName'),
        customer_email: formData.get('customerEmail') || 'noemail@akhbags.com',
        customer_phone: formData.get('customerPhone'),
        shipping_address: formData.get('shippingAddress'),
        city: formData.get('city'),
        state: 'Pakistan',
        pincode: '',
        notes: formData.get('orderNotes') || '',
        items: cart,
        total_amount: total,
        payment_method: 'COD'
    };
    
    const submitBtn = checkoutForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    
    try {
        // Save order to database
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(orderData)
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            showToast('Order placed successfully!');
            
            setTimeout(() => {
                alert(`✅ Order Confirmed!\n\nOrder Number: ${data.order_number}\nTotal Amount: Rs ${total.toLocaleString()}\n${totalItems >= 2 ? `Multi-Item Discount: -Rs ${multiItemDiscount.toLocaleString()}\n` : ''}${appliedCoupon ? `Coupon Discount: -Rs ${couponDiscountAmount.toLocaleString()}\n` : ''}\nPayment: Cash on Delivery\nDelivery: FREE\n\nThank you for shopping with AKH Bags Collection!\nWe will contact you at ${orderData.customer_phone}`);
                
                clearCart();
                appliedCoupon = null;
                closeCheckoutModal();
                checkoutForm.reset();
            }, 500);
        } else {
            throw new Error(data.error || 'Failed to place order');
        }
    } catch (error) {
        console.error('Checkout error:', error);
        showToast('Order failed. Please try again.', 'error');
        alert('Order submission failed. Please try again or contact us at +92 349 1887803');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
}

// ========================================
// Filter Functions
// ========================================
function filterByCategory(categorySlug) {
    categoryFilter.value = categorySlug;
    handleFilters();
    
    // Scroll to products section
    const productsSection = document.getElementById('products');
    if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function clearFilters() {
    categoryFilter.value = 'all';
    sortFilter.value = '';
    searchInput.value = '';
    
    // Reset size and color filters
    const sizeFilter = document.getElementById('sizeFilter');
    const colorFilter = document.getElementById('colorFilter');
    if (sizeFilter) sizeFilter.value = 'all';
    if (colorFilter) colorFilter.value = 'all';
    
    // Apply filters to show all products
    applyFilters();
    showToast('Filters cleared', 'success');
}

function handleSearch() {
    applyFilters();
}

function handleFilters() {
    applyFilters();
}

// New function to apply all filters to static products
function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value.toLowerCase();
    const selectedSize = document.getElementById('sizeFilter')?.value.toLowerCase() || 'all';
    const selectedColor = document.getElementById('colorFilter')?.value.toLowerCase() || 'all';
    const selectedSort = sortFilter.value;
    
    // Get all product cards
    const productCards = Array.from(document.querySelectorAll('#productsGrid .product-card'));
    
    // Filter products
    let visibleProducts = [];
    
    productCards.forEach(card => {
        const title = card.querySelector('.product-title')?.textContent.toLowerCase() || '';
        const categoryMeta = card.querySelector('.product-meta')?.textContent.toLowerCase() || '';
        const priceText = card.querySelector('.product-price')?.textContent || '0';
        const ratingText = card.querySelector('.product-rating span')?.textContent || '0';
        
        // Extract price (first number)
        const price = parseInt(priceText.replace(/[^0-9]/g, '')) || 0;
        const rating = parseFloat(ratingText.replace(/[()]/g, '')) || 0;
        
        // Search filter
        let matchesSearch = searchTerm === '' || 
                          title.includes(searchTerm) || 
                          categoryMeta.includes(searchTerm);
        
        // Category filter
        let matchesCategory = selectedCategory === 'all' || 
                             title.includes(selectedCategory) ||
                             categoryMeta.includes(selectedCategory) ||
                             (selectedCategory === 'tote' && title.includes('tote')) ||
                             (selectedCategory === 'shoulder' && title.includes('shoulder')) ||
                             (selectedCategory === 'handbag' && title.includes('handbag')) ||
                             (selectedCategory === 'crossbody' && title.includes('crossbody')) ||
                             (selectedCategory === 'clutch' && title.includes('clutch')) ||
                             (selectedCategory === 'work' && (title.includes('work') || title.includes('office') || title.includes('business')));
        
        // Size filter
        let matchesSize = selectedSize === 'all' || categoryMeta.includes(selectedSize);
        
        // Color filter  
        let matchesColor = selectedColor === 'all' || categoryMeta.includes(selectedColor);
        
        // Show or hide product
        if (matchesSearch && matchesCategory && matchesSize && matchesColor) {
            card.style.display = 'block';
            visibleProducts.push({ card, price, rating, title });
        } else {
            card.style.display = 'none';
        }
    });
    
    // Apply sorting
    if (selectedSort && visibleProducts.length > 0) {
        const productsGrid = document.getElementById('productsGrid');
        
        // Sort visible products
        if (selectedSort === 'price-asc') {
            visibleProducts.sort((a, b) => a.price - b.price);
        } else if (selectedSort === 'price-desc') {
            visibleProducts.sort((a, b) => b.price - a.price);
        } else if (selectedSort === 'rating') {
            visibleProducts.sort((a, b) => b.rating - a.rating);
        } else if (selectedSort === 'newest') {
            // Keep original order for newest (already in DOM order)
        }
        
        // Reorder DOM elements
        visibleProducts.forEach(item => {
            productsGrid.appendChild(item.card);
        });
    }
    
    // Show "no products" message if nothing matches
    const allHidden = productCards.every(card => card.style.display === 'none');
    
    if (allHidden) {
        const noResultsDiv = document.getElementById('noResultsMessage');
        if (!noResultsDiv) {
            const message = document.createElement('div');
            message.id = 'noResultsMessage';
            message.className = 'no-results';
            message.innerHTML = `
                <i class="fas fa-search" style="font-size: 48px; color: #ccc; margin-bottom: 1rem;"></i>
                <h3>No products found</h3>
                <p>Try adjusting your filters or search terms</p>
            `;
            message.style.cssText = 'grid-column: 1/-1; text-align: center; padding: 3rem; color: #666;';
            document.getElementById('productsGrid').appendChild(message);
        }
    } else {
        const noResultsDiv = document.getElementById('noResultsMessage');
        if (noResultsDiv) {
            noResultsDiv.remove();
        }
    }
}

// ========================================
// UI Functions
// ========================================
function toggleCart() {
    cartSidebar.classList.toggle('active');
    overlay.classList.toggle('active');
}

function toggleMobileMenu() {
    navMenu.classList.toggle('active');
}

function showToast(message, type = 'success') {
    toastMessage.textContent = message;
    toast.className = 'toast show';
    toast.style.background = type === 'error' ? '#f44336' : '#4caf50';
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function showError(message) {
    productsGrid.innerHTML = `
        <div class="loading">
            <i class="fas fa-exclamation-circle"></i>
            <p>${message}</p>
        </div>
    `;
}

// ========================================
// Utility Functions
// ========================================
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ========================================
// SEO - Structured Data (JSON-LD)
// ========================================
function insertStructuredData() {
    const structuredData = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": "AKH Bags Collection",
        "description": "Premium women's bags, handbags, and purses with Cash on Delivery",
        "url": window.location.origin,
        "potentialAction": {
            "@type": "SearchAction",
            "target": {
                "@type": "EntryPoint",
                "urlTemplate": `${window.location.origin}?search={search_term_string}`
            },
            "query-input": "required name=search_term_string"
        }
    };
    
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(structuredData);
    document.head.appendChild(script);
}

// ========================================
// Hero Slider Auto-Rotation
// ========================================
let currentSlideIndex = 0;
let autoSlideInterval;
let isTransitioning = false;

function showSlide(index) {
    const slides = document.querySelectorAll('.hero-slide-full');
    const dots = document.querySelectorAll('.dot');
    
    if (!slides.length || isTransitioning) return;
    
    isTransitioning = true;
    
    // Store previous slide index
    const previousSlideIndex = currentSlideIndex;
    
    // Wrap around
    if (index >= slides.length) {
        currentSlideIndex = 0;
    } else if (index < 0) {
        currentSlideIndex = slides.length - 1;
    } else {
        currentSlideIndex = index;
    }
    
    // Add active to new slide FIRST (crossfade effect)
    slides[currentSlideIndex].classList.add('active');
    
    // Update dots
    dots.forEach(dot => dot.classList.remove('active'));
    if (dots[currentSlideIndex]) {
        dots[currentSlideIndex].classList.add('active');
    }
    
    // Remove active from previous slide after a tiny delay (allows crossfade)
    setTimeout(() => {
        slides.forEach((slide, idx) => {
            if (idx !== currentSlideIndex) {
                slide.classList.remove('active');
            }
        });
    }, 50);
    
    // Allow next transition after animation completes
    setTimeout(() => {
        isTransitioning = false;
    }, 1000); // Match CSS transition duration
}

function nextSlide() {
    showSlide(currentSlideIndex + 1);
}

function currentSlide(index) {
    if (autoSlideInterval) {
        clearInterval(autoSlideInterval);
    }
    showSlide(index);
    startAutoSlide();
}

function startAutoSlide() {
    if (autoSlideInterval) {
        clearInterval(autoSlideInterval);
    }
    autoSlideInterval = setInterval(nextSlide, 5000); // Change slide every 5 seconds
}

// Start auto-rotation when page loads
document.addEventListener('DOMContentLoaded', () => {
    const heroSlides = document.querySelector('.hero-slide-full');
    if (heroSlides) {
        // Ensure first slide is active on load
        const slides = document.querySelectorAll('.hero-slide-full');
        if (slides.length > 0) {
            slides[0].classList.add('active');
        }
        startAutoSlide();
    }
});

// Listen for messages from checkout window
window.addEventListener('message', (event) => {
    if (event.data.action === 'clearCart') {
        clearCart();
        showToast('Order placed successfully!');
    }
});

// ========================================
// Product Database with Multiple Images - ALL PRODUCTS
// ========================================
const productsDatabase = {
    1: {
        id: 1,
        name: "Premium Leather Tote",
        price: 4999,
        description: "Spacious and elegant leather tote perfect for work or travel. Made with premium quality leather. Features multiple compartments and adjustable straps for maximum comfort.",
        rating: 5.0,
        reviews: 150,
        material: "Genuine Leather",
        dimensions: "40cm x 30cm x 15cm",
        stock: 25,
        images: {
            brown: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            maroon: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            green: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    2: {
        id: 2,
        name: "Designer Shoulder Bag",
        price: 2099,
        description: "Stylish shoulder bag with premium hardware and detailing. Perfect for daily use. Features secure zipper closure and interior pockets for organization.",
        rating: 4.5,
        reviews: 89,
        material: "Synthetic Leather",
        dimensions: "30cm x 20cm x 10cm",
        stock: 18,
        images: {
            brown: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            maroon: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            green: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    3: {
        id: 3,
        name: "Elegant Evening Clutch",
        price: 1899,
        description: "Perfect clutch for special occasions with chain strap. Elegant and sophisticated design with premium finish. Ideal for parties and formal events.",
        rating: 4.0,
        reviews: 67,
        material: "Premium Fabric",
        dimensions: "25cm x 15cm x 5cm",
        stock: 30,
        images: {
            brown: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            maroon: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            green: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    4: {
        id: 4,
        name: "Classic Handbag",
        price: 3799,
        description: "Professional bag with laptop compartment and organizer pockets. Timeless design perfect for work or business meetings. Made with durable materials.",
        rating: 4.9,
        reviews: 120,
        material: "Genuine Leather",
        dimensions: "35cm x 25cm x 12cm",
        stock: 22,
        images: {
            brown: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            maroon: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            green: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    5: {
        id: 5,
        name: "Vintage Messenger",
        price: 2249,
        description: "Stylish messenger bag perfect for casual and work use. Features adjustable shoulder strap and multiple pockets for easy organization.",
        rating: 4.6,
        reviews: 95,
        material: "Canvas & Leather",
        dimensions: "35cm x 28cm x 12cm",
        stock: 20,
        images: {
            brown: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            maroon: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            green: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    6: {
        id: 6,
        name: "Mini Crossbody",
        price: 1599,
        description: "Compact and lightweight bag perfect for everyday use. Long adjustable strap for comfortable crossbody wear. Ideal for essentials.",
        rating: 4.3,
        reviews: 78,
        material: "Synthetic Leather",
        dimensions: "20cm x 15cm x 8cm",
        stock: 35,
        images: {
            brown: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            maroon: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            green: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    7: {
        id: 7,
        name: "Business Tote",
        price: 3299,
        description: "Spacious tote bag with multiple compartments for work essentials. Professional design suitable for office use. Durable and stylish.",
        rating: 4.8,
        reviews: 110,
        material: "Genuine Leather",
        dimensions: "38cm x 30cm x 14cm",
        stock: 15,
        images: {
            brown: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            maroon: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            green: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    8: {
        id: 8,
        name: "Party Clutch",
        price: 1499,
        description: "Elegant clutch with crystal embellishments for special occasions. Removable chain strap included. Perfect for weddings and parties.",
        rating: 4.5,
        reviews: 88,
        material: "Satin & Crystals",
        dimensions: "24cm x 12cm x 6cm",
        stock: 28,
        images: {
            brown: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            maroon: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            green: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    9: {
        id: 9,
        name: "Casual Backpack",
        price: 2199,
        description: "Versatile backpack with padded straps and water bottle holder. Multiple compartments for organized storage. Perfect for daily use or travel.",
        rating: 4.2,
        reviews: 92,
        material: "Nylon & Leather",
        dimensions: "32cm x 40cm x 16cm",
        stock: 25,
        images: {
            brown: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            maroon: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            green: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    10: {
        id: 10,
        name: "Summer Collection Bag",
        price: 1499,
        description: "Vibrant summer bag with spacious compartments. Perfect for beach trips and casual outings. Lightweight and stylish design with durable materials.",
        rating: 5.0,
        reviews: 85,
        material: "Canvas & Synthetic",
        dimensions: "30cm x 25cm x 10cm",
        stock: 20,
        images: {
            brown: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            maroon: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            green: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    11: {
        id: 11,
        name: "Classic Leather Handbag",
        price: 1799,
        description: "Elegant leather handbag with timeless design. Features secure closure and multiple interior pockets. Perfect for everyday use and special occasions.",
        rating: 4.6,
        reviews: 102,
        material: "Genuine Leather",
        dimensions: "28cm x 22cm x 12cm",
        stock: 18,
        images: {
            brown: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            maroon: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            green: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    12: {
        id: 12,
        name: "Trendy Crossbody",
        price: 1299,
        description: "Compact crossbody bag with adjustable strap. Modern design with secure zipper closure. Ideal for hands-free convenience and style.",
        rating: 4.2,
        reviews: 75,
        material: "Synthetic Leather",
        dimensions: "22cm x 18cm x 8cm",
        stock: 30,
        images: {
            brown: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            maroon: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            green: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    13: {
        id: 13,
        name: "Elegant Leather Tote",
        price: 2999,
        description: "Sophisticated leather tote with modern styling. Spacious interior with multiple compartments. Perfect for work and travel.",
        rating: 4.5,
        reviews: 68,
        material: "Genuine Leather",
        dimensions: "35cm x 28cm x 14cm",
        stock: 15,
        images: {
            brown: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            maroon: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            green: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    14: {
        id: 14,
        name: "Classic Shoulder Bag",
        price: 1999,
        description: "Timeless shoulder bag with elegant hardware. Features adjustable strap and secure closure. Versatile and stylish for any occasion.",
        rating: 5.0,
        reviews: 110,
        material: "Premium Leather",
        dimensions: "30cm x 20cm x 10cm",
        stock: 22,
        images: {
            brown: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            maroon: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            green: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    15: {
        id: 15,
        name: "Designer Handbag",
        price: 3499,
        description: "Luxury designer handbag with premium craftsmanship. Features elegant detailing and spacious interior. Perfect for making a statement.",
        rating: 4.0,
        reviews: 55,
        material: "Designer Leather",
        dimensions: "32cm x 24cm x 12cm",
        stock: 10,
        images: {
            brown: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            maroon: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            green: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    16: {
        id: 16,
        name: "Premium Leather Bag",
        price: 4299,
        description: "High-quality premium leather bag with multiple compartments. Durable and stylish for everyday use.",
        rating: 5.0,
        reviews: 88,
        material: "Genuine Leather",
        dimensions: "35cm x 28cm x 14cm",
        stock: 12,
        images: {
            brown: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            maroon: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            green: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    17: {
        id: 17,
        name: "Stylish Crossbody Bag",
        price: 1699,
        description: "Compact crossbody bag perfect for daily use. Adjustable strap and secure zipper closure.",
        rating: 4.5,
        reviews: 72,
        material: "Synthetic Leather",
        dimensions: "22cm x 18cm x 8cm",
        stock: 25,
        images: {
            brown: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            maroon: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            green: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    18: {
        id: 18,
        name: "Luxury Evening Clutch",
        price: 2399,
        description: "Elegant evening clutch with crystal embellishments. Perfect for formal events and parties.",
        rating: 4.2,
        reviews: 45,
        material: "Premium Fabric",
        dimensions: "25cm x 15cm x 5cm",
        stock: 18,
        images: {
            brown: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            maroon: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            green: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    19: {
        id: 19,
        name: "Chic Tote Bag",
        price: 2699,
        description: "Spacious chic tote bag with comfortable handles. Perfect for shopping and travel.",
        rating: 4.8,
        reviews: 95,
        material: "Canvas & Leather",
        dimensions: "38cm x 32cm x 15cm",
        stock: 20,
        images: {
            brown: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            maroon: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            green: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    20: {
        id: 20,
        name: "Vintage Messenger Bag",
        price: 2199,
        description: "Classic vintage messenger bag with adjustable strap. Multiple pockets for organization.",
        rating: 4.6,
        reviews: 68,
        material: "Canvas & Leather",
        dimensions: "32cm x 25cm x 10cm",
        stock: 16,
        images: {
            brown: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            maroon: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            green: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    21: {
        id: 21,
        name: "Modern Satchel Bag",
        price: 2879,
        description: "Contemporary satchel bag with modern design. Features secure closure and interior pockets.",
        rating: 4.3,
        reviews: 58,
        material: "Synthetic Leather",
        dimensions: "30cm x 22cm x 12cm",
        stock: 22,
        images: {
            brown: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            maroon: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            green: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    22: {
        id: 22,
        name: "Executive Work Bag",
        price: 3999,
        description: "Professional executive bag with laptop compartment. Premium quality for business professionals.",
        rating: 4.9,
        reviews: 105,
        material: "Genuine Leather",
        dimensions: "40cm x 30cm x 15cm",
        stock: 14,
        images: {
            brown: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            maroon: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            green: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    23: {
        id: 23,
        name: "Casual Day Bag",
        price: 1329,
        description: "Lightweight casual bag perfect for everyday use. Comfortable and stylish design.",
        rating: 4.4,
        reviews: 78,
        material: "Canvas",
        dimensions: "28cm x 20cm x 10cm",
        stock: 28,
        images: {
            brown: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            maroon: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            green: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    24: {
        id: 24,
        name: "Elegant Party Purse",
        price: 2799,
        description: "Sophisticated party purse with chain strap. Perfect for weddings and special occasions.",
        rating: 4.7,
        reviews: 62,
        material: "Satin & Crystals",
        dimensions: "24cm x 14cm x 6cm",
        stock: 19,
        images: {
            brown: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            maroon: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            green: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    25: {
        id: 25,
        name: "Luxury Tote Black",
        price: 1649,
        description: "Premium black tote bag with elegant design. Spacious and durable for daily use.",
        rating: 4.9,
        reviews: 112,
        material: "Genuine Leather",
        dimensions: "36cm x 28cm x 14cm",
        stock: 17,
        images: {
            brown: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            maroon: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            green: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    26: {
        id: 26,
        name: "Mini Crossbody Pink",
        price: 1499,
        description: "Cute mini crossbody bag in trendy pink color. Perfect for casual outings.",
        rating: 4.1,
        reviews: 54,
        material: "Synthetic Leather",
        dimensions: "20cm x 15cm x 8cm",
        stock: 32,
        images: {
            brown: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            maroon: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            green: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    27: {
        id: 27,
        name: "Office Handbag",
        price: 3299,
        description: "Professional office handbag with multiple compartments. Elegant and functional design.",
        rating: 4.6,
        reviews: 87,
        material: "Genuine Leather",
        dimensions: "32cm x 24cm x 12cm",
        stock: 15,
        images: {
            brown: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            maroon: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            green: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    28: {
        id: 28,
        name: "Travel Duffle Bag",
        price: 3199,
        description: "Spacious travel duffle bag with durable construction. Perfect for weekend trips.",
        rating: 4.8,
        reviews: 96,
        material: "Canvas & Leather",
        dimensions: "50cm x 30cm x 25cm",
        stock: 13,
        images: {
            brown: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            maroon: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            green: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    29: {
        id: 29,
        name: "Evening Clutch Gold",
        price: 2199,
        description: "Glamorous gold evening clutch with metallic finish. Perfect for formal events.",
        rating: 4.2,
        reviews: 48,
        material: "Metallic Fabric",
        dimensions: "26cm x 14cm x 5cm",
        stock: 21,
        images: {
            brown: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            maroon: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            green: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    30: {
        id: 30,
        name: "Casual Backpack",
        price: 1949,
        description: "Versatile casual backpack with padded straps. Perfect for daily commute and travel.",
        rating: 4.5,
        reviews: 82,
        material: "Nylon & Leather",
        dimensions: "32cm x 40cm x 16cm",
        stock: 24,
        images: {
            brown: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            maroon: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            green: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    31: {
        id: 31,
        name: "Designer Sling Bag",
        price: 2599,
        description: "Trendy designer sling bag with adjustable strap. Compact yet spacious design.",
        rating: 5.0,
        reviews: 74,
        material: "Premium Leather",
        dimensions: "25cm x 18cm x 8cm",
        stock: 19,
        images: {
            brown: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            maroon: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            green: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    32: {
        id: 32,
        name: "Vintage Leather Tote",
        price: 2249,
        description: "Classic vintage leather tote with timeless appeal. Durable and stylish.",
        rating: 4.7,
        reviews: 91,
        material: "Genuine Leather",
        dimensions: "38cm x 32cm x 15cm",
        stock: 16,
        images: {
            brown: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            maroon: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            green: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    33: {
        id: 33,
        name: "Party Clutch Pearl",
        price: 1799,
        description: "Elegant pearl embellished party clutch. Perfect for special occasions and weddings.",
        rating: 4.3,
        reviews: 57,
        material: "Satin & Pearls",
        dimensions: "24cm x 12cm x 5cm",
        stock: 23,
        images: {
            brown: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            maroon: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            green: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    34: {
        id: 34,
        name: "Business Briefcase",
        price: 4499,
        description: "Professional business briefcase with laptop compartment. Premium quality for executives.",
        rating: 4.9,
        reviews: 108,
        material: "Genuine Leather",
        dimensions: "42cm x 32cm x 12cm",
        stock: 11,
        images: {
            brown: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            maroon: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            green: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    35: {
        id: 35,
        name: "Bucket Bag Chic",
        price: 1799,
        description: "Trendy bucket bag with drawstring closure. Fashionable and functional design.",
        rating: 4.4,
        reviews: 66,
        material: "Synthetic Leather",
        dimensions: "28cm x 30cm x 15cm",
        stock: 27,
        images: {
            brown: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            maroon: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"],
            green: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"]
        },
        colors: ["brown", "maroon", "green"]
    },
    36: {
        id: 36,
        name: "Trendy Shoulder Bag",
        price: 2899,
        description: "Modern trendy shoulder bag with premium hardware. Perfect for fashion-forward individuals.",
        rating: 4.8,
        reviews: 99,
        material: "Premium Leather",
        dimensions: "30cm x 22cm x 10cm",
        stock: 18,
        images: {
            brown: ["images/products/p3.png", "images/products/p3.png", "images/products/p3.png"],
            maroon: ["images/products/p2.png", "images/products/p2.png", "images/products/p2.png"],
            green: ["images/products/p1.png", "images/products/p1.png", "images/products/p1.png"]
        },
        colors: ["brown", "maroon", "green"]
    }
};

let selectedColor = 'brown';
let selectedProduct = null;

// ========================================
// Product Detail Modal Functions
// ========================================
function openProductDetail(productId) {
    const product = productsDatabase[productId];
    if (!product) return;
    
    selectedProduct = product;
    selectedColor = product.colors[0]; // Default to first color
    
    const mainImage = product.images[selectedColor][0];
    
    modalBody.innerHTML = `
        <div class="product-detail">
            <div class="detail-image-container">
                <div class="detail-image">
                    <img src="${mainImage}" alt="${product.name}" id="mainProductImage">
                </div>
                <div class="image-thumbnails">
                    ${product.images[selectedColor].map((img, idx) => `
                        <div class="thumbnail ${idx === 0 ? 'active' : ''}" onclick="changeMainImage('${img}', ${idx})">
                            <img src="${img}" alt="View ${idx + 1}">
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="detail-info">
                <h2>${product.name}</h2>
                <div class="product-rating">
                    <div class="stars">${generateStars(product.rating)}</div>
                    <span class="rating-count">(${product.reviews} reviews)</span>
                </div>
                <div class="detail-price">${product.price.toLocaleString()}</div>
                <p class="detail-description">${product.description}</p>
                
                <div class="color-selector">
                    <h4>Select Color:</h4>
                    <div class="color-options">
                        ${product.colors.map(color => `
                            <div class="color-option ${color} ${color === selectedColor ? 'active' : ''}" 
                                 onclick="selectColor('${color}', ${productId})">
                                ${color.charAt(0).toUpperCase() + color.slice(1)}
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="detail-meta">
                    <div class="meta-item">
                        <span class="meta-label">Material:</span>
                        <span>${product.material}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Dimensions:</span>
                        <span>${product.dimensions}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Stock:</span>
                        <span class="in-stock">${product.stock} available</span>
                    </div>
                </div>
                
                <div class="product-features">
                    <div class="feature-badge">
                        <i class="fas fa-truck"></i> Free Delivery
                    </div>
                    <div class="feature-badge">
                        <i class="fas fa-money-bill-wave"></i> Cash on Delivery
                    </div>
                    <div class="feature-badge">
                        <i class="fas fa-undo"></i> Easy Returns
                    </div>
                </div>
                
                <button class="btn btn-primary btn-large" onclick="addProductToCart(${product.id}, '${product.name}', ${product.price}, '${mainImage}'); closeProductModal();" 
                        style="margin-top: 2rem; width: 100%;">
                    <i class="fas fa-cart-plus"></i> Add to Cart
                </button>
            </div>
        </div>
    `;
    
    productModal.classList.add('active');
    overlay.classList.add('active');
}

function selectColor(color, productId) {
    selectedColor = color;
    const product = productsDatabase[productId];
    
    // Update color option active state
    document.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('active'));
    event.target.classList.add('active');
    
    // Update main image
    const newImage = product.images[color][0];
    document.getElementById('mainProductImage').src = newImage;
    
    // Update thumbnails
    const thumbnailsContainer = document.querySelector('.image-thumbnails');
    thumbnailsContainer.innerHTML = product.images[color].map((img, idx) => `
        <div class="thumbnail ${idx === 0 ? 'active' : ''}" onclick="changeMainImage('${img}', ${idx})">
            <img src="${img}" alt="View ${idx + 1}">
        </div>
    `).join('');
}

function changeMainImage(imageSrc, index) {
    document.getElementById('mainProductImage').src = imageSrc;
    
    // Update thumbnail active state
    document.querySelectorAll('.thumbnail').forEach((thumb, idx) => {
        thumb.classList.toggle('active', idx === index);
    });
}

// ========================================
// Add to Cart Function for Static Products
// ========================================
function addProductToCart(productId, name, price, image) {
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: productId,
            name: name,
            price: price,
            image_url: image,
            quantity: 1
        });
    }
    
    saveCart();
    renderCart();
    showToast('Product added to cart!');
}

// ========================================
// Static Products Event Listeners
// ========================================
function initStaticProductsEventListeners() {
    console.log('Initializing product click handlers...');
    
    // Add click event to product cards for detail view
    const productCards = document.querySelectorAll('.product-card');
    console.log(`Found ${productCards.length} product cards`);
    
    productCards.forEach((card, index) => {
        const productId = card.dataset.productId;
        if (productId) {
            card.style.cursor = 'pointer';
            
            // Add hover effect
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-5px)';
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
            
            // Add click event for detail view
            card.addEventListener('click', (e) => {
                // Don't open if clicking add to cart button
                if (!e.target.closest('.add-to-cart-btn')) {
                    console.log(`Opening product detail for ID: ${productId}`);
                    openProductDetail(parseInt(productId));
                }
            });
            
            console.log(`Added click handler to product ${productId}`);
        }
    });
    
    // Add event listeners to all "Add to Cart" buttons in static products
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    console.log(`Found ${addToCartButtons.length} add to cart buttons`);
    
    addToCartButtons.forEach(button => {
        // Remove any existing click listeners by cloning
        const newButton = button.cloneNode(true);
        button.parentNode.replaceChild(newButton, button);
        
        newButton.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent card click event
            
            // Get product info from the card
            const card = newButton.closest('.product-card');
            const productId = card.dataset.productId;
            
            if (productId && productsDatabase[productId]) {
                const product = productsDatabase[productId];
                console.log(`Adding product ${productId} to cart from button`);
                addProductToCart(product.id, product.name, product.price, product.images[product.colors[0]][0]);
            } else {
                // Fallback for products without IDs
                const title = card.querySelector('.product-title')?.textContent || 'Product';
                const priceText = card.querySelector('.product-price')?.textContent || '0';
                const price = parseInt(priceText.replace(/[^0-9]/g, '')) || 0;
                const image = card.querySelector('.product-image img')?.src || '';
                
                console.log(`Adding fallback product to cart: ${title}`);
                addProductToCart(Date.now(), title, price, image);
            }
        });
    });
    
    console.log('Product click handlers initialized successfully!');
}

// Make functions globally accessible
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.openProductModal = openProductModal;
window.closeProductModal = closeProductModal;
window.filterByCategory = filterByCategory;
window.currentSlide = currentSlide;
window.initStaticProductsEventListeners = initStaticProductsEventListeners;
window.openProductDetail = openProductDetail;
window.selectColor = selectColor;
window.changeMainImage = changeMainImage;
window.addProductToCart = addProductToCart;
