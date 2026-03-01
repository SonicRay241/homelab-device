class Card extends HTMLElement {
    constructor() {
        super()

        const template = html`
            <link rel="stylesheet" href="/components/card/card.css">
            <div class="card-container">
                <slot></slot>
            </div>
        `

        // Shadow DOM
        const shadow = this.attachShadow({ mode: "open" })
        shadow.append(template.content.cloneNode(true))
    }
}

class CardContent extends HTMLElement {
    constructor() {
        super()

        const template = html`
            <link rel="stylesheet" href="/components/card/card.css">
            <div class="card-content">
                <slot></slot>
            </div>
        `

        // Shadow DOM
        const shadow = this.attachShadow({ mode: "open" })
        shadow.append(template.content.cloneNode(true))
        addGlobalStylesToShadowRoot(this.shadowRoot)
    }
}

class CardFooter extends HTMLElement {
    constructor() {
        super()

        const template = html`
            <link rel="stylesheet" href="/components/card/card.css">
            <div class="card-content card-footer">
                <slot></slot>
            </div>
        `


        // Shadow DOM
        const shadow = this.attachShadow({ mode: "open" })
        shadow.append(template.content.cloneNode(true))
        addGlobalStylesToShadowRoot(this.shadowRoot)
    }
}

customElements.define("card-ui", Card)
customElements.define("card-content", CardContent)
customElements.define("card-footer", CardFooter)