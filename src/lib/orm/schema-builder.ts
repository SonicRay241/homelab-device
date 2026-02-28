export type ColumnType =
    | "INTEGER"
    | "TEXT"
    | "REAL"
    | "BLOB";

export interface ColumnOptions {
    primaryKey?: boolean;
    autoIncrement?: boolean;
    unique?: boolean;
    notNull?: boolean;
    default?: string | number;
}

export interface ColumnDef {
    type: ColumnType;
    options?: ColumnOptions;
}

export function defineTable(
    columns: Record<string, ColumnDef>
) {
    return { columns };
}

export const t = {
    integer: (options?: ColumnOptions): ColumnDef => ({
        type: "INTEGER",
        options,
    }),

    text: (options?: ColumnOptions): ColumnDef => ({
        type: "TEXT",
        options,
    }),

    real: (options?: ColumnOptions): ColumnDef => ({
        type: "REAL",
        options,
    }),

    blob: (options?: ColumnOptions): ColumnDef => ({
        type: "BLOB",
        options,
    }),
};