
/* =========================================
   WEBKANTIN - THEME CONTROLLER
========================================= */

const THEME_STORAGE_KEY = "webkantin_theme";

/* =========================================
   1. GET SAVED THEME
========================================= */

function getSavedTheme() {
    try {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

        return savedTheme === "dark" ? "dark" : "light";

    } catch (error) {
        console.error("Unable to read saved theme:", error);
        return "light";
    }
}

/* =========================================
   2. SAVE THEME
========================================= */

function saveTheme(theme) {
    if (theme !== "light" && theme !== "dark") {
        console.error("Invalid theme:", theme);
        return false;
    }

    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
        return true;

    } catch (error) {
        console.error("Unable to save theme:", error);
        return false;
    }
}

/* =========================================
   3. APPLY THEME
========================================= */

function applyTheme(theme) {
    const validTheme = theme === "dark" ? "dark" : "light";

    document.documentElement.setAttribute("data-theme", validTheme);

    const themeToggle = document.getElementById("themeToggle");

    if (themeToggle) {
        const isDark = validTheme === "dark";

        themeToggle.textContent = isDark ? "☀️" : "🌙";

        themeToggle.setAttribute(
            "aria-label",
            isDark ? "Switch to light mode" : "Switch to dark mode"
        );

        themeToggle.setAttribute(
            "title",
            isDark ? "Switch to light mode" : "Switch to dark mode"
        );
    }
}

/* =========================================
   4. TOGGLE THEME
========================================= */

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-theme");

    const newTheme = currentTheme === "dark" ? "light" : "dark";

    saveTheme(newTheme);
    applyTheme(newTheme);
}

/* =========================================
   5. INITIALIZE THEME
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    applyTheme(getSavedTheme());

    const themeToggle = document.getElementById("themeToggle");

    if (themeToggle) {
        themeToggle.addEventListener("click", toggleTheme);
    }
});

console.log("WebKantin theme controller initialized.");
