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
  const icons = readFileSync(
    join(SRC, "components/brand/Icons.tsx"),
    "utf8"
  );

  it("seluruh ikon memakai kanvas 24×24", () => {
    // Kanvas seragam menjaga ikon tetap sejajar secara optis saat berdampingan.
    expect(icons).toContain('viewBox="0 0 24 24"');
    expect(icons).not.toMatch(/viewBox="(?!0 0 24 24)/);
  });

  it("ketebalan garis seragam", () => {
    // Ikon dengan berat berbeda akan terlihat melompat saat bersebelahan.
    const widths = [...icons.matchAll(/strokeWidth=\{([\d.]+)\}/g)].map(
      (m) => m[1]
    );
    expect(new Set(widths).size).toBe(1);
    expect(widths[0]).toBe("1.75");
  });

  it("ikon memakai currentColor agar mewarisi warna teks", () => {
    expect(icons).toContain('stroke="currentColor"');
    expect(icons).not.toMatch(/stroke="#[0-9a-fA-F]{3,6}"/);
  });

  it("ikon ditandai dekoratif agar tidak dibacakan pembaca layar", () => {
    // Setiap ikon selalu berdampingan dengan teks; membacakannya akan
    // menggandakan informasi.
    expect(icons).toContain('aria-hidden="true"');
  });

  it("setiap mode permainan punya ikon tersendiri", () => {
    const modeIcons = ["IconFlash", "IconPath", "IconTemple", "IconDuel"];
    for (const name of modeIcons) {
      expect(icons, `Ikon ${name} tidak ditemukan`).toContain(
        `export function ${name}`
      );
    }
  });

  it("lambang produk tersedia sebagai komponen vektor", () => {
    expect(icons).toContain("export function CompassMark");
  });

  it("favicon vektor tersedia dan konsisten dengan lambang", () => {
    const favicon = readFileSync(join(SRC, "app/icon.svg"), "utf8");
    // Warna harus sama dengan token brand di sistem desain.
    expect(favicon).toContain("#173d35");
    expect(favicon).toContain("#ecc267");
    expect(favicon).toContain("<svg");
  });
});
