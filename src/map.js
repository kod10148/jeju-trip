// ---------- map ----------
const BASE=/*@BASE*/null;
const ROADS=/*@ROADS*/'';
const dec=(str,sc)=>{const p=str.split(';');let [x,y]=p[0].split(',').map(Number);const out=[[y/sc,x/sc]];for(let i=1;i<p.length;i++){const [dx,dy]=p[i].split(',').map(Number);x+=dx;y+=dy;out.push([y/sc,x/sc])}return out};
const mapEl=document.getElementById('lmap');
if(window.L&&mapEl){
const map=L.map(mapEl,{zoomControl:false,attributionControl:true,minZoom:9,maxZoom:18,zoomSnap:.25,wheelPxPerZoomLevel:90,maxBounds:[[32.95,125.85],[33.85,127.25]],maxBoundsViscosity:.8,tap:false});
L.control.zoom({position:'topright',zoomInTitle:'확대',zoomOutTitle:'축소'}).addTo(map);
map.attributionControl.setPrefix(false).addAttribution('도로 © OpenStreetMap 기여자 · 경계 vuski/admdongkor');
map.createPane('base');map.getPane('base').style.zIndex=250;
const cv=L.canvas({padding:.3,pane:'base'});
map.createPane('roads');map.getPane('roads').style.zIndex=260;
map.createPane('names');map.getPane('names').style.zIndex=380;map.getPane('names').style.pointerEvents='none';
const cvR=L.canvas({padding:.3,pane:'roads'});
// land
const landStyle={pane:'base',renderer:cv,stroke:true,color:'#9fc3e6',weight:1,fillColor:'#f5f3ee',fillOpacity:1,interactive:false};
BASE.land.forEach(s=>L.polygon(dec(s,1e4),landStyle).addTo(map));
// Hallasan park tint (approx. national park area)
const ell=(lat,lng,rx,ry,rot,n=48)=>{const a=[],c=Math.cos(rot),s=Math.sin(rot);for(let i=0;i<n;i++){const t=i/n*2*Math.PI,x=rx*Math.cos(t),y=ry*Math.sin(t);a.push([lat+x*s+y*c,lng+x*c-y*s])}return a};
[[.085,.05,'#dcefcf'],[.055,.032,'#cfe8bd'],[.028,.016,'#bfdfa9']].forEach(([rx,ry,f])=>L.polygon(ell(33.362,126.535,rx,ry,.12),{pane:'base',renderer:cv,stroke:false,fillColor:f,fillOpacity:1,interactive:false}).addTo(map));
// 읍면 boundaries
BASE.bnd.forEach(s=>L.polyline(dec(s,1e3),{pane:'base',renderer:cv,color:'#b9b0cf',weight:1.2,dashArray:'5 4',interactive:false}).addTo(map));
// roads
const MAJ=new Set(['1132','1135','97','1131','1139','99','12','1136']);
const roadL=ROADS.trim().split('\n').map(l=>{const [n,g]=l.split('|');return {n,ll:dec(g,1e3),maj:MAJ.has(n),num:/^\d+$/.test(n)}});
const rs=[];
const addRoad=(r,pass)=>{const st=pass==='case'?{color:r.maj?'#e0b44e':'#d6d1c6'}:{color:r.maj?'#ffd66b':'#ffffff'};const pl=L.polyline(r.ll,{pane:'roads',renderer:cvR,interactive:false,lineCap:'round',lineJoin:'round',...st});pl._r=r;pl._p=pass;rs.push(pl);pl.addTo(map)};
roadL.filter(r=>!r.maj).forEach(r=>addRoad(r,'case'));roadL.filter(r=>!r.maj).forEach(r=>addRoad(r,'fill'));
roadL.filter(r=>r.maj).forEach(r=>addRoad(r,'case'));roadL.filter(r=>r.maj).forEach(r=>addRoad(r,'fill'));
const roadW=()=>{const z=map.getZoom();const k=z<10?0:z<11?1:z<12?2:z<13?3:4;const W={maj:[1.6,2.6,3.6,5,6.5],num:[.9,1.4,2.2,3.2,4.4],city:[0,0,1.4,2.4,3.6]};rs.forEach(pl=>{const r=pl._r;const w=(r.maj?W.maj:r.num?W.num:W.city)[k];pl.setStyle({weight:w?(pl._p==='case'?w+1.6:w):0,opacity:w?1:0})})};
// static names
const nm=(lat,lng,t,cls='')=>L.marker([lat,lng],{pane:'names',interactive:false,keyboard:false,icon:L.divIcon({className:'',html:`<span class="pl ${cls}">${t}</span>`,iconSize:[0,0]})}).addTo(map);
nm(33.493,126.548,'제주시','city');nm(33.262,126.54,'서귀포시','city');
const skip=new Set(['제주시내','서귀포시내']);
BASE.lab.forEach(([t,la,lo])=>{if(!skip.has(t))nm(la,lo,t,'minor')});
nm(33.3617,126.5292,'▲ 한라산 1947m','mt');
nm(33.4585,126.9425,'성산일출봉','poi minor');nm(33.394,126.243,'협재','poi minor');nm(33.247,126.412,'중문','poi minor');nm(33.5435,126.6655,'함덕','poi minor');nm(33.467,126.32,'애월','poi minor');
nm(33.60,126.55,'제주항 앞바다','sea minor');nm(33.16,126.55,'서귀포 앞바다','sea minor');
L.marker([33.5070,126.4930],{pane:'names',interactive:false,icon:L.divIcon({className:'',html:'<span class="hub">✈ 제주공항</span>',iconSize:[0,0]})}).addTo(map);
// road shields snapped to nearest vertex of that road
const shield=(ref,t,lat,lng)=>{let best=null,bd=1e9;roadL.forEach(r=>{if(r.n!==ref)return;r.ll.forEach(p=>{const d=(p[0]-lat)**2+(p[1]-lng)**2;if(d<bd){bd=d;best=p}})});if(best)L.marker(best,{pane:'names',interactive:false,icon:L.divIcon({className:'',html:`<span class="shield">${t}</span>`,iconSize:[0,0]})}).addTo(map)};
shield('1135','평화로',33.40,126.385);shield('97','번영로',33.47,126.66);shield('1131','5·16로',33.40,126.605);shield('1139','1100도로',33.33,126.455);shield('99','남조로',33.37,126.675);shield('1132','일주도로',33.46,126.33);shield('1132','일주도로',33.255,126.36);shield('1132','일주도로',33.54,126.78);
// real map tiles when the host allows them; vector base stays as fallback
const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap 기여자'});
let tOk=0,tErr=0;tiles.on('tileload',()=>{tOk++;if(tOk>=2)mapEl.classList.add('tiles-on')});tiles.on('tileerror',()=>{tErr++;if(!tOk&&tErr>=4){mapEl.classList.remove('tiles-on');map.removeLayer(tiles)}});
tiles.addTo(map);
// ---------- stops: numbered pins in day colour + name labels ----------
const ctx=document.createElement('canvas').getContext('2d');
const tw=t=>{ctx.font='700 12.5px "IBM Plex Sans KR",sans-serif';return Math.ceil(ctx.measureText(t).width)+14};
const S=[],R=[],A=[];
DAYS.forEach((dy,di)=>{let no=0;const pts=[];dy.s.forEach((st,i)=>{if(!st.ll)return;no++;const ll=[st.ll[1],st.ll[0]];pts.push(ll);const name=st.m||st.n;
 const mk=L.marker(ll,{icon:L.divIcon({className:'stopm',iconSize:[0,0],html:`<div class="w" style="--c:${MC[di]}"><div class="pin">${no}</div><span class="lb r">${esc(name)}</span></div>`}),riseOnHover:true,keyboard:true,title:`${di+1}일차 ${no}번 ${name}`,zIndexOffset:(3-di)*10+(20-no)});
 mk.bindPopup(`<div class="pop" style="--c:${MC[di]}"><span class="d"><u>${di+1}일차 ${no}번</u>${st.t}</span><b>${esc(st.n)}</b>${info(st)}</div>`,{offset:[0,-12],autoPanPadding:[24,56],maxWidth:280});
 const rec={mk,di,i,no,name,ll,w:tw(name)};
 mk.on('popupopen',()=>{sel=rec;layout()});mk.on('popupclose',()=>{if(sel===rec){sel=null;layout()}});
 S.push(rec)});
 R.push({di,halo:L.polyline(pts,{color:'#fff',weight:8,opacity:.9,interactive:false,lineJoin:'round'}),line:L.polyline(pts,{color:MC[di],weight:4,opacity:.9,interactive:false,lineJoin:'round'})});
 for(let k=1;k<pts.length;k++){const a=pts[k-1],b=pts[k];if(a[0]===b[0]&&a[1]===b[1])continue;const pa=map.project(a,10),pb=map.project(b,10);const ang=Math.atan2(pb.y-pa.y,pb.x-pa.x)*180/Math.PI;
  A.push({di,a,b,m:L.marker([(a[0]+b[0])/2,(a[1]+b[1])/2],{interactive:false,keyboard:false,icon:L.divIcon({className:'',iconSize:[0,0],html:`<i class="arw" style="--c:${MC[di]};transform:rotate(${ang.toFixed(1)}deg)"></i>`})})})}
});
let curD='all',sel=null;
const dayOk=di=>curD==='all'||+curD===di;
function apply(){
 R.forEach(r=>{r.halo.remove();r.line.remove()});
 R.forEach(r=>{if(dayOk(r.di))r.halo.addTo(map)});R.forEach(r=>{if(dayOk(r.di))r.line.addTo(map)});
 S.forEach(s=>dayOk(s.di)?s.mk.addTo(map):s.mk.remove());
 A.forEach(a=>dayOk(a.di)?a.m.addTo(map):a.m.remove());
 layout();
}
// 핀끼리 겹치면 살짝 비켜 놓고, 이름표는 오른쪽→왼쪽→위→아래 중 빈 자리에. 자리가 없으면 숨김(확대하면 보임)
function layout(){
 const z=map.getZoom();mapEl.classList.toggle('z-lo',z<11);
 const size=map.getSize(),vis=S.filter(s=>dayOk(s.di));
 const order=[...vis].sort((a,b)=>(b===sel)-(a===sel)||a.di-b.di||a.no-b.no);
 const small=curD==='all'&&z<11.5;mapEl.classList.toggle('pins-sm',small);
 const md=small?23:31,g=small?14:19,hb=small?12:16,top=56,bot=size.y-46; // 위: 날짜 버튼, 아래: 크게 보기·출처
 const cen=[],offs=[[0,0]];(small?[20,36]:[30,46]).forEach(r=>{for(let k=0;k<8;k++){const t=-Math.PI/2+k*Math.PI/4;offs.push([Math.round(r*Math.cos(t)),Math.round(r*Math.sin(t))])}});
 order.forEach(s=>{const p=map.latLngToContainerPoint(s.ll);let o=[0,0];for(const c of offs){const x=p.x+c[0],y=p.y+c[1];if(c!==offs[0]&&(y<top||y>bot))continue;if(cen.every(q=>Math.hypot(q[0]-x,q[1]-y)>=md)){o=c;break}}s.p={x:p.x+o[0],y:p.y+o[1]};cen.push([s.p.x,s.p.y]);const el=s.mk.getElement();if(el)el.firstChild.style.transform=o[0]||o[1]?`translate(${o[0]}px,${o[1]}px)`:''});
 const boxes=order.map(s=>[s.p.x-hb,s.p.y-hb,hb*2,hb*2]);
 const hit=b=>boxes.some(o=>b[0]<o[0]+o[2]&&b[0]+b[2]>o[0]&&b[1]<o[1]+o[3]&&b[1]+b[3]>o[1]);
 order.forEach(s=>{const el=s.mk.getElement();if(!el)return;const lb=el.querySelector('.lb'),p=s.p,w=s.w,h=20;
  const c=[['r',p.x+g,p.y-10],['l',p.x-g-w,p.y-10],['t',p.x-w/2,p.y-g-h-2],['b',p.x-w/2,p.y+g]];
  let pick='h';for(const [k,x,y] of c){const b=[x,y,w,h];if(x<2||y<top||x+w>size.x-2||y+h>bot)continue;if(!hit(b)){pick=k;boxes.push(b);break}}
  if(pick==='h'&&s===sel)pick='r';
  lb.className='lb '+pick;el.classList.toggle('sel',s===sel);s.mk.setZIndexOffset(s===sel?1000:(3-s.di)*10+(20-s.no))});
 A.forEach(a=>{const el=a.m.getElement();if(!el)return;const pa=map.latLngToContainerPoint(a.a),pb=map.latLngToContainerPoint(a.b);el.firstChild.classList.toggle('h',Math.hypot(pa.x-pb.x,pa.y-pb.y)<70)});
}
const JEJU=L.latLngBounds([[33.2,126.16],[33.56,126.95]]);
const fit=()=>{const vis=S.filter(s=>dayOk(s.di));if(curD==='all'||!vis.length){map.fitBounds(JEJU,{padding:[6,6]});return}map.fitBounds(L.latLngBounds(vis.map(s=>s.ll)),{paddingTopLeft:[30,84],paddingBottomRight:[30,64],maxZoom:14})};
map.on('zoomend',()=>{roadW();layout()});map.on('moveend resize',layout);
const dsel=document.getElementById('dsel');
function setDay(d){curD=d;[...dsel.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===d));map.closePopup();sel=null;apply();fit()}
dsel.addEventListener('click',e=>{const b=e.target.closest('button[data-d]');if(!b)return;const d=b.dataset.d;setDay(d);
 days.querySelectorAll('details.day').forEach(x=>{x.open=x.dataset.di===d})});
api={day:()=>curD,setDay,focus(di,i){const s=S.find(x=>x.di===di&&x.i===i);if(!s)return;if(!dayOk(di))setDay(String(di));map.closePopup();sel=s;map.flyTo(s.ll,Math.max(map.getZoom(),13),{duration:.6})}};
const mbox=document.getElementById('mapbox'),fb=document.getElementById('mfull');
function toggleFull(){const on=!mbox.classList.contains('full');mbox.classList.toggle('full',on);fb.textContent=on?'닫기':'크게 보기';fb.setAttribute('aria-pressed',on);document.body.style.overflow=on?'hidden':'';setTimeout(()=>map.invalidateSize(),60)}
fb.addEventListener('click',toggleFull);
addEventListener('keydown',e=>{if(e.key==='Escape'&&mbox.classList.contains('full'))toggleFull()});
map.fitBounds(JEJU,{padding:[6,6]});roadW();setDay(tdi>=0?String(tdi):'all');
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{S.forEach(s=>s.w=tw(s.name));layout()});
}
