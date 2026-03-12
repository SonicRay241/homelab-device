function closeLoadingOverlay() {
    const preloadCss = preloads[window.location.pathname]
    const promises = preloadCss.map(url => loadCss(url));

    Promise.all(promises)
        .then(() => {
            const loadingOverlay = document.getElementById("loading-overlay")
            loadingOverlay.classList.add("overlay-close")
            window.dispatchEvent(new Event("spa:load"));
        })
        .catch(() => {
            const loadingOverlay = document.getElementById("loading-overlay")
            loadingOverlay.classList.add("overlay-close")
        })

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