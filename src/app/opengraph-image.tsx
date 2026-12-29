import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Misi Nusantara — Akademi Petualang";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";

const EXPEDITION_ROUTE =
  "M47.7 31.2C82 75 142 125 194.7 151.8C245 190 280 260 323 301.7C380 330 453 350 524.5 350.9C565 345 595 298 625.2 277.1C690 253 762 245 836.2 245.7C930 240 1030 218 1136 218.9C1135 265 1131 310 1128.8 353.1";

export default async function OpenGraphImage() {
  const [mapSource, geistFont] = await Promise.all([
    readFile(join(process.cwd(), "public/maps/indonesia-natural-earth.svg"), "utf8"),
    readFile(
      join(
        process.cwd(),
        "node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf"
      )
    ),
  ]);
  const islandPaths = Array.from(mapSource.matchAll(/<path d="([^"]+)"/g), (match) => match[1]);

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          position: "relative",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          color: "#f5f4e9",
          backgroundColor: "#09271f",
          backgroundImage:
            "radial-gradient(circle at 79% 46%, rgba(36,105,81,.48) 0, rgba(36,105,81,0) 38%), linear-gradient(125deg,#071e19 0%,#10372b 55%,#164639 100%)",
          fontFamily: "Geist",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 24,
            border: "1px solid rgba(236,194,103,.38)",
            borderRadius: 30,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: 560,
            height: 630,
            background:
              "radial-gradient(ellipse at 100% 0%,rgba(236,194,103,.1),transparent 58%)",
          }}
        />

        <div
          style={{
            position: "absolute",
            left: 72,
            top: 66,
            display: "flex",
            alignItems: "center",
            gap: 17,
          }}
        >
          <BrandCompass />
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <span style={{ fontSize: 25, fontWeight: 800, letterSpacing: -0.8 }}>
              MISI NUSANTARA
            </span>
            <span
              style={{
                color: "#92c8bb",
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: 3.1,
              }}
            >
              AKADEMI PETUALANG
            </span>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 76,
            top: 198,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 16px",
            border: "1px solid rgba(236,194,103,.38)",
            borderRadius: 999,
            background: "rgba(255,255,255,.055)",
            color: "#f3d58c",
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: 1.5,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              background: "#ecc267",
            }}
          />
          JURNAL EKSPEDISI · KELAS 4–9
        </div>

        <div
          style={{
            position: "absolute",
            left: 72,
            top: 270,
            display: "flex",
            flexDirection: "column",
            color: "#f4f1df",
            fontSize: 78,
            fontWeight: 800,
            letterSpacing: -4,
            lineHeight: 0.98,
          }}
        >
          <span>Misi</span>
          <span style={{ color: "#d8fa72" }}>Nusantara.</span>
        </div>
        <div
          style={{
            position: "absolute",
            left: 78,
            top: 463,
            display: "flex",
            maxWidth: 460,
            color: "#d8e8dc",
            fontSize: 24,
            fontWeight: 500,
          }}
        >
          Belajar jadi petualangan.
        </div>
        <div
          style={{
            position: "absolute",
            left: 78,
            top: 535,
            display: "flex",
            alignItems: "center",
            gap: 10,
            color: "#9dc6b5",
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: 1.2,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: 99,
              background: "#ecc267",
            }}
          />
          JELAJAHI · PELAJARI · TAKLUKKAN MISI
        </div>

        <div
          style={{
            position: "absolute",
            left: 574,
            top: 156,
            width: 560,
            height: 350,
            display: "flex",
            overflow: "hidden",
            border: "1px solid rgba(236,194,103,.32)",
            borderRadius: 28,
            background:
              "linear-gradient(145deg,rgba(8,38,31,.75),rgba(18,67,52,.72))",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage:
                "radial-gradient(circle at 50% 50%,rgba(213,240,220,.045) 0 1px,transparent 1.8px)",
              backgroundSize: "16px 16px",
            }}
          />
          <svg
            viewBox="0 0 1200 440"
            width="560"
            height="350"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
            aria-hidden="true"
          >
            <g fill="#9bcbb1" fillOpacity=".42" stroke="#b4dac2" strokeOpacity=".45" strokeWidth="1.2">
              {islandPaths.map((path, index) => (
                <path key={index} d={path} />
              ))}
            </g>
            <path
              d={EXPEDITION_ROUTE}
              fill="none"
              stroke="#f3d58c"
              strokeOpacity=".5"
              strokeWidth="5"
              strokeDasharray="3 14"
              strokeLinecap="round"
            />
            <path
              d={EXPEDITION_ROUTE}
              fill="none"
              stroke="#ecc267"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="47.7" cy="31.2" r="8" fill="#fff1bd" />
            <circle cx="1128.8" cy="353.1" r="8" fill="#d8fa72" />
          </svg>
          <div
            style={{
              position: "absolute",
              left: 28,
              top: 16,
              display: "flex",
              borderRadius: 999,
              background: "rgba(8,34,28,.78)",
              padding: "7px 12px",
              color: "#f5e4af",
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 1.7,
            }}
          >
            SABANG
          </div>
          <div
            style={{
              position: "absolute",
              right: 18,
              bottom: 17,
              display: "flex",
              borderRadius: 999,
              background: "rgba(8,34,28,.8)",
              padding: "7px 12px",
              color: "#d8fa72",
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 1.7,
            }}
          >
            MERAUKE
          </div>
          <div
            style={{
              position: "absolute",
              right: 23,
              top: 20,
              display: "flex",
              alignItems: "center",
              gap: 7,
              borderRadius: 999,
              background: "rgba(255,255,255,.08)",
              padding: "7px 11px",
              color: "#c8e3d5",
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: 99,
                background: "#d8fa72",
              }}
            />
            SATU NUSANTARA
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            right: 76,
            bottom: 75,
            display: "flex",
            alignItems: "center",
            gap: 9,
            color: "#b4d2c2",
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: 1.4,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: 99,
              background: "#ecc267",
            }}
          />
          PENGETAHUAN · BUDAYA · PETUALANGAN
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Geist",
          data: geistFont.buffer.slice(
            geistFont.byteOffset,
            geistFont.byteOffset + geistFont.byteLength
          ),
          weight: 400,
          style: "normal",
        },
      ],
    }
  );
}

function BrandCompass() {
  return (
    <svg width="58" height="58" viewBox="0 0 64 64" aria-hidden="true">
      <rect x="1" y="1" width="62" height="62" rx="19" fill="#103c30" stroke="#ecc267" strokeOpacity=".7" />
      <circle cx="32" cy="32" r="25" fill="none" stroke="#ecc267" strokeOpacity=".55" strokeWidth="1.2" strokeDasharray="2 3" />
      <circle cx="32" cy="32" r="19" fill="none" stroke="#d9edc8" strokeOpacity=".4" />
      <path d="M32 5 37 27l22 5-22 5-5 22-5-22-22-5 22-5 5-22Z" fill="#ecc267" />
      <path d="m32 14 3 15 15 3-15 3-3 15-3-15-15-3 15-3 3-15Z" fill="#103c30" />
      <circle cx="32" cy="32" r="6" fill="#f7edc5" stroke="#103c30" strokeWidth="2" />
      <circle cx="32" cy="32" r="2.6" fill="#bd8738" />
    </svg>
  );
}
