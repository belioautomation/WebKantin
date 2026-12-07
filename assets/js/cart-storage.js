
/* =========================================
   WEBKANTIN - CART STORAGE SYSTEM
========================================= */

const CART_STORAGE_KEY = "webkantin_cart";

/* =========================================
   1. VALIDATE CART ITEM
========================================= */

function isValidCartItem(item) {
    return (
        item &&
        typeof item === "object" &&
        Number.isInteger(item.id) &&
        typeof item.name === "string" &&
        item.name.trim() !== "" &&
        typeof item.category === "string" &&
        typeof item.image === "string" &&
        Number.isFinite(item.price) &&
        item.price >= 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
    );
}

/* =========================================
   2. GET CART ITEMS
========================================= */

function getCart() {
    try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);

        if (!savedCart) {
            return [];
        }

        const cart = JSON.parse(savedCart);

        if (!Array.isArray(cart)) {
            console.error("Invalid cart storage format.");
            return [];
        }

        return cart.filter(isValidCartItem);

    } catch (error) {
        console.error("Unable to read cart:", error);
        return [];
    }
}

/* =========================================
   3. SAVE CART ITEMS
========================================= */

function saveCart(cart) {
    try {
        if (!Array.isArray(cart) || !cart.every(isValidCartItem)) {
            throw new Error("Invalid cart data.");
        }

        localStorage.setItem(
            CART_STORAGE_KEY,
            JSON.stringify(cart)
        );

        return true;

    } catch (error) {
        console.error("Unable to save cart:", error);
        return false;
    }
}

/* =========================================
   4. ADD PRODUCT TO CART
========================================= */

function addToCart(product) {
    if (!product || !isValidCartItem({
        ...product,
        quantity: 1
    })) {
        console.error("Invalid product data.");
        return getCart();
    }

    const cart = getCart();

    const existingItem = cart.find(
        item => item.id === product.id
    );

    if (existingItem) {
        existingItem.quantity += 1;

        existingItem.name = product.name;
        existingItem.price = product.price;
        existingItem.image = product.image;
        existingItem.category = product.category;

    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            category: product.category,
            quantity: 1
        });
    }

    saveCart(cart);

    return cart;
}

/* =========================================
   5. UPDATE PRODUCT QUANTITY
========================================= */

function updateCartQuantity(productId, quantity) {
    const cart = getCart();

    const item = cart.find(
        item => item.id === productId
    );

    if (!item) {
        return cart;
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
        return removeFromCart(productId);
    }

    item.quantity = quantity;

    saveCart(cart);

    return cart;
}

/* =========================================
   6. REMOVE PRODUCT
========================================= */

function removeFromCart(productId) {
    const updatedCart = getCart().filter(
        item => item.id !== productId
    );

    saveCart(updatedCart);

    return updatedCart;
}

/* =========================================
   7. CLEAR CART
========================================= */

function clearCart() {
    try {
        localStorage.removeItem(CART_STORAGE_KEY);
        return true;

    } catch (error) {
        console.error("Unable to clear cart:", error);
        return false;
    }
}

/* =========================================
   8. GET TOTAL QUANTITY
========================================= */

function getCartItemCount() {
    return getCart().reduce(
        (total, item) => total + item.quantity,
        0
    );
}

console.log("WebKantin cart storage initialized.");
