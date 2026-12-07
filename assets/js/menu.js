
/* =========================================
   WEBKANTIN - INTERACTIVE FOOD MENU
========================================= */


/* =========================================
   1. FOOD DATABASE
========================================= */

const foodItems = [

    // ================= MEALS =================

    {
        id: 1,
        name: "Chicken Adobo Rice",
        category: "Meals",
        price: 85,
        image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600",
        description: "Savory Filipino chicken adobo served with rice.",
        available: true
    },

    {
        id: 2,
        name: "Pork Sisig Rice",
        category: "Meals",
        price: 95,
        image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600",
        description: "Flavorful pork-inspired rice meal.",
        available: false
    },

    {
        id: 3,
        name: "Chicken Fried Rice",
        category: "Meals",
        price: 80,
        image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600",
        description: "Fried rice served with delicious chicken.",
        available: true
    },

    {
        id: 4,
        name: "Beef Rice Bowl",
        category: "Meals",
        price: 100,
        image: "https://images.unsplash.com/photo-1568901346375-23c9450d58cd?w=600",
        description: "A satisfying rice bowl for hungry students.",
        available: true
    },


    // ================= SNACKS =================

    {
        id: 5,
        name: "French Fries",
        category: "Snacks",
        price: 45,
        image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600",
        description: "Golden and crispy potato fries.",
        available: true
    },

    {
        id: 6,
        name: "Cheese Sandwich",
        category: "Snacks",
        price: 40,
        image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600",
        description: "Fresh sandwich with delicious cheese.",
        available: true
    },

    {
        id: 7,
        name: "Chocolate Donut",
        category: "Snacks",
        price: 35,
        image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600",
        description: "Sweet donut with chocolate topping.",
        available: false
    },


    // ================= DRINKS =================

    {
        id: 8,
        name: "Iced Lemon Juice",
        category: "Drinks",
        price: 35,
        image: "https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?w=600",
        description: "Refreshing lemon juice served chilled.",
        available: true
    },

    {
        id: 9,
        name: "Iced Coffee",
        category: "Drinks",
        price: 50,
        image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600",
        description: "Cold and refreshing iced coffee.",
        available: true
    },

    {
        id: 10,
        name: "Milk Tea",
        category: "Drinks",
        price: 60,
        image: "https://images.unsplash.com/photo-1558857563-b371033873b8?w=600",
        description: "Creamy milk tea for your school break.",
        available: true
    }

];


/* =========================================
   2. SELECT HTML ELEMENTS
========================================= */

const menuGrid = document.getElementById("menu-grid");

const searchInput = document.getElementById("food-search");

const clearSearchButton = document.getElementById("clear-search");

const categoryButtons = document.querySelectorAll(".category-btn");

const menuCount = document.getElementById("menu-count");

const emptyMenu = document.getElementById("empty-menu");

const resetFiltersButton = document.getElementById("reset-filters");


/* =========================================
   3. MENU STATE
========================================= */

// Default category
let selectedCategory = "All";

// Default search text
let searchQuery = "";


/* =========================================
   4. DISPLAY FOOD ITEMS
========================================= */

function displayFoodItems(items) {

    // Clear existing food cards
    menuGrid.innerHTML = "";

    // Update item count
    menuCount.textContent =
        `${items.length} ${items.length === 1 ? "item" : "items"} found`;

    // Display empty message when there are no results
    if (items.length === 0) {

        emptyMenu.hidden = false;

        return;

    }

    // Hide empty message
    emptyMenu.hidden = true;


    // Generate each food card
    items.forEach((food) => {

        const foodCard = document.createElement("article");

        foodCard.classList.add("food-card");

        // Availability label
        const availabilityText = food.available
            ? "Available"
            : "Unavailable";

        const availabilityClass = food.available
            ? "available"
            : "unavailable";

        // Create food card HTML
        foodCard.innerHTML = `

            <div class="food-image-wrapper">

                <img
                    src="${food.image}"
                    alt="${food.name}"
                    class="food-image"
                    loading="lazy"
                >

                <span class="food-status ${availabilityClass}">
                    ${availabilityText}
                </span>

            </div>


            <div class="food-card-content">

                <span class="food-category">
                    ${food.category}
                </span>

                <h3>${food.name}</h3>

                <p class="food-description">
                    ${food.description}
                </p>


                <div class="food-card-bottom">

                    <span class="food-price">
                        ₱${food.price.toFixed(2)}
                    </span>

                    <button
                        type="button"
                        class="add-cart-btn"
                        ${!food.available ? "disabled" : ""}
                        data-food-id="${food.id}"
                    >

                        ${food.available ? "Add to Cart +" : "Unavailable"}

                    </button>

                </div>

            </div>

        `;

        // Add card to menu grid
        menuGrid.appendChild(foodCard);

    });

}


/* =========================================
   5. FILTER FOOD ITEMS
========================================= */

function filterFoodItems() {

    // Start with all food items
    let filteredItems = foodItems;


    // Filter by category
    if (selectedCategory !== "All") {

        filteredItems = filteredItems.filter((food) => {

            return food.category === selectedCategory;

        });

    }


    // Filter by search input
    if (searchQuery !== "") {

        filteredItems = filteredItems.filter((food) => {

            return (

                food.name.toLowerCase().includes(searchQuery) ||

                food.category.toLowerCase().includes(searchQuery) ||

                food.description.toLowerCase().includes(searchQuery)

            );

        });

    }


    // Display filtered products
    displayFoodItems(filteredItems);

}


/* =========================================
   6. CATEGORY FILTER EVENTS
========================================= */

categoryButtons.forEach((button) => {

    button.addEventListener("click", () => {

        // Get selected category
        selectedCategory = button.dataset.category;


        // Update active category button
        categoryButtons.forEach((btn) => {

            btn.classList.remove("active");

            btn.setAttribute("aria-pressed", "false");

        });


        button.classList.add("active");

        button.setAttribute("aria-pressed", "true");


        // Apply filters
        filterFoodItems();

    });

});


/* =========================================
   7. SEARCH FUNCTIONALITY
========================================= */

searchInput.addEventListener("input", () => {

    // Get search input
    searchQuery = searchInput.value.trim().toLowerCase();


    // Apply search filter
    filterFoodItems();

});


/* =========================================
   8. CLEAR SEARCH
========================================= */

clearSearchButton.addEventListener("click", () => {

    // Clear search input
    searchInput.value = "";

    searchQuery = "";


    // Refresh menu
    filterFoodItems();

    searchInput.focus();

});


/* =========================================
   9. RESET FILTERS
========================================= */

resetFiltersButton.addEventListener("click", () => {

    // Reset category
    selectedCategory = "All";


    // Reset search
    searchQuery = "";

    searchInput.value = "";


    // Reset category buttons
    categoryButtons.forEach((button) => {

        button.classList.remove("active");

        button.setAttribute("aria-pressed", "false");

    });


    // Activate All button
    const allButton = document.querySelector(
        '.category-btn[data-category="All"]'
    );

    allButton.classList.add("active");

    allButton.setAttribute("aria-pressed", "true");


    // Display all food items
    filterFoodItems();

});


/* =========================================
   10. ADD TO CART FUNCTIONALITY
========================================= */

menuGrid.addEventListener("click", (event) => {

    const button = event.target.closest(".add-cart-btn");

    // Ignore clicks outside Add to Cart buttons
    if (!button || button.disabled) {
        return;
    }

    // Get selected product ID
    const productId = Number(button.dataset.foodId);

    // Find product in food database
    const selectedFood = foodItems.find(
        food => food.id === productId
    );

    // Prevent adding unavailable or invalid products
    if (!selectedFood || !selectedFood.available) {
        return;
    }

    // Add product to shopping cart
    addToCart(selectedFood);

    // Temporary success feedback
    const originalText = button.textContent;

    button.textContent = "Added ✓";
    button.disabled = true;

    setTimeout(() => {
        button.textContent = originalText;
        button.disabled = false;
    }, 1000);

    console.log(`${selectedFood.name} added to cart.`);
});

/* =========================================
   10. INITIALIZE MENU
========================================= */

// Display all food items when page loads
filterFoodItems();


console.log("WebKantin food menu initialized successfully.");
