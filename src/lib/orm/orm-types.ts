import type { ColumnDef } from "./schema-builder";

type TableShape = {
    columns: Record<string, ColumnDef<any>>;
};

export type InferSchema<
    S extends Record<string, TableShape>
> = {
        [K in keyof S]: {
            [C in keyof S[K]["columns"]]:
            S[K]["columns"][C]["tsType"];
        };
    };

type WhereOps<T> =
    | { eq: T }
    | { gt: T }
    | { gte: T }
    | { lt: T }
    | { lte: T }
    | { neq: T };

export type WhereValue<T> =
    | T
    | WhereOps<T>;

export type Where<T> = {
    [K in keyof T]?: WhereValue<T[K]>;
};

export type OrderDirection = "asc" | "desc";

export type OrderBy<T> = {
    column: keyof T;
    direction?: OrderDirection;
};