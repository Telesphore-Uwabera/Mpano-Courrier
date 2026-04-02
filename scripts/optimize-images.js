/**
 * Optimizes raster images in public/images:
 * - JPEG: mozjpeg recompression (progressive), keeps smaller output
 * - PNG: high compression when it reduces size
 * - WebP: regenerated from optimized sources; quality lowered until size ≤ source or floor
 *
 * Run: npm run optimize-images
 * Requires: sharp (devDependency)
 */

const fs = require('fs');
const path = require('path');

const imagesDir = path.join(__dirname, '..', 'public', 'images');

let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  console.error('Install sharp: npm install --save-dev sharp');
  process.exit(1);
}

const JPEG_EXT = new Set(['.jpg', '.jpeg']);
const PNG_EXT = new Set(['.png']);

function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

async function optimizeJpeg(filePath) {
  const input = await fs.promises.readFile(filePath);
  const before = input.length;
  let best = input;
  for (const q of [82, 78, 74, 70, 66, 62]) {
    const buf = await sharp(input)
      .jpeg({ quality: q, mozjpeg: true, chromaSubsampling: '4:2:0' })
      .toBuffer();
    if (buf.length < best.length) best = buf;
  }
  if (best.length < before) {
    await fs.promises.writeFile(filePath, best);
    return before - best.length;
  }
  return 0;
}

async function optimizePng(filePath) {
  const input = await fs.promises.readFile(filePath);
  const before = input.length;
  const buf = await sharp(input).png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer();
  if (buf.length < before) {
    await fs.promises.writeFile(filePath, buf);
    return before - buf.length;
  }
  return 0;
}

/** WebP from raster; tuned so output is typically smaller than the JPEG/PNG source. */
async function writeWebp(sourcePath, webpPath, compareBytes) {
  const input = await fs.promises.readFile(sourcePath);
  let prevWebp = 0;
  try {
    prevWebp = (await fs.promises.stat(webpPath)).size;
  } catch (_) {
    /* new file */
  }

  let best = null;
  let bestQ = 80;
  for (let q = 86; q >= 48; q -= 2) {
    const buf = await sharp(input).webp({ quality: q, effort: 6, smartSubsample: true }).toBuffer();
    if (!best || buf.length < best.length) {
      best = buf;
      bestQ = q;
    }
    if (buf.length <= compareBytes * 0.98) break;
  }

  if (best.length < compareBytes) {
    await fs.promises.writeFile(webpPath, best);
    return {
      written: true,
      savedVsPrev: prevWebp ? prevWebp - best.length : 0,
      quality: bestQ,
    };
  }

  for (let q = bestQ - 4; q >= 40; q -= 4) {
    const buf = await sharp(input).webp({ quality: q, effort: 6, smartSubsample: true }).toBuffer();
    if (buf.length < compareBytes) {
      await fs.promises.writeFile(webpPath, buf);
      return { written: true, savedVsPrev: prevWebp ? prevWebp - buf.length : 0, quality: q };
    }
  }

  await fs.promises.writeFile(webpPath, best);
  return {
    written: true,
    savedVsPrev: prevWebp ? prevWebp - best.length : 0,
    quality: bestQ,
    note: best.length > compareBytes ? 'webp still larger than source; kept smallest WebP encode' : '',
  };
}

async function main() {
  if (!fs.existsSync(imagesDir)) {
    console.error('Missing directory:', imagesDir);
    process.exit(1);
  }

  const files = await fs.promises.readdir(imagesDir);
  const raster = files.filter((f) => {
    const e = path.extname(f).toLowerCase();
    return JPEG_EXT.has(e) || PNG_EXT.has(e);
  });

  let jpegSaved = 0;
  let pngSaved = 0;

  for (const f of raster.sort()) {
    const full = path.join(imagesDir, f);
    const e = path.extname(f).toLowerCase();
    if (JPEG_EXT.has(e)) {
      const s = await optimizeJpeg(full);
      jpegSaved += s;
      if (s > 0) console.log(`JPEG ${f}: −${formatBytes(s)}`);
    } else if (PNG_EXT.has(e)) {
      const s = await optimizePng(full);
      pngSaved += s;
      if (s > 0) console.log(`PNG  ${f}: −${formatBytes(s)}`);
    }
  }

  function findSourceForWebpBase(base) {
    for (const ext of ['.jpg', '.jpeg', '.png']) {
      const name = base + ext;
      if (files.includes(name)) return path.join(imagesDir, name);
    }
    return null;
  }

  const webpFiles = files.filter((f) => path.extname(f).toLowerCase() === '.webp');

  let webpSaved = 0;
  for (const webpName of webpFiles) {
    const base = path.basename(webpName, '.webp');
    const srcPath = findSourceForWebpBase(base);
    if (!srcPath) {
      console.warn('No JPG/PNG source for', webpName);
      continue;
    }
    const srcSize = (await fs.promises.stat(srcPath)).size;
    const webpPath = path.join(imagesDir, webpName);
    const r = await writeWebp(srcPath, webpPath, srcSize);
    if (r.written && r.savedVsPrev > 0) {
      webpSaved += r.savedVsPrev;
      console.log(`WebP ${webpName}: −${formatBytes(r.savedVsPrev)} (q≈${r.quality})${r.note ? ' ' + r.note : ''}`);
    } else if (r.written) {
      console.log(`WebP ${webpName}: updated (q≈${r.quality})${r.note ? ' ' + r.note : ''}`);
    }
  }

  console.log('---');
  console.log(
    `Total JPEG savings: ${formatBytes(jpegSaved)}, PNG: ${formatBytes(pngSaved)}, WebP vs source: ${formatBytes(webpSaved)}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
