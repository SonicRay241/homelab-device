import type { Database } from "bun:sqlite";
import type {
    InferSchema,
    Where,
    Insert,
    Update,
} from "./types";

export function createORM<
    S extends Record<string, any>
>(db: Database, schema: S) {

    type Tables = InferSchema<S>;

    function buildWhere(
        where?: Record<string, any>
    ) {
        if (!where || Object.keys(where).length === 0)
            return { clause: "", values: [] };

        const keys = Object.keys(where);

        return {
            clause:
                "WHERE " +
                keys.map(k => `"${k}" = ?`).join(" AND "),
            values: keys.map(k => where[k]),
        };
    }

    return {
        // =====================
        // INSERT
        // =====================
        insert<K extends keyof Tables>(
            table: K,
            data: Insert<Tables[K]>
        ) {
            const keys = Object.keys(data);

            const sql = `
                INSERT INTO "${String(table)}"
                (${keys.map(k => `"${k}"`).join(",")})
                VALUES (${keys.map(() => "?").join(",")})
            `;

            db.query(sql).run(
                ...keys.map(k => (data as any)[k])
            );
        },

        // =====================
        // FIND MANY
        // =====================
        findMany<K extends keyof Tables>(
            table: K,
            options?: {
                where?: Where<Tables[K]>;
                limit?: number;
            }
        ): Tables[K][] {

            const { clause, values } =
                buildWhere(options?.where);

            const limit =
                options?.limit
                    ? `LIMIT ${options.limit}`
                    : "";

            const sql = `
                SELECT * FROM "${String(table)}"
                ${clause}
                ${limit}
            `;

            return db.query(sql).all(
                ...values
            ) as Tables[K][];
        },

        // =====================
        // FIND ONE
        // =====================
        findOne<K extends keyof Tables>(
            table: K,
            where: Where<Tables[K]>
        ): Tables[K] | null {

            const result = this.findMany(
                table,
                { where, limit: 1 }
            );

            return result[0] ?? null;
        },

        // =====================
        // UPDATE
        // =====================
        update<K extends keyof Tables>(
            table: K,
            opts: {
                where: Where<Tables[K]>;
                data: Update<Tables[K]>;
            }
        ) {
            const keys = Object.keys(opts.data);

            const setClause =
                keys
                    .map(k => `"${k}" = ?`)
                    .join(", ");

            const where =
                buildWhere(opts.where);

            const sql = `
                UPDATE "${String(table)}"
                SET ${setClause}
                ${where.clause}
            `;

            db.query(sql).run(
                ...keys.map(k =>
                    (opts.data as any)[k]
                ),
                ...where.values
            );
        },

        // =====================
        // DELETE
        // =====================
        delete<K extends keyof Tables>(
            table: K,
            where: Where<Tables[K]>
        ) {
            const w = buildWhere(where);

            const sql = `
                DELETE FROM "${String(table)}"
                ${w.clause}
            `;

            db.query(sql).run(
                ...w.values
            );
        },
    };
}