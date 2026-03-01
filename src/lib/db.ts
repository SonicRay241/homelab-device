import { Database } from "bun:sqlite";
import { ensureSchema, type Schema } from "./orm/schema-sync";
import { createORM } from "./orm/orm";

export function initDB(schema: Schema, db: Database) {
    ensureSchema(db, schema);

    return createORM(db)
}