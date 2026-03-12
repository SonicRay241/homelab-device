import { orm } from "../db/schema";
import { pingOnce, tailscaleConnected } from "../lib/analytics";

export async function tailscaleHealthCheck() {
    return new Response(
        JSON.stringify({
            running: await tailscaleConnected()
        }))
}

export async function getDeviceStatus(deviceId: number) {
    const row = orm.findOne("devices", {
        where: {
            id: deviceId
        }
    });

    if (!row) {
        return new Response(JSON.stringify({ msg: "Device not found" }), { status: 404 });
    }

    return new Response(
        JSON.stringify({
            running: await pingOnce(row.ip)
        }))
}