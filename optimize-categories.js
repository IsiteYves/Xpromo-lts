const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const filesToOptimize = [
  'public/image/popular-categories/Apparel.jpg',
  'public/image/popular-categories/Construction.jpg',
  'public/image/popular-categories/Eco-Product.jpg',
  'public/image/popular-categories/Pet Supplies.jpg',
  'public/images/product.jpg'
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
      
      // Resize if too large (max 1200px is enough for these categories)
      if (metadata.width > 1200) {
        pipeline = pipeline.resize(1200, null, { withoutEnlargement: true });
      }

      // Compress
      pipeline = pipeline.jpeg({ quality: 80, mozjpeg: true });

      const buffer = await pipeline.toBuffer();
      
      // Write to temp file first
      fs.writeFileSync(tempPath, buffer);
      
      // Try to rename/move
      try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath); // Delete original
        }
        fs.renameSync(tempPath, filePath); // Move temp to original
        console.log(`Optimized ${file}: ${metadata.size} -> ${buffer.length} bytes`);
      } catch (moveError) {
        console.error(`Error replacing ${file}:`, moveError);
        // If replace fails, we will use the .tmp file later (rename it to _opt.jpg manually or via script)
      }
      
    } catch (error) {
      console.error(`Error optimizing ${file}:`, error);
    }
  }
}

optimizeImages();
