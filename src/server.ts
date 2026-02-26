import Router from "./router";
import { wake } from "./wol";
import devicesYaml from "../config/devices.yaml";

const router = new Router();
const devices: Record<string, string> = devicesYaml.devices || {};

router.addRoute("/", () => new Response("Hello World"));

router.addRoute("/wake/[device]", ({ params }) => {
  const mac = devices[params.device];

  if (!mac) {
    return new Response("Device not found", { status: 404 });
  }

  const result = wake(mac);
  if (!result) {
    return new Response("Failed to send WoL packet", { status: 500 });
  }
  return new Response(`Sent WoL packet to ${params.device}`);
});

export default router;
