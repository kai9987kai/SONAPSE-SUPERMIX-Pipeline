import { mkdir, readFile, writeFile } from 'node:fs/promises';

const files = {'/':'index.html','/style.css':'style.css','/seed.js':'seed.js','/app.js':'app.js'};
const assets = {};
for (const [url,file] of Object.entries(files)) assets[url] = await readFile(new URL('../ui/'+file,import.meta.url),'utf8');
await mkdir(new URL('../dist/server/',import.meta.url),{recursive:true});
const worker = await readFile(new URL('../worker.mjs',import.meta.url),'utf8');
await writeFile(new URL('../dist/server/index.js',import.meta.url),'const ASSETS = '+JSON.stringify(assets)+';\n'+worker);
