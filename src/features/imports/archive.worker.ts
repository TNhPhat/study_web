import { Unzip, UnzipInflate } from "fflate";
self.onmessage = async ({ data }: { data: File }) => {
  try {
    const files: Record<string, Uint8Array> = {},
      names = new Set<string>();
    let sum = 0;

    function checkDimensions(bytes: Uint8Array<ArrayBuffer>) {
      const view = new DataView(bytes.buffer);
      function check(w: number, h: number) {
        if (!w || !h || w * h > 20000000) throw Error();
      }
      if (view.getUint32(0) === 0x89504e47)
        return check(view.getUint32(16), view.getUint32(20));
      if (view.getUint16(0) !== 0xffd8) throw Error();
      let p = 2;
      while (p < bytes.length) {
        if (bytes[p++] !== 255) throw Error();
        while (bytes[p] === 255) p++;
        const marker = bytes[p++];
        if (marker === 0xda || marker === 0xd9) throw Error();
        const length = view.getUint16(p);
        if (length < 2) throw Error();
        if (
          marker >= 0xc0 &&
          marker <= 0xcf &&
          ![0xc4, 0xc8, 0xcc].includes(marker)
        )
          return check(view.getUint16(p + 5), view.getUint16(p + 3));
        p += length;
      }
      throw Error();
    }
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
          if (n.startsWith("images/")) {
            checkDimensions(out);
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
