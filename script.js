// 全局变量
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentSlide = 0;

// DOM 加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    initializeCarousel();
    initializeModal();
    initializeCart();
    initializeForms();
    initializeProductActions();
    showNewUserModal();
});

// 轮播图初始化
function initializeCarousel() {
    const slides = document.querySelectorAll('.carousel-slide');
    if (slides.length === 0) return;
    
    function showSlide(index) {
        slides.forEach((slide, i) => {
            slide.classList.remove('active');
            if (i === index) {
                slide.classList.add('active');
            }
        });
    }
    
    function nextSlide() {
        currentSlide = (currentSlide + 1) % slides.length;
        showSlide(currentSlide);
    }
    
    showSlide(0);
    setInterval(nextSlide, 5000);
}

// 模态框初始化
function initializeModal() {
    const modals = document.querySelectorAll('.modal');
    const closeButtons = document.querySelectorAll('.close-btn');
    
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const modal = this.closest('.modal');
            modal.classList.remove('active');
        });
    });
    
    modals.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

// 显示新用户弹窗
function showNewUserModal() {
    const hasSeenModal = localStorage.getItem('hasSeenNewUserModal');
    if (!hasSeenModal) {
        const newUserModal = document.getElementById('newUserModal');
        if (newUserModal) {
            setTimeout(() => {
                newUserModal.classList.add('active');
            }, 1000);
            localStorage.setItem('hasSeenNewUserModal', 'true');
        }
    }
}

// 购物车初始化
function initializeCart() {
    updateCartCount();
    initializeCartModal();
}

// 更新购物车数量
function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        cartCount.textContent = cart.length;
    }
}

// 初始化购物车模态框
function initializeCartModal() {
    const cartBtn = document.querySelector('.cart-btn');
    const cartModal = document.getElementById('cartModal');
    
    if (cartBtn && cartModal) {
        cartBtn.addEventListener('click', function() {
            renderCartItems();
            cartModal.classList.add('active');
        });
    }
}

// 渲染购物车商品
function renderCartItems() {
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartTotal = document.querySelector('.cart-total');
    
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-state">
                <h3>购物车为空</h3>
                <p>快去挑选心仪的商品吧！</p>
            </div>
        `;
        if (cartTotal) cartTotal.textContent = '¥0.00';
        return;
    }
    
    let total = 0;
    cartItemsContainer.innerHTML = cart.map((item, index) => {
        total += item.price * item.quantity;
        return `
            <div class="cart-item" data-index="${index}">
                <img src="${item.image}" alt="${item.name}" style="width: 80px; height: 80px; object-fit: cover;">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>¥${item.price.toFixed(2)}</p>
                    <div class="quantity-control">
                        <button class="quantity-btn decrease">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn increase">+</button>
                    </div>
                </div>
                <button class="remove-item">×</button>
            </div>
        `;
    }).join('');
    
    if (cartTotal) cartTotal.textContent = `¥${total.toFixed(2)}`;
    
    // 添加购物车商品事件监听
    addCartItemListeners();
}

// 添加购物车商品事件监听
function addCartItemListeners() {
    const decreaseButtons = document.querySelectorAll('.quantity-btn.decrease');
    const increaseButtons = document.querySelectorAll('.quantity-btn.increase');
    const removeButtons = document.querySelectorAll('.remove-item');
    
    decreaseButtons.forEach(button => {
        button.addEventListener('click', function() {
            const index = parseInt(this.closest('.cart-item').dataset.index);
            if (cart[index].quantity > 1) {
                cart[index].quantity--;
                this.nextElementSibling.textContent = cart[index].quantity;
                saveCart();
                renderCartItems();
            }
        });
    });
    
    increaseButtons.forEach(button => {
        button.addEventListener('click', function() {
            const index = parseInt(this.closest('.cart-item').dataset.index);
            cart[index].quantity++;
            this.previousElementSibling.textContent = cart[index].quantity;
            saveCart();
            renderCartItems();
        });
    });
    
    removeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const index = parseInt(this.closest('.cart-item').dataset.index);
            cart.splice(index, 1);
            saveCart();
            renderCartItems();
        });
    });
}

// 保存购物车到本地存储
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

// 添加商品到购物车
function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    saveCart();
    showNotification('商品已添加到购物车');
}

// 显示通知
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #0066cc;
        color: white;
        padding: 15px 20px;
        border-radius: 4px;
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// 初始化表单
function initializeForms() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const contactForm = document.getElementById('contactForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.email.value;
            const password = this.password.value;
            
            if (email && password) {
                showNotification('登录成功！');
                this.reset();
                document.getElementById('loginModal').classList.remove('active');
            }
        });
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.email.value;
            const password = this.password.value;
            const confirmPassword = this.confirmPassword.value;
            
            if (password !== confirmPassword) {
                showNotification('两次输入的密码不一致');
                return;
            }
            
            if (email && password) {
                showNotification('注册成功！');
                this.reset();
                document.getElementById('registerModal').classList.remove('active');
            }
        });
    }
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = this.name.value;
            const email = this.email.value;
            const message = this.message.value;
            
            if (name && email && message) {
                showNotification('邮件已发送，我们会尽快回复您！');
                this.reset();
            }
        });
    }
}

// 初始化商品操作
function initializeProductActions() {
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productCard = this.closest('.product-card');
            const product = {
                id: productCard.dataset.id,
                name: productCard.querySelector('.product-name').textContent,
                price: parseFloat(productCard.querySelector('.product-price').textContent.replace('¥', '')),
                image: productCard.querySelector('.product-image').src
            };
            
            addToCart(product);
        });
    });
}

// 用户操作按钮
function setupUserActions() {
    const loginBtn = document.querySelector('.login-btn');
    const registerBtn = document.querySelector('.register-btn');
    const loginModal = document.getElementById('loginModal');
    const registerModal = document.getElementById('registerModal');
    
    if (loginBtn && loginModal) {
        loginBtn.addEventListener('click', function() {
            loginModal.classList.add('active');
        });
    }
    
    if (registerBtn && registerModal) {
        registerBtn.addEventListener('click', function() {
            registerModal.classList.add('active');
        });
    }
}

// 支付方式选择
function setupPaymentMethods() {
    const paymentMethods = document.querySelectorAll('.payment-method');
    
    paymentMethods.forEach(method => {
        method.addEventListener('click', function() {
            paymentMethods.forEach(m => m.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

// 搜索功能
function setupSearch() {
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');
    
    if (searchInput && searchBtn) {
        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
}

function performSearch() {
    const searchInput = document.querySelector('.search-input');
    const query = searchInput.value.trim();
    
    if (query) {
        showNotification(`搜索：${query}`);
        // 这里可以添加实际的搜索逻辑
    }
}

// 页面加载时执行
window.addEventListener('load', function() {
    setupUserActions();
    setupPaymentMethods();
    setupSearch();
});