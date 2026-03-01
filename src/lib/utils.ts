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