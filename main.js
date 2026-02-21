class ProductActions {
    constructor() {
        this.favoriteItems = new Set();
        this.cartItems = this.loadCart();
        this.favoriteCounter = document.querySelector('.favorites-counter');
        this.cartCounter = document.querySelector('.cart-counter');
        this.init();
        this.updateCounters();
    }
    saveCart() {
        try {
            localStorage.setItem("furniro-cart", JSON.stringify(this.cartItems));
        } catch (e) {
            console.warn("Не удалось сохранить корзину в localStorage:", e);
        }
    }
    loadCart() {
        try {
            const savedCart = localStorage.getItem("furniro-cart");
            return savedCart ? JSON.parse(savedCart) : [];
        } catch (e) {
            console.warn("Не удалось загрузить корзину из localStorage:", e);
            return [];
        }
    }
    goToCart() {
        if (this.cartItems.length === 0) {
            this.showNotification("Корзина пуста", "info");
            return
        }
        window.location.href = "cart.html"
    }
    init() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('.add-to-cart-btn')) this.handleAddToCart(e);
            if (e.target.closest('.favourite-btn')) this.handleToggleFavorite(e);
            if (e.target.matches('.icon[alt="Корзина"')) this.goToCart();
            if (e.target.matches('.icon[alt="Избранное"')) 
                this.showItems('favorites');
        });
    }
    updateCounters() {
        if (this.favoriteCounter){
            this.updateCounter(this.favoriteCounter, this.favoriteItems.size);
        }
        if (this.cartCounter) {
            this.updateCounter(this.cartCounter, this.cartItems.length);
        }
    }
    updateCounter(element, count) {
        if (!element) return;
        element.textContent = count;
        element.classList.toggle("show", count > 0);
        element.setAttribute("data-count", count);
    }
    animateCounter(element) {
        if (!element) return;
        element.style.transform = "scale(1.3)";
        setTimeout(() => (element.style.transform = "scale(1)", 200))
    }
    showItems(type) {
        const items = type === 'cart' ? this.cartItems : Array.from(this.favoriteItems);
        const isEmpty = items.length === 0;
        
        if (isEmpty) {
            return this.showNotification(`${type === 'cart' ? 'Корзина' : 'Избранное'} пуст${type === 'cart' ? 'a' : 'o'}`, 'info');
        }
        let content = `${type === 'cart' ? 'Товары в корзине' : 'Избранные товары'}:\n\n`;
        items.forEach((item, index) => {
            content += `${index + 1}. ${type === 'cart' ? `${item.name} - ${item.price}` : item}\n`;
        })

        if(confirm(content + `\nОчистить ${type === 'cart' ? 'корзину' : 'избранное'}?`)) {
            this.clearItems(type);
        }
    }
    clearItems(type) {
        if (type === 'cart') {
            this.cartItems = [];
        } else {
            this.favoriteItems.clear();
            document.querySelectorAll('.favorite-btn.active').forEach(btn => btn.classList.remove('active'));
        }
        this.updateCounters();
        this.showNotification(`${type === 'cart' ? 'Корзина' : 'Избранное'} очищен${type === 'cart' ? 'a' : 'o'}`, 'info');
    }
    showNotification(message, type = 'info') {
        const color = { success: '#2ec1ac', error: '#e97171', info: '#b88e2f' };
        const notification = document.createElement('div');
        notification.textContent = message;

        const s = notification.style;
        s.position = 'fixed';
        s.top = '20px';
        s.right = '20px';
        s.padding = '10px 20px';
        s.backgroundColor = color[type] || color.info;
        s.color = '#fff';
        document.body.appendChild(notification);
        setTimeout(() => s.transform = 'translateX(0)', 10);
        setTimeout(() =>{
            s.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }, 3000)
    }
    handleAddToCart(e) {
        e.preventDefault();
        e.stopPropagation();

        const card = e.target.closest('.product-card');
        const item = {
            name: card.querySelector('h3').textContent,
            price: card.querySelector('.price').textContent,
        };

        this.cartItems.push(item);
        this.updateCounters();
        this.animateCounter(this.cartCounter);
        this.showNotification(`${item.name} добавлен в корзину`, 'success');
    }
    handleToggleFavorite(e) {
        e.preventDefault();
        e.stopPropagation();
        
        const card = e.target.closest('.product-card');
        const name = card.querySelector('h3').textContent;
        const btn = e.target.closest('.favorite-btn');
        const isActive = this.favoriteItems.has(name);

        if (isActive) {
            this.favoriteItems.delete(name);
            btn.classList.remove('active');
            this.showNotification(`${name} удален из избранного`, 'info');
        } else {
            this.favoriteItems.add(name);
            btn.classList.add('active');
            this.showNotification(`${name} добавлен в избранное`, 'success');
            this.animateCounter(this.favoriteCounter);
        }
        this.updateCounters();
    }
   
}
document.addEventListener("DOMContentLoaded", () => {
    new ProductActions();
});

class InspirationSlider {
    constructor() {
        this.currentSlide = 0;
        this.track = document.querySelector('[data-slider-track]');
        this.slides = document.querySelectorAll('.slide');
        this.indicators = document.querySelectorAll('[data-slide]');
        this.nextBtn = document.querySelector('[data-slider-next]');
        this.totalSlides = this.slides.length;
        this.init()
    }
    init() {
        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => this.goToSlide(index));
        })

        this.nextBtn.addEventListener('click', () => this.nextSlide());

        document.querySelectorAll('[data-slider-cta]').forEach(btn => {
            btn.addEventListener('click', () => this.nextSlide())
        })
        setInterval(() => this.nextSlide, 5000);
    }
    goToSlide(slideIndex) {
        this.currentSlide = slideIndex;
        this.updateSlider()
    }
    nextSlide() {
        this.currentSlide = (this.currentSlide + 1) % this.totalSlides;
        this.updateSlider();
    }

    updateSlider() {
        this.track.style.transform = `translateX(${-this.currentSlide * 100}%)`;

        this.indicators.forEach((indicators, index) => {
            indicator.classList.toggle('active', index === this.currentSlide);
        });
        
        this.slides.forEach((slide, index) => {
            slide.classList.toggle('active', index === this.currentSlide);
        });
    }
}
 function loadCartPage() {
        const cartItemsContainer = document.querySelector('.cart-items');
        if (!cartItemsContainer) return

        const cartItems = JSON.parse(localStorage.getItem('furniro-cart') || '[]');
        const emptyCart = document.querySelector('.empty-cart');
        const cartSummary = document.querySelector('.cart-summary');

        if (cartItems.length === 0){
            if (emptyCart) emptyCart.style.display = 'block';
            if (cartSummary) cartSummary.style.display = 'none';
            return
        }

        if (emptyCart) emptyCart.style.display = 'none';
        if (cartSummary) cartSummary.style.display = 'block';

        const itemsHTML = cartItems.map((item,index) => `
            <div class="cart-item" data-index="${index}">
                <div class="item-product">
                    <div class="item-info">
                        <h3 class="item-name">${item.name}</h3>
                    </div>
                </div>
                <div class="item-price" >${item.price}</div>
                <div class="item-quantity">
                    <input type="number" value="1" min="1" class="quantity-input" />
                </div>
                <div class="item-subtotal">${item.price}</div>
                <div class="item-remove">
                    <button class="remove-btn" onclick="removeFromCart(${index})" title="Удалить товар">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                        </svg>
                    </button>
                </div>
            </div>
        `).join('');

        const cartHeader = document.querySelector('cart-header');

        if (cartHeader) {
            cartItemsContainer.innerHTML = cartHeader.outerHTML + itemsHTML;
        }

        updateCartSummary(cartItems)
    }
    function removeFromCart(index) {
        let cartItems = JSON.parse(localStorage.getItem("furniro-cart") || "[]");
        cartItems.splice(index, 1);
        localStorage.setItem("furniro-cart", JSON.stringify(cartItems));
        loadCartPage()    
    }
    function updateCartSummary(cartItems) {
        let total = 0;
        cartItems.forEach(item => {
            const price = parceInt(item.price.replace(/[^\d]/g, '') || 0);
            total += price
        });
        
        const formattedTotal = total.toLocaleString('ru-RU');
        const subtotalEl = document.querySelector('.subtotal-value');
        const totalEl = document.querySelector('.total-value');
        
        if (subtotalEl) subtotalEl.textContent = `${formattedTotal} ₸`;
        if (totalEl) totalEL.textContent = `${formattedTotal} ₸`;
    }
document.addEventListener('DOMContentLoaded', () => {
    new InspirationSlider();
    new ProductActions();
});
