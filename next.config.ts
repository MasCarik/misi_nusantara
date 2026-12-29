import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * CONTENT SECURITY POLICY
 *
 * MENGAPA TANPA NONCE:
 * CSP berbasis nonce mengharuskan SETIAP halaman dirender dinamis, karena
 * nonce ditanam saat render per-permintaan. Halaman beranda saat ini statis
 * (lihat tabel rute `next build`), dan memaksanya dinamis berarti kehilangan
 * penyajian statis yang sudah berjalan baik. Selain itu, React menulis
 * `style={{ ... }}` sebagai atribut `style` inline di 8 tempat; nonce tidak
 * menjangkau atribut gaya, sehingga tetap butuh 'unsafe-inline' di style-src.
 * Karena itu nonce tidak memberi keuntungan yang sepadan di sini.
 *
 * YANG TETAP DILINDUNGI meski tanpa nonce:
 * - object-src 'none'         : menutup vektor plugin/Flash lama.
 * - base-uri 'self'           : mencegah pembajakan <base> untuk mengalihkan
 *                               seluruh URL relatif ke domain penyerang.
 * - form-action 'self'        : mencegah formulir dikirim ke domain lain.
 * - frame-ancestors 'none'    : menutup clickjacking (versi modern dari
 *                               X-Frame-Options yang tetap dipertahankan).
 * - script-src 'self'         : skrip dari domain luar tetap diblokir, jadi
 *                               penyuntikan <script src="//evil"> gagal.
 *
 * 'unsafe-inline' pada script-src masih diperlukan karena Next.js menyisipkan
 * skrip bootstrap inline tanpa nonce. Ini melemahkan pertahanan XSS, tetapi
 * tetap memblokir pemuatan skrip eksternal. Peningkatan ke CSP ketat
 * (nonce atau SRI eksperimental) dicatat sebagai langkah berikutnya, bukan
 * dikerjakan sekarang agar penyajian statis beranda tidak rusak.
 *
 * img-src mengizinkan https: karena foto profil boleh berupa tautan HTTPS
 * dari domain mana pun (divalidasi di profil/actions.ts). Tanpa ini, avatar
 * pengguna akan gagal dimuat.
 */
const cspDirectives = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Hanya di produksi: di dev, memaksa HTTPS akan memutus localhost.
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
];

const contentSecurityPolicy = cspDirectives.join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Turbopack runs webpack loaders (below: @tailwindcss/turbopack) in a child
    // process pool that connects over a loopback TCP socket. On Windows those
    // sockets can be refused with `EACCES`, which fails `next build` at
    // ./src/app/globals.css. Force worker threads to avoid that socket even
    // on Node.js versions where Next.js normally falls back to child processes.
    // See node_modules/next/dist/docs/app/api-reference/config/next-config-js/turbopackPluginRuntimeStrategy.md
    turbopackPluginRuntimeStrategy: "forceWorkerThreads",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
