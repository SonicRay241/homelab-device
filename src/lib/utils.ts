export async function safeBunFile(path: string) {
    const file = Bun.file(path);

    if (!(await file.exists())) {
        return null;
    }

    return file;
}

export async function safeBunFileResponse(path: string, msg: Bun.BodyInit = "File not found") {
    const file = await safeBunFile(path)

    if (!file) {
        return new Response(msg, { status: 404 })
    }

    return new Response(file)
}

export type ParsedBody = Record<string, unknown>;

export async function parseBody<T = ParsedBody>(req: Request): Promise<T> {
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
        return (await req.json()) as T;
    }

    if (contentType.includes("application/x-www-form-urlencoded")) {
        const text = await req.text();
        const params = new URLSearchParams(text);

        const obj: ParsedBody = {};

        for (const [key, value] of params.entries()) {
            assignValue(obj, key, value);
        }

        return obj as T;
    }

    if (contentType.includes("multipart/form-data")) {
        const formData = await req.formData();

        const obj: ParsedBody = {};

        for (const [key, value] of formData.entries()) {
            assignValue(obj, key, value);
        }

        return obj as T;
    }

    return { raw: await req.text() } as T;
}

/**
 * Handles duplicate keys → converts into array automatically
 */
function assignValue(obj: ParsedBody, key: string, value: unknown) {
    if (key in obj) {
        const existing = obj[key];

    if (Array.isArray(existing)) {
        existing.push(value);
    } else {
        obj[key] = [existing, value];
    }
    } else {
        obj[key] = value;
    }
}