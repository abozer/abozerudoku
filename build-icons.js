// Builds the app icons in icons/: a red treble clef with the digits 1–9 fitted into its holes and curves.
// Each digit goes in one of the open pockets inside the clef, sized to fit it (largest pockets first).
// Needs Playwright and network access to Google Fonts (Noto Music for the clef, Zen Kaku Gothic New for digits).
// Run: node build-icons.js
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), os = require('os');

const PAGE = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Noto+Music&family=Zen+Kaku+Gothic+New:wght@900&display=block" rel="stylesheet">
<style>body{margin:0;background:transparent}svg{display:block}</style></head><body><div id="o"></div><script>
const NAVY='#1d2f6f',RED='#e5432d',CLEF='\u{1D11E}',N=512,ORDER=[9,5,1,3,7,2,8,4,6];
function layout(clefH){
 const cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d');
 c.font='100px "Noto Music"';const m=c.measureText(CLEF),h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent,s=clefH/h;
 const w=(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)*s,fs=100*s,x=256-w/2+m.actualBoundingBoxLeft*s,y=256-clefH/2+m.actualBoundingBoxAscent*s;
 c.font=fs+'px "Noto Music"';c.fillText(CLEF,x,y);
 const px=c.getImageData(0,0,N,N).data,ink=new Uint8Array(N*N);for(let i=0;i<N*N;i++)ink[i]=px[i*4+3]>100;
 let x0=N,x1=0,y0=N,y1=0;for(let yy=0;yy<N;yy++)for(let xx=0;xx<N;xx++)if(ink[yy*N+xx]){x0=Math.min(x0,xx);x1=Math.max(x1,xx);y0=Math.min(y0,yy);y1=Math.max(y1,yy)}
 // distance from each empty pixel to the clef (two-pass chamfer)
 const d=new Float32Array(N*N).fill(1e9);for(let i=0;i<N*N;i++)if(ink[i])d[i]=0;
 for(let yy=0;yy<N;yy++)for(let xx=0;xx<N;xx++){const i=yy*N+xx;if(xx>0)d[i]=Math.min(d[i],d[i-1]+1);if(yy>0){d[i]=Math.min(d[i],d[i-N]+1);if(xx>0)d[i]=Math.min(d[i],d[i-N-1]+1.4142);if(xx<N-1)d[i]=Math.min(d[i],d[i-N+1]+1.4142)}}
 for(let yy=N-1;yy>=0;yy--)for(let xx=N-1;xx>=0;xx--){const i=yy*N+xx;if(xx<N-1)d[i]=Math.min(d[i],d[i+1]+1);if(yy<N-1){d[i]=Math.min(d[i],d[i+N]+1);if(xx<N-1)d[i]=Math.min(d[i],d[i+N+1]+1.4142);if(xx>0)d[i]=Math.min(d[i],d[i+N-1]+1.4142)}}
 // a pocket counts when the clef wraps it: ink on both sides, or above and below
 const hug=(xx,yy)=>{let L=0,R=0,U=0,D=0;for(let k=1;k<N*0.32;k++){if(!L&&xx-k>=0&&ink[yy*N+xx-k])L=k;if(!R&&xx+k<N&&ink[yy*N+xx+k])R=k;if(!U&&yy-k>=0&&ink[(yy-k)*N+xx])U=k;if(!D&&yy+k<N&&ink[(yy+k)*N+xx])D=k}return(L&&R)||(U&&D)};
 const spots=[],used=new Uint8Array(N*N);
 for(let n=0;n<40&&spots.length<9;n++){
  let best=-1,bi=-1;for(let yy=y0;yy<=y1;yy+=2)for(let xx=x0;xx<=x1;xx+=2){const i=yy*N+xx;if(ink[i]||used[i])continue;const r=d[i];
   if(r>best&&hug(xx,yy)&&spots.every(s=>Math.hypot(s.x-xx,s.y-yy)>s.r+r+4)){best=r;bi=i}}
  if(bi<0)break;const sx=bi%N,sy=bi/N|0;spots.push({x:sx,y:sy,r:best});
  for(let yy=Math.max(0,sy-best*2);yy<Math.min(N,sy+best*2);yy++)for(let xx=Math.max(0,sx-best*2);xx<Math.min(N,sx+best*2);xx++)if(Math.hypot(xx-sx,yy-sy)<best*1.6)used[yy*N+xx]=1;
 }
 if(spots.length<9)throw new Error('found only '+spots.length+' pockets');
 return {fs,x,y,spots,box:[x0,y0,x1,y1]};
}
// the digits are placed once on a full-size clef, then the whole drawing is scaled, so every icon matches
let BASE=null;
function svg(size,clefH,rounded){
 const L=BASE=BASE||layout(440),k=clefH/440,mark=rounded==='mark';
 // the header mark: no tile, cropped to the clef, 'size' is its height
 const [bx0,by0,bx1,by1]=L.box,vb=mark?[bx0-2,by0-2,bx1-bx0+4,by1-by0+4]:[0,0,512,512],w=mark?Math.round(size*vb[2]/vb[3]):size;
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb.join(' ')+'" width="'+w+'" height="'+size+'">'+
  (mark?'':'<rect width="512" height="512" '+(rounded?'rx="112"':'')+' fill="'+NAVY+'"/>')+
  '<g transform="translate(256 256) scale('+k+') translate(-256 -256)">'+
  '<text x="'+L.x.toFixed(1)+'" y="'+L.y.toFixed(1)+'" font-family="Noto Music" font-size="'+L.fs.toFixed(1)+'" fill="'+RED+'">'+CLEF+'</text>'+
  L.spots.map((s,j)=>'<text x="'+s.x+'" y="'+(s.y+1)+'" font-family="Zen Kaku Gothic New" font-weight="900" font-size="'+(s.r*1.7).toFixed(1)+'" fill="#fff" text-anchor="middle" dominant-baseline="central">'+ORDER[j]+'</text>').join('')+'</g></svg>';
}
window.draw=(size,clefH,rounded)=>{document.getElementById('o').innerHTML=svg(size,clefH,rounded)};
document.fonts.load('100px "Noto Music"',CLEF).then(()=>document.fonts.load('900 40px "Zen Kaku Gothic New"')).then(()=>{document.body.dataset.ready=1});
</script></body></html>`;

// name, size in px, clef height (in a 512 box), rounded corners
const ICONS = [
  ['icon-512.png', 512, 440, true],           // "any": shown as is, so it keeps its own rounded corners
  ['icon-192.png', 192, 440, true],
  ['icon-maskable-512.png', 512, 330, false], // Android crops to a circle or squircle: full-bleed, clef inside the safe zone
  ['apple-touch-icon.png', 180, 400, false],  // iOS rounds the corners itself
  ['mark.png', 240, 440, 'mark'],             // the page header: just the clef and digits, transparent
];

(async () => {
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'icons-')), 'icon.html');
  fs.writeFileSync(tmp, PAGE);
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + tmp); await p.waitForSelector('body[data-ready]', {state: 'attached'});
  for (const [name, size, clefH, rounded] of ICONS) {
    await p.setViewportSize({width: size, height: size});
    await p.evaluate(([s, h, r]) => window.draw(s, h, r), [size, clefH, rounded]);
    await p.locator('svg').screenshot({path: path.join(__dirname, 'icons', name), omitBackground: !!rounded});
    console.log('wrote icons/' + name);
  }
  await b.close();
})();
