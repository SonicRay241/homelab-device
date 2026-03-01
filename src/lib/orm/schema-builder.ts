export type ColumnDef<T> = {
    sqlType: string;
    tsType: T;
    primaryKey?: boolean;
    unique?: boolean;
    notNull?: boolean;
    autoIncrement?: boolean;
};

export function defineTable<
    T extends Record<string, ColumnDef<any>>
>(columns: T) {
    return { columns };
}

export const t = {
    integer: (options?: Partial<ColumnDef<number>>) =>
        ({ sqlType: "INTEGER", ...options } as ColumnDef<number>),

    text: (options?: Partial<ColumnDef<string>>) =>
        ({ sqlType: "TEXT", ...options } as ColumnDef<string>),

    real: (options?: Partial<ColumnDef<number>>) =>
        ({ sqlType: "REAL", ...options } as ColumnDef<number>),

    blob: (options?: Partial<ColumnDef<Uint8Array>>) =>
        ({ sqlType: "BLOB", ...options } as ColumnDef<Uint8Array>),
};