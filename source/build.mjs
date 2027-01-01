// Packs the readable files in this folder into the single ../index.html that guests
// open, so a phone needs only one download before the ribbon appears.
// After changing anything here, run: node build.mjs
import {execSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const at=name=>fileURLToPath(new URL(name,import.meta.url));
const text=name=>readFileSync(at(name),'utf8').replace(/\r\n/g,'\n');
const small=(name,...how)=>execSync(`npx --yes esbuild@0.25 "${at(name)}" --charset=utf8 --log-level=error ${how.join(' ')}`,{encoding:'utf8'}).trim();
const font=name=>'data:font/woff2;base64,'+readFileSync(at(name)).toString('base64');
const svg=name=>'data:image/svg+xml,'+text(name).trim().replace(/>\s+</g,'><').replace(/"/g,"'").replace(/[%#&<>]/g,encodeURIComponent);

const scripts=[];
let page=text('index.html')
  .replace(/^ *<link rel="stylesheet" href="(.+?)">\n/gm,(_,name)=>
    `<style>${small(name,'--minify-whitespace').replace(/url\("?(assets\/.+?\.woff2)"?\)/g,(_,file)=>`url(${font(file)})`)}</style>\n`)
  .replace(/^ *<script defer src="(.+?)"><\/script>\n/gm,(_,name)=>{scripts.push(`<script>${small(name,'--minify')}</script>\n`);return ''})
  .replace(/src="(assets\/.+?\.svg)"/g,(_,file)=>`src="${svg(file)}"`);
page=page.replace('</body>',()=>scripts.join('')+'</body>');
writeFileSync(at('../index.html'),page);
console.log(`index.html: ${Math.round(page.length/1024)} KB`);
