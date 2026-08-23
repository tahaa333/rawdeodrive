const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '..', 'assets');
const destPublicDir = path.join(__dirname, '..', 'public', 'assets');
const storageDir = path.join(__dirname, '..', 'storage');

// 1. Ensure storage subdirectories exist
const storageSubdirs = ['products', 'cms', 'documents', 'lab-reports'];
storageSubdirs.forEach((sub) => {
  const dir = path.join(storageDir, sub);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, '.gitkeep'), '');
  }
});

// 2. Recursive copy function
function copyRecursiveSync(src, dest) {
  const exists = fs.existsSync(src);
  const stats = exists && fs.statSync(src);
  const isDirectory = exists && stats.isDirectory();
  if (isDirectory) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    fs.readdirSync(src).forEach((childItemName) => {
      copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName));
    });
  } else if (exists) {
    const parent = path.dirname(dest);
    if (!fs.existsSync(parent)) {
      fs.mkdirSync(parent, { recursive: true });
    }
    fs.copyFileSync(src, dest);
  }
}

if (fs.existsSync(srcDir)) {
  copyRecursiveSync(srcDir, destPublicDir);
  console.log('✅ Assets copied to public/assets/ successfully');

  // Also copy product assets into storage/products for filesystem storage engine demo
  const productsSrc = path.join(srcDir, 'products');
  if (fs.existsSync(productsSrc)) {
    copyRecursiveSync(productsSrc, path.join(storageDir, 'products'));
    console.log('✅ Initial product media seeded into storage/products/');
  }
} else {
  console.warn('⚠️ Source assets directory not found.');
}
