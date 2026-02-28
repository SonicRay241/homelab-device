export type TableDefinition = {
    columns: Record<string, unknown>;
};

type ExtractTables<T extends Record<string, TableDefinition>> = {
    [K in keyof T]: {
        [C in keyof T[K]["columns"]]: any;
    };
};

export type InferSchema<S extends Record<string, TableDefinition>> = ExtractTables<S>;

export type Where<T> = Partial<T>;
export type Insert<T> = Partial<T>;
export type Update<T> = Partial<T>;