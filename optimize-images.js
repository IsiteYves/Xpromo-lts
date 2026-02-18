const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const filesToOptimize = [
  'public/images/home/golf3.jpg',
  'public/images/productthumb.jpg',
  'public/images/home/golf.jpg',
  'public/images/assist/customdesign.jpg',
  'public/images/assist/delivery.jpg',
  'public/images/assist/confirmdesign.jpg',
  'public/images/product8.jpg'
];

async function optimizeImages() {
  for (const file of filesToOptimize) {
    const filePath = path.join(process.cwd(), file);
    const tempPath = filePath + '.tmp';
    
    if (!fs.existsSync(filePath)) {
      console.log(`File not found: ${file}`);
      continue;
    }

    try {
      console.log(`Optimizing ${file}...`);
      const image = sharp(filePath);
      const metadata = await image.metadata();

      let pipeline = image;
      
      // Resize if too large
      if (metadata.width > 1920) {
        pipeline = pipeline.resize(1920, null, { withoutEnlargement: true });
      }

      // Compress
      if (file.endsWith('.png')) {
        pipeline = pipeline.png({ quality: 80, compressionLevel: 9 });
      } else if (file.endsWith('.jpg') || file.endsWith('.jpeg')) {
        pipeline = pipeline.jpeg({ quality: 80, mozjpeg: true });
      }

      const buffer = await pipeline.toBuffer();
      
      // Write to temp file first
      fs.writeFileSync(tempPath, buffer);
      
      // Try to rename/move
      try {
        fs.unlinkSync(filePath); // Delete original
        fs.renameSync(tempPath, filePath); // Move temp to original
        console.log(`Optimized ${file}: ${metadata.size} -> ${buffer.length} bytes`);
      } catch (moveError) {
        console.error(`Error replacing ${file}:`, moveError);
        // If replace fails, keep the temp file and maybe we can use it? 
        // Or just leave it for manual intervention.
      }
      
    } catch (error) {
      console.error(`Error optimizing ${file}:`, error);
    }
  }
}

optimizeImages();
