class UsageCard extends HTMLElement {
    constructor() {
        super()

        const template = html`
            <!-- <link rel="stylesheet" href="/components/usage-card/content.css"> -->
            <div class="usage-container">
                <div class="usage-header">
                    <div class="icon-container">
                        <svg xmlns="http://www.w3.org/2000/svg" style="transform: translateY(1px)" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chart-bar-icon lucide-chart-bar"><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M7 16h8"/><path d="M7 11h12"/><path d="M7 6h3"/></svg>
                    </div>
                    <p>Resource Usage</p>
                </div>

                <div class="progress-header">
                    <p>CPU</p>
                    <p>
                        <span style="color: var(--primary);" id="cpu-usage"></span>
                        <span>%</span>
                    </p>
                </div>
                <progress-bar id="cpu-usage-bar"></progress-bar>
                <div class="progress-header">
                    <p>Memory</p>
                    <p>
                        <span style="color: var(--primary);" id="memory-usage"></span>
                        <span>%</span>
                    </p>
                </div>
                <progress-bar id="memory-usage-bar"></progress-bar>
                <div class="progress-header">
                    <p>Swap</p>
                    <p>
                        <span style="color: var(--primary);" id="swap-usage"></span>
                        <span>%</span>
                    </p>
                </div>
                <progress-bar id="swap-usage-bar"></progress-bar>
            </div>
        `

        // Shadow DOM
        const shadow = this.attachShadow({ mode: "open" })
        shadow.append(template.content.cloneNode(true))

        addGlobalStylesToShadowRoot(this.shadowRoot)
    }

    updateUi() {
        fetch("/api/usage").then(async (res) => {
            const json = await res.json()

            this.cpuUsage.innerHTML = (json.cpu * 100).toFixed(2)
            this.cpuUsageBar.setValue(json.cpu * 100)
            this.memoryUsage.innerHTML = (json.memory * 100).toFixed(2)
            this.memoryUsageBar.setValue(json.memory * 100)
            this.swapUsage.innerHTML = (json.swap * 100).toFixed(2)
            this.swapUsageBar.setValue(json.swap * 100)
        })
    }

    connectedCallback() {
        loadCss("/components/usage-card/content.css").then(style => {
            this.shadowRoot.appendChild(style)
        })

        this.cpuUsage = this.shadowRoot.getElementById("cpu-usage")
        this.cpuUsageBar = this.shadowRoot.getElementById("cpu-usage-bar")
        this.memoryUsage = this.shadowRoot.getElementById("memory-usage")
        this.memoryUsageBar = this.shadowRoot.getElementById("memory-usage-bar")
        this.swapUsage = this.shadowRoot.getElementById("swap-usage")
        this.swapUsageBar = this.shadowRoot.getElementById("swap-usage-bar")

        this.updateUi()
        this.poll = setInterval(this.updateUi.bind(this), 5000)
    }

    disconnectedCallback() {
        clearInterval(this.poll)
    }
}

customElements.define("usage-card", UsageCard)