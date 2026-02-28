import { Database } from "bun:sqlite";
import { ensureSchema, type Schema } from "./orm/schema-sync";
import { createORM } from "./orm/orm";

export const db = new Database("db.sqlite");

export function initDB(schema: Schema) {
    ensureSchema(db, schema);

    return createORM(db, schema)
}