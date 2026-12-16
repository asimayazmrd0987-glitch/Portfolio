import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {Script} from 'node:vm';
const base=new URL('../',import.meta.url);
const get=p=>readFileSync(new URL(p,base),'utf8');
const page=get('index.html'), css=get('styles.css');
const ids=[...page.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);

test('Each anchor, symbol, clip, label and accessibility control resolves',()=>{
  assert.equal(ids.length,new Set(ids).size);
  for(const [,id] of page.matchAll(/(?:href="#|aria-controls="|aria-labelledby="|for="|url\(#)([^")]+)/g)){
    assert.ok(ids.includes(id),id);
  }
  for(const id of ['home','projects','about','skills','contact'])assert.ok(ids.includes(id));
});
test('Local images, scripts, styles, fonts and PDF are present',()=>{
  for(const [,path] of page.matchAll(/(?:src|href)="(?!#|https:|mailto:)([^"]+)"/g)){
    assert.ok(existsSync(new URL(path,base)),path);
  }
  for(const [,path] of css.matchAll(/url\("([^"]+)"\)/g))assert.ok(existsSync(new URL(path,base)),path);
  assert.ok(get('assets/Asim-Ayaz-Resume.pdf').startsWith('%PDF'));
  assert.ok(get('assets/asim.png').includes('PNG'));
  new Script(get('site.js'));
});
test('Each of the seven projects has its own title, cover, details and link',()=>{
  const cards=[...page.matchAll(/<article class="project"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.equal(cards.length,7);
  for(const [,html] of cards){
    assert.match(html,/<h3>[^<]+<\/h3>/);
    assert.match(html,/assets\/work\/\w+\.svg/);
    assert.match(html,/class="project-body"/);
    assert.match(html,/href="https:\/\//);
    assert.ok(!html.includes('undefined'));
  }
  assert.ok(page.includes('href="https://mathverse-linux3.vercel.app/"'));
});
test('No trackers, remote scripts or runtime data requests',()=>{
  assert.doesNotMatch(page,/<(?:script|img|image) [^>]*(?:src|href)="https?:/);
  assert.doesNotMatch(css,/@import|url\(["']?https?:/);
  assert.doesNotMatch(get('site.js'),/\beval\(|\bfetch\(|\.innerHTML\s*=/);
});
test('Vercel config uses a static project at the repository root',()=>{
  const config=JSON.parse(get('vercel.json'));
  assert.equal(config.framework,null);
  assert.equal(config.outputDirectory,'.');
});
test('Standalone preview embeds every required local file',()=>{
  const temp=mkdtempSync(join(tmpdir(),'asim-'));
  try {
    const dest=join(temp,'site.html');
    execFileSync(process.execPath,[fileURLToPath(new URL('tools/preview.mjs',base)),dest]);
    const standalone=readFileSync(dest,'utf8');
    assert.doesNotMatch(standalone,/(?:src|href)="assets\/|<script src=|url\("assets\//);
    assert.match(standalone,/download="Asim-Ayaz-Resume.pdf"/);
    assert.ok(standalone.includes(get('site.js')));
    assert.equal((standalone.match(/data:font\/woff;base64/g)||[]).length,3);
    assert.equal((standalone.match(/data:image\/svg\+xml;base64/g)||[]).length,9);
    assert.match(standalone,/data:application\/pdf;base64/);
  } finally {rmSync(temp,{recursive:true,force:true})}
});

