import log from "../logger";
import type {
    InferSchema,
    OrderBy,
    Where
} from "./orm-types";

export function createORM<
    S extends Record<string, any>
>(db: any) {
    type Tables = InferSchema<S>;

    function buildWhere(where?: Record<string, any>) {
        if (!where)
            return { clause: "", values: [] };

        const parts: string[] = [];
        const values: any[] = [];

        for (const [key, val] of Object.entries(where)) {

            // simple equality
            if (
                typeof val !== "object" ||
                val === null
            ) {
                parts.push(`"${key}" = ?`);
                values.push(val);
                continue;
            }

            const [op, v] =
                Object.entries(val)[0];

            const map: Record<string, string> = {
                eq: "=",
                gt: ">",
                gte: ">=",
                lt: "<",
                lte: "<=",
                neq: "!=",
            };

            parts.push(`"${key}" ${map[op]} ?`);
            values.push(v);
        }

        return {
            clause:
                parts.length
                    ? "WHERE " + parts.join(" AND ")
                    : "",
            values,
        };
    }

    function buildOrder(
        order?: {
            column: string;
            direction?: "asc" | "desc";
        }
    ) {
        if (!order) return "";

        const dir =
            (order.direction ?? "asc").toUpperCase();

        return `ORDER BY "${order.column}" ${dir}`;
    }

    return {

        insert<K extends keyof Tables>(
            table: K,
            data: Partial<Tables[K]>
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

        findMany<K extends keyof Tables>(
            table: K,
            opts?: {
                where?: Where<Tables[K]>;
                limit?: number;
                orderBy?: OrderBy<Tables[K]>;
            }
        ): Tables[K][] {

            const w =
                buildWhere(opts?.where);

            const order = buildOrder(
                opts?.orderBy as any
            );

            const sql = `
                SELECT * FROM "${String(table)}"
                ${w.clause}
                ${order}
                ${opts?.limit ? `LIMIT ${opts.limit}` : ""}
            `;

            return db.query(sql)
                .all(...w.values);
        },

        findOne<K extends keyof Tables>(
            table: K,
            opts: {
                where: Where<Tables[K]>,
                orderBy?: OrderBy<Tables[K]>;
            }
        ): Tables[K] | null {
            const result = this.findMany(
                table,
                { limit: 1, ...opts }
            );

            return result[0] ?? null;
        },

        update<K extends keyof Tables>(
            table: K,
            opts: {
                where: Where<Tables[K]>;
                data: Partial<Tables[K]>;
            }
        ) {

            const keys =
                Object.keys(opts.data);

            const set =
                keys.map(k => `"${k}"=?`)
                    .join(",");

            const w =
                buildWhere(opts.where);

            db.query(`
                UPDATE "${String(table)}"
                SET ${set}
                ${w.clause}
            `).run(
                ...keys.map(
                    k => (opts.data as any)[k]
                ),
                ...w.values
            );
        },

        delete<K extends keyof Tables>(
            table: K,
            opts: {
                where: Where<Tables[K]>
            }
        ) {
            const w = buildWhere(opts.where);

            db.query(`
                DELETE FROM "${String(table)}"
                ${w.clause}
            `).run(...w.values);
        }
    };
}