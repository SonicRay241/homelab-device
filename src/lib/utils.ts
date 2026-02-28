import { $ } from "bun";

export async function safeBunFile(path: string) {
    const file = Bun.file(path);

    if (!(await file.exists())) {
        return null;
    }

    return file;
}

export async function safeBunFileResponse(path: string, msg: Bun.BodyInit = "File not found") {
    const file = await safeBunFile(path)

    if (!file) {
        return new Response(msg, { status: 404 })
    }

    return new Response(file)
}

export async function tailscaleConnected() {
    const status = await $`tailscale status --json | jq -r .BackendState`.text()

    return status.trim() == "Running"
}

export async function getUsage() {
    const cpuIdle = await $`mpstat | tail -n 1 | grep -oP "\d+\.\d+\$"`.text()
    const cpuUsage = (100 - +cpuIdle) / 100

    const memories = await $`free -m | awk '/Mem:/ {printf "%.4f\n", $3/$2} /Swap:/ {printf "%.4f\n", $3/$2}'`.text()
    const [memory, swap] = memories.split("\n")

    return {
        cpu: +cpuUsage.toFixed(4),
        memory: +memory,
        swap: +swap
    }
}

export async function pingOnce(ip: string) {
    const proc = Bun.spawn({
        cmd: ["ping", "-c", "1", ip],
        stdout: "ignore",
        stderr: "ignore",
    });

    const exitCode = await proc.exited;

    return exitCode === 0;
}

export function getFile(prefix: string = "./src") {
    function f<T>(req: Request & T) {
        const path = new URL(req.url).pathname

        return safeBunFileResponse(prefix + path);
    }

    return f
}