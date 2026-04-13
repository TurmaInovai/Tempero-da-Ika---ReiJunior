// app.js

document.addEventListener('DOMContentLoaded', () => {
    // --- Navbar Scroll Effect ---
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- Menu Filtering ---
    const filterBtns = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-item');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            menuItems.forEach(item => {
                const category = item.getAttribute('data-category');
                if (filterValue === 'all' || filterValue === category) {
                    item.style.display = 'flex';
                    // Small animation
                    item.style.animation = 'fadeIn 0.5s ease forwards';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });

    // --- Cart System ---
    let cart = [];
    
    const cartItemsContainer = document.getElementById('cart-items');
    const totalPriceEl = document.getElementById('total-price');
    const cartCountEl = document.getElementById('cart-count');
    const checkoutBtn = document.getElementById('checkout-btn');

    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            const name = e.target.closest('.add-to-cart').getAttribute('data-name');
            const price = parseFloat(e.target.closest('.add-to-cart').getAttribute('data-price'));
            
            addToCart(name, price);
            
            // Visual feedback on button
            const originalText = button.innerHTML;
            button.innerHTML = '<i class="fa-solid fa-check"></i> Adicionado';
            button.style.backgroundColor = 'var(--primary)';
            button.style.color = 'white';
            
            setTimeout(() => {
                button.innerHTML = originalText;
                button.style.backgroundColor = 'transparent';
                button.style.color = 'var(--primary)';
            }, 1500);
        });
    });

    function addToCart(name, price) {
        const existingItem = cart.find(item => item.name === name);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ name, price, quantity: 1 });
        }
        
        updateCartUI();
    }

    function updateCartUI() {
        // Clear current container
        cartItemsContainer.innerHTML = '';
        
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart">
                    <i class="fa-solid fa-basket-shopping"></i>
                    <p>Seu carrinho está vazio.<br>Adicione delícias do cardápio!</p>
                </div>
            `;
            checkoutBtn.disabled = true;
            totalPriceEl.textContent = 'R$ 0,00';
            cartCountEl.textContent = '0 itens';
            return;
        }

        let total = 0;
        let itemCount = 0;

        cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            itemCount += item.quantity;

            const cartItemHTML = `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <span>R$ ${item.price.toFixed(2).replace('.', ',')}</span>
                    </div>
                    <div class="cart-item-actions">
                        <button class="qty-btn minus" data-index="${index}">-</button>
                        <span class="item-qty">${item.quantity}</span>
                        <button class="qty-btn plus" data-index="${index}">+</button>
                        <button class="remove-btn" data-index="${index}"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>
            `;
            cartItemsContainer.insertAdjacentHTML('beforeend', cartItemHTML);
        });

        totalPriceEl.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
        cartCountEl.textContent = `${itemCount} item${itemCount > 1 ? 's' : ''}`;
        checkoutBtn.disabled = false;

        attachCartEvents();
    }

    function attachCartEvents() {
        document.querySelectorAll('.qty-btn.plus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.getAttribute('data-index');
                cart[index].quantity += 1;
                updateCartUI();
            });
        });

        document.querySelectorAll('.qty-btn.minus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.getAttribute('data-index');
                if (cart[index].quantity > 1) {
                    cart[index].quantity -= 1;
                } else {
                    cart.splice(index, 1);
                }
                updateCartUI();
            });
        });

        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.closest('.remove-btn').getAttribute('data-index');
                cart.splice(index, 1);
                updateCartUI();
            });
        });
    }

    // --- WhatsApp Checkout ---
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) return;

        let message = "Olá! Gostaria de fazer o seguinte pedido no *Tempero da Ika*:%0A%0A";
        
        let total = 0;
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            message += `▪️ ${item.quantity}x ${item.name} - R$ ${itemTotal.toFixed(2).replace('.', ',')}%0A`;
        });

        message += `%0A*Total: R$ ${total.toFixed(2).replace('.', ',')}*%0A%0A`;
        message += "Fico no aguardo para informar o endereço e pagamento!";

        // Use a dummy professional number or empty number for demo
        const phone = "5500000000000"; 
        const whatsappUrl = `https://wa.me/${phone}?text=${message}`;
        
        window.open(whatsappUrl, '_blank');
    });
});

// Adding a keyframes for filtering animation implicitly handled by browser via JS style assignment,
// let's actually inject the keyframe
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;
document.head.appendChild(styleSheet);
