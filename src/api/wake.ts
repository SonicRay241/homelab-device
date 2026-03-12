import { orm } from "../db/schema";
import { wake } from "../lib/wol";

export function wakeDevice(deviceId: number) {
    const row = orm.findOne("devices", {
        where: {
            id: deviceId
        }
    });

    if (!row) {
        return new Response(JSON.stringify({ msg: "Device not found" }), { status: 404 });
    }

    const result = wake(row.macAddress);
    if (!result) {
        return new Response(JSON.stringify({ msg: "Failed to send WoL packet" }), { status: 500 });
    }
    return new Response(JSON.stringify({ msg: `Sent WoL packet to ${row.name}` }));
}