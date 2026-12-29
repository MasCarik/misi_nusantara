import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(process.cwd(), "src");

/** Rentang Unicode yang mencakup emoji dan simbol bergambar. */
const EMOJI_PATTERN =
  /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{1F000}-\u{1F2FF}]/u;

function collectTsx(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...collectTsx(full));
    } else if (entry.endsWith(".tsx")) {
      out.push(full);
    }
  }
  return out;
}

/**
 * Test ini menjaga bahasa visual produk.
 *
 * Emoji dirender berbeda di setiap sistem operasi, sehingga identitas produk
 * berubah tergantung perangkat pengguna. Ikon vektor selalu sama. Test ini
 * mencegah emoji masuk kembali tanpa disadari.
 */
describe("bahasa visual: tidak ada emoji di antarmuka", () => {
  const files = collectTsx(SRC);

  it("menemukan komponen untuk dipindai", () => {
    expect(files.length).toBeGreaterThan(8);
  });

  it("tidak ada komponen yang memakai emoji sebagai ikon", () => {
    const offenders: { file: string; emoji: string[] }[] = [];

    for (const file of files) {
      const source = readFileSync(file, "utf8");

      // Abaikan komentar: emoji di komentar adalah dokumentasi, bukan UI.
      const withoutComments = source
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/.*$/gm, "");

      const hits = withoutComments.match(
        /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{1F000}-\u{1F2FF}]/gu
      );

      if (hits) {
        offenders.push({
          file: relative(SRC, file),
          emoji: [...new Set(hits)],
        });
      }
    }

    expect(
      offenders,
      `Komponen berikut memakai emoji alih-alih ikon vektor:\n${offenders
        .map((o) => `  ${o.file}: ${o.emoji.join(" ")}`)
        .join("\n")}`
    ).toEqual([]);
  });

  it("emoji tidak muncul di berkas sumber mana pun di luar komentar", () => {
    const tsFiles: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        if (statSync(full).isDirectory()) walk(full);
        else if (entry.endsWith(".ts") || entry.endsWith(".tsx")) tsFiles.push(full);
      }
    };
    walk(SRC);

    const offenders: string[] = [];

    for (const file of tsFiles) {
      const source = readFileSync(file, "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/.*$/gm, "");

      if (EMOJI_PATTERN.test(source)) {
        offenders.push(relative(SRC, file));
      }
    }

    expect(offenders, `Emoji di luar komentar: ${offenders.join(", ")}`).toEqual(
      []
    );
  });
});

describe("sistem ikon: konsistensi", () => {
  const icons = readFileSync(join(SRC, "components/brand/Icons.tsx"), "utf8");

  it("seluruh ikon memakai kanvas 24×24", () => {
    // Kanvas seragam menjaga ikon tetap sejajar secara optis saat berdampingan.
    expect(icons).toContain('viewBox="0 0 24 24"');
    expect(icons).not.toMatch(/viewBox="(?!0 0 24 24)/);
  });

  it("ikon memakai currentColor agar mewarisi warna teks", () => {
    // Tanpa ini, ikon tidak dapat dipakai di atas latar terang dan gelap
    // sekaligus — dan tema warna menjadi tidak mungkin.
    expect(icons).toContain('const FILL = "currentColor"');
    expect(icons).not.toMatch(/fill="#[0-9a-fA-F]{6}"/);
  });

  it("tidak menulis hex enam digit di markup, baik fill maupun stroke", () => {
    // Test ini dulu hanya memeriksa `fill`, sehingga `#f5e9bf` dan `#fff1bd`
    // pada `stroke` lolos — termasuk yang membuat mawar kompas tidak ikut
    // berubah warna. Yang dilarang adalah hex ENAM digit, karena itulah warna
    // opak yang tidak mengikuti tema.
    //
    // `#fff` (tiga digit) sengaja TIDAK dilarang: ia konvensi nada kedua pada
    // sistem duotone ini, selalu berpasangan dengan fillOpacity, dan dipakai
    // konsisten di belasan ikon. Menjadikannya konstanta bernama hanya akan
    // menambah lapisan tanpa menambah kejelasan.
    //
    // Warna opak yang memang disengaja tetap boleh, tetapi harus lewat
    // konstanta bernama (CORE_SHADOW, MAP_LINE, CORE_GLINT) agar niatnya
    // terbaca dan nilainya hanya ada di satu tempat.
    expect(icons).not.toMatch(/(fill|stroke)="#[0-9a-fA-F]{6}"/);
  });

  it("memakai dua nada untuk memberi kedalaman", () => {
    // Ikon satu nada terlihat datar dan seperti icon pack gratis.
    expect(icons).toMatch(/const SOFT = [\d.]+/);
    expect(icons).toContain("fillOpacity={SOFT}");
  });

  it("ikon ditandai dekoratif agar tidak dibacakan pembaca layar", () => {
    // Setiap ikon selalu berdampingan dengan teks; membacakannya akan
    // menggandakan informasi.
    expect(icons).toContain('aria-hidden="true"');
  });

  it("setiap mode permainan punya ikon tersendiri", () => {
    for (const name of ["IconFlash", "IconPath", "IconTemple", "IconDuel"]) {
      expect(icons, `Ikon ${name} tidak ditemukan`).toContain(
        `export function ${name}`
      );
    }
  });

  it("ikon mode punya siluet yang berbeda, bukan empat bentuk mirip", () => {
    // Empat kartu mode harus terbaca sekilas. Bila siluetnya mirip, kartu
    // menjadi tidak dapat dibedakan pada ukuran kecil.
    const bodies = ["IconFlash", "IconPath", "IconTemple", "IconDuel"].map((n) => {
      const m = icons.match(
        new RegExp(`export function ${n}\\([\\s\\S]*?\\n\\}`)
      );
      return m?.[0] ?? "";
    });

    const shapes = bodies.map((b) => b.replace(/\s+/g, ""));
    expect(new Set(shapes).size).toBe(4);
  });

  it("lambang produk tersedia sebagai komponen vektor", () => {
    expect(icons).toContain("export function CompassRose");
  });

  it("favicon vektor tersedia dan konsisten dengan lambang", () => {
    const favicon = readFileSync(join(SRC, "app/icon.svg"), "utf8");
    // Warna harus sama dengan token brand di sistem desain.
    expect(favicon).toContain("#173d35");
    expect(favicon).toContain("#ecc267");
    expect(favicon).toContain("<svg");
  });
});
