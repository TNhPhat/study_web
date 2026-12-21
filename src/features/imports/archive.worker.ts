import { Unzip, UnzipInflate } from "fflate";
self.onmessage = async ({ data }: { data: File }) => {
  try {
    const files: Record<string, Uint8Array> = {},
      names = new Set<string>();
    let sum = 0;
    const zip = new Unzip((file) => {
      const n = file.name;
      if (n === "images/") return;
      if (
        names.size >= 300 ||
        names.has(n) ||
        n.includes("..") ||
        !/^([^/\\]+\.md|images\/[\w.-]+\.(png|jpe?g))$/i.test(n)
      )
        throw Error();
      names.add(n);
      const blocks: Uint8Array[] = [];
      let total = 0;
      file.ondata = (err, bytes, done) => {
        if (err) throw err;
        sum += bytes.length;
        total += bytes.length;
        if (total > (n.endsWith(".md") ? 1000000 : 4000000) || sum > 50000000)
          throw Error();
        blocks.push(bytes);
        if (done) {
          const out = new Uint8Array(total);
          let offset = 0;
          for (const a of blocks) {
            out.set(a, offset);
            offset += a.length;
          }
          files[n] = out;
        }
      };
      file.start();
    });
    zip.register(UnzipInflate);
    const bytes = new Uint8Array(await data.arrayBuffer());
    for (let n = 0; n < bytes.length; n += 4096)
      zip.push(bytes.subarray(n, n + 4096), n + 4096 >= bytes.length);
    self.postMessage(Object.keys(files).length === names.size ? files : null);
  } catch {
    self.postMessage(null);
  }
};
