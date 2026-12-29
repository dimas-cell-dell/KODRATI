import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const IMG_DIR = path.join(ROOT, "public", "images");
const OUT_FILE = path.join(ROOT, "KODRATI-Aplikasi-Terbaru.html");

const ASSET_SPECS = [
  { key: "/images/logo-kodrati.png", file: "logo-kodrati.png", format: "png", width: 420 },
  { key: "/images/logo-kodrati-mark.png", file: "logo-kodrati-mark.png", format: "png", width: 160 },
  { key: "/images/avatar-oza.jpg", file: "avatar-oza.jpg", format: "jpeg", width: 160, quality: 84 },
  { key: "/images/hero-nusantara.jpg", file: "hero-nusantara.jpg", format: "jpeg", width: 1280, quality: 84 },
  { key: "/images/sidebar-community.jpg", file: "sidebar-community.jpg", format: "jpeg", width: 480, quality: 84 },
  { key: "/images/showcase-marketplace.jpg", file: "showcase-marketplace.jpg", format: "jpeg", width: 720, quality: 84 },
  { key: "/images/showcase-crowdfunding.jpg", file: "showcase-crowdfunding.jpg", format: "jpeg", width: 720, quality: 84 },
  { key: "/images/showcase-program.jpg", file: "showcase-program.jpg", format: "jpeg", width: 720, quality: 84 },
  { key: "/images/promo-digital-marketing.jpg", file: "promo-digital-marketing.jpg", format: "jpeg", width: 640, quality: 82 },
  { key: "/images/promo-panel-surya.jpg", file: "promo-panel-surya.jpg", format: "jpeg", width: 640, quality: 82 },
  { key: "/images/promo-produk-lokal.jpg", file: "promo-produk-lokal.jpg", format: "jpeg", width: 640, quality: 82 },
  { key: "/images/products/kopi-gayo.jpg", file: "products/kopi-gayo.jpg", format: "jpeg", width: 600, quality: 82 },
  { key: "/images/products/beras-cianjur.jpg", file: "products/beras-cianjur.jpg", format: "jpeg", width: 600, quality: 82 },
  { key: "/images/products/madu-sumbawa.jpg", file: "products/madu-sumbawa.jpg", format: "jpeg", width: 600, quality: 82 },
  { key: "/images/products/rotan-nusantara.jpg", file: "products/rotan-nusantara.jpg", format: "jpeg", width: 600, quality: 82 },
  { key: "/images/products/green-bean-toraja.jpg", file: "products/green-bean-toraja.jpg", format: "jpeg", width: 600, quality: 82 },
  { key: "/images/products/sambal-roa.jpg", file: "products/sambal-roa.jpg", format: "jpeg", width: 600, quality: 82 },
  { key: "/images/projects/penggilingan-beras.jpg", file: "projects/penggilingan-beras.jpg", format: "jpeg", width: 640, quality: 82 },
  { key: "/images/projects/rumah-kemas-kopi.jpg", file: "projects/rumah-kemas-kopi.jpg", format: "jpeg", width: 640, quality: 82 },
  { key: "/images/programs/workshop-qc.jpg", file: "programs/workshop-qc.jpg", format: "jpeg", width: 640, quality: 82 },
  { key: "/images/programs/rapat-anggota.jpg", file: "programs/rapat-anggota.jpg", format: "jpeg", width: 640, quality: 82 },
];

async function encodeAssets() {
  const assets = {};
  for (const spec of ASSET_SPECS) {
    const abs = path.join(IMG_DIR, spec.file);
    if (!fs.existsSync(abs)) {
      throw new Error(`Missing image asset: ${abs}`);
    }
    let pipeline = sharp(abs).resize({ width: spec.width, withoutEnlargement: true });
    let buf;
    let mime;
    if (spec.format === "png") {
      buf = await pipeline.png({ compressionLevel: 9 }).toBuffer();
      mime = "image/png";
    } else {
      buf = await pipeline.jpeg({ quality: spec.quality || 82, mozjpeg: true }).toBuffer();
      mime = "image/jpeg";
    }
    assets[spec.key] = `data:${mime};base64,${buf.toString("base64")}`;
  }
  return assets;
}

async function main() {
  console.log("Encoding 21 KODRATI assets with sharp...");
  const assets = await encodeAssets();
  const css = fs.readFileSync(path.join(ROOT, "scripts", "standalone-styles.css"), "utf8");
  const appJs = fs.readFileSync(path.join(ROOT, "scripts", "standalone-app.js"), "utf8");

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Koperasi Digital KODRATI — Versi Terbaru (Standalone)</title>
  <link rel="icon" type="image/png" href="${assets["/images/logo-kodrati-mark.png"]}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
${css}
  </style>
</head>
<body>
  <div id="app"></div>
  <div id="modal-root"></div>
  <div id="toast-root" aria-live="polite"></div>
  <script>
window.KODRATI_ASSETS = ${JSON.stringify(assets)};
  </script>
  <script>
${appJs}
  </script>
</body>
</html>`;

  fs.writeFileSync(OUT_FILE, html, "utf8");
  const sizeMB = (fs.statSync(OUT_FILE).size / (1024 * 1024)).toFixed(2);
  console.log(`Generated ${OUT_FILE} (${sizeMB} MB) successfully!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
