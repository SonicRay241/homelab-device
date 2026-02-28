function closeLoadingOverlay() {
    const loadingOverlay = document.getElementById("loading-overlay")
    loadingOverlay.classList.add("overlay-close")
}

function initLoader() {
    loader.el = document.getElementById("loading-bar");
}

document.addEventListener("DOMContentLoaded", () => {
    const loadingOverlay = document.getElementById("loading-overlay")
    const spinner = document.createElement("div")
    loadingOverlay.appendChild(spinner)
})

window.addEventListener("load", closeLoadingOverlay)
window.addEventListener("load", initLoader)