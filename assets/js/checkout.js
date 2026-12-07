
/* =========================================
   WEBKANTIN - CHECKOUT SYSTEM
========================================= */

// Get checkout page elements
const checkoutItems = document.getElementById("checkoutItems");
const checkoutSubtotal = document.getElementById("checkoutSubtotal");
const checkoutTotal = document.getElementById("checkoutTotal");
const placeOrderButton = document.getElementById("placeOrderButton");

const checkoutForm = document.getElementById("checkoutForm");
const checkoutFormMessage = document.getElementById("checkoutFormMessage");

const customerName = document.getElementById("customerName");
const customerEmail = document.getElementById("customerEmail");
// Order storage configuration
const ORDERS_STORAGE_KEY = "webkantin_orders";

// Pickup schedule elements
const pickupDate = document.getElementById("pickupDate");
const pickupTime = document.getElementById("pickupTime");

// Pickup schedule summary elements
const pickupSummaryDate = document.getElementById("pickupSummaryDate");
const pickupSummaryTime = document.getElementById("pickupSummaryTime");

/* =========================================
   1. FORMAT PRICE
========================================= */

function formatCheckoutPrice(price) {
    return new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP"
    }).format(Number(price) || 0);
}

/* =========================================
   2. PREVENT HTML INJECTION
========================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}
/* =========================================
   DISPLAY PICKUP SCHEDULE SUMMARY
========================================= */

function displayPickupSchedule() {

    // Display pickup date
    if (pickupDate.value) {

        const [year, month, day] = pickupDate.value.split("-");

        const formattedDate = new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
        ).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric"
        });

        pickupSummaryDate.textContent = formattedDate;

    } else {

        pickupSummaryDate.textContent = "Not selected";

    }

    // Display pickup time
    if (pickupTime.value) {

        const selectedOption =
            pickupTime.options[pickupTime.selectedIndex];

        pickupSummaryTime.textContent =
            selectedOption.textContent.trim();

    } else {

        pickupSummaryTime.textContent = "Not selected";

    }

}
/* =========================================
   3. DISPLAY CHECKOUT ITEMS
========================================= */

function displayCheckoutItems() {
    const cart = getCart();

    // Check if the cart is empty
    if (cart.length === 0) {
        checkoutItems.innerHTML = `
            <div class="checkout-empty">
                <p>Your shopping cart is empty.</p>
                <a href="menu.html">Browse our menu</a>
            </div>
        `;

        checkoutSubtotal.textContent = formatCheckoutPrice(0);
        checkoutTotal.textContent = formatCheckoutPrice(0);

        if (placeOrderButton) {
            placeOrderButton.disabled = true;
        }

        return;
    }

    // Display each product
    checkoutItems.innerHTML = cart.map(item => {
        const name = escapeHTML(item.name);
        const category = escapeHTML(item.category || "Food");
        const image = escapeHTML(item.image || "");
        const quantity = Math.max(0, Number(item.quantity) || 0);
        const price = Number(item.price) || 0;

        const imageHTML = image
            ? `<img src="${image}" alt="${name}" class="checkout-item-image">`
            : `<div class="checkout-item-image checkout-item-placeholder">🍽️</div>`;

        return `
            <div class="checkout-item">
                ${imageHTML}

                <div class="checkout-item-details">
                    <h4 class="checkout-item-name">${name}</h4>
                    <p class="checkout-item-meta">
                        ${category} × ${quantity}
                    </p>
                </div>

                <p class="checkout-item-price">
                    ${formatCheckoutPrice(price * quantity)}
                </p>
            </div>
        `;
    }).join("");

    // Calculate subtotal
    const subtotal = cart.reduce((total, item) => {
        const price = Number(item.price) || 0;
        const quantity = Number(item.quantity) || 0;

        return total + (price * quantity);
    }, 0);

    // Update order summary
    checkoutSubtotal.textContent = formatCheckoutPrice(subtotal);
    checkoutTotal.textContent = formatCheckoutPrice(subtotal);

    if (placeOrderButton) {
        placeOrderButton.disabled = false;
    }
}

/* =========================================
   4. FORM VALIDATION RULES
========================================= */

function validateCustomerName(value) {
    const name = value.trim().replace(/\s+/g, " ");

    if (!name) {
        return "Please enter your full name.";
    }

    if (name.length < 2) {
        return "Name must contain at least 2 characters.";
    }

    if (name.length > 60) {
        return "Name must not exceed 60 characters.";
    }

    const namePattern = /^[\p{L}][\p{L}\p{M}\s.'’-]*$/u;

    if (!namePattern.test(name)) {
        return "Please enter a valid name.";
    }

    return "";
}

function validateCustomerEmail(value) {
    const email = value.trim();

    if (!email) {
        return "Please enter your email address.";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!emailPattern.test(email)) {
        return "Please enter a valid email address.";
    }

    return "";
}

function validateCustomerPhone(value) {
    const phone = value.trim();

    if (!phone) {
        return "Please enter your contact number.";
    }

    // Remove spaces, hyphens, and parentheses
    const normalizedPhone = phone.replace(/[\s()-]/g, "");

    // Accept Philippine mobile formats
    const phonePattern = /^(09\d{9}|\+639\d{9})$/;

    if (!phonePattern.test(normalizedPhone)) {
        return "Enter a valid Philippine mobile number (09XXXXXXXXX).";
    }

    return "";
}

function validatePickupDate(value) {
    if (!value) {
        return "Please select your pickup date.";
    }

    // Get today's date using the local timezone
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    const todayString = `${year}-${month}-${day}`;

    if (value < todayString) {
        return "Pickup date cannot be in the past.";
    }

    return "";
}

function validatePickupTime(value) {
    if (!value) {
        return "Please select your pickup time.";
    }

    const allowedTimes = Array.from(
        pickupTime.options
    ).map(option => option.value);

    if (!allowedTimes.includes(value)) {
        return "Please select a valid pickup time.";
    }

    return "";
}

/* =========================================
   5. DISPLAY AND CLEAR FIELD ERRORS
========================================= */

function setFieldError(field, message) {
    const errorElement = document.getElementById(
        `${field.id}Error`
    );

    if (!errorElement) {
        return;
    }

    errorElement.textContent = message;

    field.classList.toggle("input-error", Boolean(message));

    field.setAttribute(
        "aria-invalid",
        message ? "true" : "false"
    );
}


function validateField(field) {
    let errorMessage = "";

    if (field === customerName) {
        errorMessage = validateCustomerName(field.value);
    }

    if (field === customerEmail) {
        errorMessage = validateCustomerEmail(field.value);
    }

    if (field === customerPhone) {
        errorMessage = validateCustomerPhone(field.value);
    }

    if (field === pickupDate) {
        errorMessage = validatePickupDate(field.value);
    }

    if (field === pickupTime) {
        errorMessage = validatePickupTime(field.value);
    }

    setFieldError(field, errorMessage);

    return !errorMessage;
}


/* =========================================
   6. REAL-TIME FIELD VALIDATION
========================================= */

const customerFields = [
    customerName,
    customerEmail,
    customerPhone,
    pickupDate,
    pickupTime
];
/* =========================================
   SET MINIMUM PICKUP DATE
========================================= */

function getTodayLocalDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Prevent selecting past dates
pickupDate.min = getTodayLocalDate();

customerFields.forEach(field => {

    // Validate when the customer leaves a field
    field.addEventListener("blur", () => {
        validateField(field);
    });

    // Clear errors when the customer corrects input
    field.addEventListener("input", () => {

        if (field.classList.contains("input-error")) {
            validateField(field);
        }

        checkoutFormMessage.textContent = "";
        checkoutFormMessage.className = "checkout-form-message";

    });

});
/* =========================================
   PICKUP FIELD REAL-TIME VALIDATION
========================================= */

// Validate pickup date when changed
pickupDate.addEventListener("change", () => {

    validateField(pickupDate);

    displayPickupSchedule();

    checkoutFormMessage.textContent = "";
    checkoutFormMessage.className = "checkout-form-message";

});

// Validate pickup time when changed
pickupTime.addEventListener("change", () => {

    validateField(pickupTime);

    // Update pickup schedule summary
    displayPickupSchedule();

    checkoutFormMessage.textContent = "";
    checkoutFormMessage.className = "checkout-form-message";

});

/* =========================================
   ORDER DATA MANAGEMENT
========================================= */


// Calculate order subtotal
function calculateOrderSubtotal(cart) {
    return cart.reduce((total, item) => {
        const price = Number(item.price) || 0;
        const quantity = Number(item.quantity) || 0;

        return total + (price * quantity);
    }, 0);
}

// Generate unique order ID
function generateOrderId() {
    return `WK-${Date.now()}-${Math.random()
        .toString(36)
        .substring(2, 7)
        .toUpperCase()}`;
}

// Create order data
function createOrderData() {
    const cart = getCart();
    const subtotal = calculateOrderSubtotal(cart);

    return {
        orderId: generateOrderId(),

        customer: {
            name: customerName.value.trim(),
            email: customerEmail.value.trim(),
            phone: customerPhone.value.trim(),
            notes: document.getElementById("orderNotes").value.trim()
        },

        pickup: {
            date: pickupDate.value,
            time: pickupTime.value
        },

        items: cart.map(item => ({
            ...item
        })),

        subtotal: subtotal,
        total: subtotal,

        status: "PENDING",

        createdAt: new Date().toISOString()
    };
}

// Save order to LocalStorage
function saveOrder(orderData) {
    try {
        const savedOrders = JSON.parse(
            localStorage.getItem(ORDERS_STORAGE_KEY) || "[]"
        );

        if (!Array.isArray(savedOrders)) {
            throw new Error("Invalid order storage format.");
        }

        savedOrders.push(orderData);

        localStorage.setItem(
            ORDERS_STORAGE_KEY,
            JSON.stringify(savedOrders)
        );

        return true;

    } catch (error) {
        console.error("Unable to save order:", error);
        return false;
    }
}

/* =========================================
   7. FORM SUBMISSION AND ORDER SAVING
========================================= */

let orderSubmissionInProgress = false;

checkoutForm.addEventListener("submit", event => {

    event.preventDefault();

    // Prevent repeated submissions on the current page
    if (orderSubmissionInProgress) {
        return;
    }

    checkoutFormMessage.textContent = "";
    checkoutFormMessage.className = "checkout-form-message";

    // Validate all required fields
    const isFormValid = customerFields
        .map(field => validateField(field))
        .every(isValid => isValid);

    if (!isFormValid) {

        checkoutFormMessage.textContent =
            "Please correct the highlighted fields.";

        checkoutFormMessage.classList.add("message-error");

        const firstInvalidField = customerFields.find(
            field => field.getAttribute("aria-invalid") === "true"
        );

        if (firstInvalidField) {
            firstInvalidField.focus();
        }

        return;
    }

    // Check whether the cart contains products
    const cart = getCart();

    if (cart.length === 0) {

        checkoutFormMessage.textContent =
            "Your shopping cart is empty. Please add products first.";

        checkoutFormMessage.classList.add("message-error");

        return;
    }

    // Prevent repeated submission
    orderSubmissionInProgress = true;

    if (placeOrderButton) {
        placeOrderButton.disabled = true;
        placeOrderButton.textContent = "Saving Order...";
    }

    // Create order data
    const orderData = createOrderData();

    // Save order to LocalStorage
    const isSaved = saveOrder(orderData);

    if (!isSaved) {

        orderSubmissionInProgress = false;

        if (placeOrderButton) {
            placeOrderButton.disabled = false;
            placeOrderButton.textContent = "Place Order";
        }

        checkoutFormMessage.textContent =
            "Unable to save your order. Please try again.";

        checkoutFormMessage.classList.add("message-error");

        return;
    }
    

    // Successful order saving

    // Clear cart after successful order saving
clearCart();

if (placeOrderButton) {
    placeOrderButton.textContent = "Order Saved";
}
    checkoutFormMessage.textContent =
        "Your order has been saved successfully!";

    checkoutFormMessage.classList.add("message-success");

    console.log("Order saved successfully:", orderData);

});


/* =========================================
   8. INITIALIZE CHECKOUT PAGE
========================================= */

displayCheckoutItems();

displayPickupSchedule();

console.log("WebKantin checkout system initialized.");