// ===== Product Data =====
const products = [
    { id: 1, name: "Organic Apples", category: "fruits", price: 4.99, emoji: "🍎", badge: "Popular" },
    { id: 2, name: "Fresh Bananas", category: "fruits", price: 2.49, emoji: "🍌", badge: null },
    { id: 3, name: "Strawberries", category: "fruits", price: 5.99, emoji: "🍓", badge: "Seasonal" },
    { id: 4, name: "Avocados", category: "fruits", price: 3.99, emoji: "🥑", badge: null },
    { id: 5, name: "Broccoli", category: "vegetables", price: 2.99, emoji: "🥦", badge: null },
    { id: 6, name: "Carrots", category: "vegetables", price: 1.99, emoji: "🥕", badge: "Organic" },
    { id: 7, name: "Tomatoes", category: "vegetables", price: 3.49, emoji: "🍅", badge: null },
    { id: 8, name: "Spinach", category: "vegetables", price: 3.29, emoji: "🥬", badge: "Fresh" },
    { id: 9, name: "Whole Milk", category: "dairy", price: 4.49, emoji: "🥛", badge: null },
    { id: 10, name: "Cheddar Cheese", category: "dairy", price: 6.99, emoji: "🧀", badge: "Premium" },
    { id: 11, name: "Greek Yogurt", category: "dairy", price: 5.49, emoji: "🍶", badge: null },
    { id: 12, name: "Fresh Bread", category: "bakery", price: 3.99, emoji: "🍞", badge: "Baked Daily" },
    { id: 13, name: "Croissants", category: "bakery", price: 4.99, emoji: "🥐", badge: "Popular" },
    { id: 14, name: "Blueberry Muffins", category: "bakery", price: 5.49, emoji: "🧁", badge: null },
    { id: 15, name: "Oranges", category: "fruits", price: 3.99, emoji: "🍊", badge: null },
    { id: 16, name: "Bell Peppers", category: "vegetables", price: 2.79, emoji: "🫑", badge: "Organic" },
];

// ===== State =====
let cart = [];
let currentFilter = "all";

// ===== DOM Elements =====
const navbar = document.getElementById("navbar");
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const productsGrid = document.getElementById("products-grid");
const filterBtns = document.querySelectorAll(".filter-btn");
const cartBtn = document.getElementById("cart-btn");
const cartSidebar = document.getElementById("cart-sidebar");
const cartOverlay = document.getElementById("cart-overlay");
const cartClose = document.getElementById("cart-close");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartFooter = document.getElementById("cart-footer");
const cartTotalPrice = document.getElementById("cart-total-price");
const contactForm = document.getElementById("contact-form");
const newsletterForm = document.getElementById("newsletter-form");

// ===== Initialize =====
document.addEventListener("DOMContentLoaded", () => {
    renderProducts(products);
    setupEventListeners();
    setupScrollAnimations();
});

// ===== Event Listeners =====
function setupEventListeners() {
    // Navbar scroll effect
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
        updateActiveNavLink();
    });

    // Mobile menu toggle
    menuToggle.addEventListener("click", () => {
        navLinks.classList.toggle("active");
        menuToggle.classList.toggle("active");
    });

    // Close mobile menu on link click
    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("active");
            menuToggle.classList.remove("active");
        });
    });

    // Product filters
    filterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            filterBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            currentFilter = btn.dataset.filter;
            const filtered =
                currentFilter === "all"
                    ? products
                    : products.filter((p) => p.category === currentFilter);
            renderProducts(filtered);
        });
    });

    // Cart
    cartBtn.addEventListener("click", openCart);
    cartClose.addEventListener("click", closeCart);
    cartOverlay.addEventListener("click", closeCart);

    // Contact form
    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        showToast("Message sent successfully! We'll get back to you soon.");
        contactForm.reset();
    });

    // Newsletter form
    newsletterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        showToast("Thanks for subscribing! Check your email for confirmation.");
        newsletterForm.reset();
    });
}

// ===== Render Products =====
function renderProducts(productList) {
    productsGrid.innerHTML = productList
        .map(
            (product) => `
        <div class="product-card" data-category="${product.category}">
            <div class="product-image">
                ${product.emoji}
                ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="category">${product.category.charAt(0).toUpperCase() + product.category.slice(1)}</p>
                <div class="product-footer">
                    <span class="product-price">$${product.price.toFixed(2)}</span>
                    <button class="add-to-cart" onclick="addToCart(${product.id})" aria-label="Add ${product.name} to cart">+</button>
                </div>
            </div>
        </div>
    `
        )
        .join("");
}

// ===== Cart Functions =====
function addToCart(productId) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const existingItem = cart.find((item) => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCart();
    showToast(`${product.name} added to cart!`);
}

function removeFromCart(productId) {
    cart = cart.filter((item) => item.id !== productId);
    updateCart();
}

function updateCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    cartCount.textContent = totalItems;

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="cart-empty">Your cart is empty</p>';
        cartFooter.style.display = "none";
    } else {
        cartItems.innerHTML = cart
            .map(
                (item) => `
            <div class="cart-item">
                <div class="cart-item-icon">${item.emoji}</div>
                <div class="cart-item-details">
                    <h4>${item.name} ${item.quantity > 1 ? `x${item.quantity}` : ""}</h4>
                    <span class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</span>
                </div>
                <button class="cart-item-remove" onclick="removeFromCart(${item.id})" aria-label="Remove ${item.name}">&times;</button>
            </div>
        `
            )
            .join("");
        cartFooter.style.display = "block";
        cartTotalPrice.textContent = `$${totalPrice.toFixed(2)}`;
    }
}

function openCart() {
    cartSidebar.classList.add("active");
    cartOverlay.classList.add("active");
    document.body.style.overflow = "hidden";
}

function closeCart() {
    cartSidebar.classList.remove("active");
    cartOverlay.classList.remove("active");
    document.body.style.overflow = "";
}

// ===== Active Navigation Link =====
function updateActiveNavLink() {
    const sections = document.querySelectorAll("section[id]");
    const scrollPos = window.scrollY + 100;

    sections.forEach((section) => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute("id");

        if (scrollPos >= top && scrollPos < top + height) {
            navLinks.querySelectorAll("a").forEach((a) => {
                a.classList.remove("active");
                if (a.getAttribute("href") === `#${id}`) {
                    a.classList.add("active");
                }
            });
        }
    });
}

// ===== Scroll Animations =====
function setupScrollAnimations() {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = "1";
                    entry.target.style.transform = "translateY(0)";
                }
            });
        },
        { threshold: 0.1 }
    );

    document.querySelectorAll(".product-card, .feature-card, .testimonial-card").forEach((el) => {
        el.style.opacity = "0";
        el.style.transform = "translateY(20px)";
        el.style.transition = "opacity 0.5s ease, transform 0.5s ease";
        observer.observe(el);
    });
}

// ===== Toast Notification =====
function showToast(message) {
    // Remove existing toast
    const existing = document.querySelector(".toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    document.body.appendChild(toast);

    // Trigger animation
    setTimeout(() => toast.classList.add("show"), 10);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
