import { orm } from "./src/db/schema"

orm.insert(
    "devices",
    {
        id: Bun.randomUUIDv7(),
        name: "device",
        ip: "192.168.1.1",
        macAddress: "xx:xx:xx:xx:xx:xx"
    }
)

orm.insert("auth", {
    id: Bun.randomUUIDv7(),
    username: "admin",
    passwordHash: Bun.password.hashSync("admin")
})
