import { $ } from "bun";
import { safeBunFileResponse } from "./utils";
import log from "./logger";

export async function tailscaleConnected() {
    const status = await $`tailscale status --json | jq -r .BackendState`.text()

    return status.trim() == "Running"
}

let prevIdle = 0;
let prevTotal = 0;

export async function getUsage() {
    /* ---------------- CPU ---------------- */
    const stat = await Bun.file("/proc/stat").text();
    const cpuLine = stat.split("\n")[0].trim().split(/\s+/);

    const values = cpuLine.slice(1).map(Number);

    const idle = values[3] + values[4]; // idle + iowait
    const total = values.reduce((a, b) => a + b, 0);

    const idleDiff = idle - prevIdle;
    const totalDiff = total - prevTotal;

    const cpu =
        totalDiff === 0
            ? 0
            : 1 - idleDiff / totalDiff;

    prevIdle = idle;
    prevTotal = total;

    /* ---------------- MEMORY ---------------- */
    const meminfo = await Bun.file("/proc/meminfo").text();

    const map: Record<string, number> = {};

    for (const line of meminfo.split("\n")) {
        const match = line.match(/^(\w+):\s+(\d+)/);
        if (match) map[match[1]] = +match[2];
    }

    const memory =
        1 - map.MemAvailable / map.MemTotal;

    const swap =
        map.SwapTotal === 0
            ? 0
            : 1 - map.SwapFree / map.SwapTotal;

    return {
        cpu: +cpu.toFixed(4),
        memory: +memory.toFixed(4),
        swap: +swap.toFixed(4),
    };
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

let lastCleanup = 0
export let lastUsage = {
    cpu: 0,
    memory: 0,
    swap: 0
}

export async function startUsagePolling(orm: {
    insert<K extends string>(table: K, data: Partial<{
        [x: string]: any;
    }>): void;
    findMany<K extends string>(table: K, options?: {
        where?: Partial<{
            [x: string]: any;
        }> | undefined;
        limit?: number;
    } | undefined): {
        [x: string]: any;
    }[];
    findOne<K extends string>(table: K, where: Partial<{
        [x: string]: any;
    }>): {
        [x: string]: any;
    } | null;
    update<K extends string>(table: K, opts: {
        where: Partial<{
            [x: string]: any;
        }>;
        data: Partial<{
            [x: string]: any;
        }>;
    }): void;
    delete<K extends string>(table: K, where: Partial<{
        [x: string]: any;
    }>): void;
}, interval = 5000) {
    if (process.platform !== "linux") {
        log("Usage polling is only supported on Linux. Skipping.");
        return;
    }

    while (true) {
        const usage = await getUsage()

        orm.insert("usage", {
            timestamp: Date.now(),
            ...usage
        })

        lastUsage = usage

        await Bun.sleep(interval);
        lastCleanup += interval

        if (lastCleanup >= 3600000) {
            orm.delete("usage", {
                timestamp: { lte: Date.now() - (2592000 * 1000) }
            })
        }
    }
}
