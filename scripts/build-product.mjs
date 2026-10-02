import { mkdir, copyFile } from 'node:fs/promises';
await mkdir('dist/src/product',{recursive:true});
await copyFile('src/product/schema.sql','dist/src/product/schema.sql');
await mkdir('dist/product-public',{recursive:true});
for(const file of ['index.html','app.js','styles.css']) await copyFile(`product-public/${file}`,`dist/product-public/${file}`);
