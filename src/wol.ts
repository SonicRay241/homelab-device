import dgram from "node:dgram";

export function wake(mac: string) {
  const clean = mac.replace(/[:-]/g, "");
  const buf = Buffer.alloc(6 + 16 * 6, 0xff);

  const macBuf = Buffer.from(clean, "hex");

  for (let i = 6; i < buf.length; i += 6) {
    macBuf.copy(buf, i);
  }

  const socket = dgram.createSocket("udp4");

  socket.bind(() => {
    socket.setBroadcast(true);
    socket.send(buf, 9, "255.255.255.255", () => {
      socket.close();
    });
  });

  return true;
}
