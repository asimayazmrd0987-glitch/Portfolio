// Generate the MathVerse card directly from a parametric surface.
// Run with Node from any folder. No graphics library or network access needed.
import {writeFileSync} from 'node:fs';
const {cos,sin}=Math;
const n=48;
function point(i,j){
  const x=(i/n-.5)*7.9,y=(j/n-.5)*7.9;
  const h=sin(x+.15)*cos(y+.35);
  return [360+44*x+31*y,220+16*x-20*y-83*h,h];
}
const cells=[];
const coord=p=>p.slice(0,2).map(a=>a.toFixed(1)).join(',');
for(let i=0;i<n;i++) for(let j=n-1;j>=0;j--){
  const corners=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)];
  const [x,y,h]=point(i+.5,j+.5);
  const depth=16*i-20*j;
  const hue=Math.round(193-39*h);
  const light=Math.round((1+h)*11+9);
  const fill='hsl('+hue+',74%,'+light+'%)';
  const edge='hsl('+hue+',90%,'+Math.round(53+h*24)+'%)';
  cells.push({depth,path:'<path d="M'+corners.map(coord).join(' ')+'Z" fill="'+fill+'" stroke="'+edge+'"/>'});
}
cells.sort((a,b)=>a.depth-b.depth);
const graphic=`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="440" viewBox="0 0 720 440">
<defs>
<radialGradient id="back"><stop stop-color="#115754"/><stop offset="1" stop-color="#071d24"/></radialGradient>
<pattern id="grid" patternUnits="userSpaceOnUse" width="40" height="40"><path d="M0 40V0h40" fill="none" stroke="#8cf6cb" opacity=".15"/><circle r="2" fill="#ccffde" opacity=".4"/></pattern>
</defs>
<rect width="720" height="440" fill="url(#back)"/>
<rect width="720" height="440" fill="url(#grid)"/>
<g opacity=".67" fill="none" stroke="#d1fff3" stroke-width="1.6">
<path d="M360 416V26l-6 12m6-12 6 12M55 109l610 222h-15m15 0-10-10M105 385l510-330-7 12m7-12-16 2"/>
</g>
<g fill="#effff9" font-family="serif" font-size="24" font-style="italic"><text x="380" y="35">z</text><text x="672" y="340">x</text><text x="629" y="51">y</text></g>
<g stroke-linejoin="round" stroke-width="1.25">${cells.map(c=>c.path).join('\n')}</g></svg>`;
writeFileSync(new URL('../assets/work/math.svg',import.meta.url),graphic);

