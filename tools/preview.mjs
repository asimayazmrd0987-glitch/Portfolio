// Create one portable HTML preview, with a downloadable PDF and local assets.
import {readFileSync,writeFileSync} from 'node:fs';
import {extname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const base = new URL('../',import.meta.url);
const read = name => readFileSync(new URL(name,base),'utf8');
const mime = {'.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff','.pdf':'application/pdf'};
function embed(path) {
  const type = mime[extname(path)];
  if (!type) throw Error('Missing media type for '+path);
  return 'data:'+type+';base64,'+readFileSync(new URL(path,base)).toString('base64');
}

const css = read('styles.css').replace(/url\("(assets\/[^"]+)"\)/g,(_,path)=>'url("'+embed(path)+'")');
const notices = ['LICENSE','assets/fonts/dm-sans-OFL.txt','assets/fonts/dm-mono-OFL.txt'].map(read).join('\n');
const page = read('index.html')
  .replace(/^ *<link rel="preload"[^>]+>\n/gm,'')
  .replace('<link rel="stylesheet" href="styles.css">',()=>'<style>\n'+css+'\n</style>')
  .replace('<script src="site.js" defer></script>', '')
  .replace('target="_blank" rel="noopener" aria-label="View résumé (PDF)"',
     'download="Asim-Ayaz-Resume.pdf" aria-label="Download résumé (PDF)"')
  .replace(/(src|href)="(assets\/[^"]+)"/g,(_,key,path)=>key+'="'+embed(path)+'"')
  .replace('</body>',()=>'<script>\n'+read('site.js')+'\n</script>\n<!--\n'+notices.replace(/--/g,'—')+'\n-->\n</body>');
const dest = resolve(process.argv[2] || 'Asim-Ayaz-Preview.html');
if (dest === fileURLToPath(new URL('index.html',base))) throw Error('Select a separate preview file.');
writeFileSync(dest,page);
console.log('Saved '+dest);
