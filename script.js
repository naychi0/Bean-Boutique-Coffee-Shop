/* ==========================================================
   1. GLOBAL FUNCTIONS (HTML မှ တိုက်ရိုက်လှမ်းခေါ်မည့် Function များ)
   ========================================================== */
let currentItemPrice = 6.50; // Default price for detail view

// Size ရွေးချယ်ရန် (Card.html)
window.selectSize = function(element, price) {
    document.querySelectorAll('.size-option').forEach(el => el.classList.remove('active'));
    element.classList.add('active');
    currentItemPrice = price;
    const priceDisplay = document.getElementById('currentPrice');
    if (priceDisplay) priceDisplay.innerText = currentItemPrice.toFixed(2);
};

// Popup အဖွင့်အပိတ်များ
window.openAuthModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) { modal.classList.add('show'); document.body.style.overflow = 'hidden'; }
};

window.closeAuthModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) { modal.classList.remove('show'); document.body.style.overflow = ''; }
};

window.switchAuth = function(closeId, openId) {
    window.closeAuthModal(closeId);
    setTimeout(() => { window.openAuthModal(openId); }, 300); 
};

window.openRegistration = function(eventName) {
    const regModal = document.getElementById('registrationModal');
    const eventNameDisplay = document.getElementById('eventNameDisplay');
    if (eventNameDisplay && regModal) {
        eventNameDisplay.innerText = eventName;
        regModal.style.display = 'flex';
    }
};

window.closeRegistration = function() {
    const regModal = document.getElementById('registrationModal');
    if (regModal) regModal.style.display = 'none';
};

// Toast Noti ပြရန်
window.showToast = function(message) {
    let toast = document.getElementById('cart-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'cart-toast';
        toast.className = 'toast-notification';
        document.body.appendChild(toast);
    }
    toast.innerHTML = `<i class="fa-solid fa-circle-check toast-icon"></i> <span style="margin-left: 10px;">${message}</span>`;
    
    setTimeout(() => { toast.classList.add('show'); }, 10);
    setTimeout(() => { toast.classList.remove('show'); }, 3000); 
};


/* ==========================================================
   2. MAIN DOM LOADED (စာမျက်နှာပွင့်လာလျှင် အလုပ်လုပ်မည့်အပိုင်း)
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => {

    // --- A. COFFEE SUB-NAVBAR TOGGLE ---
    const coffeeMenuBtn = document.getElementById('coffeeMenuBtn');
    const coffeeSubNav = document.getElementById('coffeeSubNav');
    if (coffeeMenuBtn && coffeeSubNav) {
        coffeeMenuBtn.addEventListener('click', (e) => {
            e.preventDefault();
            coffeeSubNav.classList.toggle('show');
        });
        document.addEventListener('click', (e) => {
            if (!coffeeMenuBtn.contains(e.target) && !coffeeSubNav.contains(e.target)) {
                coffeeSubNav.classList.remove('show');
            }
        });
    }

    // --- B. HOME PAGE LOGIC (Discount Modal & Slideshow) ---
    const discountModal = document.getElementById('discountModal');
    const closeDiscountBtn = document.getElementById('closeModal');
    const discountForm = document.getElementById('discountForm');
    
    if (discountModal && closeDiscountBtn && discountForm) {
        const hasSeenModal = sessionStorage.getItem('hasSeenDiscountModal');
        if (!hasSeenModal) setTimeout(() => { discountModal.style.display = 'flex'; }, 2000);
        
        closeDiscountBtn.addEventListener('click', () => { 
            discountModal.style.display = 'none'; 
            sessionStorage.setItem('hasSeenDiscountModal', 'true'); 
        });
        
        window.addEventListener('click', (e) => { 
            if (e.target === discountModal) { 
                discountModal.style.display = 'none'; 
                sessionStorage.setItem('hasSeenDiscountModal', 'true'); 
            } 
        });
        
        discountForm.addEventListener('submit', (e) => { 
            e.preventDefault(); 
            alert('Thank you! Discount code sent.'); 
            discountModal.style.display = 'none'; 
            sessionStorage.setItem('hasSeenDiscountModal', 'true'); 
        });
    }

    const slides = document.getElementsByClassName("slide");
    let slideIndex = 0;
    if (slides.length > 0) {
        function showSlides() {
            for (let i = 0; i < slides.length; i++) slides[i].style.display = "none";  
            slideIndex++;
            if (slideIndex > slides.length) slideIndex = 1;    
            slides[slideIndex - 1].style.display = "block";  
            setTimeout(showSlides, 4000); 
        }
        showSlides();
    }

    // --- C. EVENT PAGE LOGIC ---
    const eventForm = document.getElementById('eventForm');
    if (eventForm) {
        eventForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert(`Thank you! Registration confirmed.`);
            window.closeRegistration();
            eventForm.reset();
        });
    }

    // ==========================================================
    // 3. MASTER SHOPPING CART SYSTEM
    // ==========================================================
    
    let cart = JSON.parse(localStorage.getItem('beanBoutiqueCart')) || [];
    
    // Core Function: Cart ထဲ ပစ္စည်းထည့်ခြင်း
    function addItemToCart(name, price) {
        const existingItem = cart.find(item => item.name === name);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ name: name, price: price, quantity: 1 });
        }
        localStorage.setItem('beanBoutiqueCart', JSON.stringify(cart));
        
        // ဇယားများရှိနေပါက Update လုပ်ပေးမည်
        updateSidebarCartUI(); 
        renderCartPage(); 
        renderCheckoutPage();
        
        window.showToast(`<strong>${name}</strong> added to cart!`); 
    }
// --- "Add to Cart" ခလုတ်အားလုံးအတွက် (Coffee & Equipment Pages) ---
    const instantCartBtns = document.querySelectorAll('.btn-instant-cart, .btn-add-cart, .btn-compact-cart');
    
    if (instantCartBtns.length > 0) {
        instantCartBtns.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault(); // Button ရဲ့ မူလလုပ်ဆောင်ချက်ကို ခဏတားထားမည်
                
                // "Customize" ကဲ့သို့ Page ကူးမည့် ခလုတ်ဆိုလျှင် ကျော်သွားမည်
                if(this.hasAttribute('onclick') && this.getAttribute('onclick').includes('window.location')) return;

                // ခလုတ်ထဲမှာ ရေးထားတဲ့ data-name နဲ့ data-price ကို လှမ်းယူမည်
                const name = this.getAttribute('data-name');
                const price = parseFloat(this.getAttribute('data-price'));
                
                if(name && price) {
                    addItemToCart(name, price); // Cart ထဲထည့်ပြီး Noti ပြမည်
                } else {
                    console.log("Error: Button တွင် data-name သို့မဟုတ် data-price မပါဝင်ပါ။");
                }
            });
        });
    }
   
    // Add to Order ခလုတ် (Card.html)
    const addToOrderBtn = document.getElementById('addToOrderBtn'); 
    if (addToOrderBtn) {
        addToOrderBtn.addEventListener('click', () => {
            const titleElement = document.querySelector('.product-title-info h1');
            const productTitle = titleElement ? titleElement.innerText.replace('\n', ' ') : 'Custom Coffee';
            const activeSizeElement = document.querySelector('.size-option.active .size-name');
            const activeSize = activeSizeElement ? activeSizeElement.innerText : 'Grande';
            
            addItemToCart(`${productTitle} (${activeSize})`, currentItemPrice); 
            
            // ထည့်ပြီး (၁) စက္ကန့်အကြာတွင် Checkout သို့ တိုက်ရိုက်သွားလိုပါက အောက်ပါကုဒ်ကို ဖွင့်ပါ
            // setTimeout(() => { window.location.href = 'Payment.html'; }, 1000);
        });
    }

    // --- Global Cart Updates (အတိုး/အလျှော့/အဖျက်) ---
    window.changeQuantity = function(index, change) {
        cart[index].quantity += change;
        if (cart[index].quantity <= 0) cart.splice(index, 1); 
        localStorage.setItem('beanBoutiqueCart', JSON.stringify(cart));
        updateSidebarCartUI();
        renderCartPage();
        renderCheckoutPage();
    };

    window.removeItem = function(index) {
        cart.splice(index, 1);
        localStorage.setItem('beanBoutiqueCart', JSON.stringify(cart));
        updateSidebarCartUI();
        renderCartPage();
        renderCheckoutPage();
    };



    // 1. စတင်အရေအတွက်ကို (၀) အဖြစ် သတ်မှတ်မယ်
let cartItemCount = 0;

// 2. HTML ကနေ ID "cart-count" ရှိတဲ့ နေရာကို ဖမ်းယူမယ်
const cartCountSpan = document.getElementById('cart-count');

// 3. HTML ရှိသမျှ "Add to Cart" နဲ့ "Customize" ခလုတ်အားလုံးကို ဖမ်းယူမယ်
// (သင့် HTML ထဲက ခလုတ်တွေရဲ့ Class Name ကို အောက်ကနေရာမှာ သေချာပြင်ပေးပါ)
const addToCartButtons = document.querySelectorAll('.add-to-cart, .customize'); // ဥပမာ Class Name များ

// 4. ခလုတ်တစ်ခုချင်းစီကို Function ပေါင်းထည့်မယ်
addToCartButtons.forEach(button => {
    button.addEventListener('click', function() {
        
        // a. ခလုတ်နှိပ်လိုက်တိုင်း အရေအတွက်ကို ၁ တိုးမယ်
        cartItemCount++;
        
        // b. 'Cart' စာသားဘေးမှာရှိတဲ့ Placeholder ကို update လုပ်မယ်
        // လက်သည်းကွင်းလေးနဲ့ ပေါ်အောင်လုပ်ပေးလိုက်တာပါ၊ ဥပမာ (၁)
        cartCountSpan.textContent = "(" + cartItemCount + ")";
        
        // (Optional) ခလုတ်နှိပ်လိုက်တဲ့အခါ Confirmation ပေးဖို့ (alert) သုံးချင်ရင်
        // alert("Added to cart!"); 
    });
});
    // --- Sidebar Cart UI (လောလောဆယ် မသုံးသော်လည်း ဖိုင်ပေါင်းထားသဖြင့် ထည့်ထားပေးသည်) ---
    function updateSidebarCartUI() {
        const cartItemsContainer = document.getElementById('cartItemsContainer');
        const cartTotalValue = document.getElementById('cartTotalValue');
        if (!cartItemsContainer) return; 
        
        cartItemsContainer.innerHTML = ''; 
        let total = 0;
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p style="text-align:center; color:#888; margin-top:20px;">Your cart is empty.</p>';
            if(cartTotalValue) cartTotalValue.innerText = '$0.00';
            return;
        }
        cart.forEach((item, index) => {
            let itemTotal = item.price * item.quantity;
            total += itemTotal;
            cartItemsContainer.innerHTML += `
                <div style="display:flex; justify-content:space-between; margin-bottom:15px; border-bottom:1px solid #eee; padding-bottom:15px;">
                    <div><h4 style="font-size:1rem; color:#1a1a1a;">${item.name}</h4><p style="color:#006241;">$${itemTotal.toFixed(2)}</p></div>
                    <div style="text-align:right;">
                        <button onclick="changeQuantity(${index}, -1)" style="width:25px; height:25px; border-radius:50%; border:none;">-</button>
                        <span style="font-weight:bold; margin:0 5px;">${item.quantity}</span>
                        <button onclick="changeQuantity(${index}, 1)" style="width:25px; height:25px; border-radius:50%; border:none;">+</button>
                        <br><span onclick="removeItem(${index})" style="color:red; font-size:0.8rem; cursor:pointer;">Remove</span>
                    </div>
                </div>`;
        });
        if(cartTotalValue) cartTotalValue.innerText = `$${total.toFixed(2)}`;
    }

    // --- CART PAGE UI (Cart.html) ---
    function renderCartPage() {
        const cartTableBody = document.getElementById('cartTableBody');
        const cartGrandTotal = document.getElementById('cartGrandTotal');
        const cartContent = document.getElementById('cartContent');
        if (!cartTableBody) return; 
        
        cartTableBody.innerHTML = '';
        let total = 0;
        if (cart.length === 0) {
            cartContent.innerHTML = `<div style="text-align:center; padding: 50px 0; color: #888;"><h2>Your cart is currently empty</h2><br><a href="Coffee.html" style="background:#006241; color:white; padding:10px 20px; border-radius:8px; text-decoration:none;">Explore Coffee</a></div>`;
            return;
        }
        cart.forEach((item, index) => {
            let itemTotal = item.price * item.quantity;
            total += itemTotal;
            cartTableBody.innerHTML += `
                <tr>
                    <td style="padding:15px; font-weight:600; color:#006241;">${item.name}</td>
                    <td style="padding:15px;">$${item.price.toFixed(2)}</td>
                    <td style="padding:15px;">
                        <button onclick="changeQuantity(${index}, -1)" style="width:30px; height:30px; border:none; border-radius:50%;"> - </button>
                        <span style="margin:0 10px; font-weight:bold;">${item.quantity}</span>
                        <button onclick="changeQuantity(${index}, 1)" style="width:30px; height:30px; border:none; border-radius:50%;"> + </button>
                    </td>
                    <td style="padding:15px; font-weight:bold;">$${itemTotal.toFixed(2)}</td>
                    <td style="padding:15px;"><button onclick="removeItem(${index})" style="color:red; border:none; background:none; font-size:1.2rem; cursor:pointer;"><i class="fa-solid fa-trash-can"></i></button></td>
                </tr>`;
        });
        if(cartGrandTotal) cartGrandTotal.innerText = `$${total.toFixed(2)}`;
    }

    // --- CHECKOUT PAGE UI (Payment.html / C.html) ---
    function renderCheckoutPage() {
        const checkoutSummaryBody = document.getElementById('checkoutSummaryBody');
        const checkoutGrandTotal = document.getElementById('checkoutGrandTotal');
        const checkoutForm = document.getElementById('checkoutForm');
        if (!checkoutSummaryBody) return; 
        
        checkoutSummaryBody.innerHTML = '';
        let grandTotal = 0;
        if (cart.length === 0) {
            checkoutSummaryBody.innerHTML = "<tr><td colspan='3' style='text-align:center; padding:20px; color:#888;'>Your cart is empty.</td></tr>";
            if(checkoutGrandTotal) checkoutGrandTotal.innerText = '$0.00';
            return;
        }
        cart.forEach(item => {
            let subTotal = item.price * item.quantity;
            grandTotal += subTotal;
            checkoutSummaryBody.innerHTML += `
                <tr>
                    <td style="padding: 12px 0; border-bottom: 1px solid #eee; font-weight:500;">${item.name}</td>
                    <td style="padding: 12px 0; border-bottom: 1px solid #eee; text-align:center;">x ${item.quantity}</td>
                    <td style="padding: 12px 0; border-bottom: 1px solid #eee; text-align:right; font-weight:600;">$${subTotal.toFixed(2)}</td>
                </tr>`;
        });
        if (checkoutGrandTotal) checkoutGrandTotal.innerText = `$${grandTotal.toFixed(2)}`;

        // Place Order Logic
        if (checkoutForm && !checkoutForm.dataset.listenerAttached) {
            checkoutForm.addEventListener('submit', (e) => {
                e.preventDefault(); 
                if (cart.length === 0) { alert("Your cart is empty!"); return; }
                
                const successOverlay = document.getElementById('successOverlay');
                if(successOverlay) successOverlay.style.display = 'flex'; 
                else alert("Order Successful! Thank you.");
                
                localStorage.removeItem('beanBoutiqueCart'); 
                setTimeout(() => { window.location.href = "Home.html"; }, 3000);
            });
            checkoutForm.dataset.listenerAttached = 'true'; // ထပ်ခါတလဲလဲ မလုပ်အောင် ကာကွယ်ခြင်း
        }
    }


     function updateCartCountBadge() {
            let cart = JSON.parse(localStorage.getItem('beanBoutiqueCart')) || [];
            let totalItems = 0;
            // ခြင်းတောင်းထဲရှိ ပစ္စည်းအားလုံး၏ အရေအတွက်ကို ပေါင်းမည်
            cart.forEach(item => {
                totalItems += item.quantity;
            });
            
            const countSpan = document.getElementById('cart-count');
            if (countSpan) {
                if (totalItems > 0) {
                    countSpan.innerText = `(${totalItems})`;
                    countSpan.style.color = '#006241';
                    countSpan.style.fontWeight = 'bold';
                    countSpan.style.marginLeft = '5px';
                } else {
                    countSpan.innerText = ''; // 0 ဖြစ်လျှင် မပြပါ
                }
            }
        }

        // စာမျက်နှာ ပွင့်လာလျှင် တစ်ခါ စစ်မည်
        updateCartCountBadge();

        // ခလုတ်နှိပ်လျှင်လည်း နံပါတ်ပြောင်းလဲစေရန် Event Listener တွင် တွဲထည့်မည်
        const addBtns = document.querySelectorAll('.btn-instant-cart, .btn-add-cart');
        addBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // အနည်းငယ်စောင့်ပြီးမှ (Local Storage ထဲ ဝင်သွားပြီးမှ) Update လုပ်မည်
                setTimeout(updateCartCountBadge, 100); 
            });
        });
// --- MOBILE MENU TOGGLE ---
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');
    
    if(mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }
        

    // Website ပွင့်လာတိုင်း သက်ဆိုင်ရာ ဇယားများကို ရေးဆွဲပေးမည်
    updateSidebarCartUI();
    renderCartPage();
    renderCheckoutPage();

});