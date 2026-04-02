/**
 * Converts all JPG and PNG images in public/images to WebP (fixed quality).
 * For recompressing JPEG/PNG and tuning WebP sizes, use: npm run optimize-images
 *
 * Run: node scripts/convert-to-webp.js
 * Requires: npm install sharp
 */

const fs = require('fs');
const path = require('path');

const imagesDir = path.join(__dirname, '..', 'public', 'images');
const supported = ['.jpg', '.jpeg', '.png'];

if (!fs.existsSync(imagesDir)) {
  console.log('Creating public/images directory.');
  fs.mkdirSync(imagesDir, { recursive: true });
  console.log('Add your JPG/PNG files to public/images and run this script again.');
  process.exit(0);
}

let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  console.error('Please install sharp: npm install --save-dev sharp');
  process.exit(1);
}

const files = fs.readdirSync(imagesDir);
const toConvert = files.filter((f) => {
  const ext = path.extname(f).toLowerCase();
  return supported.includes(ext);
});

if (toConvert.length === 0) {
  console.log('No JPG or PNG files found in public/images.');
  process.exit(0);
}

async function convert() {
  for (const file of toConvert) {
    const ext = path.extname(file);
    const base = path.basename(file, ext);
    const webpPath = path.join(imagesDir, base + '.webp');
    const inputPath = path.join(imagesDir, file);
    try {
      await sharp(inputPath)
        .webp({ quality: 85 })
        .toFile(webpPath);
      console.log('Created:', path.relative(imagesDir, webpPath));
    } catch (err) {
      console.error('Error converting', file, err.message);
    }
  }
  console.log('Done. WebP files are in public/images');
}

convert();
