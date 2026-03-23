import { initDB } from "../lib/db";
import { defineTable, t } from "../lib/orm/schema-builder";
import { Database } from "bun:sqlite"

export const orm = initDB({
  devices: defineTable({
    id: t.text({ primaryKey: true }),
    name: t.text({ notNull: true }),
    ip: t.text({ notNull: true }),
    macAddress: t.text(),
  }),
  usage: defineTable({
    timestamp: t.integer({ primaryKey: true, notNull: true }),
    cpu: t.real({ notNull: true }),
    memory: t.real({ notNull: true }),
    swap: t.real({ notNull: true }),
  }),
  users: defineTable({
    id: t.text({ primaryKey: true }),
    username: t.text({ notNull: true }),
    passwordHash: t.text({ notNull: true }),
  }),
  sessions: defineTable({
    id: t.text({ primaryKey: true }),
    userId: t.text({ notNull: true }),
  })
}, new Database("db.sqlite"))