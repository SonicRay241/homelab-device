class Navbar extends HTMLElement {
    constructor() {
        super()

        const template = html`
            <link rel="stylesheet" href="/components/navbar/navbar.css">
            <div class="navbar-container topbar">
                <div class="navbar-content navbar-between">
                    <svg id="navbar-icon" viewBox="64 64 896 896" focusable="false" data-icon="experiment" width="1.25rem" height="1.25rem" fill="currentColor" aria-hidden="true"><path d="M218.9 636.3l42.6 26.6c.1.1.3.2.4.3l12.7 8 .3.3a186.9 186.9 0 0094.1 25.1c44.9 0 87.2-15.7 121-43.8a256.27 256.27 0 01164.9-59.9c52.3 0 102.2 15.7 144.6 44.5l7.9 5-111.6-289V179.8h63.5c4.4 0 8-3.6 8-8V120c0-4.4-3.6-8-8-8H264.7c-4.4 0-8 3.6-8 8v51.9c0 4.4 3.6 8 8 8h63.5v173.6L218.9 636.3zm333-203.1c22 0 39.9 17.9 39.9 39.9S573.9 513 551.9 513 512 495.1 512 473.1s17.9-39.9 39.9-39.9zM878 825.1l-29.9-77.4-85.7-53.5-.1.1c-.7-.5-1.5-1-2.2-1.5l-8.1-5-.3-.3c-29-17.5-62.3-26.8-97-26.8-44.9 0-87.2 15.7-121 43.8a256.27 256.27 0 01-164.9 59.9c-53 0-103.5-16.1-146.2-45.6l-28.9-18.1L146 825.1c-2.8 7.4-4.3 15.2-4.3 23 0 35.2 28.6 63.8 63.8 63.8h612.9c7.9 0 15.7-1.5 23-4.3a63.6 63.6 0 0036.6-82.5z"></path></svg>
                    <h1>Homelab</h1>
                    <form action="/auth/sign-out" method="post" id="sign-out-form">
                        <button class="btn btn-ghost btn-sign-out" type="submit">Sign out</button>
                    </form>
                </div>
            </div>
            <div class="navbar-container">
                <div class="navbar-content" id="navbar-links">
                    <div id="navbar-indicator"></div>
                    <div id="navbar-gap"></div>
                    <navbar-link href="/dashboard" text="Dashboard">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-gauge-icon lucide-gauge"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>
                    </navbar-link>
                    <navbar-link href="/wol" text="Wake on LAN">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-ethernet-port-icon lucide-ethernet-port"><path d="m15 20 3-3h2a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2l3 3z"/><path d="M6 8v1"/><path d="M10 8v1"/><path d="M14 8v1"/><path d="M18 8v1"/></svg>
                    </navbar-link>
                    <navbar-link href="/proxy" text="Proxy">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-waypoints-icon lucide-waypoints"><path d="m10.586 5.414-5.172 5.172"/><path d="m18.586 13.414-5.172 5.172"/><path d="M6 12h12"/><circle cx="12" cy="20" r="2"/><circle cx="12" cy="4" r="2"/><circle cx="20" cy="12" r="2"/><circle cx="4" cy="12" r="2"/></svg>
                    </navbar-link>
                </div>
            </div>
        `

        // Shadow DOM
        const shadow = this.attachShadow({ mode: "open" })
        shadow.append(template.content.cloneNode(true))

        addGlobalStylesToShadowRoot(this.shadowRoot)
    }

    connectedCallback() {
        this.icon = this.shadowRoot.getElementById("navbar-icon")
        this.iconGap = this.shadowRoot.getElementById("navbar-gap")
        this.linksElement = this.shadowRoot.getElementById("navbar-links")
        this.indicator = this.shadowRoot.getElementById("navbar-indicator")

        this.links = Object.values(this.linksElement.children).slice(2)

        this.icon.style.transform = "translateY(1.25rem)"

        window.addEventListener("scroll", this.onScroll.bind(this))
        window.addEventListener("spa:load", this.onPathChange.bind(this))
    }

    disconnectedCallback() {
        window.removeEventListener("scroll", this.onScroll.bind(this))
        window.removeEventListener("spa:load", this.onPathChange.bind(this))
    }

    onScroll() {
        const iconTopPadding = scrollInterpolate(
            0,
            40,
            1.25,
            0.75
        );
        const iconScale = scrollInterpolate(
            0,
            40,
            1,
            0.875
        );
        this.navLeftPadding = scrollInterpolate(
            0,
            40,
            0,
            2
        );

        this.icon.style.transform = `translateY(${iconTopPadding}rem) scale(${iconScale})`
        this.iconGap.style.maxWidth = `${this.navLeftPadding}rem`
        this.onPathChange()
    }

    onPathChange() {
        const windowPathname = new URL(window.location.href).pathname
        const index = this.links.findIndex(linkEl => windowPathname.startsWith(linkEl.getAttribute("href")))

        if (index < 0) {
            this.indicator.style.transform = "translateX(0px)"
            this.indicator.style.maxWidth = "0px"

            return
        }

        const rect = this.links[index].getBoundingClientRect();
        const parentRect = this.linksElement.getBoundingClientRect();
        const fullXOffset = rect.left - parentRect.left;

        this.indicator.style.transform = `translateX(${fullXOffset}px)`
        this.indicator.style.maxWidth = `${this.links[index].clientWidth}px`
    }
}

class NavbarLinks extends HTMLElement {
    constructor() {
        super()

        const template = html`
            <link rel="stylesheet" href="/components/navbar/navbar.css">
            <a class="navbar-link" onclick="routerNavigate(event)" id="link">
                <slot></slot>
                <p id="text"></p>
            </a>
        `

        // Shadow DOM
        const shadow = this.attachShadow({ mode: "open" })
        shadow.append(template.content.cloneNode(true))

        addGlobalStylesToShadowRoot(this.shadowRoot)
    }

    static get observedAttributes() {
        return ["href", "text",];
    }

    connectedCallback() {
        this.anchor = this.shadowRoot.getElementById("link");
        this.textElement = this.shadowRoot.getElementById("text");
        this.anchor.href = this.getAttribute("href");
        this.textElement.innerHTML = this.getAttribute("text")

        this.onPathChange()
        window.addEventListener("spa:load", this.onPathChange.bind(this))

        this.anchor.addEventListener("mouseenter", this.onMouseEnter.bind(this))
        this.anchor.addEventListener("mouseleave", this.onMouseLeave.bind(this))
    }

    disconnectedCallback() {
        window.removeEventListener("spa:load", this.onPathChange.bind(this))
        this.anchor.removeEventListener("mouseenter", this.onMouseEnter.bind(this))
        this.anchor.removeEventListener("mouseleave", this.onMouseLeave.bind(this))
    }

    onMouseEnter() {
        this.anchor.style.color = "var(--foreground)"
        const preloadCss = preloads[this.getAttribute("href")]

        preloadCss.forEach(url => {
            loadCss(url)
        });
    }

    onMouseLeave() {
        this.onPathChange()
    }

    onPathChange() {
        const windowPathname = new URL(window.location.href).pathname
        const anchorPathname = new URL(this.anchor.href).pathname

        if (windowPathname.startsWith(anchorPathname)) {
            this.anchor.style.color = "var(--primary)"
        } else {
            this.anchor.style.color = "var(--muted-foreground)"
        }
    }
}

customElements.define("navbar-menu", Navbar)
customElements.define("navbar-link", NavbarLinks)