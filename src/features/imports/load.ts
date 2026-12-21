import { parse } from "./parser";
import { put } from "@vercel/blob/client";
export async function uploadImage(file: File) {
  const res = await fetch("/api/assets/uploads", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ size: file.size }),
  });
  const token = await res.json();
  if (!res.ok) throw Error(token.code);
  if (!token.local)
    await put(token.pathname, file, {
      access: "private",
      token: token.token,
      contentType: file.type,
    });
  const check = await fetch("/api/assets/" + token.id, {
    method: "POST",
    body: token.local ? file : undefined,
  });
  if (!check.ok) throw Error("INVALID");
  return token.id as string;
}
export async function loadQuiz(files: File[], warnings: string[] = []) {
  if (files.length > 300 || files.reduce((n, f) => n + f.size, 0) > 50000000)
    throw Error("INVALID");
  const entries: Record<string, Uint8Array<ArrayBuffer>> = {};
  if (files.some((f) => f.name.endsWith(".zip"))) {
    if (files.length !== 1 || files[0].size > 20000000) throw Error("INVALID");
    const worker = new Worker(new URL("./archive.worker.ts", import.meta.url));
    try {
      Object.assign(
        entries,
        await new Promise((resolve, reject) => {
          worker.onmessage = (e) =>
            e.data ? resolve(e.data) : reject(Error("INVALID"));
          worker.onerror = () => reject(Error("INVALID"));
          worker.postMessage(files[0]);
        }),
      );
    } finally {
      worker.terminate();
    }
  } else
    for (const f of files) {
      const k = f.name.endsWith(".md") ? f.name : "images/" + f.name;
      if (
        !/^([^/\\]+\.md|images\/[\w.-]+\.(png|jpe?g))$/i.test(k) ||
        k.includes("..") ||
        f.size > (k.endsWith(".md") ? 1000000 : 4000000) ||
        Object.hasOwn(entries, k)
      )
        throw Error("INVALID");
      entries[k] = new Uint8Array(await f.arrayBuffer());
    }
  const names = Object.keys(entries).filter(
    (x) => x.endsWith(".md") && x !== "giai-thich.md",
  );
  if (names.length !== 1 || entries[names[0]].length > 1000000)
    throw Error("INVALID");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const quiz = parse(
    decoder.decode(entries[names[0]]),
    decoder.decode(entries["giai-thich.md"]),
    warnings,
  );
  for (const [k, v] of Object.entries(entries)) {
    if (
      !/^images\/[\w.-]+\.(png|jpe?g)$/i.test(k) ||
      !JSON.stringify(quiz).includes("(" + k + ")")
    )
      continue;
    quiz.images[k] = await uploadImage(
      new File([v.buffer], k, {
        type: k.toLowerCase().endsWith("png") ? "image/png" : "image/jpeg",
      }),
    );
  }
  return {
    text: decoder.decode(entries[names[0]]),
    explanations: decoder.decode(entries["giai-thich.md"]),
    images: quiz.images,
  };
}
