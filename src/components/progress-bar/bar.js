class ProgressBar extends HTMLElement {
    constructor() {
        super()

        const template = html`
            <link rel="stylesheet" href="/components/progress-bar/bar.css">
            <div class="progress" id="bar"></div>
        `

        // Shadow DOM
        const shadow = this.attachShadow({ mode: "open" })
        shadow.append(template.content.cloneNode(true))

        addGlobalStylesToShadowRoot(this.shadowRoot)
    }

    connectedCallback() {
        this.bar = this.shadowRoot.getElementById("bar")

        loadCss("/components/progress-bar/bar.css").then(style => {
            this.shadowRoot.appendChild(style)
        })
    }

    setValue(value) {
        this.bar.style.setProperty('--value', value);
    }
}

customElements.define("progress-bar", ProgressBar)