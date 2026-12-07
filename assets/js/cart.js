
/* =========================================
   WEBKANTIN - SHOPPING CART PAGE
========================================= */

/* =========================================
   1. GET HTML ELEMENTS
========================================= */

const cartItemsContainer = document.getElementById("cartItems");
const cartItemCount = document.getElementById("cartItemCount");
const cartSubtotal = document.getElementById("cartSubtotal");
const cartTotal = document.getElementById("cartTotal");
const checkoutButton = document.getElementById("checkoutButton");

/* =========================================
   2. FORMAT CURRENCY
========================================= */

function formatPrice(price) {
    return new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP",
        minimumFractionDigits: 2
    }).format(price);
}

/* =========================================
   3. DISPLAY EMPTY CART
========================================= */

function displayEmptyCart() {

    cartItemsContainer.innerHTML = `
        <div class="empty-cart">
            <div class="empty-cart-icon">🛒</div>

            <h3>Your cart is empty</h3>

            <p>
                You haven't added any products to your cart yet.
            </p>

            <a href="menu.html" class="btn btn-primary">
                Browse Our Menu
            </a>
        </div>
    `;

    cartItemCount.textContent = "0 items";
    cartSubtotal.textContent = formatPrice(0);
    cartTotal.textContent = formatPrice(0);

    checkoutButton.disabled = true;
}

/* =========================================
   4. DISPLAY CART PRODUCTS
========================================= */

function displayCart() {

    const cart = getCart();

    // Check if cart is empty
    if (cart.length === 0) {
        displayEmptyCart();
        return;
    }

    checkoutButton.disabled = false;

    cartItemsContainer.innerHTML = cart.map(item => {

        const itemSubtotal = item.price * item.quantity;

        return `
            <div class="cart-item" data-product-id="${item.id}">

                <img
                    src="${item.image}"
                    alt="${item.name}"
                    class="cart-item-image"
                >

                <div class="cart-item-details">

                    <h3>${item.name}</h3>

                    <p class="cart-item-category">
                        ${item.category}
                    </p>

                    <p class="cart-item-price">
                        ${formatPrice(item.price)}
                    </p>

                </div>

                <div class="cart-item-actions">

                    <div class="quantity-control">

                        <button
                            class="quantity-btn"
                            data-action="decrease"
                            data-product-id="${item.id}"
                            aria-label="Decrease quantity"
                        >
                            −
                        </button>

                        <span class="quantity-value">
                            ${item.quantity}
                        </span>

                        <button
                            class="quantity-btn"
                            data-action="increase"
                            data-product-id="${item.id}"
                            aria-label="Increase quantity"
                        >
                            +
                        </button>

                    </div>

                    <button
                        class="remove-cart-btn"
                        data-action="remove"
                        data-product-id="${item.id}"
                    >
                        Remove
                    </button>

                    <p class="cart-item-subtotal">
                        ${formatPrice(itemSubtotal)}
                    </p>

                </div>

            </div>
        `;

    }).join("");

    updateCartSummary(cart);
}

/* =========================================
   5. UPDATE CART SUMMARY
========================================= */

function updateCartSummary(cart) {

    const totalQuantity = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const subtotal = cart.reduce(
        (total, item) => total + (item.price * item.quantity),
        0
    );

    cartItemCount.textContent =
        `${totalQuantity} ${totalQuantity === 1 ? "item" : "items"}`;

    cartSubtotal.textContent = formatPrice(subtotal);
    cartTotal.textContent = formatPrice(subtotal);
}

/* =========================================
   6. HANDLE CART BUTTON CLICKS
========================================= */

cartItemsContainer.addEventListener("click", (event) => {

    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const productId = Number(button.dataset.productId);
    const action = button.dataset.action;

    const cart = getCart();

    const selectedItem = cart.find(
        item => item.id === productId
    );

    if (!selectedItem) {
        return;
    }

    if (action === "increase") {

        updateCartQuantity(
            productId,
            selectedItem.quantity + 1
        );

    } else if (action === "decrease") {

        updateCartQuantity(
            productId,
            selectedItem.quantity - 1
        );

    } else if (action === "remove") {

        removeFromCart(productId);

    }

    // Refresh cart display
    displayCart();

});

/* =========================================
   7. CHECKOUT BUTTON
========================================= */

checkoutButton.addEventListener("click", () => {

    const cart = getCart();

    if (cart.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    window.location.href = "checkout.html";

});
/* =========================================
   8. INITIALIZE CART PAGE
========================================= */

displayCart();

console.log("WebKantin shopping cart initialized successfully.");
