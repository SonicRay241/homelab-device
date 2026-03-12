const pageCache = {}

const loader = {
    el: null,
    progress: 0,

    start() {
        this.progress = 0.05;
        this.render();
        this.el.style.opacity = "1";
    },

    set(value) {
        this.progress = Math.min(value, 0.95);
        this.render();
    },

    finish() {
        this.progress = 1;
        this.render();

        setTimeout(() => {
            this.el.style.opacity = "0";
            this.el.style.transform = "scaleX(0)";
        }, 250);
    },

    render() {
        this.el.style.transform =
            `scaleX(${this.progress})`;
    }
};

async function preloadPage(target, page) {
    const temp = document.createElement("div");
    temp.style.position = "absolute";
    temp.style.visibility = "hidden";
    temp.style.pointerEvents = "none";

    temp.innerHTML = page;
    document.body.appendChild(temp);

    await Promise.all(
        [...temp.querySelectorAll(":not(:defined)")]
            .map(el => customElements.whenDefined(el.localName))
    );

    target.innerHTML = temp.innerHTML;
    temp.remove();
}
/**
 * 
 * @param {MouseEvent | null} event 
 */
async function routerNavigate(event = null) {
    if (event) event.preventDefault()

    window.scrollTo(0, 0)

    const href = event?.composedPath()[0].href
    const url = href || window.location.href
    const pathname = new URL(url).pathname

    const layoutTarget = event?.target.dataset.layout || "content"

    const navbar = document.getElementById("navbar")
    if (navbar && navbar.open) {
        navbar.handleToggle()
    }

    if (event && window.location.href == url) return

    if (event) history.pushState({}, "", url)
    else history.replaceState({}, "", url)

    // document.getElementById(layoutTarget).innerHTML = null

    const cachedPage = pageCache[pathname]

    if (cachedPage) {
        const layout = document.getElementById(layoutTarget)
        layout.innerHTML = cachedPage
        window.dispatchEvent(new Event("spa:load"));

        // preloadPage(layout, cachedPage).then(() => {
        //     window.dispatchEvent(new Event("spa:load"));
        // })

        return
    }

    loader.start();
    window.dispatchEvent(new Event("spa:loading"));

    const response = await fetch(url);
    loader.set(0.35);

    const text = await response.text();
    loader.set(0.45);

    const doc = new DOMParser().parseFromString(text, 'text/html');

    // Load and execute scripts from head
    const headScripts = doc.head.querySelectorAll('script');
    const scriptPromises = Array.from(headScripts).map(script => {
        return new Promise((resolve) => {
            if (script.src) {
                const url = new URL(script.src)

                // Skip if already loaded
                if (document.querySelector(`script[src="${url.pathname}"]`)) return resolve();

                const newScript = document.createElement('script');
                newScript.src = url.pathname;
                newScript.type = script.type || 'text/javascript';
                newScript.defer = script.defer || false;

                newScript.onload = resolve;
                newScript.onerror = resolve; // still resolve on error to avoid hanging
                document.head.appendChild(newScript);
            } else {
                // Inline scripts run immediately
                const inlineScript = document.createElement('script');
                inlineScript.textContent = script.textContent;
                document.head.appendChild(inlineScript);
                resolve();
            }
        });
    });

    Promise.all(scriptPromises).then(() => {
        const usedTags = new Set();
        const cssPaths = new Set();

        doc.querySelectorAll('*').forEach(el => {
            if (el.tagName.includes('-')) {
                usedTags.add(el.tagName.toLowerCase());
            }
            else if (el instanceof HTMLLinkElement && el.rel === "stylesheet") {
                cssPaths.add(el.href)
            }
        });

        Array.from(usedTags).forEach(tag => {
            const paths = collectCssPaths(tag);
            paths.forEach(href => cssPaths.add(href));
        });

        loader.set(0.7);

        const cssPromises = Array.from(cssPaths).map(href => {
            return new Promise(resolve => {
                const link = document.createElement("link");
                link.rel = "stylesheet";
                link.href = href;
                link.onload = resolve;
                link.onerror = resolve;
                if (!document.querySelector(`link[rel="stylesheet"][href="${href}"]`)) {
                    document.head.appendChild(link);
                } else {
                    resolve()
                }
            });
        });

        Promise.all(cssPromises).then(() => {
            // Replace content body
            const layout = document.getElementById(layoutTarget)
            // layout.style.opacity = "0"
            layout.innerHTML = doc.getElementById(layoutTarget).innerHTML
            pageCache[pathname] = doc.getElementById(layoutTarget).innerHTML

            loader.finish();
            window.scrollTo(0, 0);
            window.dispatchEvent(new Event("spa:load"));
        })
    })
}

window.addEventListener("load", () => {
    pageCache[window.location.pathname] = document.getElementById("content").innerHTML
})

function collectCssPaths(tag, seen = new Set()) {
    const paths = [];
    if (seen.has(tag)) return paths;
    seen.add(tag);

    const ctor = customElements.get(tag);

    if (!ctor) return paths;

    if (ctor.cssPath) {
        // console.log(`Collecting CSS for ${tag}: ${ctor.cssPath}`);
        paths.push(ctor.cssPath);
    }

    // Handle direct href dependencies
    // if (Array.isArray(ctor.styleDependencies)) {
    //     for (const dep of ctor.styleDependencies) {
    //         if (!seen.has(dep)) {
    //             paths.push(dep); // dep is just an href string
    //         }
    //     }
    // }

    // Handle nested components by tag name
    if (Array.isArray(ctor.deps)) {
        for (const depTag of ctor.deps) {
            paths.push(...collectCssPaths(depTag, seen));
        }
    }

    return paths;
}

window.addEventListener('popstate', function (event) {
    routerNavigate()
});