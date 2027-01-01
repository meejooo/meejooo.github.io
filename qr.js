/* Draws a QR code for a link (byte mode, error level M, versions 1 to 10). qrSVG(text) returns an SVG string. */
const qrSVG=(()=>{
const EX=[],LG=[];for(let i=0,x=1;i<255;i++){EX[i]=x;LG[x]=i;x=x*2^(x>127?285:0)}const mul=(a,b)=>a&&b?EX[(LG[a]+LG[b])%255]:0;
// version: [ec bytes per block, blocks in group 1, data bytes each, blocks in group 2]
const T=[,[10,1,16,0],[16,1,28,0],[26,1,44,0],[18,2,32,0],[24,2,43,0],[16,4,27,0],[18,4,31,0],[22,2,38,2],[22,3,36,2],[26,4,43,1]];
const AL=[,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
const ec=(d,n)=>{let g=[1];for(let i=0;i<n;i++){const r=Array(g.length+1).fill(0);g.forEach((c,j)=>{r[j]^=c;r[j+1]^=mul(c,EX[i])});g=r}const m=[...d,...Array(n).fill(0)];for(let i=0;i<d.length;i++){const c=m[i];if(c)g.forEach((x,j)=>m[i+j]^=mul(x,c))}return m.slice(d.length)};
const MK=[(r,c)=>(r+c)%2,r=>r%2,(r,c)=>c%3,(r,c)=>(r+c)%3,(r,c)=>((r>>1)+(c/3|0))%2,(r,c)=>r*c%2+r*c%3,(r,c)=>(r*c%2+r*c%3)%2,(r,c)=>((r+c)%2+r*c%3)%2];
function make(text){
 const b=[...new TextEncoder().encode(text)];let v=1,t,cap;for(;;v++){t=T[v];if(!t)throw Error('link too long');cap=t[1]*t[2]+t[3]*(t[2]+1);if(b.length+(v>9?3:2)<=cap)break}
 let bits='0100'+b.length.toString(2).padStart(v>9?16:8,'0')+b.map(x=>x.toString(2).padStart(8,'0')).join('');bits+='0'.repeat(Math.min(4,cap*8-bits.length));while(bits.length%8)bits+='0';
 const d=bits.match(/.{8}/g).map(x=>parseInt(x,2));for(let i=0;d.length<cap;i++)d.push(i%2?17:236);
 const B=[];let p=0;for(let i=0;i<t[1]+t[3];i++){const n=t[2]+(i>=t[1]?1:0);B.push(d.slice(p,p+=n))}const E=B.map(x=>ec(x,t[0])),out=[];
 for(let i=0;i<=t[2];i++)B.forEach(x=>i<x.length&&out.push(x[i]));for(let i=0;i<t[0];i++)E.forEach(x=>out.push(x[i]));
 const N=17+4*v,M=Array.from({length:N},()=>Array(N).fill(null)),F=Array.from({length:N},()=>Array(N).fill(false)),set=(r,c,x)=>{if(r>=0&&c>=0&&r<N&&c<N){M[r][c]=x?1:0;F[r][c]=true}};
 for(const[R,C]of[[0,0],[0,N-7],[N-7,0]])for(let r=-1;r<8;r++)for(let c=-1;c<8;c++){const k=Math.max(Math.abs(r-3),Math.abs(c-3));set(R+r,C+c,k!==2&&k<4)}
 for(const r of AL[v])for(const c of AL[v])if(!(r<8&&c<8||r<8&&c>N-9||r>N-9&&c<8))for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)set(r+i,c+j,Math.max(Math.abs(i),Math.abs(j))!==1);
 for(let i=8;i<N-8;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 const fmt=m=>{let x=m<<10;for(let i=14;i>9;i--)if(x>>i&1)x^=1335<<i-10;x=(m<<10|x)^21522;for(let i=0;i<15;i++){const k=x>>i&1;set(i<6?i:i<8?i+1:N-15+i,8,k);set(8,i<8?N-1-i:i<9?7:14-i,k)}set(N-8,8,1)};fmt(0);
 if(v>6){let x=v<<12;for(let i=17;i>11;i--)if(x>>i&1)x^=7973<<i-12;x|=v<<12;for(let i=0;i<18;i++){const k=x>>i&1,r=i/3|0,c=N-11+i%3;set(r,c,k);set(c,r,k)}}
 const q=out.map(x=>x.toString(2).padStart(8,'0')).join('');let n=0,up=true;for(let c=N-1;c>0;c-=2){if(c===6)c--;for(let i=0;i<N;i++){const r=up?N-1-i:i;for(const k of[c,c-1])if(!F[r][k])M[r][k]=+(q[n++]||0)}up=!up}
 const pen=m=>{let s=0;const L=l=>{let k=1;for(let i=1;i<=N;i++)if(l[i]===l[i-1])k++;else{if(k>4)s+=k-2;k=1}const j=l.join('');for(const w of['10111010000','00001011101'])for(let i=j.indexOf(w);i>=0;i=j.indexOf(w,i+1))s+=40};m.forEach(L);m[0].forEach((_,c)=>L(m.map(r=>r[c])));for(let r=1;r<N;r++)for(let c=1;c<N;c++)if(m[r][c]===m[r-1][c]&&m[r][c]===m[r][c-1]&&m[r][c]===m[r-1][c-1])s+=3;const k=m.flat().reduce((x,y)=>x+y)/N/N*100;return s+Math.floor(Math.abs(k-50)/5)*10};
 let best,bs=1e9;for(let m=0;m<8;m++){const old=M.map(r=>[...r]);for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!F[r][c])M[r][c]^=MK[m](r,c)?0:1;fmt(m);const s=pen(M);if(s<bs){bs=s;best=M.map(r=>[...r])}old.forEach((r,i)=>M[i]=r)}
 return best}
return text=>{const m=make(text),n=m.length+8;return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="باركود الرابط"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#14234f" d="${m.map((r,y)=>r.map((c,x)=>c?`M${x+4} ${y+4}h1v1h-1z`:'').join('')).join('')}"/></svg>`}})();
