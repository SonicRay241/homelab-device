/**
 * @param {string} htmlStr
 */
function html(htmlStr) {
    const template = document.createElement("template")
    template.innerHTML = htmlStr

    return template
}

function generateRandomString(length) {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

function scrollInterpolate(
    scrollStart,
    scrollEnd,
    valueStart,
    valueEnd
) {
    const scrollY = window.scrollY;

    // Prevent division by zero
    if (scrollStart === scrollEnd) return valueEnd;

    // Normalize scroll position (0 → 1)
    let t = (scrollY - scrollStart) / (scrollEnd - scrollStart);

    // Clamp between 0 and 1
    t = Math.max(0, Math.min(1, t));

    // Interpolate value
    return valueStart + t * (valueEnd - valueStart);
}

function arraysEqual(arr1, arr2) {
    if (arr1.length !== arr2.length) {
        return false;
    }
    return arr1.every((element, index) => element === arr2[index]);
};

let globalSheets = null;

function getGlobalStyleSheets() {
    if (globalSheets === null) {
        globalSheets = Array.from(document.styleSheets)
            .map(x => {
                const sheet = new CSSStyleSheet();
                const css = Array.from(x.cssRules).map(rule => rule.cssText).join(' ');
                sheet.replaceSync(css);
                return sheet;
            });
    }

    return globalSheets;
}

function addGlobalStylesToShadowRoot(shadowRoot) {
    shadowRoot.adoptedStyleSheets.push(
        ...getGlobalStyleSheets()
    );
}