import type { Database } from "bun:sqlite";
import log from "../logger";

export type Schema = Record<
    string,
    {
        columns: Record<
            string,
            {
                type: string;
                options?: any;
            }
        >;
    }
>;

function columnSQL(name: string, col: any) {
    let sql = `"${name}" ${col.type}`;

    if (col.options?.autoIncrement)
        sql += "  AUTO_INCREMENT"

    if (col.options?.primaryKey)
        sql += " PRIMARY KEY";

    if (col.options?.notNull)
        sql += " NOT NULL";

    if (col.options?.unique)
        sql += " UNIQUE";

    if (col.options?.default !== undefined)
        sql += ` DEFAULT ${JSON.stringify(
            col.options.default
        )}`;

    return sql;
}

function createTableSQL(
    table: string,
    def: any
) {
    const cols = Object.entries(def.columns)
        .map(([name, col]) => columnSQL(name, col))
        .join(", ");

    return `CREATE TABLE "${table}" (${cols});`;
}

function getExistingTables(db: Database) {
    return db
        .query(
            `SELECT name FROM sqlite_master 
             WHERE type='table'`
        )
        .all()
        .map((r: any) => r.name);
}

function getTableColumns(
    db: Database,
    table: string
) {
    return db
        .query(`PRAGMA table_info(${table})`)
        .all();
}

export async function ensureSchema(
    db: Database,
    schema: Schema
) {
    const existingTables =
        getExistingTables(db);

    for (const [table, def] of Object.entries(
        schema
    )) {
        if (!existingTables.includes(table)) {
            log(
                `[DB] Creating table ${table}`
            );
            db.exec(createTableSQL(table, def));
            continue;
        }

        const existingCols =
            getTableColumns(db, table);

        const existingNames =
            existingCols.map(
                (c: any) => c.name
            );

        for (const [colName, colDef] of Object.entries(
            def.columns
        )) {
            if (!existingNames.includes(colName)) {
                log(
                    `[DB] Adding column ${table}.${colName}`
                );

                db.exec(
                    `ALTER TABLE "${table}"
                     ADD COLUMN ${columnSQL(
                        colName,
                        colDef
                    )}`
                );
            }
        }
    }
}