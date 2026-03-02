class Card extends HTMLElement {
    constructor() {
        super()

        const template = html`
            <!-- <link rel="stylesheet" href="/components/card/card.css"> -->
            <div class="card-container" id="el">
                <slot></slot>
            </div>
        `

        // Shadow DOM
        const shadow = this.attachShadow({ mode: "open" })
        shadow.append(template.content.cloneNode(true))
        addGlobalStylesToShadowRoot(this.shadowRoot)
    }

    connectedCallback() {
        loadCss("/components/card/card.css").then(style => {
            this.shadowRoot.appendChild(style)

            style.onload = () => {
                const element = this.shadowRoot.getElementById("el")
                // element.classList.remove("skeleton")
            }
        })

        // const element = this.shadowRoot.getElementById("el")
        // const link = this.shadowRoot.getElementById("css")

        // link.onload = () => {
        //     element.style.opacity = "1"
        // }

        // // In case the stylesheet is already cached and loaded
        // if (link.sheet) {
        //     element.style.opacity = "1"
        // }
    }
}

class CardContent extends HTMLElement {
    constructor() {
        super()

        const template = html`
            <!-- <link rel="stylesheet" href="/components/card/card.css"> -->
            <div class="card-content" id="el">
                <slot></slot>
            </div>
        `

        // Shadow DOM
        const shadow = this.attachShadow({ mode: "open" })
        shadow.append(template.content.cloneNode(true))
        addGlobalStylesToShadowRoot(this.shadowRoot)
    }

    connectedCallback() {
        loadCss("/components/card/card.css").then(style => {
            this.shadowRoot.appendChild(style)

            style.onload = () => {
                // const element = this.shadowRoot.getElementById("el")
                // element.style.opacity = "1"
            }
        })
    }
}

class CardFooter extends HTMLElement {
    constructor() {
        super()

        const template = html`
            <!-- <link rel="stylesheet" href="/components/card/card.css"> -->
            <div class="card-content card-footer" id="el" style="opacity: 0">
                <slot></slot>
            </div>
        `

        // Shadow DOM
        const shadow = this.attachShadow({ mode: "open" })
        shadow.append(template.content.cloneNode(true))
        addGlobalStylesToShadowRoot(this.shadowRoot)
    }

    connectedCallback() {
        loadCss("/components/card/card.css").then(style => {
            this.shadowRoot.appendChild(style)

            style.onload = () => {
                // const element = this.shadowRoot.getElementById("el")
                // element.style.opacity = "1"
            }

            // const element = this.shadowRoot.getElementById("el")
            // element.style.opacity = "1"
        })
    }
}

customElements.define("card-ui", Card)
customElements.define("card-content", CardContent)
customElements.define("card-footer", CardFooter)