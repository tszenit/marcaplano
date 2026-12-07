{
{const miss=[['React',window.React],['ReactDOM',window.ReactDOM],['htm',window.htm],['Three.js',window.THREE],['OrbitControls',window.THREE&&window.THREE.OrbitControls],['Sky',window.THREE&&window.THREE.Sky]].filter(x=>!x[1]).map(x=>x[0]);if(miss.length)throw new Error('faltan librerías: '+miss.join(', ')+'. Recarga la página.');}
const {useState,useEffect,useRef,useMemo,useCallback,useLayoutEffect,Fragment}=React;
const html=htm.bind(React.createElement);
/* Configuración de marca: se edita en js/config.js */
const CFG=Object.assign({name:'MarcaPlano',tagline:'Diseña tu casa y tu patio en 2D y 3D',company:'Tu empresa',accent:'#1f2de6',storagePrefix:'planovivo',defaultLot:{w:30,d:50},locale:'es-CL'},window.APP_CONFIG||{});
document.documentElement.style.setProperty('--acc',CFG.accent);if(CFG.accent){const r=document.documentElement.style;r.setProperty('--acc-soft',`color-mix(in srgb,${CFG.accent} 10%,transparent)`);r.setProperty('--acc-line',`color-mix(in srgb,${CFG.accent} 45%,transparent)`);}
const MODE=window.APP_MODE||'editor',VIEWER=MODE==='viewer',ARCH=MODE==='architect';
document.title=VIEWER?'Tu proyecto · '+CFG.name:ARCH?'Panel · '+CFG.name:CFG.name;

/* ================= Catálogos ================= */
const ZONES={
 grass:{name:'Pasto / jardín',color:'#8fbf6a',c3:'#79ad55',th:0.02},
 gravel:{name:'Maicillo / gravilla',color:'#dccaa2',c3:'#cdb98d',th:0.03},
 concrete:{name:'Radier / cemento',color:'#c8c7c1',c3:'#bdbcb5',th:0.08},
 floor:{name:'Piso interior',color:'#ece5d6',c3:'#e0d6c1',th:0.1},
 deck:{name:'Terraza / deck',color:'#c99a63',c3:'#b9854d',th:0.18},
 pool:{name:'Piscina',color:'#62b9df',c3:'#2f95d0',th:0.02},
};
const STYLE_DEF={hour:17,season:'summer',north:0,facade:'#efebe3',roof:'gable',roofColor:'#3d3f42',floor:'wood',mountains:true};
const ZORDER={grass:0,gravel:1,concrete:2,floor:3,deck:4,pool:5};
const FURN={
 bed2:{name:'Cama 2 plazas',w:1.6,d:2.0,h:0.55,color:'#e8e4dc'},
 bed1:{name:'Cama 1 plaza',w:0.9,d:1.9,h:0.55,color:'#e8e4dc'},
 sofa3:{name:'Sillón 3 cuerpos',w:2.2,d:0.9,h:0.85,color:'#8a8f98'},
 sofa1:{name:'Sillón individual',w:0.9,d:0.9,h:0.85,color:'#8a8f98'},
 dining:{name:'Mesa comedor',w:1.8,d:0.9,h:0.75,color:'#a9764a'},
 kitchen:{name:'Mueble de cocina',w:2.4,d:0.6,h:0.9,color:'#f2f2f0'},
 fridge:{name:'Refrigerador',w:0.7,d:0.7,h:1.8,color:'#d9dcdf'},
 desk:{name:'Escritorio',w:1.2,d:0.6,h:0.75,color:'#a9764a'},
 bbq:{name:'Parrilla / quincho',w:1.6,d:0.7,h:0.9,color:'#9c9a93'},
 outtable:{name:'Mesa de terraza',w:1.6,d:1.6,h:0.75,color:'#9c7650'},
 tree:{name:'Árbol',w:3,d:3,h:5,color:'#4f8a3c'},
 shrub:{name:'Arbusto',w:1,d:1,h:1,color:'#5f9a48'},
 car:{name:'Auto',w:1.8,d:4.5,h:1.5,color:'#6d7c8c'},
 wc:{name:'WC',w:0.4,d:0.7,h:0.78,color:'#f7f7f5'},
 vanity:{name:'Vanitorio / lavamanos',w:0.8,d:0.5,h:0.85,color:'#f7f7f5'},
 shower:{name:'Receptáculo de ducha',w:0.9,d:0.9,h:2.0,color:'#eef2f4'},
 bathtub:{name:'Tina',w:1.7,d:0.75,h:0.55,color:'#f7f7f5'},
 hob:{name:'Cocina / encimera',w:0.6,d:0.6,h:0.9,color:'#2f3133'},
 sink:{name:'Lavaplatos',w:0.8,d:0.6,h:0.9,color:'#f2f2f0'},
 washer:{name:'Lavadora (logia)',w:0.6,d:0.6,h:0.85,color:'#e6e8ea'},
 closet:{name:'Clóset',w:1.8,d:0.6,h:2.3,color:'#d9cfc0'},
 nightstand:{name:'Velador',w:0.45,d:0.4,h:0.5,color:'#a9764a'},
 tv:{name:'Mueble TV',w:1.8,d:0.45,h:0.5,color:'#6f5a48'},
 stairs:{name:'Escalera',w:1.0,d:3.6,h:2.7,color:'#cfc7b8'},
};
const LEVEL_NAMES=['Primer piso','Segundo piso','Tercer piso','Cuarto piso'];
const META_DEF={owner:'',address:'',commune:'',rol:'',architect:'',sheet:'A-01',notes:''};
const SNAPS=[[0,'Libre'],[0.05,'5 cm'],[0.1,'10 cm'],[0.25,'25 cm'],[0.5,'50 cm'],[1,'1 m']];
const IC={
 sel:'M6 3l13 8-6 1.6L9.6 19z',wall:'M3 9h18v6H3z',door:'M4 20h16M7 20V5M7 5a13 13 0 0 1 12 13',win:'M3 9h18v6H3zM3 12h18',
 undo:'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-4',redo:'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h4',plus:'M12 5v14M5 12h14',minus:'M5 12h14',
 fit:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',
 folder:'M3 6h6l2 2h10v11H3z',send:'M4 12l16-8-6 16-3-7z',lock:'M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3',room:'M4 4h16v16H4zM4 12h7M11 12v8',ruler:'M3 16L16 3l5 5L8 21zM7 12l2 2M10 9l2 2M13 6l2 2',layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',cam:'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8',dl:'M12 4v11M7 10l5 5 5-5M5 20h14',ul:'M12 15V4M7 9l5-5 5 5M5 20h14',walk:'M13 4a1.5 1.5 0 1 0 0 .1M10 21l2-6 3 3v3M9 12l2-4 4 2 2 3M11 8l-2 5',
};
const Ico=({d,fill})=>html`<svg viewBox="0 0 24 24" fill=${fill?'currentColor':'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d=${d}/></svg>`;

/* ================= Utilidades ================= */
const uid=()=>Math.random().toString(36).slice(2,9);
const r2=v=>Math.round(v*100)/100;
const fmt=v=>(Math.round(v*100)/100).toFixed(2);
const fmtA=v=>(Math.round(v*10)/10).toLocaleString('es-CL');
const snapV=(v,s)=>s?Math.round(v/s)*s:v;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const deg=Math.PI/180;
const wallLen=w=>Math.hypot(w.x2-w.x1,w.y2-w.y1);
const rotPt=(x,y,a)=>{const c=Math.cos(a),s=Math.sin(a);return [x*c-y*s,x*s+y*c];};
const isDark=()=>{const t=document.documentElement.dataset.theme;if(t==='dark')return true;if(t==='light')return false;return matchMedia('(prefers-color-scheme: dark)').matches;};
const coarse=matchMedia('(pointer:coarse)').matches;
function projectOnWall(w,px,py){const dx=w.x2-w.x1,dy=w.y2-w.y1,L2=dx*dx+dy*dy||1;const t=clamp(((px-w.x1)*dx+(py-w.y1)*dy)/L2,0,1);const qx=w.x1+t*dx,qy=w.y1+t*dy;return {t,pos:t*Math.sqrt(L2),dist:Math.hypot(px-qx,py-qy)};}
function nearestWall(items,px,py,max){let best=null;for(const it of items){if(it.type!=='wall')continue;const p=projectOnWall(it,px,py);if(p.dist<max&&(!best||p.dist<best.dist))best={wall:it,...p};}return best;}
function snapPoint(x,y,items,snap,tol,excl){let best=null;for(const w of items){if(w.type!=='wall'||w.id===excl)continue;for(const p of [[w.x1,w.y1],[w.x2,w.y2]]){const d=Math.hypot(p[0]-x,p[1]-y);if(d<tol&&(!best||d<best.d))best={p,d};}}return best?{p:best.p,hit:true}:{p:[snapV(x,snap),snapV(y,snap)],hit:false};}
function rectCorners(o){const a=o.rot*deg;return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([sx,sy])=>{const [x,y]=rotPt(sx*o.w/2,sy*o.d/2,a);return [o.x+x,o.y+y];});}

const sideMap=(side,L)=>(u,v)=>side==='top'?[u,-v]:side==='bottom'?[u,L.d+v]:side==='left'?[-v,u]:[L.w+v,u];
const sideLen=(side,L)=>side==='top'||side==='bottom'?L.w:L.d;
function normalize(d){
 if(!d||typeof d!=='object')throw new Error('El archivo no tiene un diseño válido.');
 const num=(v,def)=>Number.isFinite(+v)&&v!==null&&v!==''?+v:def;
 const lot=d.lot||{};
 const out={app:'planner-casa',version:1,name:String(d.name||'Mi casa'),rev:String(d.rev||''),lot:{w:num(lot.w,0)>0?+lot.w:30,d:num(lot.d,0)>0?+lot.d:50},items:[]};
 for(const it of (Array.isArray(d.items)?d.items:[])){
  if(!it||typeof it!=='object')continue;
  const id=String(it.id||uid()),lv=Math.max(0,Math.min(3,Math.round(num(it.lv,0)))),push=o=>{o.lv=lv;out.items.push(o);};
  if(it.type==='wall')push({id,type:'wall',x1:num(it.x1,0),y1:num(it.y1,0),x2:num(it.x2,1),y2:num(it.y2,0),h:num(it.h,2.4),t:num(it.t,0.15)});
  else if(it.type==='door'||it.type==='window'){const D=it.type==='door';push({id,type:it.type,wall:String(it.wall||''),pos:num(it.pos,1),w:num(it.w,D?0.9:1.2),h:num(it.h,D?2.1:1.2),sill:D?0:num(it.sill,0.9),flip:!!it.flip,hinge:!!it.hinge,kind:D&&['slide','gate'].includes(it.kind)?it.kind:'swing'});}
  else if(it.type==='zone')push({id,type:'zone',kind:ZONES[it.kind]?it.kind:'grass',x:num(it.x,5),y:num(it.y,5),w:num(it.w,4),d:num(it.d,4),rot:num(it.rot,0),depth:num(it.depth,1.5),label:it.label?String(it.label):'',mat:['wood','porcelain','polished'].includes(it.mat)?it.mat:''});
  else if(it.type==='furn'){const k=FURN[it.kind]?it.kind:'bed2',f=FURN[k];push({id,type:'furn',kind:k,x:num(it.x,5),y:num(it.y,5),w:num(it.w,f.w),d:num(it.d,f.d),h:num(it.h,f.h),rot:num(it.rot,0),label:it.label?String(it.label):''});}
 }
 const walls=new Set(out.items.filter(i=>i.type==='wall').map(i=>i.id));
 out.items=out.items.filter(i=>!(i.type==='door'||i.type==='window')||walls.has(i.wall));
 const sd=d.style||{},hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
 out.style={hour:clamp(num(sd.hour,STYLE_DEF.hour),5,22),season:sd.season==='winter'?'winter':'summer',north:num(sd.north,0),facade:hex(sd.facade)?sd.facade:STYLE_DEF.facade,roof:['gable','flat','none'].includes(sd.roof)?sd.roof:STYLE_DEF.roof,roofColor:hex(sd.roofColor)?sd.roofColor:STYLE_DEF.roofColor,floor:['wood','porcelain','polished'].includes(sd.floor)?sd.floor:STYLE_DEF.floor,mountains:sd.mountains!==false};
 const cl=d.client&&typeof d.client==='object'?d.client:null;out.client=cl?{name:String(cl.name||''),phone:String(cl.phone||'').replace(/\D/g,''),id:String(cl.id||''),code:String(cl.code||''),versions:+cl.versions||0,last:String(cl.last||'')}:null;
 const me=d.meta&&typeof d.meta==='object'?d.meta:{};out.meta={};for(const k in META_DEF)out.meta[k]=me[k]!=null?String(me[k]).slice(0,200):META_DEF[k];out.levels=Math.max(1,Math.min(4,Math.round(num(d.levels,1))));
 const si=d.site||{};out.site={street:['top','bottom','left','right'].includes(si.street)?si.street:'top',context:si.context!==false};
 return out;
}

/* Ejemplo: casa de 16 × 10 m en un terreno de 30 × 50 m (calle arriba) */
function sampleDesign(lot){
 const d={name:'Ejemplo · casa en Lo Barnechea',rev:'',lot:{w:30,d:50},items:[]};
 const it=x=>{x.id=x.id||uid();d.items.push(x);return x.id;};
 const W=(x1,y1,x2,y2,t=0.2)=>it({type:'wall',x1,y1,x2,y2,h:2.5,t});
 const Z=(kind,x,y,w,dd,extra={})=>it({type:'zone',kind,x,y,w,d:dd,rot:0,...extra});
 const F=(kind,x,y,rot=0,extra={})=>{const f=FURN[kind];return it({type:'furn',kind,x,y,w:f.w,d:f.d,h:f.h,rot,...extra});};
 const O=(type,wall,pos,w,extra={})=>it({type,wall,pos,w,h:type==='door'?2.1:1.2,sill:type==='door'?0:0.9,...extra});
 Z('grass',15,37,30,26);Z('grass',15,7,30,14);Z('concrete',3.5,7,5,14,{label:'Acceso vehicular'});Z('gravel',12,7,1.4,14,{label:'Sendero'});
 Z('floor',15,19,16,10);Z('deck',12,26.5,10,5);Z('pool',16,33.5,9,4,{depth:1.6});Z('concrete',25,43,6,6,{label:'Quincho'});
 const n=W(7,14,23,14),e=W(23,14,23,24),s=W(23,24,7,24),w=W(7,24,7,14);
 const i1=W(15,14,15,24,0.12),i2=W(15,19,23,19,0.12),i3=W(19,14,19,19,0.12);
 O('door',n,5,1);O('window',n,1.8,1.6);O('window',n,10,1.5);O('window',n,14,1.5);
 O('window',e,7.5,2);O('door',s,10.5,2.4,{flip:true});O('window',s,4,2);O('window',w,5,2.4);
 O('door',i1,2.5,0.8,{flip:true});O('door',i1,7,0.8,{flip:true});O('door',i3,3,0.8);
 F('kitchen',10.4,14.45);F('fridge',12.1,14.5);F('dining',11.5,17.6);F('sofa3',8,20.6,90);F('sofa1',11.2,22.8,0);
 F('bed1',15.6,16.25);F('bed1',22.4,16.25);F('desk',17.5,18.55,180);F('bed2',19,20.2);
 F('outtable',11,26.5);F('bbq',25,40.6);F('dining',25,43.5);F('car',3.5,8.5);
 for(const [x,y,s] of [[3,30,3],[27,30,3.5],[4,46,4],[13,47,3],[21,47,3],[26,5,3],[16,4,2.5]])F('tree',x,y,0,{w:s,d:s});
 for(const [x,y] of [[8,12.7],[10,12.7],[20,12.7],[22,12.7]])F('shrub',x,y);
 return normalize(d);
}

/* ================= Campo numérico ================= */
const fmtIn=v=>String(Math.round(v*1000)/1000);
function NumField({label,value,onChange,unit='m',min,max,full}){
 const [txt,setTxt]=useState(fmtIn(value));const [focus,setFocus]=useState(false);
 useEffect(()=>{if(!focus)setTxt(fmtIn(value));},[value,focus]);
 const commit=()=>{const v=parseFloat(String(txt).replace(',','.'));if(Number.isFinite(v)){let x=v;if(min!=null)x=Math.max(min,x);if(max!=null)x=Math.min(max,x);if(x!==value)onChange(x);setTxt(fmtIn(x));}else setTxt(fmtIn(value));};
 return html`<label className=${'fld'+(full?' full':'')}><span>${label}</span><div className="inp"><input inputMode="decimal" value=${txt} onFocus=${()=>setFocus(true)} onBlur=${()=>{setFocus(false);commit();}} onChange=${e=>setTxt(e.target.value)} onKeyDown=${e=>{if(e.key==='Enter')e.target.blur();}}/>${unit&&html`<em>${unit}</em>`}</div></label>`;
}

/* ================= Plano 2D ================= */
function Dim({a,b,off=0,label,cls=''}){
 const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<2)return null;const nx=-dy/L,ny=dx/L,ux=dx/L,uy=dy/L;
 const A=[a[0]+nx*off,a[1]+ny*off],B=[b[0]+nx*off,b[1]+ny*off],m=[(A[0]+B[0])/2,(A[1]+B[1])/2],t=4;
 const tick=P=>html`<line x1=${P[0]-(ux+nx)*t} y1=${P[1]-(uy+ny)*t} x2=${P[0]+(ux+nx)*t} y2=${P[1]+(uy+ny)*t}/>`;
 return html`<g className=${'dim '+cls}>${off!==0&&html`<line x1=${a[0]} y1=${a[1]} x2=${A[0]} y2=${A[1]} strokeOpacity="0.4"/>`}${off!==0&&html`<line x1=${b[0]} y1=${b[1]} x2=${B[0]} y2=${B[1]} strokeOpacity="0.4"/>`}<line x1=${A[0]} y1=${A[1]} x2=${B[0]} y2=${B[1]}/>${tick(A)}${tick(B)}${L>26&&html`<text x=${m[0]} y=${m[1]} className="dimt">${label}</text>`}</g>`;
}

function furnSym(f){
 const {w,d}=f,c=FURN[f.kind].color,hw=w/2,hd=d/2;
 const R=(x,y,ww,hh,fill,k)=>html`<rect key=${k} x=${x} y=${y} width=${Math.max(0.01,ww)} height=${Math.max(0.01,hh)} fill=${fill} className="fp"/>`;
 switch(f.kind){
  case 'tree':case 'shrub':return [html`<ellipse key="a" cx="0" cy="0" rx=${hw} ry=${hd} fill=${c} fillOpacity="0.55" className="fp"/>`,html`<ellipse key="b" cx="0" cy="0" rx=${hw*0.6} ry=${hd*0.6} fill="none" className="fl" strokeDasharray="3 3"/>`,html`<circle key="c" cx="0" cy="0" r=${Math.min(hw,hd)*0.1} fill="#6b4a2f"/>`];
  case 'bed2':case 'bed1':{const n=f.kind==='bed2'?2:1,pw=(w-0.15*(n+1))/n;return [R(-hw,-hd,w,d,c,'a'),...Array.from({length:n},(_,i)=>R(-hw+0.15+i*(pw+0.15),-hd+0.12,pw,0.3,'#fff','p'+i)),html`<line key="l" x1=${-hw} y1=${-hd+0.6} x2=${hw} y2=${-hd+0.6} className="fl"/>`];}
  case 'sofa3':case 'sofa1':return [R(-hw,-hd,w,d,c,'a'),R(-hw,-hd,w,0.22,'rgba(0,0,0,.2)','b'),R(-hw,-hd,0.18,d,'rgba(0,0,0,.12)','c'),R(hw-0.18,-hd,0.18,d,'rgba(0,0,0,.12)','d')];
  case 'dining':case 'outtable':{const n=Math.max(1,Math.floor(w/0.65)),els=[];for(let i=0;i<n;i++){const x=-hw+(i+0.5)*w/n-0.22;els.push(R(x,-hd-0.5,0.44,0.42,'#d8d8d4','t'+i),R(x,hd+0.08,0.44,0.42,'#d8d8d4','b'+i));}els.push(R(-hw,-hd,w,d,c,'top'));return els;}
  case 'desk':return [R(-0.22,hd+0.1,0.44,0.44,'#555','ch'),R(-hw,-hd,w,d,c,'a')];
  case 'kitchen':{const n=Math.max(1,Math.round(w/0.6)),els=[R(-hw,-hd,w,d,c,'a')];for(let i=1;i<n;i++)els.push(html`<line key=${'l'+i} x1=${-hw+i*w/n} y1=${-hd} x2=${-hw+i*w/n} y2=${hd} className="fl"/>`);els.push(html`<rect key="s" x=${-0.3} y=${-hd+0.1} width="0.6" height=${Math.max(0.1,d-0.2)} rx="0.06" fill="#cfd6db" className="fl"/>`);return els;}
  case 'fridge':return [R(-hw,-hd,w,d,c,'a'),html`<line key="x" x1=${-hw} y1=${hd-0.08} x2=${hw} y2=${hd-0.08} className="fl"/>`];
  case 'bbq':return [R(-hw,-hd,w,d,c,'a'),R(-hw*0.75,-hd*0.6,w*0.55,d*0.6,'#333','g'),R(hw-0.55,-hd+0.05,0.45,0.4,'#7e7b74','ch')];
  case 'car':return [html`<rect key="a" x=${-hw} y=${-hd} width=${w} height=${d} rx="0.35" fill=${c} className="fp"/>`,R(-hw+0.15,-hd+d*0.28,w-0.3,d*0.42,'rgba(255,255,255,.35)','b')];
  case 'wc':return [R(-hw,-hd,w,d*0.28,c,'t'),html`<ellipse key="b" cx="0" cy=${-hd+d*0.28+(d*0.72)/2} rx=${hw*0.92} ry=${d*0.72/2} fill=${c} className="fp"/>`,html`<ellipse key="c" cx="0" cy=${-hd+d*0.28+(d*0.72)/2+0.02} rx=${hw*0.55} ry=${d*0.72/2*0.6} fill="none" className="fl"/>`];
  case 'vanity':return [R(-hw,-hd,w,d,c,'a'),html`<ellipse key="b" cx="0" cy="0.03" rx=${Math.min(hw*0.6,0.25)} ry=${hd*0.6} fill="#e3e9ec" className="fl"/>`,html`<circle key="c" cx="0" cy=${-hd+0.08} r="0.025" fill="#888"/>`];
  case 'shower':return [R(-hw,-hd,w,d,c,'a'),html`<line key="x1" x1=${-hw} y1=${-hd} x2=${hw} y2=${hd} className="fl"/>`,html`<line key="x2" x1=${hw} y1=${-hd} x2=${-hw} y2=${hd} className="fl"/>`,html`<circle key="dr" cx="0" cy="0" r="0.05" fill="#fff" className="fl"/>`];
  case 'bathtub':return [R(-hw,-hd,w,d,c,'a'),html`<rect key="b" x=${-hw+0.08} y=${-hd+0.08} width=${Math.max(0.05,w-0.16)} height=${Math.max(0.05,d-0.16)} rx=${Math.min(0.25,d/3)} fill="#e3e9ec" className="fl"/>`,html`<circle key="c" cx=${-hw+0.25} cy="0" r="0.04" fill="#888"/>`];
  case 'hob':return [R(-hw,-hd,w,d,c,'a'),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b],i)=>html`<circle key=${'h'+i} cx=${a*w/4} cy=${b*d/4} r=${Math.min(w,d)*0.16} fill="none" stroke="#bbb" strokeWidth="0.02"/>`)];
  case 'sink':return [R(-hw,-hd,w,d,c,'a'),html`<rect key="b" x=${-hw+0.07} y=${-hd+0.1} width=${Math.max(0.05,w-0.14)} height=${Math.max(0.05,d-0.18)} rx="0.05" fill="#cfd6db" className="fl"/>`,html`<circle key="c" cx="0" cy=${-hd+0.1+(d-0.18)/2} r="0.03" fill="#888"/>`];
  case 'washer':return [R(-hw,-hd,w,d,c,'a'),html`<circle key="b" cx="0" cy="0.03" r=${Math.min(w,d)*0.32} fill="#cfd6db" className="fl"/>`];
  case 'closet':{const n=Math.max(2,Math.round(w/0.6)),els=[R(-hw,-hd,w,d,c,'a'),html`<line key="r" x1=${-hw+0.05} y1="0" x2=${hw-0.05} y2="0" className="fl"/>`];for(let i=1;i<n;i++)els.push(html`<line key=${'d'+i} x1=${-hw+i*w/n} y1=${hd-0.12} x2=${-hw+i*w/n} y2=${hd} className="fl"/>`);return els;}
  case 'tv':return [R(-hw,-hd,w,d,c,'a'),R(-hw*0.7,-hd+0.03,w*0.7,0.06,'#222','s')];
  case 'stairs':{const n=Math.max(2,Math.round(d/0.28)),els=[R(-hw,-hd,w,d,c,'a')];for(let i=1;i<n;i++)els.push(html`<line key=${'s'+i} x1=${-hw} y1=${-hd+i*d/n} x2=${hw} y2=${-hd+i*d/n} className="fl"/>`);els.push(html`<line key="ar" x1="0" y1=${hd-0.15} x2="0" y2=${-hd+0.25} stroke="#333" strokeWidth="0.03"/>`,html`<path key="ah" d=${`M ${-0.12} ${-hd+0.42} L 0 ${-hd+0.22} L 0.12 ${-hd+0.42}`} fill="none" stroke="#333" strokeWidth="0.03"/>`);return els;}
  default:return [R(-hw,-hd,w,d,c,'a')];
 }
}

function Plan2D({design,vis,sel,setSel,tool,setTool,apply,commitFrom,snap,dims,showContext,defs,flash,onTemplates,apiRef,readOnly,ghost}){
 const wrapRef=useRef(),svgRef=useRef();
 const [size,setSize]=useState(null),[vw,setVw]=useState(null),[hover,setHover]=useState(null),[draft,setDraft]=useState(null);
 const drag=useRef(null),ptrs=useRef(new Map());
 const lot=design.lot,items=vis?design.items.filter(vis):design.items,[measure,setMeasure]=useState(null);
 const site=design.site;const fit=useCallback(sz=>{if(!sz)return;const pad=sz.w<600?40:72,c=site.context?12.5:0,x0=site.street==='left'?-c:0,x1=lot.w+(site.street==='right'?c:0),y0=site.street==='top'?-c:0,y1=lot.d+(site.street==='bottom'?c:0),W=x1-x0,H=y1-y0;const s=clamp(Math.min((sz.w-pad*2)/W,(sz.h-pad*2)/H),1.5,400);setVw({s,tx:(sz.w-W*s)/2-x0*s,ty:(sz.h-H*s)/2-y0*s});},[lot.w,lot.d,site.street,site.context]);
 useLayoutEffect(()=>{const el=wrapRef.current;const ro=new ResizeObserver(()=>{const r=el.getBoundingClientRect();setSize({w:r.width,h:r.height});});ro.observe(el);return ()=>ro.disconnect();},[]);
 useEffect(()=>{if(size&&!vw)fit(size);},[size]);
 useEffect(()=>{if(size)fit(size);},[lot.w,lot.d,site.street,site.context]);
 useEffect(()=>{const el=svgRef.current;const onW=e=>{e.preventDefault();const r=el.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,k=Math.exp(-e.deltaY*0.0015);setVw(v=>{if(!v)return v;const s=clamp(v.s*k,1.5,400),f=s/v.s;return {s,tx:mx-(mx-v.tx)*f,ty:my-(my-v.ty)*f};});};el.addEventListener('wheel',onW,{passive:false});return ()=>el.removeEventListener('wheel',onW);},[]);
 useEffect(()=>{setDraft(null);setMeasure(null);},[tool]);
 if(apiRef)apiRef.current={fit:()=>fit(size),svg:()=>svgRef.current,view:()=>vw};
 useEffect(()=>{const k=e=>{const tg=(e.target.tagName||'').toLowerCase();if(tg==='input'||tg==='textarea')return;if(e.key==='Escape'||e.key==='Enter'){if(draft)setDraft(null);else if(e.key==='Escape'){setSel(null);setTool('select');}}};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k);},[draft]);
 const zoomBy=k=>setVw(v=>{if(!v||!size)return v;const mx=size.w/2,my=size.h/2,s=clamp(v.s*k,1.5,400),f=s/v.s;return {s,tx:mx-(mx-v.tx)*f,ty:my-(my-v.ty)*f};});

 const toW=e=>{const r=svgRef.current.getBoundingClientRect();return [(e.clientX-r.left-vw.tx)/vw.s,(e.clientY-r.top-vw.ty)/vw.s];};
 const tol=()=>(coarse?22:14)/vw.s;
 const sp=v=>snapV(v,snap);
 const wallPoint=(x,y,anchor,shift,excl)=>{const r=snapPoint(x,y,items,snap,tol(),excl);let p=r.p;if(anchor&&!r.hit){const dx=p[0]-anchor[0],dy=p[1]-anchor[1],ang=Math.abs(Math.atan2(dy,dx))/deg;const near=a=>Math.abs(ang-a)<5;if(shift||near(0)||near(180)||near(90)){p=Math.abs(dx)>=Math.abs(dy)?[p[0],anchor[1]]:[anchor[0],p[1]];}}return p;};
 const addItem=it=>{apply(d=>({...d,items:[...d.items,it]}));setSel(it.id);};

 const onDown=e=>{
  if(!vw)return;
  if(e.button===2&&tool==='wall'){setDraft(null);return;}
  try{svgRef.current.setPointerCapture(e.pointerId);}catch(_){}
  ptrs.current.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptrs.current.size===2){const [a,b]=[...ptrs.current.values()];const D=drag.current;if(D&&D.snap&&D.moved)apply(D.snap,false);if(D&&D.kind==='zone')setDraft(null);drag.current={kind:'pinch',d0:Math.hypot(a[0]-b[0],a[1]-b[1])||1,m0:[(a[0]+b[0])/2,(a[1]+b[1])/2],v0:vw};return;}
  if(ptrs.current.size>2)return;
  const [wx,wy]=toW(e);
  if(e.button===1||e.button===2){drag.current={kind:'pan',x:e.clientX,y:e.clientY,v0:vw};return;}
  const hEl=e.target.closest&&e.target.closest('[data-h]'),iEl=e.target.closest&&e.target.closest('[data-id]');
  if(tool==='select'&&readOnly){if(iEl)setSel(iEl.getAttribute('data-id'));else setSel(null);drag.current={kind:'pan',x:e.clientX,y:e.clientY,v0:vw};return;}
  if(tool==='select'){
   if(hEl&&sel){const it=items.find(i=>i.id===sel);if(it){drag.current={kind:'handle',h:hEl.getAttribute('data-h'),orig:it,snap:design,moved:false};return;}}
   if(iEl){const id=iEl.getAttribute('data-id'),it=items.find(i=>i.id===id);setSel(id);if(it)drag.current={kind:'move',orig:it,w0:[wx,wy],snap:design,moved:false};return;}
   setSel(null);drag.current={kind:'pan',x:e.clientX,y:e.clientY,v0:vw};return;
  }
  if(tool==='wall'){
   const anchor=draft&&draft.pts?draft.pts[draft.pts.length-1]:null,p=wallPoint(wx,wy,anchor,e.shiftKey);
   if(!anchor){setDraft({pts:[p]});return;}
   if(Math.hypot(p[0]-anchor[0],p[1]-anchor[1])<0.05)return;
   apply(d=>({...d,items:[...d.items,{id:uid(),type:'wall',x1:r2(anchor[0]),y1:r2(anchor[1]),x2:r2(p[0]),y2:r2(p[1]),h:defs.h,t:defs.t}]}));
   const first=draft.pts[0];
   if(draft.pts.length>1&&Math.hypot(p[0]-first[0],p[1]-first[1])<0.01){setDraft(null);flash('Recinto cerrado');}else setDraft({pts:[...draft.pts,p]});
   return;
  }
  if(tool==='door'||tool==='window'){
   const nw=nearestWall(items,wx,wy,Math.max(0.8,tol()*1.6));
   if(!nw){flash(items.some(i=>i.type==='wall')?'Toca justo sobre un muro':'Primero dibuja un muro');return;}
   const L=wallLen(nw.wall),D=tool==='door',w=Math.min(D?0.9:1.2,L);
   addItem({id:uid(),type:tool,wall:nw.wall.id,pos:r2(clamp(sp(nw.pos),w/2,L-w/2)),w,h:D?2.1:Math.min(1.2,nw.wall.h-0.9),sill:D?0:0.9,flip:false,hinge:false});setTool('select');return;
  }
  if(tool==='measure'){const p=wallPoint(wx,wy,null);drag.current={kind:'measure',a:p};setMeasure([p,p]);return;}
  if(tool==='room'){const a=[sp(wx),sp(wy)];drag.current={kind:'room',a,b:a};setDraft({rect:[...a,...a]});return;}
  if(tool.startsWith('zone:')){const a=[sp(wx),sp(wy)];drag.current={kind:'zone',k:tool.slice(5),a,b:a};setDraft({rect:[...a,...a]});return;}
  if(tool.startsWith('furn:')){const k=tool.slice(5),f=FURN[k];addItem({id:uid(),type:'furn',kind:k,x:r2(sp(wx)),y:r2(sp(wy)),w:f.w,d:f.d,h:f.h,rot:0,label:''});setTool('select');}
 };

 const onMove=e=>{
  if(!vw)return;
  if(ptrs.current.has(e.pointerId))ptrs.current.set(e.pointerId,[e.clientX,e.clientY]);
  const [wx,wy]=toW(e);setHover([wx,wy,e.shiftKey]);
  const D=drag.current;if(!D)return;
  if(D.kind==='pinch'){const v=[...ptrs.current.values()];if(v.length<2)return;const [a,b]=v,r=svgRef.current.getBoundingClientRect();const d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top];const s=clamp(D.v0.s*d/D.d0,1.5,400),f=s/D.v0.s,m0=[D.m0[0]-r.left,D.m0[1]-r.top];setVw({s,tx:m[0]-(m0[0]-D.v0.tx)*f,ty:m[1]-(m0[1]-D.v0.ty)*f});return;}
  if(D.kind==='pan'){setVw({...D.v0,tx:D.v0.tx+e.clientX-D.x,ty:D.v0.ty+e.clientY-D.y});return;}
  if(D.kind==='zone'||D.kind==='room'){D.b=[sp(wx),sp(wy)];setDraft({rect:[...D.a,...D.b]});return;}
  if(D.kind==='measure'){setMeasure([D.a,wallPoint(wx,wy,D.a,e.shiftKey)]);return;}
  const o=D.orig;
  const set=patch=>{D.moved=true;apply(d=>({...d,items:d.items.map(i=>i.id===o.id?{...o,...patch}:i)}),false);};
  if(D.kind==='move'){
   const dx=wx-D.w0[0],dy=wy-D.w0[1];
   if(!D.moved&&Math.hypot(dx,dy)*vw.s<4)return;
   if(o.type==='wall'){const ddx=sp(dx),ddy=sp(dy);set({x1:r2(o.x1+ddx),y1:r2(o.y1+ddy),x2:r2(o.x2+ddx),y2:r2(o.y2+ddy)});}
   else if(o.type==='door'||o.type==='window'){let nw=nearestWall(items,wx,wy,2.5);if(!nw){const w=items.find(i=>i.id===o.wall);if(!w)return;nw={wall:w,...projectOnWall(w,wx,wy)};}const L=wallLen(nw.wall);set({wall:nw.wall.id,pos:r2(clamp(sp(nw.pos),Math.min(o.w/2,L/2),Math.max(L/2,L-o.w/2)))});}
   else set({x:r2(sp(o.x+dx)),y:r2(sp(o.y+dy))});
   return;
  }
  if(D.kind==='handle'){
   const h=D.h;
   if(h==='p1'||h==='p2'){const anchor=h==='p1'?[o.x2,o.y2]:[o.x1,o.y1],p=wallPoint(wx,wy,anchor,e.shiftKey,o.id);set(h==='p1'?{x1:r2(p[0]),y1:r2(p[1])}:{x2:r2(p[0]),y2:r2(p[1])});return;}
   if(h==='rot'){let a=Math.atan2(wy-o.y,wx-o.x)/deg+90;a=snap?Math.round(a/15)*15:Math.round(a);set({rot:((a%360)+360)%360});return;}
   if(h[0]==='c'){
    const i=+h[1],sx=(i===1||i===2)?1:-1,sy=(i===2||i===3)?1:-1,a=o.rot*deg;
    const [ox,oy]=rotPt(-sx*o.w/2,-sy*o.d/2,a),opp=[o.x+ox,o.y+oy],[lx,ly]=rotPt(wx-opp[0],wy-opp[1],-a);
    let nw=Math.max(0.2,sp(sx*lx)),nd=Math.max(0.2,sp(sy*ly));
    if(o.kind==='tree'||o.kind==='shrub'){nw=nd=Math.max(nw,nd);}
    const [cx,cy]=rotPt(sx*nw/2,sy*nd/2,a);set({w:r2(nw),d:r2(nd),x:r2(opp[0]+cx),y:r2(opp[1]+cy)});
   }
  }
 };
 const onUp=e=>{
  ptrs.current.delete(e.pointerId);
  const D=drag.current;if(!D)return;
  if(D.kind==='pinch'){if(ptrs.current.size===0)drag.current=null;return;}
  drag.current=null;
  if(D.kind==='measure')return;
  if(D.kind==='room'){setDraft(null);const x0=Math.min(D.a[0],D.b[0]),x1=Math.max(D.a[0],D.b[0]),y0=Math.min(D.a[1],D.b[1]),y1=Math.max(D.a[1],D.b[1]);if(x1-x0<1||y1-y0<1){flash('Arrastra para dibujar la habitación (mínimo 1 × 1 m)');return;}
   const W=(ax,ay,bx,by)=>({id:uid(),type:'wall',x1:r2(ax),y1:r2(ay),x2:r2(bx),y2:r2(by),h:defs.h,t:defs.t}),z={id:uid(),type:'zone',kind:'floor',x:r2((x0+x1)/2),y:r2((y0+y1)/2),w:r2(x1-x0),d:r2(y1-y0),rot:0,depth:1.5,label:'Habitación',mat:''};
   apply(d=>({...d,items:[...d.items,z,W(x0,y0,x1,y0),W(x1,y0,x1,y1),W(x1,y1,x0,y1),W(x0,y1,x0,y0)]}));setSel(z.id);setTool('select');flash(`Habitación de ${fmt(x1-x0)} × ${fmt(y1-y0)} m creada`);return;}
  if(D.kind==='zone'){const [x0,y0]=D.a,[x1,y1]=D.b;let w=Math.abs(x1-x0),d=Math.abs(y1-y0),cx=(x0+x1)/2,cy=(y0+y1)/2;if(w<0.3||d<0.3){w=D.k==='pool'?8:4;d=4;cx=x0;cy=y0;}setDraft(null);addItem({id:uid(),type:'zone',kind:D.k,x:r2(cx),y:r2(cy),w:r2(w),d:r2(d),rot:0,depth:1.5,label:''});setTool('select');return;}
  if(D.snap&&D.moved)commitFrom(D.snap);
 };

 const HINT={select:'Toca un elemento para editarlo · arrastra el fondo para mover la vista · rueda o pellizco para zoom',wall:'Toca para fijar cada punto del muro. Se encadena solo; termina con doble toque, Enter o «Terminar». Se ajusta a 0°/90° y a las esquinas.',door:'Toca sobre un muro para colocar una puerta de 0,90 m.',room:'Arrastra un rectángulo: se crean los 4 muros y el piso de la habitación.',measure:'Arrastra entre dos puntos para medir. Se ajusta a las esquinas de los muros; Shift = ortogonal.',window:'Toca sobre un muro para colocar una ventana de 1,20 m.'};
 const hint=tool==='select'?'':HINT[tool]||(tool.startsWith('zone:')?`${ZONES[tool.slice(5)].name}: arrastra para dibujarla, o toca para crear una de 4 × 4 m.`:tool.startsWith('furn:')?`${FURN[tool.slice(5)].name}: toca donde quieras ubicarlo.`:'');

 let content=null,labels=null;
 if(vw){
  const {s,tx,ty}=vw,X=x=>tx+x*s,Y=y=>ty+y*s,S=p=>[X(p[0]),Y(p[1])],px=n=>n/s,hr=(coarse?11:7)/s;
  const sel_=items.find(i=>i.id===sel),L0=[];
  const walls=items.filter(i=>i.type==='wall'),wById=Object.fromEntries(walls.map(w=>[w.id,w]));
  const step=s>=7?1:s>=2.5?5:10,grid=[];
  for(let x=0;x<=lot.w+1e-6;x+=step)grid.push(html`<line key=${'x'+x} x1=${x} y1="0" x2=${x} y2=${lot.d} className=${Math.abs(x%5)<1e-6?'g5':'g1'}/>`);
  for(let y=0;y<=lot.d+1e-6;y+=step)grid.push(html`<line key=${'y'+y} x1="0" y1=${y} x2=${lot.w} y2=${y} className=${Math.abs(y%5)<1e-6?'g5':'g1'}/>`);
  const zones=items.filter(i=>i.type==='zone').sort((a,b)=>(ZORDER[a.kind]-ZORDER[b.kind])||(b.w*b.d-a.w*a.d));
  const zoneEls=zones.map(z=>html`<g key=${z.id} transform=${`translate(${z.x} ${z.y}) rotate(${z.rot})`}>
   <rect data-id=${z.id} x=${-z.w/2} y=${-z.d/2} width=${z.w} height=${z.d} fill=${z.kind==='deck'?'url(#p-deck)':z.kind==='gravel'?'url(#p-gravel)':ZONES[z.kind].color} className="zone"/>
   ${z.kind==='pool'&&html`<rect x=${-z.w/2+0.25} y=${-z.d/2+0.25} width=${Math.max(0.05,z.w-0.5)} height=${Math.max(0.05,z.d-0.5)} fill="#3d9fd0" pointerEvents="none"/>`}
  </g>`);
  const wallEls=walls.map(w=>{const on=w.id===sel;return html`<g key=${w.id}>${on&&html`<line x1=${w.x1} y1=${w.y1} x2=${w.x2} y2=${w.y2} className="wall" strokeWidth=${w.t+px(3)}/>`}<line x1=${w.x1} y1=${w.y1} x2=${w.x2} y2=${w.y2} className=${'wall'+(on?' on':'')} strokeWidth=${w.t}/><line data-id=${w.id} x1=${w.x1} y1=${w.y1} x2=${w.x2} y2=${w.y2} className="hit" strokeWidth=${Math.max(w.t,px(coarse?22:14))}/></g>`;});
  const openEls=items.filter(i=>i.type==='door'||i.type==='window').map(o=>{const w=wById[o.wall];if(!w)return null;const L=wallLen(w)||1,ux=(w.x2-w.x1)/L,uy=(w.y2-w.y1)/L,cx=w.x1+ux*o.pos,cy=w.y1+uy*o.pos,a=Math.atan2(uy,ux)/deg,t=w.t,ht=Math.max(t,px(coarse?22:16));let sym;
   if(o.type==='door'&&o.kind!=='swing'){const g=o.kind==='gate',q=t/4;sym=html`<line x1=${-o.w/2} y1=${-q} x2=${g?o.w/2:0.06} y2=${-q} className=${g?'leaf':'glass'}/>${!g&&html`<line x1=${-0.06} y1=${q} x2=${o.w/2} y2=${q} className="glass"/>`}${g&&html`<path d=${`M${-o.w/2+0.2} ${q*2.6}H${o.w/2-0.2}M${-o.w/2+0.2} ${q*2.6}l0.35 -0.2M${-o.w/2+0.2} ${q*2.6}l0.35 0.2`} className="swing"/>`}`;}
   else if(o.type==='door'){const hx=o.hinge?o.w/2:-o.w/2,dir=o.flip?-1:1,sy=dir*t/2,sweep=(hx>0)===(dir>0)?1:0;sym=html`<line x1=${hx} y1=${sy} x2=${hx} y2=${sy+dir*o.w} className="leaf"/><path d=${`M${hx} ${sy+dir*o.w} A${o.w} ${o.w} 0 0 ${sweep} ${-hx} ${sy}`} className="swing"/>`;}
   else sym=html`<rect x=${-o.w/2} y=${-t/2} width=${o.w} height=${t} className="wframe"/><line x1=${-o.w/2} y1="0" x2=${o.w/2} y2="0" className="glass"/>`;
   return html`<g key=${o.id} transform=${`translate(${cx} ${cy}) rotate(${a})`}><rect x=${-o.w/2} y=${-t/2-px(1)} width=${o.w} height=${t+px(2)} className="gap"/>${sym}${o.id===sel&&html`<rect x=${-o.w/2} y=${-t/2} width=${o.w} height=${t} className="selbox"/>`}<rect data-id=${o.id} x=${-o.w/2} y=${-ht/2} width=${o.w} height=${ht} className="hitf"/></g>`;});
  const furnEls=items.filter(i=>i.type==='furn').map(f=>html`<g key=${f.id} data-id=${f.id} className="furn" transform=${`translate(${f.x} ${f.y}) rotate(${f.rot})`}>${furnSym(f)}</g>`);
  let over=null;
  if(sel_&&(sel_.type==='zone'||sel_.type==='furn')){const o=sel_,hw=o.w/2,hd=o.d/2,rl=px(30);over=html`<g transform=${`translate(${o.x} ${o.y}) rotate(${o.rot})`}><rect x=${-hw} y=${-hd} width=${o.w} height=${o.d} className="selbox"/>${tool==='select'&&!readOnly&&html`<g><line x1="0" y1=${-hd} x2="0" y2=${-hd-rl} className="selline"/><circle data-h="rot" cx="0" cy=${-hd-rl} r=${hr} className="hdl"/>${[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([x,y],i)=>html`<rect key=${i} data-h=${'c'+i} x=${x-hr} y=${y-hr} width=${hr*2} height=${hr*2} className="hdl"/>`)}</g>`}</g>`;}
  if(sel_&&sel_.type==='wall'&&tool==='select'&&!readOnly)over=html`<g><circle data-h="p1" cx=${sel_.x1} cy=${sel_.y1} r=${hr} className="hdl"/><circle data-h="p2" cx=${sel_.x2} cy=${sel_.y2} r=${hr} className="hdl"/></g>`;
  let dr=null,drL=null;
  if(draft&&draft.pts&&tool==='wall'){const last=draft.pts[draft.pts.length-1];const hp=hover?wallPoint(hover[0],hover[1],last,hover[2]):last;const pts=[...draft.pts,hp];dr=html`<g><polyline points=${pts.map(p=>p.join(',')).join(' ')} className="dline"/><line x1=${last[0]} y1=${last[1]} x2=${hp[0]} y2=${hp[1]} className="wall" strokeOpacity="0.35" strokeWidth=${defs.t}/>${draft.pts.map((p,i)=>html`<circle key=${i} cx=${p[0]} cy=${p[1]} r=${px(4)} className="snapdot"/>`)}</g>`;drL=html`<${Dim} a=${S(last)} b=${S(hp)} off=${-16} label=${fmt(Math.hypot(hp[0]-last[0],hp[1]-last[1]))+' m'}/>`;}
  else if(tool==='wall'&&hover){const p=wallPoint(hover[0],hover[1],null);dr=html`<circle cx=${p[0]} cy=${p[1]} r=${px(5)} className="snapdot"/>`;}
  if(draft&&draft.rect){const [x0,y0,x1,y1]=draft.rect,x=Math.min(x0,x1),y=Math.min(y0,y1),w=Math.abs(x1-x0),d=Math.abs(y1-y0);dr=html`<rect x=${x} y=${y} width=${w} height=${d} className="draft"/>`;drL=html`<g><${Dim} a=${S([x,y])} b=${S([x+w,y])} off=${-14} label=${fmt(w)+' m'}/><${Dim} a=${S([x,y+d])} b=${S([x,y])} off=${-14} label=${fmt(d)+' m'}/></g>`;}

  let street=null;
  if(design.site.context&&showContext!==false){const sd=design.site.street,P=sideMap(sd,lot),ln=sideLen(sd,lot),R=(v0,v1,cls,k)=>{const a=P(-12,v0),b=P(ln+12,v1);return html`<rect key=${k} x=${Math.min(a[0],b[0])} y=${Math.min(a[1],b[1])} width=${Math.abs(b[0]-a[0])} height=${Math.abs(b[1]-a[1])} className=${cls}/>`;},c0=P(-12,6.2),c1=P(ln+12,6.2);
   street=html`<g pointerEvents="none">${R(0,2.6,'stw','a')}${R(2.6,9.8,'asf','b')}${R(9.8,12.4,'stw','c')}<line x1=${c0[0]} y1=${c0[1]} x2=${c1[0]} y2=${c1[1]} className="cl"/></g>`;
   const m=P(ln/2,6.2),v=P(ln/2,1.25);L0.push(html`<text key="calle" x=${X(m[0])} y=${Y(m[1])} className="lbl z">Calle</text>`,html`<text key="vereda" x=${X(v[0])} y=${Y(v[1])} className="lbl w">Vereda</text>`);}
  if(measure){const [a,b]=measure;dr=html`<g>${dr}<line x1=${a[0]} y1=${a[1]} x2=${b[0]} y2=${b[1]} className="dline"/><circle cx=${a[0]} cy=${a[1]} r=${px(4)} className="snapdot"/><circle cx=${b[0]} cy=${b[1]} r=${px(4)} className="snapdot"/></g>`;drL=html`<g>${drL}<${Dim} a=${S(a)} b=${S(b)} off=${-14} label=${fmt(Math.hypot(b[0]-a[0],b[1]-a[1]))+' m'}/></g>`;}
  content=html`<g transform=${`translate(${tx} ${ty}) scale(${s})`}>${street}<rect x="0" y="0" width=${lot.w} height=${lot.d} className="lotr"/>${grid}${(ghost||[]).map(w=>html`<line key=${'gh'+w.id} x1=${w.x1} y1=${w.y1} x2=${w.x2} y2=${w.y2} className="ghost" strokeWidth=${w.t}/>`)}${zoneEls}${wallEls}${openEls}${furnEls}${dr}${over}</g>`;

  const L=L0;
  const rs=s>=10?5:s>=4?10:20;
  for(let x=rs;x<lot.w-0.01;x+=rs)L.push(html`<text key=${'rx'+x} x=${X(x)} y=${Y(0)-8} className="ruler">${x}</text>`);
  for(let y=rs;y<lot.d-0.01;y+=rs)L.push(html`<text key=${'ry'+y} x=${X(0)-12} y=${Y(y)} className="ruler">${y}</text>`);
  {const nx=X(lot.w)-24,ny=Y(0)+24;L.push(html`<g key="north" transform=${`translate(${nx} ${ny}) rotate(${design.style.north})`}><circle r="15" className="nbg"/><path d="M0 -11L5 6L0 3L-5 6Z" className="narrow"/><text y="-21" className="ruler">N</text></g>`);}
  L.push(html`<${Dim} key="lw" a=${S([0,0])} b=${S([lot.w,0])} off=${-24} label=${fmt(lot.w)+' m'}/>`,html`<${Dim} key="ld" a=${S([0,lot.d])} b=${S([0,0])} off=${-26} label=${fmt(lot.d)+' m'}/>`);
  if(dims){
   for(const w of walls){const len=wallLen(w);if(len*s<44||w.id===sel)continue;const ux=(w.x2-w.x1)/len,uy=(w.y2-w.y1)/len,off=w.t/2*s+9;L.push(html`<text key=${'wl'+w.id} x=${X((w.x1+w.x2)/2)-uy*off} y=${Y((w.y1+w.y2)/2)+ux*off} className="lbl w">${fmt(len)}</text>`);}
   for(const z of zones){if(Math.min(z.w,z.d)*s<48||z.w*z.d>=lot.w*lot.d*0.45)continue;L.push(html`<text key=${'zl'+z.id} x=${X(z.x)} y=${Y(z.y)-7} className="lbl z">${z.label||ZONES[z.kind].name}</text>`,html`<text key=${'zd'+z.id} x=${X(z.x)} y=${Y(z.y)+8} className="lbl">${fmt(z.w)} × ${fmt(z.d)} m · ${fmtA(z.w*z.d)} m²</text>`);}
   for(const f of items){if(f.type!=='furn'||Math.min(f.w,f.d)*s<34||f.kind==='tree'||f.kind==='shrub')continue;L.push(html`<text key=${'fl'+f.id} x=${X(f.x)} y=${Y(f.y)} className="lbl w">${f.label||FURN[f.kind].name}</text>`);}
  }
  if(sel_){
   if(sel_.type==='zone'||sel_.type==='furn'){const c=rectCorners(sel_).map(S);L.push(html`<${Dim} key="s1" a=${c[0]} b=${c[1]} off=${-16} label=${fmt(sel_.w)+' m'}/>`,html`<${Dim} key="s2" a=${c[3]} b=${c[0]} off=${-16} label=${fmt(sel_.d)+' m'}/>`);
    const wc=rectCorners(sel_),xs=wc.map(p=>p[0]),ys=wc.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    if(x0>0.01)L.push(html`<${Dim} key="d1" cls="dist" a=${S([0,sel_.y])} b=${S([x0,sel_.y])} label=${fmt(x0)}/>`);
    if(x1<lot.w-0.01)L.push(html`<${Dim} key="d2" cls="dist" a=${S([x1,sel_.y])} b=${S([lot.w,sel_.y])} label=${fmt(lot.w-x1)}/>`);
    if(y0>0.01)L.push(html`<${Dim} key="d3" cls="dist" a=${S([sel_.x,0])} b=${S([sel_.x,y0])} label=${fmt(y0)}/>`);
    if(y1<lot.d-0.01)L.push(html`<${Dim} key="d4" cls="dist" a=${S([sel_.x,y1])} b=${S([sel_.x,lot.d])} label=${fmt(lot.d-y1)}/>`);}
   if(sel_.type==='wall')L.push(html`<${Dim} key="sw" a=${S([sel_.x1,sel_.y1])} b=${S([sel_.x2,sel_.y2])} off=${-(sel_.t/2*s+16)} label=${fmt(wallLen(sel_))+' m'}/>`);
   if(sel_.type==='door'||sel_.type==='window'){const w=wById[sel_.wall];if(w){const len=wallLen(w),ux=(w.x2-w.x1)/len,uy=(w.y2-w.y1)/len,P=t=>S([w.x1+ux*t,w.y1+uy*t]),a=sel_.pos-sel_.w/2,b=sel_.pos+sel_.w/2,off=-(w.t/2*s+16);L.push(html`<${Dim} key="o1" a=${P(0)} b=${P(a)} off=${off} cls="dist" label=${fmt(a)}/>`,html`<${Dim} key="o2" a=${P(a)} b=${P(b)} off=${off} label=${fmt(sel_.w)}/>`,html`<${Dim} key="o3" a=${P(b)} b=${P(len)} off=${off} cls="dist" label=${fmt(len-b)}/>`);}}
  }
  labels=html`<g className="labels">${L}${drL}</g>`;
 }
 return html`<div ref=${wrapRef} style=${{position:'absolute',inset:0}}>
  <svg ref=${svgRef} className="plan" onPointerDown=${onDown} onPointerMove=${onMove} onPointerUp=${onUp} onPointerCancel=${onUp} onPointerLeave=${()=>setHover(null)} onDoubleClick=${()=>{if(tool==='wall')setDraft(null);}} onContextMenu=${e=>e.preventDefault()} style=${{cursor:tool==='select'?'default':'crosshair'}}>
   <defs>
    <pattern id="p-deck" patternUnits="userSpaceOnUse" width="1.2" height="0.15"><rect width="1.2" height="0.15" fill="#c99a63"/><line x1="0" y1="0.145" x2="1.2" y2="0.145" stroke="#8a6034" strokeWidth="0.012"/><line x1="0.6" y1="0" x2="0.6" y2="0.15" stroke="#8a6034" strokeWidth="0.01"/></pattern>
    <pattern id="p-gravel" patternUnits="userSpaceOnUse" width="0.4" height="0.4"><rect width="0.4" height="0.4" fill="#dccaa2"/><circle cx="0.1" cy="0.12" r="0.025" fill="#b59e70"/><circle cx="0.3" cy="0.28" r="0.02" fill="#b59e70"/><circle cx="0.28" cy="0.06" r="0.015" fill="#9e8a60"/></pattern>
   </defs>
   ${content}${labels}
  </svg>
  ${hint&&html`<div className="hint"><span>${hint}</span>${tool==='wall'&&draft&&html`<button className="btn pri" onClick=${()=>setDraft(null)}>Terminar muro</button>`}${tool!=='select'&&html`<button className="btn" onClick=${()=>setTool('select')}>Cancelar</button>`}</div>`}
  ${hover&&html`<div className="coords">x ${fmt(hover[0])} · y ${fmt(hover[1])} m</div>`}
  ${items.length===0&&tool==='select'&&!readOnly&&!(ghost&&ghost.length)&&html`<div className="empty"><p><b>Terreno de ${fmt(lot.w)} × ${fmt(lot.d)} m listo.</b> Ajusta las medidas arriba y empieza con <b>Muro</b>, una superficie o un mueble.</p><div><button className="btn pri" onClick=${()=>setTool('wall')}>Dibujar muros</button><button className="btn" onClick=${onTemplates}>Usar una plantilla</button></div></div>`}
  <div className="zoom"><button className="btn ico" title="Acercar" onClick=${()=>zoomBy(1.25)}><${Ico} d=${IC.plus}/></button><button className="btn ico" title="Alejar" onClick=${()=>zoomBy(0.8)}><${Ico} d=${IC.minus}/></button><button className="btn ico" title="Encuadrar terreno" onClick=${()=>fit(size)}><${Ico} d=${IC.fit}/></button></div>
 </div>`;
}

/* ================= Vista 3D ================= */
let TEX={};
function canvasTex(kind){
 if(TEX[kind])return TEX[kind];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
 if(kind==='deck'){for(let i=0;i<8;i++){x.fillStyle=`hsl(30,44%,${46+((i*37)%12)}%)`;x.fillRect(0,i*32,256,32);x.fillStyle='rgba(60,35,15,.6)';x.fillRect(0,i*32+30,256,2);x.fillRect(((i*97)%200)+20,i*32,2,32);}}
 else{x.fillStyle=kind==='grass'?'#79ad55':'#cdb98d';x.fillRect(0,0,256,256);for(let i=0;i<2600;i++){const l=kind==='grass'?30+Math.random()*25:55+Math.random()*25;x.fillStyle=kind==='grass'?`hsla(${90+Math.random()*25},45%,${l}%,.55)`:`hsla(38,30%,${l}%,.6)`;x.fillRect(Math.random()*256,Math.random()*256,2,kind==='grass'?3:2);}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;TEX[kind]=t;return t;
}
function furn3D(f,M,real){
 const T=THREE,g=new T.Group(),{w,d,h}=f,c=FURN[f.kind].color;
 const B=(bw,bh,bd,x,y,z,col,o)=>{const m=new T.Mesh(new T.BoxGeometry(Math.max(0.01,bw),Math.max(0.01,bh),Math.max(0.01,bd)),M(col,o));m.position.set(x,y+bh/2,z);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
 switch(f.kind){
  case 'bed2':case 'bed1':{B(w,0.3,d,0,0,0,'#7a5a3e');B(w-0.06,0.22,d-0.12,0,0.3,0.03,'#f4f2ee');B(w,0.95,0.07,0,0,-d/2+0.035,'#6b4c33');const n=f.kind==='bed2'?2:1,pw=(w-0.15*(n+1))/n;for(let i=0;i<n;i++)B(pw,0.12,0.32,-w/2+0.15+pw/2+i*(pw+0.15),0.52,-d/2+0.3,'#ffffff');B(w-0.02,0.05,d*0.55,0,0.52,d*0.2,'#c9b79c');break;}
  case 'sofa3':case 'sofa1':{const st=0.42;B(w,st,d,0,0,0,c);B(w,Math.max(0.2,h-st),0.22,0,st,-d/2+0.11,c);for(const sx of[-1,1])B(0.18,0.22,d,sx*(w/2-0.09),st,0,c);B(Math.max(0.1,w-0.4),0.1,Math.max(0.1,d-0.28),0,st,0.08,'#a3a8b0');break;}
  case 'dining':case 'outtable':case 'desk':{B(w,0.04,d,0,h-0.04,0,c);for(const sx of[-1,1])for(const sz of[-1,1])B(0.06,h-0.04,0.06,sx*(w/2-0.06),0,sz*(d/2-0.06),'#4a4a48');
   if(f.kind==='desk'){B(0.45,0.45,0.45,0,0,d/2+0.32,'#333');break;}
   const n=Math.max(1,Math.floor(w/0.65));for(let i=0;i<n;i++){const x=-w/2+(i+0.5)*w/n;for(const sz of[-1,1]){const z=sz*(d/2+0.29);B(0.44,0.05,0.42,x,0.43,z,'#d8d8d4');B(0.44,0.45,0.04,x,0.48,z+sz*0.19,'#d8d8d4');for(const lx of[-0.19,0.19])for(const lz of[-0.17,0.17])B(0.03,0.43,0.03,x+lx,0,z+lz,'#555');}}break;}
  case 'kitchen':B(w,h-0.04,d,0,0,0,'#f2f2f0');B(w,0.04,d+0.02,0,h-0.04,0,'#3b3b3b');B(w,0.7,0.35,0,1.45,-d/2+0.175,'#f2f2f0');break;
  case 'fridge':B(w,h,d,0,0,0,c,{metalness:0.3,roughness:0.4});break;
  case 'bbq':B(w,h,d,0,0,0,c);B(w*0.55,0.03,d*0.6,-w*0.12,h,0,'#222');B(0.45,1.5,0.4,w/2-0.32,h,-d/2+0.25,'#7e7b74');break;
  case 'tree':case 'shrub':if(real){const r=rng(hashStr(f.id)),tr=f.kind==='tree'?h*0.38:0;if(tr){const t=new T.Mesh(new T.CylinderGeometry(0.1,0.18,tr+0.4,7),M('#5e4330'));t.position.y=(tr+0.4)/2;t.castShadow=true;g.add(t);}
   const n=f.kind==='tree'?6:3,ch=Math.max(0.3,h-tr),base=new T.Color(c).offsetHSL(0,0.05,-0.1);for(let i=0;i<n;i++){const col=base.clone().offsetHSL((r()-.5)*0.05,(r()-.5)*0.12,(r()-.5)*0.12);const b=new T.Mesh(new T.IcosahedronGeometry(0.5,1),M('#'+col.getHexString(),{flatShading:true,roughness:0.9}));const sc=0.55+r()*0.3;b.scale.set(w*sc,ch*sc*0.85,d*sc);b.position.set((r()-.5)*w*0.45,tr+ch*(0.32+r()*0.3),(r()-.5)*d*0.45);b.castShadow=b.receiveShadow=true;g.add(b);}break;}
  {const tr=f.kind==='tree'?h*0.35:0.02;if(f.kind==='tree'){const t=new T.Mesh(new T.CylinderGeometry(0.12,0.18,tr,8),M('#6b4a2f'));t.position.y=tr/2;t.castShadow=true;g.add(t);}const cr=new T.Mesh(new T.IcosahedronGeometry(0.5,1),M(c,{flatShading:true}));cr.scale.set(w,Math.max(0.3,h-tr),d);cr.position.y=tr+(h-tr)/2;cr.castShadow=cr.receiveShadow=true;g.add(cr);break;}
  case 'car':{B(w,h*0.42,d,0,0.22,0,c,{metalness:0.4,roughness:0.35});B(w*0.86,h*0.32,d*0.5,0,0.22+h*0.42,-d*0.04,'#2d3a46',{metalness:0.2,roughness:0.2});for(const sx of[-1,1])for(const sz of[-1,1]){const wh=new T.Mesh(new T.CylinderGeometry(0.32,0.32,0.22,16),M('#1e1e1e'));wh.rotation.z=Math.PI/2;wh.position.set(sx*(w/2-0.1),0.32,sz*(d/2-0.8));wh.castShadow=true;g.add(wh);}break;}
  case 'wc':{B(w*0.9,0.4,d*0.62,0,0,d*0.12,c);B(w,0.38,d*0.25,0,0.4,-d/2+d*0.125,c);B(w*0.95,0.03,d*0.66,0,0.4,d*0.12,'#ececea');break;}
  case 'vanity':{B(w,h-0.05,d,0,0,0,'#d9cfc0');B(w+0.02,0.05,d+0.02,0,h-0.05,0,c);B(Math.min(w*0.6,0.5),0.02,d*0.55,0,h,0.02,'#dfe6ea');B(w,0.7,0.02,0,h+0.35,-d/2+0.01,'#cfd9de',{metalness:0.6,roughness:0.05});break;}
  case 'shower':{B(w,0.05,d,0,0,0,c);const gm=M('#cfe6f0',{transparent:true,opacity:0.25,roughness:0.05});for(const sx of[-1,1]){const m=new T.Mesh(new T.BoxGeometry(0.02,1.9,d),gm);m.position.set(sx*w/2,1.0,0);g.add(m);}const fr=new T.Mesh(new T.BoxGeometry(w,1.9,0.02),gm);fr.position.set(0,1.0,d/2);g.add(fr);break;}
  case 'bathtub':{B(w,h,d,0,0,0,c);B(w-0.16,0.02,d-0.16,0,h,0,'#dfe6ea');break;}
  case 'hob':{B(w,h-0.04,d,0,0,0,'#f2f2f0');B(w,0.04,d,0,h-0.04,0,c,{roughness:0.2});break;}
  case 'sink':{B(w,h-0.04,d,0,0,0,'#f2f2f0');B(w,0.04,d+0.02,0,h-0.04,0,'#3b3b3b');B(w-0.14,0.02,d-0.18,0,h,0,'#c9d0d4',{metalness:0.6,roughness:0.25});break;}
  case 'washer':{B(w,h,d,0,0,0,c);const dr=new T.Mesh(new T.CylinderGeometry(Math.min(w,h)*0.3,Math.min(w,h)*0.3,0.03,24),M('#9fb0ba',{metalness:0.3,roughness:0.2}));dr.rotation.x=Math.PI/2;dr.position.set(0,h*0.45,d/2+0.01);g.add(dr);break;}
  case 'closet':{B(w,h,d,0,0,0,c);const n=Math.max(2,Math.round(w/0.6));for(let i=1;i<n;i++)B(0.01,h-0.1,0.01,-w/2+i*w/n,0.05,d/2+0.005,'#8d8170');break;}
  case 'tv':{B(w,h,d,0,0,0,c);B(Math.min(w*0.8,1.45),0.82,0.04,0,h+0.15,-d/2+0.1,'#151515',{roughness:0.25});break;}
  case 'stairs':{const n=Math.max(2,Math.round(h/0.18)),rd=d/n;for(let i=0;i<n;i++)B(w,(i+1)*h/n,rd,0,0,-d/2+rd*(i+0.5),c);break;}
  default:B(w,h,d,0,0,0,c);
 }
 return g;
}
/* Pisos: cada elemento tiene lv (0 = primer piso). La altura de cada piso sale de sus muros más 20 cm de losa. */
function levelBases(design){const H=[];for(const i of design.items)if(i.type==='wall'){const l=i.lv||0;H[l]=Math.max(H[l]||0,i.h);}const b=[0];for(let l=1;l<4;l++)b[l]=b[l-1]+(H[l-1]||2.4)+0.2;return b;}
function liftLevels(root,design,M,add){const lv=new Map();for(const i of design.items)if(i.lv)lv.set(i.id,i.lv);if(!lv.size)return;const b=levelBases(design);
 for(const o of root.children){const l=lv.get(o.userData&&o.userData.id);if(l)o.position.y+=b[l];}
 for(const z of design.items)if(z.lv&&z.type==='zone'&&z.kind==='floor'){const g=new THREE.Group();g.position.set(z.x,b[z.lv]-0.2,z.y);g.rotation.y=-z.rot*deg;root.add(g);add(new THREE.BoxGeometry(z.w+0.3,0.2,z.d+0.3),M('#e7e3da',{roughness:0.9}),0,0.1,0,g);}
}
const levelCount=d=>Math.max(1,Math.min(4,Math.max(d.levels||1,...d.items.map(i=>(i.lv||0)+1))));
function overview(s,L){const m=Math.max(L.w,L.d);s.camera.far=Math.max(s.farMin||0,m*12+200);s.camera.updateProjectionMatrix();const sd=s.design&&s.design.site&&s.design.site.context?s.design.site.street:null,dx=m*(s.real?0.42:0.55),dz=m*(s.real?0.78:0.9),y=m*(s.real?0.27:0.7);s.camera.position.set(...(sd==='top'?[dx,y,-dz]:sd==='left'?[-dz,y,dx]:sd==='right'?[dz,y,dx]:[dx,y,dz]));s.controls.target.set(0,0,0);s.controls.maxDistance=m*4;s.controls.update();}
function build3D(s,design,sel){
 const T=THREE,root=s.root;
 root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());});
 root.clear();(s.texs||[]).forEach(t=>t.dispose());s.texs=[];
 if(s.helper){s.scene.remove(s.helper);s.helper.geometry.dispose();s.helper.material.dispose();s.helper=null;}
 const dark=isDark();s.scene.background=new T.Color(dark?0x1a1a19:0xe9edf0);
 const L=design.lot;root.position.set(-L.w/2,0,-L.d/2);
 const key=L.w+'x'+L.d;if(s.lotKey!==key){s.lotKey=key;if(!s.walk)overview(s,L);const m=Math.max(L.w,L.d)*0.75+4,sc=s.sun.shadow.camera;sc.left=-m;sc.right=m;sc.top=m;sc.bottom=-m;sc.near=1;sc.far=m*6+80;sc.updateProjectionMatrix();s.sun.position.set(m*0.6,m*1.4+10,m*0.45);}
 const mats=new Map(),M=(c,o)=>{const k=c+(o?JSON.stringify(o):'');if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:0.85,metalness:0,...(o||{})}));return mats.get(k);};
 const SEL=CFG.accent;
 const add=(geo,mat,x,y,z,parent,shadow=true)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m;};
 const m=Math.max(L.w,L.d);
 add(new T.PlaneGeometry(m*6,m*6),M(dark?'#2a2c27':'#d6d9cc'),L.w/2,-0.02,L.d/2,root,false).rotation.x=-Math.PI/2;
 add(new T.PlaneGeometry(L.w,L.d),M(dark?'#3a3a33':'#e9e5d8'),L.w/2,0,L.d/2,root,false).rotation.x=-Math.PI/2;
 const bl=new T.LineLoop(new T.BufferGeometry().setFromPoints([new T.Vector3(0,0.03,0),new T.Vector3(L.w,0.03,0),new T.Vector3(L.w,0.03,L.d),new T.Vector3(0,0.03,L.d)]),new T.LineBasicMaterial({color:dark?0xecebe6:0x111111}));root.add(bl);
 const items=design.items;
 items.filter(i=>i.type==='zone').sort((a,b)=>(ZORDER[a.kind]-ZORDER[b.kind])||(b.w*b.d-a.w*a.d)).forEach((z,idx)=>{
  const g=new T.Group();g.position.set(z.x,0,z.y);g.rotation.y=-z.rot*deg;g.userData.id=z.id;root.add(g);const on=z.id===sel,eps=idx*0.002;
  if(z.kind==='pool'){add(new T.BoxGeometry(z.w+0.6,0.06,z.d+0.6),M(on?SEL:'#e3e1da'),0,0.03+eps,0,g);const wt=add(new T.BoxGeometry(Math.max(0.1,z.w),0.04,Math.max(0.1,z.d)),M('#2f95d0',{roughness:0.12,metalness:0.1}),0,0.065+eps,0,g,false);wt.receiveShadow=true;return;}
  const th=ZONES[z.kind].th;let mat;
  if(!on&&(z.kind==='deck'||z.kind==='grass'||z.kind==='gravel')){const t=canvasTex(z.kind).clone();t.needsUpdate=true;t.repeat.set(z.kind==='deck'?z.w/1.2:z.w/3,z.kind==='deck'?z.d/1.2:z.d/3);s.texs.push(t);mat=new T.MeshStandardMaterial({map:t,roughness:0.9});}
  else mat=M(on?SEL:ZONES[z.kind].c3);
  add(new T.BoxGeometry(Math.max(0.05,z.w),th,Math.max(0.05,z.d)),mat,0,th/2+eps,0,g,z.kind==='deck');
 });
 const ops=items.filter(i=>i.type==='door'||i.type==='window');
 for(const w of items.filter(i=>i.type==='wall')){
  const g=new T.Group();g.userData.id=w.id;root.add(g);
  const len=wallLen(w);if(len<0.01)continue;const ux=(w.x2-w.x1)/len,uy=(w.y2-w.y1)/len,ang=Math.atan2(uy,ux),wm=M(w.id===sel?SEL:'#f4f2ed');
  const mine=ops.filter(o=>o.wall===w.id).map(o=>({o,a:clamp(o.pos-o.w/2,0,len),b:clamp(o.pos+o.w/2,0,len)})).sort((p,q)=>p.a-q.a);
  const pieces=[];let cur=0;
  for(const p of mine){if(p.a>cur)pieces.push([cur,p.a,0,w.h]);const bot=p.o.type==='door'?0:clamp(p.o.sill,0,w.h),top=Math.min(w.h,bot+p.o.h);if(bot>0.001)pieces.push([p.a,p.b,0,bot]);if(top<w.h-0.001)pieces.push([p.a,p.b,top,w.h]);cur=Math.max(cur,p.b);}
  if(cur<len)pieces.push([cur,len,0,w.h]);
  for(const [a0,b0,y0,y1] of pieces){const a=a0===0?-w.t/2:a0,b=Math.abs(b0-len)<1e-6?len+w.t/2:b0,c=(a+b)/2;const mm=add(new T.BoxGeometry(Math.max(0.01,b-a),Math.max(0.01,y1-y0),w.t),wm,w.x1+ux*c,(y0+y1)/2,w.y1+uy*c,g);mm.rotation.y=-ang;}
  for(const {o,a,b} of mine){const og=new T.Group();og.userData.id=o.id;root.add(og);const c=(a+b)/2,cx=w.x1+ux*c,cz=w.y1+uy*c,ow=Math.max(0.05,b-a),on=o.id===sel;
   if(o.type==='door'){const dm=add(new T.BoxGeometry(ow-0.02,Math.min(o.h,w.h)-0.01,0.045),M(on?SEL:o.kind==='gate'?'#3a3c3f':o.kind==='slide'?'#a9d4ea':'#9b6b43'),cx,Math.min(o.h,w.h)/2,cz,og);dm.rotation.y=-ang;}
   else{const bot=o.sill,hh=Math.min(o.h,w.h-bot);const gl=add(new T.BoxGeometry(ow,Math.max(0.05,hh),0.03),new T.MeshStandardMaterial({color:on?SEL:'#a9d4ea',transparent:true,opacity:on?0.8:0.35,roughness:0.05}),cx,bot+hh/2,cz,og,false);gl.rotation.y=-ang;const sl=add(new T.BoxGeometry(ow+0.08,0.03,w.t+0.06),M('#d8d8d4'),cx,bot-0.015,cz,og);sl.rotation.y=-ang;}}
 }
 buildContext(root,design,M,add,false);
 for(const f of items.filter(i=>i.type==='furn')){const g=furn3D(f,M);g.position.set(f.x,0,f.y);g.rotation.y=-f.rot*deg;g.userData.id=f.id;root.add(g);}
 liftLevels(root,design,M,add);
 if(sel){const obj=root.children.find(o=>o.userData.id===sel);if(obj){root.updateMatrixWorld(true);const hb=new T.BoxHelper(obj,new T.Color(CFG.accent));s.scene.add(hb);s.helper=hb;}}
}

/* ================= Modo realista ================= */
const SEASON={summer:{rise:6.6,set:20.9,max:78,name:'Verano'},winter:{rise:7.8,set:17.9,max:33,name:'Invierno'}};
const fmtHour=h=>`${Math.floor(h)}:${String(Math.round((h%1)*60)).padStart(2,'0')}`;
const hashStr=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))%2147483647;return h||1;};
function rng(seed){let s=seed%2147483647;if(s<=0)s+=2147483646;return ()=>(s=s*16807%2147483647)/2147483647;}
const RT={};
function mkTex(key,tile,draw,linear){
 if(RT[key])return RT[key];const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');draw(x,512,rng(hashStr(key)));
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(!linear)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.repeat.set(1/tile,1/tile);RT[key]=t;return t;
}
const blades=(x,S,r,n,hue,l0,l1)=>{for(let i=0;i<n;i++){x.strokeStyle=`hsla(${hue[0]+r()*(hue[1]-hue[0])},45%,${l0+r()*(l1-l0)}%,.75)`;x.lineWidth=1+r();const px=r()*S,py=r()*S;x.beginPath();x.moveTo(px,py);x.lineTo(px+(r()-.5)*4,py-3-r()*7);x.stroke();}};
const dots=(x,S,r,n,f,rad)=>{for(let i=0;i<n;i++){x.fillStyle=f(r);x.beginPath();x.arc(r()*S,r()*S,rad[0]+r()*(rad[1]-rad[0]),0,7);x.fill();}};
const planks=(x,S,r,rows,hue,l0,l1,gap,gapC)=>{const rh=S/rows;for(let i=0;i<rows;i++){let px=0;const off=r()*S;while(px<S+off){const len=S*(0.35+r()*0.5);x.fillStyle=`hsl(${hue},${40+r()*10}%,${l0+r()*(l1-l0)}%)`;x.fillRect((px-off+S)%S-0.5,i*rh,len+1,rh);x.fillRect((px-off)-0.5,i*rh,len+1,rh);for(let g=0;g<14;g++){x.fillStyle=`rgba(40,22,8,${0.04+r()*0.08})`;x.fillRect(px-off,i*rh+r()*rh,len,1);}x.fillStyle=gapC;x.fillRect((px-off+len+S)%S,i*rh,2,rh);px+=len;}x.fillStyle=gapC;x.fillRect(0,i*rh+rh-gap,S,gap);}};
const TX={
 grass:()=>mkTex('grass',2.5,(x,S,r)=>{x.fillStyle='#55823a';x.fillRect(0,0,S,S);blades(x,S,r,16000,[78,110],20,46);}),
 dry:()=>mkTex('dry',4,(x,S,r)=>{x.fillStyle='#8d8a5f';x.fillRect(0,0,S,S);dots(x,S,r,900,r=>`hsla(32,25%,${45+r()*20}%,.5)`,[3,9]);blades(x,S,r,12000,[42,70],28,56);}),
 soil:()=>mkTex('soil',2,(x,S,r)=>{x.fillStyle='#a68d6a';x.fillRect(0,0,S,S);dots(x,S,r,9000,r=>`hsla(30,24%,${36+r()*32}%,.8)`,[0.6,2.4]);}),
 gravel:()=>mkTex('gravel',1,(x,S,r)=>{x.fillStyle='#c8b48a';x.fillRect(0,0,S,S);dots(x,S,r,7000,r=>`hsl(38,${18+r()*18}%,${45+r()*38}%)`,[1.2,3.6]);}),
 concrete:()=>mkTex('concrete',3,(x,S,r)=>{x.fillStyle='#bcbab3';x.fillRect(0,0,S,S);dots(x,S,r,22000,r=>`rgba(${r()<.5?60:255},${r()<.5?60:255},${r()<.5?60:255},.08)`,[0.4,1.2]);x.strokeStyle='#8f8c86';x.lineWidth=3;x.strokeRect(0,0,S,S);}),
 deck:()=>mkTex('deck',1.2,(x,S,r)=>planks(x,S,r,8,26,30,42,4,'#24180e')),
 wood:()=>mkTex('wood',2.4,(x,S,r)=>planks(x,S,r,12,32,46,62,1.5,'rgba(90,60,35,.7)')),
 porcelain:()=>mkTex('porcelain',1.2,(x,S,r)=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle=`hsl(40,12%,${87+r()*4}%)`;x.fillRect(i*S/2,j*S/2,S/2,S/2);}dots(x,S,r,4000,r=>`rgba(150,140,125,${r()*.12})`,[0.5,2]);x.fillStyle='#bdb7ab';for(let k=0;k<2;k++){x.fillRect(k*S/2,0,3,S);x.fillRect(0,k*S/2,S,3);}}),
 polished:()=>mkTex('polished',3,(x,S,r)=>{x.fillStyle='#a8a6a0';x.fillRect(0,0,S,S);for(let i=0;i<60;i++){const cx=r()*S,cy=r()*S,rr=30+r()*90,g=x.createRadialGradient(cx,cy,0,cx,cy,rr);g.addColorStop(0,`rgba(${r()<.5?70:230},${r()<.5?70:230},${r()<.5?70:230},.09)`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,S,S);}}),
 roof:()=>mkTex('roof',1,(x,S)=>{const rows=4,rh=S/rows;for(let i=0;i<rows;i++)for(let j=-1;j<4;j++){const px=j*128+(i%2?64:0),g=x.createLinearGradient(0,i*rh,0,i*rh+rh);g.addColorStop(0,'#9a9a9a');g.addColorStop(1,'#f0f0f0');x.fillStyle=g;x.fillRect(px,i*rh,126,rh-3);x.fillStyle='#6d6d6d';x.fillRect(px+126,i*rh,2,rh);}x.fillStyle='#5a5a5a';for(let i=1;i<=rows;i++)x.fillRect(0,i*rh-3,S,3);}),
 waterN:()=>mkTex('waterN',3,(x,S)=>{const img=x.createImageData(S,S),a=Math.PI*2/S,h=(i,j)=>Math.sin(a*i*3)+Math.sin(a*(j*4+i*2))+0.6*Math.sin(a*(i+j)*7)+0.4*Math.sin(a*(i*9-j*5));for(let j=0;j<S;j++)for(let i=0;i<S;i++){const dx=h(i+1,j)-h(i-1,j),dy=h(i,j+1)-h(i,j-1),nx=-dx*3,ny=-dy*3,l=Math.hypot(nx,ny,1),k=(j*S+i)*4;img.data[k]=(nx/l*.5+.5)*255;img.data[k+1]=(ny/l*.5+.5)*255;img.data[k+2]=(1/l*.5+.5)*255;img.data[k+3]=255;}x.putImageData(img,0,0);},true),
};
const V2=(p)=>new THREE.Vector2(p[0],-p[1]);
function flatShape(pts,holes){const s=new THREE.Shape(pts.map(V2));for(const h of holes||[])s.holes.push(new THREE.Path(h.map(V2)));return s;}
function colliders(design){const out=[],doors=design.items.filter(i=>i.type==='door');for(const w of design.items){if(w.type!=='wall'||w.lv)continue;const len=wallLen(w);if(len<0.01)continue;const ux=(w.x2-w.x1)/len,uy=(w.y2-w.y1)/len;const gaps=doors.filter(o=>o.wall===w.id).map(o=>[o.pos-o.w/2+0.05,o.pos+o.w/2-0.05]).sort((a,b)=>a[0]-b[0]);let cur=0;const push=(a,b)=>{if(b-a>0.01)out.push({x1:w.x1+ux*a,y1:w.y1+uy*a,x2:w.x1+ux*b,y2:w.y1+uy*b,r:w.t/2});};for(const [a,b] of gaps){push(cur,a);cur=Math.max(cur,b);}push(cur,len);}return out;}
function collide(p,cols,rad){for(let it=0;it<3;it++)for(const c of cols){const dx=c.x2-c.x1,dy=c.y2-c.y1,L2=dx*dx+dy*dy||1,t=clamp(((p[0]-c.x1)*dx+(p[1]-c.y1)*dy)/L2,0,1),qx=c.x1+t*dx,qy=c.y1+t*dy;let ex=p[0]-qx,ey=p[1]-qy;const d=Math.hypot(ex,ey),min=c.r+rad;if(d<min){if(d<1e-6){ex=-dy;ey=dx;}const l=Math.hypot(ex,ey)||1;p[0]=qx+ex/l*min;p[1]=qy+ey/l*min;}}return p;}
function groundAt(design,px,py){let g=0;if(!design)return g;for(const z of design.items){if(z.type!=='zone'||z.kind==='pool')continue;const [lx,ly]=rotPt(px-z.x,py-z.y,-z.rot*deg);if(Math.abs(lx)<=z.w/2&&Math.abs(ly)<=z.d/2)g=Math.max(g,ZONES[z.kind].th);}return g;}
function mountains(R,E,winter){
 const T=THREE,seg=260,pos=[],col=[],idx=[],r=rng(11),ph=Array.from({length:8},()=>r()*6.28);
 const base=new T.Color('#5d5a50'),mid=new T.Color('#857c6b'),snow=new T.Color('#f2f4f6');
 [[R,0.8,0],[R*1.3,1.5,1]].forEach(([rad,amp,ri])=>{const off=pos.length/3;for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),sn=Math.sin(a),e=Math.max(0,c*E[0]+sn*E[1]);
  const n=0.5+0.22*Math.sin(a*5+ph[ri])+0.14*Math.sin(a*13+ph[2+ri])+0.08*Math.sin(a*31+ph[4])+0.05*Math.sin(a*57+ph[5]);
  const hgt=rad*0.055*amp*n*(0.35+2*e*e);pos.push(c*rad,-3,sn*rad,c*rad,hgt,sn*rad);
  col.push(...base.toArray(),...((winter&&hgt>rad*0.05)||hgt>rad*0.11?snow:mid).toArray());if(i<seg){const k=off+i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 return new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
}
function envSetup(s,design){
 const T=THREE,st=design.style,L=design.lot,m=Math.max(L.w,L.d),R=Math.max(700,m*14);
 const key=[st.hour,st.season,st.north,st.mountains,R].join('|');if(s.envKey===key)return;s.envKey=key;
 const se=SEASON[st.season]||SEASON.summer,h=clamp(st.hour,se.rise+0.2,se.set-0.2),f=(h-se.rise)/(se.set-se.rise);
 const el=Math.max(0.035,Math.sin(Math.PI*f))*se.max*deg,az=(90-180*f)*deg,nr=st.north*deg,N=[Math.sin(nr),-Math.cos(nr)],E=[Math.cos(nr),Math.sin(nr)];
 const hx=Math.cos(az)*N[0]+Math.sin(az)*E[0],hz=Math.cos(az)*N[1]+Math.sin(az)*E[1],dir=new T.Vector3(hx*Math.cos(el),Math.sin(el),hz*Math.cos(el)).normalize();
 if(!s.sky){s.sky=new T.Sky();const u=s.sky.material.uniforms;u.turbidity.value=4;u.rayleigh.value=1.3;u.mieCoefficient.value=0.004;u.mieDirectionalG.value=0.8;s.scene.add(s.sky);}
 s.sky.scale.setScalar(R*2.4);s.sky.material.uniforms.sunPosition.value.copy(dir);s.farMin=R*3.2;s.camera.far=Math.max(s.camera.far,s.farMin);s.camera.updateProjectionMatrix();
 if(!s.pmrem)s.pmrem=new T.PMREMGenerator(s.renderer);
 const es=new T.Scene();s.scene.remove(s.sky);es.add(s.sky);const rt=s.pmrem.fromScene(es,0,0.1,R*3.2);es.remove(s.sky);s.scene.add(s.sky);
 if(s.envRT)s.envRT.dispose();s.envRT=rt;s.scene.environment=rt.texture;
 const t=clamp(el/(35*deg),0,1);s.sun.color.set('#ffae66').lerp(new T.Color('#fff5e4'),t);s.sun.intensity=1.1+1.7*t;s.sun.position.copy(dir).multiplyScalar(m*1.6+25);s.sun.target.position.set(0,0,0);
 s.hemi.intensity=0.08+0.1*t;s.renderer.toneMappingExposure=0.42+0.22*(1-t);
 s.scene.fog=new T.Fog(new T.Color('#c7d2da').lerp(new T.Color('#e6c4a0'),1-t),R*0.3,R*1.45);
 if(s.mtn){s.scene.remove(s.mtn);s.mtn.geometry.dispose();s.mtn.material.dispose();s.mtn=null;}
 if(st.mountains){s.mtn=mountains(R,E,st.season==='winter');s.scene.add(s.mtn);}
}
function disposeRoot(s){
 s.root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());});
 s.root.clear();(s.texs||[]).forEach(t=>t.dispose());s.texs=[];
 if(s.helper){s.scene.remove(s.helper);s.helper.geometry.dispose();s.helper.material.dispose();s.helper=null;}
}
function lotFrame(s,L){const key=L.w+'x'+L.d;if(s.lotKey===key)return;s.lotKey=key;if(!s.walk)overview(s,L);const m=Math.max(L.w,L.d)*0.75+4,sc=s.sun.shadow.camera;sc.left=-m;sc.right=m;sc.top=m;sc.bottom=-m;sc.near=1;sc.far=m*8+120;sc.updateProjectionMatrix();}
function addHelper(s,sel){if(!sel)return;const obj=s.root.children.find(o=>o.userData.id===sel);if(!obj)return;s.root.updateMatrixWorld(true);const hb=new THREE.BoxHelper(obj,new THREE.Color(CFG.accent));s.scene.add(hb);s.helper=hb;}

function houseBlock(root,add,M,cx,cz,w,d,h,rot,col,roofCol){
 const T=THREE,g=new T.Group();g.position.set(cx,0,cz);g.rotation.y=rot;root.add(g);
 add(new T.BoxGeometry(w,h,d),M(col,{roughness:0.9}),0,h/2,0,g);
 const rise=Math.min(w,d)*0.24,geo=new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-d/2-0.5,0),new T.Vector2(d/2+0.5,0),new T.Vector2(0,rise)]),{depth:w+1,bevelEnabled:false});geo.translate(0,0,-(w+1)/2);
 add(geo,M(roofCol,{roughness:0.8}),0,h,0,g).rotation.y=Math.PI/2;
 const wm=M('#2b3036',{roughness:0.2,metalness:0.4}),fl=Math.max(1,Math.round(h/2.7));
 for(let f=0;f<fl;f++){const y=1.5+f*2.7;for(let i=0,n=Math.max(1,Math.floor(w/3.2));i<n;i++){const x=-w/2+(i+0.5)*w/n;add(new T.BoxGeometry(1.3,1.2,0.06),wm,x,y,d/2+0.02,g,false);add(new T.BoxGeometry(1.3,1.2,0.06),wm,x,y,-d/2-0.02,g,false);}}
}
function buildContext(root,design,M,add,real){
 const site=design.site;if(!site||!site.context)return;
 const T=THREE,L=design.lot,side=site.street,P=sideMap(side,L),len=sideLen(side,L),alongX=side==='top'||side==='bottom',ext=Math.max(70,len*1.2),r=rng(hashStr(side+L.w+'x'+L.d));
 const band=(u0,u1,v0,v1,y0,h,mat,sh=false)=>{const a=P((u0+u1)/2,(v0+v1)/2);return add(new T.BoxGeometry(alongX?u1-u0:v1-v0,h,alongX?v1-v0:u1-u0),mat,a[0],y0+h/2,a[1],root,sh);};
 const walk=M('#cbc8c0',{roughness:0.95}),curb=M('#b2b0aa',{roughness:0.9}),asph=M('#3a3b3e',{roughness:0.97}),paint=M('#efeee6',{roughness:0.8});
 band(-ext,len+ext,0,2.5,0,0.12,walk);band(-ext,len+ext,2.5,2.7,0,0.16,curb);band(-ext,len+ext,2.7,9.7,0,0.02,asph);
 band(-ext,len+ext,9.7,9.9,0,0.16,curb);band(-ext,len+ext,9.9,12.4,0,0.12,walk);band(-ext,len+ext,12.4,12.6,0,2,M('#d8d1c2',{roughness:0.95}),true);
 for(let u=-ext;u<len+ext;u+=6)band(u,u+3,6.12,6.28,0.02,0.005,paint);
 const tree=(x,z,sz,h,id)=>{const g=furn3D({kind:'tree',id,w:sz,d:sz,h},M,real);g.position.set(x,0,z);root.add(g);};
 let k=0;for(let u=-ext+4;u<len+ext;u+=9){const a=P(u,1.25),b=P(u+4,11.15);tree(a[0],a[1],3.6+r()*1.2,5.5+r()*2,'calle'+(k++));tree(b[0],b[1],3.6+r()*1.2,5.5+r()*2,'calle'+(k++));}
 const pole=M('#5b5f63',{roughness:0.5,metalness:0.6});
 for(let u=-ext+12;u<len+ext;u+=28){const a=P(u,2.25),c=P(u,3.4);add(new T.CylinderGeometry(0.07,0.1,7,8),pole,a[0],3.5,a[1],root);add(new T.BoxGeometry(alongX?0.1:1.4,0.08,alongX?1.4:0.1),pole,(a[0]+c[0])/2,7,(a[1]+c[1])/2,root);add(new T.BoxGeometry(0.5,0.12,0.5),M('#e9e4cf',{emissive:'#33301f'}),c[0],6.92,c[1],root,false);}
 const cols=['#efe9dc','#e3dccd','#d6d0c4','#f2efe8','#cfc3ad'],roofs=['#3d3f42','#8f4632','#5a4636','#6b6f74'];
 for(let u=-ext+6;u<len+ext-10;u+=28+r()*8){const w=13+r()*6,d=10+r()*3,h=r()<0.5?2.7:5.4,a=P(u+w/2,24+r()*4);houseBlock(root,add,M,a[0],a[1],alongX?w:d,alongX?d:w,h,0,cols[Math.floor(r()*5)],roofs[Math.floor(r()*4)]);tree(...P(u+w+3,17),5,7,'op'+u);}
 for(const sd of ['top','bottom','left','right']){if(sd===side)continue;const Q=sideMap(sd,L),ln=sideLen(sd,L),ax=sd==='top'||sd==='bottom';
  for(let u=3;u<ln-6;u+=20+r()*10){const w=12+r()*5,d=9+r()*3,h=r()<0.4?5.4:2.7,a=Q(u+w/2,9+d/2+r()*3);houseBlock(root,add,M,a[0],a[1],ax?w:d,ax?d:w,h,0,cols[Math.floor(r()*5)],roofs[Math.floor(r()*4)]);}
  for(let u=-4;u<ln+4;u+=7+r()*5){const a=Q(u,2.5+r()*3);tree(a[0],a[1],3.5+r()*2.5,5+r()*3,'v'+sd+u.toFixed(1));}}
}
function walkStart(design){
 const L=design.lot,side=design.site.street,P=sideMap(side,L);let u=sideLen(side,L)/2,best=null;
 for(const o of design.items){if(o.type!=='door')continue;const w=design.items.find(i=>i.id===o.wall);if(!w)continue;const len=wallLen(w)||1,cx=w.x1+(w.x2-w.x1)/len*o.pos,cy=w.y1+(w.y2-w.y1)/len*o.pos;
  const on=side==='top'?Math.abs(cy)<0.6:side==='bottom'?Math.abs(cy-L.d)<0.6:side==='left'?Math.abs(cx)<0.6:Math.abs(cx-L.w)<0.6;if(!on)continue;const uu=side==='top'||side==='bottom'?cx:cy;if(!best||o.kind!=='gate')best={u:uu,kind:o.kind};}
 if(best)u=best.u;const p=P(u,1.4),yaw={top:Math.PI,bottom:0,left:-Math.PI/2,right:Math.PI/2}[side];return {p,yaw};
}

function buildReal(s,design,sel,hideRoof){
 const T=THREE,root=s.root,st=design.style,L=design.lot,m=Math.max(L.w,L.d),SEL=CFG.accent;
 disposeRoot(s);root.position.set(-L.w/2,0,-L.d/2);envSetup(s,design);lotFrame(s,L);
 const mats=new Map(),M=(c,o)=>{const k=c+(o?JSON.stringify(o):'');if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:0.85,metalness:0,envMapIntensity:0.45,...(o||{})}));return mats.get(k);};
 const TM=(k,rough)=>{const key='tex:'+k;if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({map:TX[k](),roughness:rough,envMapIntensity:0.45}));return mats.get(key);};
 const add=(geo,mat,x,y,z,parent,shadow=true)=>{const mm=new T.Mesh(geo,mat);mm.position.set(x,y,z);mm.castShadow=shadow;mm.receiveShadow=true;parent.add(mm);return mm;};
 const items=design.items,pools=items.filter(i=>i.type==='zone'&&i.kind==='pool');
 const inside=(c,x0,y0,x1,y1)=>c.every(p=>p[0]>x0+0.01&&p[0]<x1-0.01&&p[1]>y0+0.01&&p[1]<y1-0.01);
 const big=m*40,og=new T.ShapeGeometry(flatShape([[-big,-big],[big,-big],[big,big],[-big,big]],[[[0,0],[L.w,0],[L.w,L.d],[0,L.d]]]));og.rotateX(-Math.PI/2);add(og,TM('dry',1),0,0,0,root,false);
 const lg=new T.ShapeGeometry(flatShape([[0,0],[L.w,0],[L.w,L.d],[0,L.d]],pools.map(rectCorners).filter(c=>inside(c,0,0,L.w,L.d))));lg.rotateX(-Math.PI/2);add(lg,TM('soil',1),0,0,0,root,false);
 const floorTex={wood:['wood',0.55],porcelain:['porcelain',0.32],polished:['polished',0.45]}[st.floor]||['wood',0.55];
 const ZM={grass:['grass',0.95],gravel:['gravel',1],concrete:['concrete',0.9],deck:['deck',0.75],floor:floorTex};
 items.filter(i=>i.type==='zone').sort((a,b)=>(ZORDER[a.kind]-ZORDER[b.kind])||(b.w*b.d-a.w*a.d)).forEach((z,idx)=>{
  const g=new T.Group();g.position.set(z.x,0,z.y);g.rotation.y=-z.rot*deg;g.userData.id=z.id;root.add(g);const on=z.id===sel,eps=idx*0.0015;
  if(z.kind==='pool'){const D=clamp(z.depth||1.5,0.3,4),hw=z.w/2,hd=z.d/2,tile=M(on?SEL:'#b9e2ef',{roughness:0.35}),cp=M('#e6e1d6',{roughness:0.8});
   add(new T.BoxGeometry(z.w,0.1,z.d),tile,0,-D-0.05,0,g,false);
   for(const sg of[-1,1]){add(new T.BoxGeometry(z.w,D,0.12),tile,0,-D/2,sg*(hd-0.06),g,false);add(new T.BoxGeometry(0.12,D,z.d),tile,sg*(hw-0.06),-D/2,0,g,false);
    add(new T.BoxGeometry(z.w+0.7,0.05,0.35),cp,0,0.025,sg*(hd+0.175),g);add(new T.BoxGeometry(0.35,0.05,z.d),cp,sg*(hw+0.175),0.025,0,g);}
   const wg=new T.ShapeGeometry(flatShape([[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]]));wg.rotateX(-Math.PI/2);
   const wm=new T.MeshStandardMaterial({color:'#1d86c0',roughness:0.04,metalness:0.05,transparent:true,opacity:0.8,normalMap:TX.waterN(),normalScale:new T.Vector2(0.35,0.35),envMapIntensity:1.4});
   add(wg,wm,0,-0.12,0,g,false);return;}
  const holes=pools.filter(p=>p.id!==z.id).map(p=>rectCorners(p).map(([px,py])=>rotPt(px-z.x,py-z.y,-z.rot*deg))).filter(c=>inside(c,-z.w/2,-z.d/2,z.w/2,z.d/2));
  const th=ZONES[z.kind].th,geo=new T.ExtrudeGeometry(flatShape([[-z.w/2,-z.d/2],[z.w/2,-z.d/2],[z.w/2,z.d/2],[-z.w/2,z.d/2]],holes),{depth:th,bevelEnabled:false});geo.rotateX(-Math.PI/2);
  const fm=z.kind==='floor'&&z.mat?({wood:['wood',0.55],porcelain:['porcelain',0.32],polished:['polished',0.45]})[z.mat]:null,[tk,rough]=fm||ZM[z.kind];add(geo,on?M(SEL):TM(tk,rough),0,eps,0,g,z.kind==='deck');
 });
 const ops=items.filter(i=>i.type==='door'||i.type==='window'),walls=items.filter(i=>i.type==='wall');
 const glass=new T.MeshStandardMaterial({color:'#a9cde0',roughness:0.03,metalness:0.25,transparent:true,opacity:0.25,envMapIntensity:2.2,depthWrite:false});mats.set('glass',glass);
 for(const w of walls){
  const g=new T.Group();g.userData.id=w.id;root.add(g);const len=wallLen(w);if(len<0.01)continue;
  const ux=(w.x2-w.x1)/len,uy=(w.y2-w.y1)/len,ang=Math.atan2(uy,ux),wm=M(w.id===sel?SEL:st.facade,{roughness:0.92});
  const mine=ops.filter(o=>o.wall===w.id).map(o=>({o,a:clamp(o.pos-o.w/2,0,len),b:clamp(o.pos+o.w/2,0,len)})).sort((p,q)=>p.a-q.a);
  const pieces=[];let cur=0;
  for(const p of mine){if(p.a>cur)pieces.push([cur,p.a,0,w.h]);const bot=p.o.type==='door'?0:clamp(p.o.sill,0,w.h),top=Math.min(w.h,bot+p.o.h);if(bot>0.001)pieces.push([p.a,p.b,0,bot]);if(top<w.h-0.001)pieces.push([p.a,p.b,top,w.h]);cur=Math.max(cur,p.b);}
  if(cur<len)pieces.push([cur,len,0,w.h]);
  for(const [a0,b0,y0,y1] of pieces){const a=a0===0?-w.t/2:a0,b=Math.abs(b0-len)<1e-6?len+w.t/2:b0,c=(a+b)/2;add(new T.BoxGeometry(Math.max(0.01,b-a),Math.max(0.01,y1-y0),w.t),wm,w.x1+ux*c,(y0+y1)/2,w.y1+uy*c,g).rotation.y=-ang;}
  for(const {o,a,b} of mine){
   const og=new T.Group();og.userData.id=o.id;root.add(og);const c=(a+b)/2,cx=w.x1+ux*c,cz=w.y1+uy*c,ow=Math.max(0.1,b-a),on=o.id===sel;
   const P=(gw,gh,gd,along,y,mat,parent=og,sh=true)=>{const mm=add(new T.BoxGeometry(gw,gh,gd),mat,cx+ux*along,y,cz+uy*along,parent,sh);mm.rotation.y=-ang;return mm;};
   if(o.type==='door'&&o.kind==='slide'){const oh=Math.min(o.h,w.h),fr=M(on?SEL:'#2c2f33',{roughness:0.45,metalness:0.5}),pw=ow/2+0.04;P(ow,0.05,0.12,0,oh-0.025,fr);P(ow,0.03,0.12,0,0.015,fr);
    const panel=(al,off)=>{const nx=-uy*off,nz=ux*off,Q=(gw,gh,gd,a2,y,mat,sh=true)=>{const mm=add(new T.BoxGeometry(gw,gh,gd),mat,cx+ux*(al+a2)+nx,y,cz+uy*(al+a2)+nz,og,sh);mm.rotation.y=-ang;};Q(pw,0.05,0.05,0,oh-0.08,fr);Q(pw,0.05,0.05,0,0.06,fr);Q(0.05,oh-0.1,0.05,-pw/2+0.025,oh/2,fr);Q(0.05,oh-0.1,0.05,pw/2-0.025,oh/2,fr);Q(pw-0.06,oh-0.16,0.012,0,oh/2,glass,false);};
    panel(-ow/4,-0.035);panel(-ow/4+0.05,0.035);}
   else if(o.type==='door'&&o.kind==='gate'){const gh=Math.min(o.h,w.h,1.9),gm=M(on?SEL:'#2b2d30',{roughness:0.5,metalness:0.6}),off=(o.flip?-1:1)*(w.t/2+0.06),side=o.pos-ow*1.5>0?-1:1,al=side*ow,nx=-uy*off,nz=ux*off;
    const Q=(gw,gh2,a2,y)=>{const mm=add(new T.BoxGeometry(gw,gh2,0.05),gm,cx+ux*(al+a2)+nx,y,cz+uy*(al+a2)+nz,og);mm.rotation.y=-ang;};Q(ow,0.06,0,0.1);Q(ow,0.06,0,gh-0.03);for(let x=-ow/2+0.05;x<=ow/2-0.04;x+=0.12)Q(0.035,gh-0.1,x,gh/2+0.02);}
   else if(o.type==='door'){const oh=Math.min(o.h,w.h),fm=M('#ebe8e1',{roughness:0.6});P(0.05,oh,w.t+0.02,-ow/2+0.025,oh/2,fm);P(0.05,oh,w.t+0.02,ow/2-0.025,oh/2,fm);P(ow,0.05,w.t+0.02,0,oh-0.025,fm);
    const dir=o.flip?-1:1,hx=o.hinge?ow/2-0.05:-ow/2+0.05,lw=ow-0.1,piv=new T.Group();piv.position.set(cx+ux*hx-uy*dir*w.t/2,0,cz+uy*hx+ux*dir*w.t/2);piv.rotation.y=-ang;og.add(piv);
    add(new T.BoxGeometry(0.04,oh-0.06,lw),M(on?SEL:'#7d5232',{roughness:0.55}),0,(oh-0.06)/2,dir*lw/2,piv);add(new T.BoxGeometry(0.14,0.025,0.025),M('#cfcfcf',{metalness:0.85,roughness:0.25}),0,1.0,dir*(lw-0.08),piv);}
   else{const bot=clamp(o.sill,0,w.h-0.1),hh=Math.max(0.1,Math.min(o.h,w.h-bot)),fr=M(on?SEL:'#2c2f33',{roughness:0.45,metalness:0.5});
    P(ow,0.05,0.08,0,bot+0.025,fr);P(ow,0.05,0.08,0,bot+hh-0.025,fr);P(0.05,hh,0.08,-ow/2+0.025,bot+hh/2,fr);P(0.05,hh,0.08,ow/2-0.025,bot+hh/2,fr);if(ow>1.3)P(0.04,hh,0.07,0,bot+hh/2,fr);
    P(ow-0.08,hh-0.08,0.012,0,bot+hh/2,glass,og,false);P(ow+0.1,0.03,w.t+0.08,0,bot-0.015,M('#d8d4cc'));}
  }
 }
 if(!hideRoof&&st.roof!=='none'){const floors=items.filter(i=>i.type==='zone'&&i.kind==='floor').filter(z=>!items.some(u=>u.type==='zone'&&u.kind==='floor'&&(u.lv||0)===(z.lv||0)+1&&Math.abs(u.x-z.x)<(u.w+z.w)/2-0.3&&Math.abs(u.y-z.y)<(u.d+z.d)/2-0.3));
  for(const z of floors){const hs=walls.filter(w=>{if((w.lv||0)!==(z.lv||0))return false;const [lx,ly]=rotPt((w.x1+w.x2)/2-z.x,(w.y1+w.y2)/2-z.y,-z.rot*deg);return Math.abs(lx)<=z.w/2+0.3&&Math.abs(ly)<=z.d/2+0.3;}).map(w=>w.h),H=hs.length?Math.max(...hs):2.4;const g=new T.Group();g.position.set(z.x,H,z.y);g.rotation.y=-z.rot*deg;g.userData.id=z.id;root.add(g);
   add(new T.BoxGeometry(z.w,0.04,z.d),M('#f6f5f2',{roughness:0.95}),0,-0.02,0,g);
   if(st.roof==='flat'){add(new T.BoxGeometry(z.w+0.6,0.22,z.d+0.6),M(st.roofColor,{roughness:0.9}),0,0.11,0,g);add(new T.BoxGeometry(z.w+0.6,0.04,z.d+0.6),M('#e4e1da'),0,0.24,0,g);continue;}
   const inner=new T.Group();g.add(inner);let Lx=z.w,Sz=z.d;if(z.d>z.w){inner.rotation.y=Math.PI/2;Lx=z.d;Sz=z.w;}
   const ov=0.5,p=22*deg,half=Sz/2+ov,rise=(Sz/2)*Math.tan(p),sl=half/Math.cos(p),tex=TX.roof().clone();tex.needsUpdate=true;tex.repeat.set(Lx+2*ov,sl/0.9);s.texs.push(tex);
   const rm=new T.MeshStandardMaterial({map:tex,color:st.roofColor,roughness:0.75,envMapIntensity:0.45});mats.set('roof'+z.id,rm);
   for(const sg of[-1,1])add(new T.BoxGeometry(Lx+2*ov,0.07,sl),rm,0,rise-half*Math.tan(p)/2+0.04,sg*half/2,inner).rotation.x=sg*p;
   const tg=new T.ShapeGeometry(new T.Shape([new T.Vector2(-Sz/2,0),new T.Vector2(Sz/2,0),new T.Vector2(0,rise)]));
   for(const sx of[-1,1])add(sx<0?tg:tg.clone(),M(st.facade,{roughness:0.92,side:T.DoubleSide}),sx*(Lx/2),0,0,inner).rotation.y=Math.PI/2;}}
 buildContext(root,design,M,add,true);
 for(const f of items.filter(i=>i.type==='furn')){const g=furn3D(f,M,true);g.position.set(f.x,0,f.y);g.rotation.y=-f.rot*deg;g.userData.id=f.id;root.add(g);}
 liftLevels(root,design,M,add);
 addHelper(s,sel);
}

function View3D({design,sel,setSel,mode,shots,setShots,flash}){
 const real=mode==='real';
 const wrap=useRef(),S=useRef(null),joyRef=useRef(),jp=useRef(null);
 const [walk,setWalk]=useState(false),[err,setErr]=useState(''),[hideRoof,setHideRoof]=useState(false),[knob,setKnob]=useState([0,0]),[openShot,setOpenShot]=useState(null),[busy,setBusy]=useState(false);
 const selRef=useRef(setSel);selRef.current=setSel;
 useEffect(()=>{
  const el=wrap.current,T=THREE;let renderer;
  try{renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:real});}catch(e){setErr('Tu navegador no pudo iniciar la vista 3D (WebGL).');return;}
  renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputEncoding=T.sRGBEncoding;
  if(real){renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=0.65;}
  el.appendChild(renderer.domElement);const cv=renderer.domElement;cv.style.touchAction='none';
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(real?55:50,1,0.1,2000),controls=new T.OrbitControls(camera,cv);
  controls.enableDamping=true;controls.dampingFactor=0.08;controls.maxPolarAngle=Math.PI*0.49;controls.minDistance=2;controls.screenSpacePanning=false;
  const hemi=new T.HemisphereLight(0xffffff,0x8a8a80,real?0.25:0.75);scene.add(hemi);
  const sun=new T.DirectionalLight(0xfff6e8,0.95);sun.castShadow=true;const ms=real&&!coarse?4096:2048;sun.shadow.mapSize.set(ms,ms);sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.02;scene.add(sun);scene.add(sun.target);
  const root=new T.Group();scene.add(root);
  const s={real,renderer,scene,camera,controls,sun,hemi,root,keys:{},joy:{x:0,y:0},walk:false,yaw:0,pitch:0,lotKey:'',last:performance.now(),cols:[],texs:[]};S.current=s;
  const ro=new ResizeObserver(()=>{const r=el.getBoundingClientRect();renderer.setSize(Math.max(1,r.width),Math.max(1,r.height));camera.aspect=Math.max(1,r.width)/Math.max(1,r.height);camera.updateProjectionMatrix();});ro.observe(el);
  const ray=new T.Raycaster(),v2=new T.Vector2();let down=null;
  const pd=e=>{if(!down)down={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:s.yaw,pitch:s.pitch};};
  const pm=e=>{if(s.walk&&down&&down.id===e.pointerId){s.yaw=down.yaw-(e.clientX-down.x)*0.005;s.pitch=clamp(down.pitch-(e.clientY-down.y)*0.004,-1.2,1.2);}};
  const pu=e=>{if(!down||down.id!==e.pointerId)return;if(!s.walk&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<5){const r=cv.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(v2,camera);let id=null;for(const h of ray.intersectObjects(root.children,true)){let o=h.object;while(o&&!o.userData.id)o=o.parent;if(o){id=o.userData.id;break;}}selRef.current(id);}down=null;};
  cv.addEventListener('pointerdown',pd);cv.addEventListener('pointermove',pm);addEventListener('pointerup',pu);addEventListener('pointercancel',pu);
  const kd=e=>{if(!s.walk)return;const t=(e.target.tagName||'').toLowerCase();if(t==='input'||t==='textarea'||t==='select')return;const k=e.key.toLowerCase();s.keys[k]=true;if(k.startsWith('arrow')||k===' ')e.preventDefault();};
  const ku=e=>{s.keys[e.key.toLowerCase()]=false;};addEventListener('keydown',kd);addEventListener('keyup',ku);
  let raf=0;const loop=t=>{raf=requestAnimationFrame(loop);const dt=Math.min(0.05,(t-s.last)/1000);s.last=t;
   if(RT.waterN&&real){RT.waterN.offset.x+=dt*0.025;RT.waterN.offset.y+=dt*0.015;}
   if(s.walk&&s.lot){const k=s.keys,j=s.joy,L=s.lot;const f=(k.w||k.arrowup?1:0)-(k.s||k.arrowdown?1:0)-j.y,r=(k.d?1:0)-(k.a?1:0)+j.x;if(k.arrowleft||k.q)s.yaw+=1.6*dt;if(k.arrowright||k.e)s.yaw-=1.6*dt;
    const v=(k.shift?5:2.4)*dt,p=[camera.position.x+L.w/2,camera.position.z+L.d/2];p[0]+=(-Math.sin(s.yaw)*f+Math.cos(s.yaw)*r)*v;p[1]+=(-Math.cos(s.yaw)*f-Math.sin(s.yaw)*r)*v;
    collide(p,s.cols,0.25);camera.position.x=p[0]-L.w/2;camera.position.z=p[1]-L.d/2;const gy=1.65+groundAt(s.design,p[0],p[1]);camera.position.y+=(gy-camera.position.y)*Math.min(1,dt*10);camera.rotation.set(s.pitch,s.yaw,0,'YXZ');}
   else controls.update();
   renderer.render(scene,camera);};raf=requestAnimationFrame(loop);
  return ()=>{cancelAnimationFrame(raf);ro.disconnect();cv.removeEventListener('pointerdown',pd);cv.removeEventListener('pointermove',pm);removeEventListener('pointerup',pu);removeEventListener('pointercancel',pu);removeEventListener('keydown',kd);removeEventListener('keyup',ku);controls.dispose();disposeRoot(s);if(s.envRT)s.envRT.dispose();if(s.pmrem)s.pmrem.dispose();if(s.sky){s.sky.geometry.dispose();s.sky.material.dispose();}if(s.mtn){s.mtn.geometry.dispose();s.mtn.material.dispose();}renderer.dispose();if(cv.parentNode)cv.parentNode.removeChild(cv);S.current=null;};
 },[]);
 useEffect(()=>{const s=S.current;if(!s)return;s.design=design;s.lot=design.lot;s.cols=colliders(design);if(real)buildReal(s,design,walk?null:sel,hideRoof&&!walk);else build3D(s,design,walk?null:sel);},[design,sel,hideRoof,walk]);
 useEffect(()=>{const s=S.current;if(!s)return;s.walk=walk;s.controls.enabled=!walk;s.keys={};s.joy={x:0,y:0};const L=design.lot;
  if(walk){const ws=walkStart(design);s.camera.position.set(ws.p[0]-L.w/2,1.75,ws.p[1]-L.d/2);s.yaw=ws.yaw;s.pitch=-0.05;}else{s.camera.rotation.order='XYZ';overview(s,L);}},[walk]);
 const jset=e=>{const r=joyRef.current.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}setKnob([x,y]);if(S.current)S.current.joy={x,y};};
 const jend=()=>{jp.current=null;setKnob([0,0]);if(S.current)S.current.joy={x:0,y:0};};
 const capture=async()=>{const s=S.current;if(!s||busy)return;setBusy(true);const {renderer,scene,camera}=s,cv=renderer.domElement,w=cv.clientWidth,h=cv.clientHeight,pr=renderer.getPixelRatio(),k=Math.max(1,Math.min(3000/w,coarse?2:3));
  if(s.helper)s.helper.visible=false;renderer.setPixelRatio(k);renderer.setSize(w,h,false);renderer.render(scene,camera);
  const blob=await new Promise(r=>{try{cv.toBlob(r,'image/jpeg',0.92);}catch(e){r(null);}});renderer.setPixelRatio(pr);renderer.setSize(w,h,false);if(s.helper)s.helper.visible=true;setBusy(false);
  if(!blob){flash('No se pudo capturar la imagen');return;}
  const base=(design.name||'casa').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-+|-+$/g,'').toLowerCase()||'casa';
  const st=design.style,shot={id:uid(),url:URL.createObjectURL(blob),blob,name:`${base}-${fmtHour(st.hour).replace(':','h')}-${shots.length+1}.jpg`,note:`${SEASON[st.season].name}, ${fmtHour(st.hour)} h`};
  setShots(a=>[shot,...a]);setOpenShot(shot.id);};
 const cur=shots.find(x=>x.id===openShot);
 const saveShot=async sh=>{const r=await saveFile(sh.name,sh.blob,'image/jpeg');flash(r==='saved'?'Imagen guardada':r==='declined'?'Descarga cancelada':'Mantén presionada la imagen (o clic derecho) para guardarla');};
 const delShot=id=>{setShots(a=>{const x=a.find(i=>i.id===id);if(x)URL.revokeObjectURL(x.url);return a.filter(i=>i.id!==id);});setOpenShot(null);};
 const hasFloor=design.items.some(i=>i.type==='zone'&&i.kind==='floor');
 const tip=walk?'Modo espectador a 1,65 m: mueve el círculo (o W A S D) para caminar, arrastra la pantalla para mirar. Los muros no se atraviesan; las puertas sí.'
  :real?(hasFloor?'Arrastra para girar · dos dedos para desplazar · pellizca para zoom. Cambia hora, estación y materiales en el panel Ambiente.':'Tip: dibuja una superficie «Piso interior» bajo la casa para que se genere el techo y el cielo raso.')
  :'Arrastra para girar · clic derecho o dos dedos para desplazar · rueda o pellizco para zoom · toca un elemento para editarlo';
 return html`<div className="v3" ref=${wrap}>
  ${err&&html`<p className="fallback">${err}</p>`}
  <div className="hint"><span>${tip}</span>
   <button className=${'btn'+(walk?' pri':'')} aria-label=${walk?'Salir del modo espectador':'Modo espectador'} onClick=${()=>setWalk(v=>!v)}><${Ico} d=${IC.walk}/><span className="t">${walk?'Salir':'Modo espectador'}</span></button>
   ${real&&html`<button className="btn" aria-label="Capturar imagen" disabled=${busy} onClick=${capture}><${Ico} d=${IC.cam}/><span className="t">${busy?'Capturando…':'Capturar imagen'}</span></button>`}
   ${real&&shots.length>0&&html`<button className="btn" onClick=${()=>setOpenShot(shots[0].id)}>Galería (${shots.length})</button>`}
   ${real&&!walk&&hasFloor&&design.style.roof!=='none'&&html`<button className="btn" onClick=${()=>setHideRoof(v=>!v)}>${hideRoof?'Mostrar techo':'Ver sin techo'}</button>`}
   ${!walk&&html`<button className="btn" aria-label="Vista general" onClick=${()=>S.current&&overview(S.current,design.lot)}><${Ico} d=${IC.fit}/><span className="t">Vista general</span></button>`}
  </div>
  ${walk&&html`<div className="joy" ref=${joyRef} onPointerDown=${e=>{e.preventDefault();jp.current=e.pointerId;try{joyRef.current.setPointerCapture(e.pointerId);}catch(_){}jset(e);}} onPointerMove=${e=>{if(jp.current===e.pointerId)jset(e);}} onPointerUp=${jend} onPointerCancel=${jend}><i style=${{transform:`translate(${knob[0]*38}px,${knob[1]*38}px)`}}></i></div>`}
  ${cur&&html`<div className="modal" onPointerDown=${e=>{if(e.target===e.currentTarget)setOpenShot(null);}}><div className="card wide" role="dialog" aria-label="Imagen capturada">
   <h2>Imagen de tu casa</h2>
   <img className="shot" src=${cur.url} alt="Render 3D simulado del diseño"/>
   <p>Render 3D simulado de tu diseño · ${cur.note}. Si el botón no descarga, mantén presionada la imagen para guardarla.</p>
   <div className="row"><button className="btn pri" onClick=${()=>saveShot(cur)}><${Ico} d=${IC.dl}/>Guardar imagen</button><button className="btn del" onClick=${()=>delShot(cur.id)}>Eliminar</button><button className="btn" onClick=${()=>setOpenShot(null)}>Cerrar</button></div>
   ${shots.length>1&&html`<div className="thumbs">${shots.map(sh=>html`<button key=${sh.id} className=${sh.id===openShot?'on':''} onClick=${()=>setOpenShot(sh.id)}><img src=${sh.url} alt=${sh.note}/></button>`)}</div>`}
  </div></div>`}
 </div>`;
}

function Ambiente({style,setStyle,site,setSite,narrow}){
 const se=SEASON[style.season]||SEASON.summer,hr=clamp(style.hour,se.rise,se.set);
 const FAC=[['#efebe3','Blanco tiza'],['#ddd5c4','Arena'],['#b8b3a8','Gris piedra'],['#7b7f84','Grafito'],['#c79f7a','Terracota clara'],['#2f3133','Negro']];
 const ROOFC=[['#3d3f42','Gris oscuro'],['#9a4a32','Teja'],['#8d9399','Zinc'],['#5a4636','Café']];
 const Sw=(list,key)=>html`<div className="swatches">${list.map(([c,n])=>html`<button key=${c} title=${n} aria-label=${n} className=${style[key]===c?'on':''} style=${{background:c}} onClick=${()=>setStyle({[key]:c})}></button>`)}<label title="Otro color" className="cpick"><input type="color" value=${style[key]} onChange=${e=>setStyle({[key]:e.target.value})}/></label></div>`;
 const body=html`<div>
  <label className="fld full"><span>Hora del día · <b>${fmtHour(hr)} h</b></span><input className="range" type="range" min=${se.rise} max=${se.set} step="0.25" value=${hr} onChange=${e=>setStyle({hour:+e.target.value})}/></label>
  <div className="seg sm">${Object.entries(SEASON).map(([k,v])=>html`<button key=${k} className=${style.season===k?'on':''} onClick=${()=>setStyle({season:k,hour:clamp(style.hour,SEASON[k].rise,SEASON[k].set)})}>${v.name}</button>`)}</div>
  <div className="fgrid" style=${{marginTop:'10px'}}><${NumField} label="Norte del plano" unit="°" value=${style.north} onChange=${v=>setStyle({north:((v%360)+360)%360})}/>
   <label className="chk" style=${{alignSelf:'end'}}><input type="checkbox" checked=${style.mountains} onChange=${e=>setStyle({mountains:e.target.checked})}/>Cordillera de fondo</label></div>
  <p className="note">0° = el norte apunta hacia arriba del plano. Define desde dónde llega el sol.</p>
  <h3>Entorno</h3>
  <label className="chk"><input type="checkbox" checked=${site.context} onChange=${e=>setSite({context:e.target.checked})}/>Calle, vereda, árboles y casas vecinas</label>
  ${site.context&&html`<label className="fld full"><span>La calle está en el lado</span><div className="inp"><select value=${site.street} onChange=${e=>setSite({street:e.target.value})}><option value="top">Superior del plano</option><option value="bottom">Inferior del plano</option><option value="left">Izquierdo del plano</option><option value="right">Derecho del plano</option></select></div></label>`}
  <h3>Fachada</h3>${Sw(FAC,'facade')}
  <h3>Techo</h3>
  <div className="inp"><select value=${style.roof} onChange=${e=>setStyle({roof:e.target.value})}><option value="gable">Dos aguas</option><option value="flat">Losa plana</option><option value="none">Sin techo</option></select></div>
  ${style.roof!=='none'&&Sw(ROOFC,'roofColor')}
  <h3>Piso interior</h3>
  <div className="inp"><select value=${style.floor} onChange=${e=>setStyle({floor:e.target.value})}><option value="wood">Madera</option><option value="porcelain">Porcelanato</option><option value="polished">Cemento pulido</option></select></div>
  <p className="note">El techo y el cielo raso se generan sobre cada superficie «Piso interior», a la altura del muro más alto. Las imágenes son una simulación 3D, no fotos.</p>
 </div>`;
 return narrow?html`<details className="sum" open><summary>Ambiente ▾</summary>${body}</details>`:html`<div><div className="ph"><h2>Ambiente</h2></div>${body}</div>`;
}

/* ================= Panel de propiedades ================= */
function Props({design,sel,apply,remove,duplicate,rotate,snap,setSnap,defs,setDefs,narrow,view}){
 const it=design.items.find(i=>i.id===sel);
 const up=patch=>apply(d=>({...d,items:d.items.map(i=>i.id===sel?{...i,...patch}:i)}));
 const acts=html`<div className="row"><button className="btn" onClick=${()=>rotate(90)}>${it&&(it.type==='door'||it.type==='window')?'Invertir lado':'Rotar 90°'}</button><button className="btn" onClick=${duplicate}>Duplicar</button><button className="btn del" onClick=${()=>remove(sel)}>Eliminar</button></div>`;
 if(!it&&view==='real')return html`<${Ambiente} style=${design.style} site=${design.site} setSite=${patch=>apply(d=>({...d,site:{...d.site,...patch}}))} narrow=${narrow} setStyle=${patch=>apply(d=>({...d,style:{...d.style,...patch}}),false)}/>`;
 if(!it){
  const L=design.lot,area=L.w*L.d,by={};let wl=0,nf=0,fp=0;for(const i of design.items){if(i.type==='zone'&&i.kind==='floor'&&!i.lv)fp+=i.w*i.d;if(i.type==='zone')by[i.kind]=(by[i.kind]||0)+i.w*i.d;if(i.type==='wall')wl+=wallLen(i);if(i.type==='furn')nf++;}
  const body=html`<div>
   <div className="stat"><span>Terreno</span><b>${fmtA(area)} m²</b></div>
   ${Object.keys(ZONES).filter(k=>by[k]).map(k=>html`<div key=${k} className="stat"><span><i className="sw" style=${{background:ZONES[k].color}}></i>${ZONES[k].name}</span><b>${fmtA(by[k])} m²</b></div>`)}
   ${by.floor?html`<div className="stat"><span>Ocupación de suelo</span><b>${fmtA(fp/area*100)} %</b></div>`:null}
   <div className="stat"><span>Muros</span><b>${fmt(wl)} m lineales</b></div>
   <div className="stat"><span>Muebles y árboles</span><b>${nf}</b></div>
   <h3>Ajustes</h3>
   <div className="fgrid">
    <label className="fld"><span>Ajuste a la grilla</span><div className="inp"><select value=${snap} onChange=${e=>setSnap(+e.target.value)}>${SNAPS.map(([v,l])=>html`<option key=${v} value=${v}>${l}</option>`)}</select></div></label>
    <${NumField} label="Altura muros nuevos" value=${defs.h} min=${0.3} max=${12} onChange=${v=>setDefs(d=>({...d,h:v}))}/>
    <${NumField} label="Grosor muros nuevos" value=${defs.t} min=${0.05} max=${1} onChange=${v=>setDefs(d=>({...d,t:v}))}/>
   </div>
   <p className="note">La superficie «Piso interior» cuenta como área construida. Se guarda automáticamente en este navegador; exporta el proyecto para respaldarlo o abrirlo en otro equipo.</p>
   <p className="note">Muestra u oculta muros, muebles, cotas o el entorno con el botón <b>Capas</b>. Atajos de teclado en <b>?</b>.</p>
  </div>`;
  return narrow?html`<details className="sum"><summary>Resumen y ajustes ▾</summary>${body}</details>`:html`<div><div className="ph"><h2>Resumen</h2></div>${body}</div>`;
 }
 if(it.type==='wall'){
  const len=wallLen(it),ang=Math.atan2(it.y2-it.y1,it.x2-it.x1)/deg,n=design.items.filter(o=>o.wall===it.id).length;
  const setLen=v=>{const a=ang*deg;up({x2:r2(it.x1+Math.cos(a)*v),y2:r2(it.y1+Math.sin(a)*v)});};
  const setAng=v=>{const a=v*deg;up({x2:r2(it.x1+Math.cos(a)*len),y2:r2(it.y1+Math.sin(a)*len)});};
  return html`<div><div className="ph"><i className="sw" style=${{background:'var(--ink)'}}></i><h2>Muro</h2></div>
   <div className="fgrid"><${NumField} label="Largo" value=${r2(len)} min=${0.1} onChange=${setLen}/><${NumField} label="Ángulo" unit="°" value=${Math.round(ang*10)/10} onChange=${setAng}/>
   <${NumField} label="Altura" value=${it.h} min=${0.2} max=${12} onChange=${v=>up({h:v})}/><${NumField} label="Grosor" value=${it.t} min=${0.05} max=${1.5} onChange=${v=>up({t:v})}/>
   <${NumField} label="Inicio X" value=${it.x1} onChange=${v=>up({x1:v})}/><${NumField} label="Inicio Y" value=${it.y1} onChange=${v=>up({y1:v})}/>
   <${NumField} label="Fin X" value=${it.x2} onChange=${v=>up({x2:v})}/><${NumField} label="Fin Y" value=${it.y2} onChange=${v=>up({y2:v})}/></div>
   <p className="note">${n?`${n} vano${n>1?'s':''} en este muro. `:''}Arrastra los puntos amarillos para cambiar los extremos.</p>${acts}</div>`;
 }
 if(it.type==='door'||it.type==='window'){
  const w=design.items.find(i=>i.id===it.wall),len=w?wallLen(w):10,D=it.type==='door';
  return html`<div><div className="ph"><i className="sw" style=${{background:D?'#9b6b43':'#a9d4ea'}}></i><h2>${D?'Puerta':'Ventana'}</h2></div>
   <div className="fgrid"><${NumField} label="Ancho" value=${it.w} min=${0.3} max=${len} onChange=${v=>up({w:v,pos:r2(clamp(it.pos,v/2,len-v/2))})}/><${NumField} label="Alto" value=${it.h} min=${0.3} max=${w?w.h-(D?0:it.sill):5} onChange=${v=>up({h:v})}/>
   ${!D&&html`<${NumField} label="Antepecho (desde el piso)" value=${it.sill} min=${0} max=${w?w.h-0.2:3} onChange=${v=>up({sill:v})}/>`}
   <${NumField} label="Distancia al inicio del muro" value=${r2(it.pos-it.w/2)} min=${0} max=${len-it.w} onChange=${v=>up({pos:r2(v+it.w/2)})}/></div>
   ${D&&html`<label className="fld full" style=${{marginTop:'10px'}}><span>Tipo de puerta</span><div className="inp"><select value=${it.kind} onChange=${e=>up({kind:e.target.value})}><option value="swing">Abatible</option><option value="slide">Ventanal corredera (vidrio)</option><option value="gate">Portón corredero</option></select></div></label>`}
   ${D&&it.kind==='swing'&&html`<div className="row"><button className="btn" onClick=${()=>up({hinge:!it.hinge})}>Cambiar bisagra</button></div>`}
   <p className="note">Arrástrala por el muro o llévala a otro muro: se acopla sola.</p>${acts}</div>`;
 }
 const Z=it.type==='zone',F=!Z&&FURN[it.kind];
 return html`<div><div className="ph"><i className=${'sw'+(it.kind==='tree'||it.kind==='shrub'?' round':'')} style=${{background:Z?ZONES[it.kind].color:F.color}}></i><h2>${it.label||(Z?ZONES[it.kind].name:F.name)}</h2></div>
  <div className="fgrid">
   ${Z&&it.kind==='floor'?html`<label className="fld full"><span>Terminación del piso</span><div className="inp"><select value=${it.mat} onChange=${e=>up({mat:e.target.value})}><option value="">Según Ambiente</option><option value="wood">Madera</option><option value="porcelain">Porcelanato</option><option value="polished">Cemento pulido</option></select></div></label>`:null}
   ${Z?html`<label className="fld full"><span>Tipo de superficie</span><div className="inp"><select value=${it.kind} onChange=${e=>up({kind:e.target.value})}>${Object.entries(ZONES).map(([k,z])=>html`<option key=${k} value=${k}>${z.name}</option>`)}</select></div></label>`:null}
   <label className="fld full"><span>Nombre (opcional)</span><div className="inp"><input value=${it.label} placeholder=${Z?ZONES[it.kind].name:F.name} onChange=${e=>apply(d=>({...d,items:d.items.map(i=>i.id===sel?{...i,label:e.target.value}:i)}),false)}/></div></label>
   <${NumField} label=${Z?'Ancho (X)':'Ancho'} value=${it.w} min=${0.1} onChange=${v=>up({w:v})}/><${NumField} label=${Z?'Largo (Y)':'Fondo'} value=${it.d} min=${0.1} onChange=${v=>up({d:v})}/>
   <${NumField} label="Centro X" value=${it.x} onChange=${v=>up({x:v})}/><${NumField} label="Centro Y" value=${it.y} onChange=${v=>up({y:v})}/>
   <${NumField} label="Rotación" unit="°" value=${it.rot} onChange=${v=>up({rot:((v%360)+360)%360})}/>
   ${Z?(it.kind==='pool'?html`<${NumField} label="Profundidad" value=${it.depth} min=${0.3} max=${4} onChange=${v=>up({depth:v})}/>`:null):html`<${NumField} label="Alto" value=${it.h} min=${0.05} max=${30} onChange=${v=>up({h:v})}/>`}
  </div>
  ${Z&&html`<p className="note">Superficie: <b>${fmtA(it.w*it.d)} m²</b> · perímetro ${fmt(2*(it.w+it.d))} m</p>`}
  ${acts}</div>`;
}

/* ================= Aplicación ================= */
/* ---- Proyectos guardados en este navegador (localStorage) ---- */
const PFX=CFG.storagePrefix;
const Store={
 list(){try{return JSON.parse(localStorage.getItem(PFX+':index')||'[]');}catch(e){return [];}},
 saveIndex(l){try{localStorage.setItem(PFX+':index',JSON.stringify(l));}catch(e){}},
 load(id){try{const d=JSON.parse(localStorage.getItem(PFX+':p:'+id)||'null');return d?normalize(d):null;}catch(e){return null;}},
 save(id,d){try{localStorage.setItem(PFX+':p:'+id,JSON.stringify(d));const l=Store.list().filter(p=>p.id!==id);l.unshift({id,name:d.name,updated:Date.now(),lot:d.lot,items:d.items.length,client:d.client&&d.client.name||''});Store.saveIndex(l);return true;}catch(e){return false;}},
 remove(id){try{localStorage.removeItem(PFX+':p:'+id);}catch(e){}Store.saveIndex(Store.list().filter(p=>p.id!==id));},
 last(){try{return localStorage.getItem(PFX+':last');}catch(e){return null;}},
 setLast(id){try{localStorage.setItem(PFX+':last',id);}catch(e){}},
 get(k){try{return localStorage.getItem(PFX+':'+k);}catch(e){return null;}},
 set(k,v){try{localStorage.setItem(PFX+':'+k,v);}catch(e){}},
};
function readSeed(){try{return normalize(JSON.parse(document.getElementById('design-seed').textContent));}catch(e){return normalize({});}}
const clone=d=>normalize(JSON.parse(JSON.stringify(d)));
function blankDesign(name,w,d){return normalize({name,lot:{w,d},style:{north:0},site:{street:'top',context:true},items:[]});}
function initProject(seed){
 let list=Store.list();const firstRun=!list.length&&!Store.get('seed');
 if(!list.length){try{const old=JSON.parse(localStorage.getItem('planificador-casa-v1')||'null');if(old&&old.design&&Array.isArray(old.design.items)&&old.design.items.length){const id=uid();Store.save(id,normalize(old.design));if(old.seedRev===seed.rev)Store.set('seed',seed.rev);}}catch(e){}list=Store.list();}
 if(Store.get('seed')!==seed.rev){Store.set('seed',seed.rev);const id=uid(),d=clone(seed);Store.save(id,d);Store.setLast(id);return {id,design:d,firstRun,fromSeed:!firstRun};}
 const last=Store.last(),id=list.some(p=>p.id===last)?last:list[0]&&list[0].id;
 if(id){const d=Store.load(id);if(d)return {id,design:d};}
 const nid=uid(),d=clone(seed);Store.save(nid,d);return {id:nid,design:d,firstRun:true};
}
const fileBase=n=>(n||'proyecto').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-+|-+$/g,'').toLowerCase()||'proyecto';
let dlP=null;const getDl=()=>{if(!dlP)dlP=(window.claude&&typeof window.claude.use==='function'?Promise.race([window.claude.use('downloads'),new Promise(r=>setTimeout(()=>r(null),4000))]):Promise.resolve(null)).catch(()=>null);return dlP;};
/* Guarda un archivo: dentro de Claude usa la capacidad de descargas; en un sitio web normal, un enlace de descarga. */
async function saveFile(filename,data,mime){
 const dl=await getDl();
 if(dl){try{await dl.save({filename,data});return 'saved';}catch(e){if(e&&e.code==='declined')return 'declined';}}
 if(!window.claude){try{const blob=data instanceof Blob?data:new Blob([data],{type:mime||'application/octet-stream'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},3000);return 'saved';}catch(e){}}
 return 'fallback';
}
function useNarrow(){const q='(max-width: 900px)';const [n,setN]=useState(()=>matchMedia(q).matches);useEffect(()=>{const m=matchMedia(q),f=()=>setN(m.matches);m.addEventListener('change',f);return ()=>m.removeEventListener('change',f);},[]);return n;}
const builtArea=d=>d.items.reduce((a,i)=>a+(i.type==='zone'&&i.kind==='floor'?i.w*i.d:0),0);

/* ---- Publicación para clientes (panel del arquitecto) ---- */
const Pub={load(id){try{return JSON.parse(localStorage.getItem(PFX+':pub:'+id)||'[]');}catch(e){return [];}},save(id,l){try{localStorage.setItem(PFX+':pub:'+id,JSON.stringify(l));return true;}catch(e){return false;}}};
/* Conexión con GitHub. Con contraseña de panel, el token se guarda cifrado con ella (AES-GCM) y solo vive descifrado en memoria. */
const GH={_t:'',get(){let g={};try{g=JSON.parse(localStorage.getItem(PFX+':gh')||'{}');}catch(e){}const o=Object.assign({owner:'',repo:'',branch:'main',folder:'proyectos',token:''},CFG.github||{},g);if(!o.token)o.token=GH._t;return o;},
 async set(g){const {token,...rest}=g;GH._t=token||'';const pw=window.PANEL_PW;try{if(pw&&token){localStorage.setItem(PFX+':gh',JSON.stringify(rest));localStorage.setItem(PFX+':ghs',JSON.stringify(await Sello.seal({t:token},pw,true)));}else if(pw){localStorage.setItem(PFX+':gh',JSON.stringify(rest));localStorage.removeItem(PFX+':ghs');}else localStorage.setItem(PFX+':gh',JSON.stringify(g));}catch(e){}},
 async unlock(){const pw=window.PANEL_PW;if(!pw)return;try{const raw=JSON.parse(localStorage.getItem(PFX+':gh')||'{}');if(raw.token){await GH.set(raw);return;}const sealed=localStorage.getItem(PFX+':ghs');if(sealed)GH._t=(await Sello.open(JSON.parse(sealed),pw,true)).t||'';}catch(e){GH._t='';}}};
const utf8b64=t=>{const b=new TextEncoder().encode(t);let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s);};
const b64utf8=t=>new TextDecoder().decode(Uint8Array.from(atob(String(t).replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function ghGet(g,path){const r=await fetch(`https://api.github.com/repos/${encodeURIComponent(g.owner)}/${encodeURIComponent(g.repo)}/contents/${path}?ref=${encodeURIComponent(g.branch)}`,{headers:{Authorization:'Bearer '+g.token,Accept:'application/vnd.github+json'},cache:'no-store'});if(!r.ok)throw new Error('GitHub respondió '+r.status+' al leer '+path);const j=await r.json();return b64utf8(j.content);}
async function ghPut(g,path,text,message){
 const url=`https://api.github.com/repos/${encodeURIComponent(g.owner)}/${encodeURIComponent(g.repo)}/contents/${path}`,h={Authorization:'Bearer '+g.token,Accept:'application/vnd.github+json'};
 let sha;const r0=await fetch(url+'?ref='+encodeURIComponent(g.branch),{headers:h});if(r0.ok)sha=(await r0.json()).sha;else if(r0.status!==404)throw new Error('GitHub respondió '+r0.status+' al leer');
 const body={message,content:utf8b64(text),branch:g.branch};if(sha)body.sha=sha;
 const r=await fetch(url,{method:'PUT',headers:{...h,'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw new Error('GitHub respondió '+r.status+' al publicar');return r.json();
}
const siteBase=()=>CFG.siteUrl?CFG.siteUrl.replace(/\/?$/,'/'):new URL('../',location.href).href;
const waLink=(phone,text)=>'https://wa.me/'+String(phone||'').replace(/\D/g,'')+'?text='+encodeURIComponent(text);
const fmtDate=t=>{try{return new Date(t).toLocaleDateString(CFG.locale,{day:'numeric',month:'long',year:'numeric'});}catch(e){return '';}};
function itemInfo(it,design){
 if(it.type==='wall')return ['Muro',[['Largo',fmt(wallLen(it))+' m'],['Alto',fmt(it.h)+' m'],['Grosor',fmt(it.t)+' m']]];
 if(it.type==='door')return [it.kind==='slide'?'Ventanal corredera':it.kind==='gate'?'Portón':'Puerta',[['Ancho',fmt(it.w)+' m'],['Alto',fmt(it.h)+' m']]];
 if(it.type==='window')return ['Ventana',[['Ancho',fmt(it.w)+' m'],['Alto',fmt(it.h)+' m'],['Antepecho',fmt(it.sill)+' m']]];
 if(it.type==='zone')return [it.label||ZONES[it.kind].name,[['Tipo',ZONES[it.kind].name],['Medidas',`${fmt(it.w)} × ${fmt(it.d)} m`],['Superficie',fmtA(it.w*it.d)+' m²']]];
 return [it.label||FURN[it.kind].name,[['Medidas',`${fmt(it.w)} × ${fmt(it.d)} m`],['Alto',fmt(it.h)+' m']]];
}
function ViewerPanel({design,sel,data,ver,setVer,onComment,onApprove}){
 const it=design.items.find(i=>i.id===sel);
 if(it){const [t,rows]=itemInfo(it,design);return html`<div><div className="ph"><h2>${t}</h2></div>${rows.map(([a,b])=>html`<div key=${a} className="stat"><span>${a}</span><b>${b}</b></div>`)}<p className="note">Toca el fondo del plano para volver al resumen.</p></div>`;}
 const vs=data.versions,v=vs[ver],L=design.lot,ba=builtArea(design);
 return html`<div className="vpanel">
  <div className="ph"><h2>Tu proyecto</h2></div>
  <div className="stat"><span>Arquitecto</span><b>${CFG.name}</b></div>
  ${data.client&&html`<div className="stat"><span>Cliente</span><b>${data.client}</b></div>`}
  <div className="stat"><span>Terreno</span><b>${fmt(L.w)} × ${fmt(L.d)} m</b></div>
  <div className="stat"><span>Superficie construida</span><b>${fmtA(ba)} m²</b></div>
  <h3>Versión ${v.n} · ${fmtDate(v.date)}</h3>
  ${v.note?html`<p className="vnote">${v.note}</p>`:html`<p className="note">Sin notas del arquitecto en esta versión.</p>`}
  <div className="row"><button className="btn pri" onClick=${onComment}>Comentar esta versión</button><button className="btn" onClick=${onApprove}>Aprobar versión ${v.n}</button></div>
  ${vs.length>1&&html`<h3>Versiones anteriores</h3><div className="vlist">${vs.map((x,i)=>html`<button key=${i} className=${'vitem'+(i===ver?' on':'')} onClick=${()=>setVer(i)}><b>Versión ${x.n}</b><small>${fmtDate(x.date)}${x.note?' · '+x.note.slice(0,60):''}</small></button>`).reverse()}</div>`}
  <p className="note">Tus comentarios llegan al WhatsApp de ${CFG.name}. El plano 3D es una simulación; los planos para el permiso de edificación los firma el arquitecto.</p>
 </div>`;
}
function PublishModal({design,pid,apply,close,flash,openGithub}){
 const c=design.client||{};
 const [f,setF]=useState({name:c.name||'',phone:c.phone||'',note:'',code:c.code||Sello.newCode()});
 const [st,setSt]=useState({step:'form'});const prev=Pub.load(pid),n=prev.length+1,gh=GH.get(),auto=!!(gh.token&&gh.owner&&gh.repo);
 const up=k=>e=>setF(o=>({...o,[k]:e.target.value}));
 const go=async()=>{if(!f.name.trim()){setSt({step:'form',err:'Escribe el nombre del cliente.'});return;}
  setSt({step:'busy'});
  try{const id=c.id||Sello.newId(),ver={n,date:new Date().toISOString(),note:f.note.trim(),design:JSON.parse(JSON.stringify({...design,client:null}))};
   const payload={app:'marcaplano',project:design.name,client:f.name.trim(),architect:CFG.name,whatsapp:CFG.whatsapp,versions:[...prev,ver]};
   const text=JSON.stringify(await Sello.seal(payload,f.code));let how;
   if(auto){await ghPut(gh,`${gh.folder||'proyectos'}/${id}.json`,text,`Proyecto ${id}: versión ${n}`);how='github';}
   else{const r=await saveFile(id+'.json',text,'application/json');how=r==='saved'?'file':'nofile';if(how==='nofile')setSt({step:'form',err:'No se pudo descargar el archivo. Conecta GitHub para publicar directo.'});if(how==='nofile')return;}
   Pub.save(pid,[...prev,ver]);
   apply(d=>({...d,client:{name:f.name.trim(),phone:f.phone.replace(/\D/g,''),id,code:f.code,versions:n,last:ver.date}}));
   setSt({step:'done',how,id,link:siteBase()+'cliente/?p='+id});
  }catch(e){setSt({step:'form',err:'No se pudo publicar: '+(e.message||e)});}};
 if(st.step==='done'){const msg=`Hola ${f.name.trim()}, ya puedes ver tu proyecto «${design.name}» (versión ${n}) aquí: ${st.link}\nCódigo de acceso: ${f.code}`;
  return html`<div className="pubdone">
   <p>${st.how==='github'?html`Versión ${n} publicada en GitHub. En 1 o 2 minutos el cliente puede abrirla.`:html`Se descargó <b>${st.id}.json</b>. Súbelo a la carpeta <b>${gh.folder||'proyectos'}/</b> de tu repositorio y el enlace queda funcionando.`}</p>
   <label className="fld full"><span>Enlace del cliente</span><div className="inp"><input readOnly value=${st.link} onFocus=${e=>e.target.select()}/></div></label>
   <label className="fld full"><span>Código de acceso</span><div className="inp"><input readOnly value=${f.code} onFocus=${e=>e.target.select()}/></div></label>
   <div className="row"><a className="btn pri" href=${waLink(f.phone,msg)} target="_blank" rel="noopener">Enviar al cliente por WhatsApp</a><button className="btn" onClick=${async()=>{try{await navigator.clipboard.writeText(msg);flash('Mensaje copiado');}catch(e){flash('Selecciona y copia el enlace');}}}>Copiar mensaje</button></div>
   <div className="row"><button className="btn" onClick=${close}>Listo</button></div></div>`;}
 return html`<div className="pubform">
  <p>El cliente verá esta versión en 2D, 3D y realista, solo para mirar y comentar. ${c.id?html`Es la versión <b>${n}</b> del mismo enlace.`:html`Se crea un enlace privado con código.`}</p>
  <div className="fgrid">
   <label className="fld"><span>Nombre del cliente</span><div className="inp"><input value=${f.name} onInput=${up('name')} autocomplete="off"/></div></label>
   <label className="fld"><span>WhatsApp del cliente</span><div className="inp"><input value=${f.phone} onInput=${up('phone')} inputMode="tel" placeholder="56 9 1234 5678"/></div></label>
   <label className="fld full"><span>Nota para esta versión</span><div className="inp tall"><textarea rows="3" value=${f.note} onInput=${up('note')} placeholder="Ej.: agrandé la cocina y moví la piscina 2 m al norte"></textarea></div></label>
   <label className="fld full"><span>Código de acceso</span><div className="inp"><input value=${f.code} onInput=${up('code')}/><button className="btn ico" title="Generar otro" aria-label="Generar otro código" onClick=${()=>setF(o=>({...o,code:Sello.newCode()}))}>↻</button></div></label>
  </div>
  <p className="note">${auto?html`Se publica directo en GitHub (${gh.owner}/${gh.repo}). `:html`GitHub no está conectado: se descargará el archivo para que lo subas tú. `}<button className="linkbtn" onClick=${openGithub}>${auto?'Cambiar conexión':'Conectar GitHub'}</button></p>
  ${st.err&&html`<div className="err">${st.err}</div>`}
  <div className="row"><button className="btn pri" disabled=${st.step==='busy'} onClick=${go}>${st.step==='busy'?'Publicando…':`Publicar versión ${n}`}</button></div>
 </div>`;
}
function GithubModal({close,flash}){
 const [g,setG]=useState(GH.get()),[msg,setMsg]=useState('');
 const up=k=>e=>setG(o=>({...o,[k]:e.target.value.trim()}));
 const test=async()=>{setMsg('Probando…');try{const r=await fetch(`https://api.github.com/repos/${g.owner}/${g.repo}`,{headers:{Authorization:'Bearer '+g.token,Accept:'application/vnd.github+json'}});if(!r.ok){setMsg('GitHub respondió '+r.status+'. Revisa usuario, repositorio y token.');return;}const j=await r.json();setMsg(j.permissions&&j.permissions.push?'Conexión lista: puedes publicar.':'El token no tiene permiso para escribir en ese repositorio.');}catch(e){setMsg('No se pudo conectar con GitHub desde aquí.');}};
 return html`<div className="pubform">
  <p>Para publicar con un clic, el panel escribe los proyectos cifrados en tu repositorio de GitHub Pages. El token se guarda solo en este navegador${window.PANEL_PW?', cifrado con la contraseña del panel':''}.</p>
  <div className="fgrid">
   <label className="fld"><span>Usuario u organización</span><div className="inp"><input value=${g.owner} onInput=${up('owner')}/></div></label>
   <label className="fld"><span>Repositorio</span><div className="inp"><input value=${g.repo} onInput=${up('repo')}/></div></label>
   <label className="fld"><span>Rama</span><div className="inp"><input value=${g.branch} onInput=${up('branch')}/></div></label>
   <label className="fld"><span>Carpeta</span><div className="inp"><input value=${g.folder} onInput=${up('folder')}/></div></label>
   <label className="fld full"><span>Token (fine-grained, permiso Contents: Read and write)</span><div className="inp"><input type="password" value=${g.token} onInput=${up('token')} autocomplete="off"/></div></label>
  </div>
  ${msg&&html`<p className="note">${msg}</p>`}
  <div className="row"><button className="btn pri" onClick=${async()=>{await GH.set(g);flash(window.PANEL_PW?'Conexión guardada, con el token cifrado':'Conexión guardada en este navegador');close();}}>Guardar</button><button className="btn" onClick=${test}>Probar conexión</button></div>
 </div>`;
}
function PasswordModal({close,flash}){
 const [f,setF]=useState({cur:'',n1:'',n2:''}),[st,setSt]=useState({});const up=k=>e=>setF(o=>({...o,[k]:e.target.value}));
 const go=async()=>{const P=CFG.panel||{};
  if(P.hash&&(await Sello.hashPw(f.cur,P.salt))!==P.hash){setSt({err:'La contraseña actual no es correcta.'});return;}
  if(f.n1.length<8){setSt({err:'La nueva contraseña debe tener al menos 8 caracteres.'});return;}
  if(f.n1!==f.n2){setSt({err:'Las dos contraseñas nuevas no coinciden.'});return;}
  setSt({busy:true});const salt=Sello.newSalt(),hash=await Sello.hashPw(f.n1,salt),line=`panel: { salt: '${salt}', hash: '${hash}' }`,g=GH.get();
  if(g.token&&g.owner&&g.repo){try{const txt=await ghGet(g,'config.js'),re=/panel:\s*\{\s*salt:\s*'[^']*',\s*hash:\s*'[^']*'\s*\}/;let next;if(re.test(txt))next=txt.replace(re,line);else{const i=txt.lastIndexOf('}');if(i<0)throw new Error('config.js sin el formato esperado');next=txt.slice(0,i).replace(/\s*$/,'')+`,\n  ${line}\n`+txt.slice(i);}
    await ghPut(g,'config.js',next,'Cambio de contraseña del panel');}catch(e){setSt({err:'No se pudo guardar en GitHub: '+(e.message||e)});return;}
   CFG.panel={salt,hash};window.PANEL_PW=f.n1;try{sessionStorage.setItem('mp-panel-pw',f.n1);}catch(e){}await GH.set(g);flash('Contraseña cambiada: rige en 1 o 2 minutos');close();return;}
  setSt({manual:line});};
 if(st.manual)return html`<div className="pubform"><p>GitHub no está conectado, así que copia esta línea y reemplaza la que empieza con <b>panel:</b> en <b>config.js</b> de tu repositorio. La contraseña nueva rige cuando subas el archivo.</p>
  <label className="fld full"><span>Línea para config.js</span><div className="inp"><input readOnly value=${st.manual} onFocus=${e=>e.target.select()}/></div></label>
  <div className="row"><button className="btn pri" onClick=${async()=>{try{await navigator.clipboard.writeText(st.manual);flash('Línea copiada');}catch(e){flash('Selecciónala y cópiala');}}}>Copiar línea</button><button className="btn" onClick=${close}>Listo</button></div></div>`;
 return html`<div className="pubform"><p>La contraseña protege la entrada al panel y cifra tu token de GitHub en este navegador. Solo se guarda su huella en config.js, nunca la contraseña.</p>
  <div className="fgrid">
   <label className="fld full"><span>Contraseña actual</span><div className="inp"><input type="password" autocomplete="current-password" value=${f.cur} onInput=${up('cur')}/></div></label>
   <label className="fld"><span>Nueva contraseña</span><div className="inp"><input type="password" autocomplete="new-password" value=${f.n1} onInput=${up('n1')}/></div></label>
   <label className="fld"><span>Repite la nueva</span><div className="inp"><input type="password" autocomplete="new-password" value=${f.n2} onInput=${up('n2')}/></div></label>
  </div>
  ${st.err&&html`<div className="err">${st.err}</div>`}
  <div className="row"><button className="btn pri" disabled=${!!st.busy} onClick=${go}>${st.busy?'Guardando…':'Cambiar contraseña'}</button><button className="btn" onClick=${()=>{try{sessionStorage.removeItem('mp-panel-pw');}catch(e){}location.reload();}}>Cerrar sesión del panel</button></div>
 </div>`;
}
function CommentModal({data,ver,close}){
 const [t,setT]=useState('');const v=data.versions[ver];
 const text=`Hola, soy ${data.client||'tu cliente'}. Comentario sobre «${data.project}», versión ${v.n}:\n${t.trim()}\n${location.href.split('#')[0]}`;
 return html`<div className="pubform"><p>Escribe qué te gustaría cambiar o preguntar. Se abre WhatsApp con tu comentario para ${CFG.name}.</p>
  <label className="fld full"><span>Tu comentario</span><div className="inp tall"><textarea rows="5" value=${t} onInput=${e=>setT(e.target.value)} placeholder="Ej.: ¿se puede agrandar el dormitorio principal?"></textarea></div></label>
  <div className="row"><a className=${'btn pri'+(t.trim()?'':' off')} href=${t.trim()?waLink(data.whatsapp||CFG.whatsapp,text):undefined} target="_blank" rel="noopener" onClick=${e=>{if(!t.trim())e.preventDefault();else setTimeout(close,300);}}>Enviar por WhatsApp</a></div></div>`;
}

/* ---- Lámina del plano en PNG (con cajetín) ---- */
const SVG_EXPORT_CSS=`.lotr{fill:#fff;stroke:#111;stroke-width:1.5px;vector-effect:non-scaling-stroke}.g1{stroke:#ececE8;stroke-width:1px;vector-effect:non-scaling-stroke}.g5{stroke:#d2d2cd;stroke-width:1px;vector-effect:non-scaling-stroke}
.wall{stroke:#111;stroke-linecap:square;fill:none}.hit{stroke:transparent;fill:none}.hitf{fill:transparent}.gap{fill:#fff}.leaf{stroke:#111;stroke-width:2px;vector-effect:non-scaling-stroke}
.swing{fill:none;stroke:#111;stroke-width:1px;stroke-dasharray:3 3;vector-effect:non-scaling-stroke}.glass{stroke:#2f86c0;stroke-width:2px;vector-effect:non-scaling-stroke}.wframe{fill:none;stroke:#111;stroke-width:1px;vector-effect:non-scaling-stroke}
.zone{stroke:rgba(0,0,0,.35);stroke-width:1px;vector-effect:non-scaling-stroke}.fp,.fl{stroke:#111;stroke-width:1px;vector-effect:non-scaling-stroke}.selbox,.selline,.hdl,.draft,.dline,.snapdot{display:none}
.lbl{font:500 11px Helvetica,Arial,sans-serif;fill:#111;paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round;text-anchor:middle;dominant-baseline:central}.lbl.z{font-weight:700;font-size:12px}.lbl.w{font-size:10.5px;fill:#555}
.ruler{font:500 10px Helvetica,Arial,sans-serif;fill:#666;text-anchor:middle;dominant-baseline:central}.dim line{stroke:#111;stroke-width:1px}.dim.dist line{stroke:#777;stroke-dasharray:4 3}
.dimt{font:700 11.5px Helvetica,Arial,sans-serif;fill:#111;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round;text-anchor:middle;dominant-baseline:central}.dim.dist .dimt{fill:#666;font-weight:500}
.stw{fill:#dedbd3}.asf{fill:#5b5c60}.cl{stroke:#f2f0e6;stroke-width:1.5px;stroke-dasharray:10 8;vector-effect:non-scaling-stroke}.nbg{fill:#fff;stroke:#111;stroke-width:1px}.narrow{fill:#111}`;
async function exportSheet(api,design,level=0){
 const svg=api.svg(),v=api.view();if(!svg||!v)throw new Error('plano no disponible');
 const W=svg.clientWidth,H=svg.clientHeight,c=svg.cloneNode(true),R=3;
 c.setAttribute('xmlns','http://www.w3.org/2000/svg');c.setAttribute('width',W*R);c.setAttribute('height',H*R);c.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const st=document.createElementNS('http://www.w3.org/2000/svg','style');st.textContent=SVG_EXPORT_CSS;c.insertBefore(st,c.firstChild);
 const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)],{type:'image/svg+xml'}));
 const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('no se pudo dibujar el plano'));i.src=url;});
 const L=design.lot,ctx0=design.site.context?12.5:0,sd=design.site.street,m=48;
 let x0=v.tx-m,y0=v.ty-m,x1=v.tx+L.w*v.s+m,y1=v.ty+L.d*v.s+m;
 if(sd==='top')y0-=ctx0*v.s;if(sd==='bottom')y1+=ctx0*v.s;if(sd==='left')x0-=ctx0*v.s;if(sd==='right')x1+=ctx0*v.s;
 x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(W,x1);y1=Math.min(H,y1);
 const k=Math.max(1.5,Math.min(3,2400/Math.max(1,x1-x0))),pw=(x1-x0)*k,ph=(y1-y0)*k,tb=250,pad=40,cw=Math.max(pw+pad*2,1800),ch=ph+pad*2+tb;
 const cv=document.createElement('canvas');cv.width=Math.round(cw);cv.height=Math.round(ch);const g=cv.getContext('2d');
 g.fillStyle='#fff';g.fillRect(0,0,cw,ch);g.drawImage(img,x0*R,y0*R,(x1-x0)*R,(y1-y0)*R,(cw-pw)/2,pad,pw,ph);URL.revokeObjectURL(url);
 const ty=ch-tb+16,bh=tb-40,F=(w,sz)=>`${w} ${sz}px Helvetica,Arial,sans-serif`,me=design.meta||META_DEF,X=[pad,pad+(cw-pad*2)*0.36,pad+(cw-pad*2)*0.6,pad+(cw-pad*2)*0.8,cw-pad];
 g.strokeStyle='#111';g.lineWidth=2;g.strokeRect(pad,ty,cw-pad*2,bh);g.lineWidth=1;for(let i=1;i<4;i++){g.beginPath();g.moveTo(X[i],ty);g.lineTo(X[i],ty+bh);g.stroke();}
 const fit=(t,mw)=>{t=String(t||'—');if(g.measureText(t).width<=mw)return t;while(t.length>1&&g.measureText(t+'…').width>mw)t=t.slice(0,-1);return t+'…';};
 const cell=(i,rows)=>{const x=X[i]+18,mw=X[i+1]-X[i]-36;rows.forEach(([a,v],j)=>{const y=ty+38+j*(bh-30)/rows.length;g.fillStyle='#777';g.font=F(500,15);g.fillText(a,x,y);g.fillStyle='#111';g.font=F(700,19);g.fillText(fit(v,mw),x,y+24);});};
 g.fillStyle='#111';g.font=F(700,30);g.fillText(fit(design.name,X[1]-X[0]-36),X[0]+18,ty+48);g.font=F(500,18);g.fillStyle='#333';g.fillText(fit(LEVEL_NAMES[level]+(levelCount(design)>1?` (de ${levelCount(design)})`:''),X[1]-X[0]-36),X[0]+18,ty+82);
 g.fillStyle='#555';g.font=F(400,17);g.fillText(fit(CFG.company&&CFG.company!==CFG.name?`${CFG.name} · ${CFG.company}`:CFG.name,X[1]-X[0]-36),X[0]+18,ty+118);g.fillText(fit('Arquitecto: '+(me.architect||'—'),X[1]-X[0]-36),X[0]+18,ty+146);
 g.fillText(new Date().toLocaleDateString(CFG.locale,{day:'numeric',month:'long',year:'numeric'}),X[0]+18,ty+174);
 cell(1,[['Propietario',me.owner],['Dirección',[me.address,me.commune].filter(Boolean).join(', ')],['Rol SII',me.rol]]);
 const lvItems={...design,items:design.items.filter(i=>(i.lv||0)===level)},ba=builtArea(lvItems),bt=builtArea(design),fp=builtArea({...design,items:design.items.filter(i=>!i.lv)}),la=L.w*L.d;
 cell(2,[['Terreno',`${fmt(L.w)} × ${fmt(L.d)} m · ${fmtA(la)} m²`],[levelCount(design)>1?'Sup. de esta planta / total':'Superficie construida',levelCount(design)>1?`${fmtA(ba)} m² / ${fmtA(bt)} m²`:`${fmtA(bt)} m²`],['Ocupación de suelo',`${fmtA(fp/la*100)} %`]]);
 g.fillStyle='#777';g.font=F(500,15);g.fillText('Lámina',X[3]+18,ty+38);g.fillStyle='#111';g.font=F(700,34);g.fillText(fit(me.sheet||'A-01',X[4]-X[3]-36),X[3]+18,ty+76);
 const mpx=v.s*k,mw=X[4]-X[3]-60,sbm=[1,2,5,10,20,50].filter(n=>n*mpx<=mw).pop()||1,sbw=sbm*mpx,sx=X[3]+18,sy=ty+128;
 for(let i=0;i<4;i++){g.fillStyle=i%2?'#fff':'#111';g.fillRect(sx+i*sbw/4,sy,sbw/4,10);}g.strokeStyle='#111';g.lineWidth=1.5;g.strokeRect(sx,sy,sbw,10);
 g.fillStyle='#111';g.font=F(500,14);g.textAlign='center';[0,sbm/2,sbm].forEach((n,i)=>g.fillText(String(n),sx+i*sbw/2,sy+28));g.textAlign='left';g.fillStyle='#555';g.fillText('Escala gráfica (m) · cotas en metros',sx,sy-12);
 return await new Promise(r=>cv.toBlob(r,'image/png'));
}

/* DXF (AutoCAD R12, metros): muros con vanos, puertas con abatimiento, ventanas, recintos con superficie, terreno y mobiliario */
function exportDXF(design,level=0){
 const out=[],E=(...a)=>{for(let i=0;i<a.length;i+=2)out.push(String(a[i]),String(a[i+1]));},n=v=>(Math.round(v*10000)/10000).toString(),Y=y=>-y;
 const line=(L,x1,y1,x2,y2)=>E(0,'LINE',8,L,10,n(x1),20,n(Y(y1)),30,0,11,n(x2),21,n(Y(y2)),31,0);
 const poly=(L,pts,closed=true)=>{E(0,'POLYLINE',8,L,66,1,70,closed?1:0);for(const [x,y] of pts)E(0,'VERTEX',8,L,10,n(x),20,n(Y(y)),30,0);E(0,'SEQEND',8,L);};
 const text=(L,x,y,h,t)=>E(0,'TEXT',8,L,10,n(x),20,n(Y(y)),30,0,40,n(h),1,String(t).replace(/\n/g,' '),72,1,11,n(x),21,n(Y(y)),31,0);
 const arc=(L,cx,cy,r,a,b)=>{let a0=Math.atan2(-a[1]+cy,a[0]-cx)*180/Math.PI,a1=Math.atan2(-b[1]+cy,b[0]-cx)*180/Math.PI;let sw=((a1-a0)%360+360)%360;if(sw>180){const t=a0;a0=a1;a1=t;}E(0,'ARC',8,L,10,n(cx),20,n(-cy),30,0,40,n(r),50,n((a0+360)%360),51,n((a1+360)%360));};
 const LY=[['TERRENO',8],['MUROS',7],['PUERTAS',3],['VENTANAS',4],['RECINTOS',2],['TEXTOS',7],['MOBILIARIO',9],['EXTERIOR',62]];
 E(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1009',9,'$DWGCODEPAGE',3,'ANSI_1252',9,'$INSUNITS',70,6,0,'ENDSEC');
 E(0,'SECTION',2,'TABLES',0,'TABLE',2,'LTYPE',70,1,0,'LTYPE',2,'CONTINUOUS',70,0,3,'Solid line',72,65,73,0,40,0,0,'ENDTAB');
 E(0,'TABLE',2,'LAYER',70,LY.length);for(const [nm,c] of LY)E(0,'LAYER',2,nm,70,0,62,c,6,'CONTINUOUS');E(0,'ENDTAB',0,'ENDSEC');
 E(0,'SECTION',2,'ENTITIES');
 const L=design.lot;poly('TERRENO',[[0,0],[L.w,0],[L.w,L.d],[0,L.d]]);
 const its=design.items.filter(i=>(i.lv||0)===level),ops=its.filter(i=>i.type==='door'||i.type==='window');
 for(const w of its.filter(i=>i.type==='wall')){const len=wallLen(w);if(len<0.01)continue;const ux=(w.x2-w.x1)/len,uy=(w.y2-w.y1)/len,nx=-uy,ny=ux,t=w.t/2,P=(a,o)=>[w.x1+ux*a+nx*o,w.y1+uy*a+ny*o];
  const mine=ops.filter(o=>o.wall===w.id).map(o=>({o,a:clamp(o.pos-o.w/2,0,len),b:clamp(o.pos+o.w/2,0,len)})).sort((p,q)=>p.a-q.a);let cur=0;
  for(const {a,b} of mine){if(a-cur>0.005)poly('MUROS',[P(cur,-t),P(a,-t),P(a,t),P(cur,t)]);cur=Math.max(cur,b);}if(len-cur>0.005)poly('MUROS',[P(cur,-t),P(len,-t),P(len,t),P(cur,t)]);
  for(const {o,a,b} of mine){if(o.type==='window'){line('VENTANAS',...P(a,-t),...P(b,-t));line('VENTANAS',...P(a,t),...P(b,t));line('VENTANAS',...P(a,0),...P(b,0));continue;}
   const sd=o.flip?-1:1;if(o.kind==='slide'||o.kind==='gate'){line('PUERTAS',...P(a,sd*0.03),...P(a+(b-a)*0.55,sd*0.03));line('PUERTAS',...P(a+(b-a)*0.45,-sd*0.03),...P(b,-sd*0.03));continue;}
   const hx=o.hinge?b:a,fx=o.hinge?a:b,H=P(hx,sd*t),C=P(fx,sd*t),r=Math.abs(b-a),O=[H[0]+nx*sd*r,H[1]+ny*sd*r];line('PUERTAS',...H,...O);arc('PUERTAS',H[0],H[1],r,O,C);}
 }
 for(const z of its.filter(i=>i.type==='zone')){const c=rectCorners(z);poly(z.kind==='floor'?'RECINTOS':'EXTERIOR',c);if(z.kind==='floor'||z.label){text('TEXTOS',z.x,z.y-0.12,0.22,z.label||ZONES[z.kind].name);text('TEXTOS',z.x,z.y+0.24,0.16,fmtA(z.w*z.d)+' m2');}}
 for(const f of its.filter(i=>i.type==='furn'))poly(f.kind==='tree'||f.kind==='shrub'?'EXTERIOR':'MOBILIARIO',rectCorners(f));
 text('TEXTOS',L.w/2,L.d+1.5,0.4,`${design.name} - ${LEVEL_NAMES[level]}`);
 E(0,'ENDSEC',0,'EOF');return out.join('\r\n');
}
/* Plano a escala para imprimir o guardar en PDF (A3 horizontal) */
function printPlan(api,design,level){
 const svg=api.svg(),v=api.view();if(!svg||!v)throw new Error('plano no disponible');
 const L=design.lot,m=1.5,x0=v.tx-m*v.s,y0=v.ty-m*v.s,ww=L.w+m*2,hh=L.d+m*2,areaW=400,areaH=228;
 const S=[50,75,100,125,150,200,250,300,400,500,750,1000].find(k=>ww*1000/k<=areaW&&hh*1000/k<=areaH)||1000;
 const c=svg.cloneNode(true);c.setAttribute('viewBox',`${x0} ${y0} ${ww*v.s} ${hh*v.s}`);c.setAttribute('width',(ww*1000/S)+'mm');c.setAttribute('height',(hh*1000/S)+'mm');c.removeAttribute('class');c.setAttribute('preserveAspectRatio','xMidYMid meet');
 const st=document.createElementNS('http://www.w3.org/2000/svg','style');st.textContent=SVG_EXPORT_CSS;c.insertBefore(st,c.firstChild);
 const me=design.meta||META_DEF,esc=t=>String(t||'—').replace(/[&<>]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[ch])),la=L.w*L.d,bt=builtArea(design),ba=builtArea({...design,items:design.items.filter(i=>(i.lv||0)===level)}),fp=builtArea({...design,items:design.items.filter(i=>!i.lv)});
 const old=document.getElementById('mp-print');if(old)old.remove();
 const box=document.createElement('div');box.id='mp-print';
 box.innerHTML=`<style>@page{size:A3 landscape;margin:8mm}#mp-print{display:none}@media print{html,body{background:#fff!important}body>*:not(#mp-print){display:none!important}#mp-print{display:flex!important;flex-direction:column;height:281mm;font:9pt Helvetica,Arial,sans-serif;color:#111}#mp-print .pl{flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden}#mp-print table{width:100%;border-collapse:collapse;table-layout:fixed}#mp-print td{border:0.4mm solid #111;padding:2mm 3mm;vertical-align:top}#mp-print small{display:block;color:#666;font-size:7pt}#mp-print b{font-size:10pt}#mp-print .t{font-size:15pt}}</style>
 <div class="pl"></div><table><tr><td style="width:34%"><b class="t">${esc(design.name)}</b><br>${esc(LEVEL_NAMES[level])} · ${esc(CFG.name)}<br>Arquitecto: ${esc(me.architect)}</td><td><small>Propietario</small><b>${esc(me.owner)}</b><small>Dirección</small><b>${esc([me.address,me.commune].filter(Boolean).join(', '))}</b><small>Rol SII</small><b>${esc(me.rol)}</b></td><td><small>Terreno</small><b>${fmtA(la)} m²</b><small>Superficie ${levelCount(design)>1?'de esta planta / total':'construida'}</small><b>${levelCount(design)>1?fmtA(ba)+' / '+fmtA(bt):fmtA(bt)} m²</b><small>Ocupación de suelo</small><b>${fmtA(fp/la*100)} %</b></td><td style="width:16%"><small>Lámina</small><b class="t">${esc(me.sheet||'A-01')}</b><small>Escala</small><b>1:${S} (A3)</b><small>Fecha</small><b>${new Date().toLocaleDateString(CFG.locale)}</b></td></tr></table>`;
 box.querySelector('.pl').appendChild(c);document.body.appendChild(box);
 const done=()=>{box.remove();window.removeEventListener('afterprint',done);};window.addEventListener('afterprint',done);
 setTimeout(()=>{try{window.print();}catch(e){done();throw e;}},60);return S;
}
function MetaModal({design,apply,close,flash}){
 const [f,setF]=useState({...META_DEF,...(design.meta||{})});const up=k=>e=>setF(o=>({...o,[k]:e.target.value}));
 const n=levelCount(design),la=design.lot.w*design.lot.d,fp=builtArea({...design,items:design.items.filter(i=>!i.lv)});
 const lv=Array.from({length:n},(_,l)=>({l,rooms:design.items.filter(i=>(i.lv||0)===l&&i.type==='zone'&&i.kind==='floor').map(z=>[z.label||'Recinto',z.w*z.d])}));
 const fld=(k,label,ph)=>html`<label className="fld"><span>${label}</span><div className="inp"><input value=${f[k]} onInput=${up(k)} placeholder=${ph||''}/></div></label>`;
 return html`<div className="pubform">
  <p>Estos datos salen en el cajetín de la lámina, del PDF a escala y del DXF.</p>
  <div className="fgrid">${fld('owner','Propietario o cliente')}${fld('architect','Arquitecto responsable',CFG.name)}${fld('address','Dirección')}${fld('commune','Comuna')}${fld('rol','Rol SII','0000-000')}${fld('sheet','N.º de lámina','A-01')}</div>
  <div className="row"><button className="btn pri" onClick=${()=>{apply(d=>({...d,meta:{...f}}));flash('Datos del proyecto guardados');close();}}>Guardar</button></div>
  <h3>Cuadro de superficies</h3>
  <table className="sup"><tbody>${lv.map(({l,rooms})=>html`<${Fragment} key=${l}><tr className="h"><td colspan="2">${LEVEL_NAMES[l]}</td></tr>${rooms.length?rooms.map(([nm,a],i)=>html`<tr key=${i}><td>${nm}</td><td>${fmtA(a)} m²</td></tr>`):html`<tr><td colspan="2" className="mute">Sin recintos (piso interior) dibujados</td></tr>`}<tr className="t"><td>Total ${LEVEL_NAMES[l].toLowerCase()}</td><td>${fmtA(rooms.reduce((s,r)=>s+r[1],0))} m²</td></tr></${Fragment}>`)}
   <tr className="h"><td>Superficie construida total</td><td>${fmtA(builtArea(design))} m²</td></tr><tr><td>Terreno</td><td>${fmtA(la)} m²</td></tr><tr><td>Ocupación de suelo (primer piso)</td><td>${fmtA(fp/la*100)} %</td></tr><tr><td>Constructibilidad (total / terreno)</td><td>${fmtA(builtArea(design)/la)}</td></tr></tbody></table>
  <p className="note">Superficies interiores de los recintos dibujados como «piso interior», sin muros. Para el permiso se calculan según la OGUC.</p>
 </div>`;
}
const LAYERS=[['walls','Muros, puertas y ventanas'],['zones','Superficies'],['furn','Mobiliario'],['veg','Árboles y plantas'],['dims','Cotas y nombres'],['context','Calle y vecinos']];
const visibleFn=ly=>it=>{if(it.type==='wall'||it.type==='door'||it.type==='window')return ly.walls;if(it.type==='zone')return ly.zones;if(it.type==='furn')return it.kind==='tree'||it.kind==='shrub'?ly.veg:ly.furn;return true;};

function App(){
 const seed=useMemo(readSeed,[]);
 const VD=VIEWER?window.VIEWER_DATA:null;
 const init=useMemo(()=>VIEWER?{id:'viewer',design:normalize(VD.versions[VD.versions.length-1].design)}:initProject(seed),[]);
 const [ver,setVerI]=useState(VIEWER?VD.versions.length-1:0);
 const [pid,setPid]=useState(init.id);
 const [hist,setHist]=useState({past:[],present:init.design,future:[]});
 const design=hist.present;
 const [sel,setSel]=useState(null),[tool,setTool]=useState('select'),[view,setView]=useState('2d'),[snap,setSnap]=useState(0.1),[defs,setDefs]=useState({h:2.4,t:0.15}),[modal,setModal]=useState(init.firstRun&&!VIEWER?{kind:'welcome'}:null),[toast,setToast]=useState(null),[shots,setShots]=useState([]);
 const [layers,setLayers]=useState({walls:true,zones:true,furn:true,veg:true,dims:true,context:true}),[menu,setMenu]=useState(null),[saved,setSaved]=useState({ok:true,at:Date.now()}),[q,setQ]=useState('');
 const narrow=useNarrow(),tRef=useRef(),planApi=useRef(null);
 const lvRef=useRef(0);
 useEffect(()=>{if(ARCH)GH.unlock();},[]);
 const apply=useCallback((fn,commit=true)=>setHist(h=>{let next=typeof fn==='function'?fn(h.present):fn;if(next===h.present)return h;if(lvRef.current&&next&&next.items&&next.items!==h.present.items){const L=lvRef.current;next={...next,items:next.items.map(i=>i.lv==null?{...i,lv:L}:i)};}return commit?{past:[...h.past.slice(-99),h.present],present:next,future:[]}:{...h,present:next};}),[]);
 const commitFrom=useCallback(snapD=>setHist(h=>h.present===snapD?h:{past:[...h.past.slice(-99),snapD],present:h.present,future:[]}),[]);
 const undo=()=>setHist(h=>h.past.length?{past:h.past.slice(0,-1),present:h.past[h.past.length-1],future:[h.present,...h.future]}:h);
 const redo=()=>setHist(h=>h.future.length?{past:[...h.past,h.present],present:h.future[0],future:h.future.slice(1)}:h);
 const flash=(msg,action,ms)=>{setToast({msg,action});clearTimeout(tRef.current);tRef.current=setTimeout(()=>setToast(null),ms||(action?5000:2600));};
 useEffect(()=>{if(VIEWER)return;const t=setTimeout(()=>{const ok=Store.save(pid,design);Store.setLast(pid);setSaved({ok,at:Date.now()});},350);return ()=>clearTimeout(t);},[design,pid]);
 useEffect(()=>{if(sel&&!design.items.some(i=>i.id===sel))setSel(null);},[design,sel]);
 useEffect(()=>{getDl();if(init.fromSeed)flash('Se agregó un proyecto nuevo con la propuesta. Tus otros proyectos siguen en «Proyectos».',null,7000);},[]);
 useEffect(()=>{const c=e=>{if(!e.target.closest||!e.target.closest('.menu,.menubtn'))setMenu(null);};addEventListener('pointerdown',c);return ()=>removeEventListener('pointerdown',c);},[]);
 const dRef=useRef(design);dRef.current=design;
 useEffect(()=>{window.planner={get:()=>JSON.parse(JSON.stringify(dRef.current)),load:d=>{apply(normalize(d));setSel(null);}};},[]);
 const [level,setLevelS]=useState(0);lvRef.current=level;
 const visL=useMemo(()=>visibleFn(layers),[layers]);const vis=useMemo(()=>it=>visL(it)&&(it.lv||0)===level,[visL,level]);
 const nLv=levelCount(design),ghost=useMemo(()=>level?design.items.filter(i=>i.type==='wall'&&(i.lv||0)===level-1):null,[design.items,level]);
 const setLevel=l=>{setSel(null);setLevelS(l);};
 useEffect(()=>{if(level>=nLv)setLevelS(nLv-1);},[nLv]);
 const setVer=i=>{setVerI(i);setHist({past:[],present:normalize(VD.versions[i].design),future:[]});setSel(null);};
 const approve=()=>{const v=VD.versions[ver];window.open(waLink(VD.whatsapp||CFG.whatsapp,`Hola, soy ${VD.client||'tu cliente'}. Apruebo la versión ${v.n} de «${VD.project}».\n${location.href.split('#')[0]}`),'_blank','noopener');};
 const viewDesign=useMemo(()=>({...design,items:design.items.filter(visL),site:{...design.site,context:design.site.context&&layers.context}}),[design,visL,layers.context]);

 const openProject=(id,d)=>{Store.save(pid,dRef.current);const dd=d||Store.load(id);if(!dd){flash('No se pudo abrir el proyecto');return;}Store.save(id,dd);Store.setLast(id);setPid(id);setHist({past:[],present:dd,future:[]});setSel(null);setTool('select');setModal(null);setShots([]);};
 const createProject=(tpl,name,w,d)=>{const base=tpl==='seed'?clone(seed):tpl==='simple'?sampleDesign():blankDesign(name,w,d);if(tpl!=='blank'){base.name=name||base.name;}openProject(uid(),base);flash(`Proyecto «${base.name}» creado`);};
 const remove=id=>{if(!id)return;apply(d=>({...d,items:d.items.filter(i=>i.id!==id&&i.wall!==id)}));setSel(null);};
 const duplicate=()=>{const it=design.items.find(i=>i.id===sel);if(!it)return;const n={...it,id:uid()};
  if(it.type==='wall')Object.assign(n,{x1:it.x1+0.5,y1:it.y1+0.5,x2:it.x2+0.5,y2:it.y2+0.5});
  else if(it.type==='door'||it.type==='window'){const w=design.items.find(i=>i.id===it.wall);const L=w?wallLen(w):0;n.pos=r2(clamp(it.pos+it.w+0.3,it.w/2,L-it.w/2));}
  else Object.assign(n,{x:r2(it.x+0.5),y:r2(it.y+0.5)});
  apply(d=>({...d,items:[...d.items,n]}));setSel(n.id);};
 const rotate=a=>{const it=design.items.find(i=>i.id===sel);if(!it)return;
  if(it.type==='wall'){const cx=(it.x1+it.x2)/2,cy=(it.y1+it.y2)/2,[ax,ay]=rotPt(it.x1-cx,it.y1-cy,a*deg),[bx,by]=rotPt(it.x2-cx,it.y2-cy,a*deg);apply(d=>({...d,items:d.items.map(i=>i.id===sel?{...i,x1:r2(cx+ax),y1:r2(cy+ay),x2:r2(cx+bx),y2:r2(cy+by)}:i)}));}
  else if(it.type==='door'||it.type==='window')apply(d=>({...d,items:d.items.map(i=>i.id===sel?{...i,flip:!i.flip}:i)}));
  else apply(d=>({...d,items:d.items.map(i=>i.id===sel?{...i,rot:(i.rot+a)%360}:i)}));};
 const nudge=(dx,dy)=>{const it=design.items.find(i=>i.id===sel);if(!it)return;
  apply(d=>({...d,items:d.items.map(i=>{if(i.id!==sel)return i;if(i.type==='wall')return {...i,x1:r2(i.x1+dx),y1:r2(i.y1+dy),x2:r2(i.x2+dx),y2:r2(i.y2+dy)};if(i.type==='door'||i.type==='window'){const w=d.items.find(x=>x.id===i.wall);const L=w?wallLen(w):0;return {...i,pos:r2(clamp(i.pos+dx+dy,i.w/2,L-i.w/2))};}return {...i,x:r2(i.x+dx),y:r2(i.y+dy)};})}));};
 const loadText=text=>{try{const d=normalize(JSON.parse(text));openProject(uid(),d);flash(`«${d.name}» importado como proyecto nuevo · ${d.items.length} elementos`);return true;}catch(e){setModal(m=>({...(m||{kind:'import'}),error:'No se pudo leer: '+(e.message||'JSON inválido')}));return false;}};
 const exportDxf=async()=>{setMenu(null);const fname=fileBase(design.name)+(nLv>1?'-piso'+(level+1):'')+'.dxf',txt=exportDXF(design,level),bytes=new Uint8Array(txt.length);for(let i=0;i<txt.length;i++){const c=txt.charCodeAt(i);bytes[i]=c<256?c:63;}const r=await saveFile(fname,new Blob([bytes],{type:'application/dxf'}),'application/dxf');if(r==='saved')flash('DXF exportado: '+fname+' (metros, capas por tipo)');else if(r==='declined')flash('Descarga cancelada');else flash('No se pudo descargar el DXF');};
 const exportPdf=async()=>{setMenu(null);if(view!=='2d'){setView('2d');await new Promise(r=>setTimeout(r,250));}setSel(null);setTool('select');await new Promise(r=>setTimeout(r,120));if(!planApi.current){flash('Abre el plano 2D');return;}try{const S=printPlan(planApi.current,design,level);flash(`Plano a escala 1:${S} en A3: elige «Guardar como PDF» en la ventana de impresión`);}catch(e){flash('Este navegador no permitió imprimir: abre el panel en una pestaña propia');}};
 const exportJSON=async()=>{setMenu(null);const text=JSON.stringify(design,null,2),fname=fileBase(design.name)+'.json',r=await saveFile(fname,text,'application/json');if(r==='saved')flash('Proyecto exportado: '+fname);else if(r==='declined')flash('Descarga cancelada');else setModal({kind:'export',text,fname});};
 const exportPlan=async()=>{setMenu(null);if(view!=='2d'){setView('2d');await new Promise(r=>setTimeout(r,250));}setSel(null);setTool('select');if(!planApi.current){flash('Abre el plano 2D para exportar la lámina');return;}planApi.current.fit();await new Promise(r=>setTimeout(r,180));
  try{const blob=await exportSheet(planApi.current,design,level),fname=fileBase(design.name)+(nLv>1?'-piso'+(level+1):'')+'-plano.png',r=await saveFile(fname,blob,'image/png');if(r==='saved')flash('Lámina exportada: '+fname);else if(r==='declined')flash('Descarga cancelada');else setModal({kind:'image',url:URL.createObjectURL(blob),fname});}catch(e){flash('No se pudo exportar la lámina: '+e.message);}};

 useEffect(()=>{const onKey=e=>{const tg=(e.target.tagName||'').toLowerCase();if(tg==='input'||tg==='textarea'||tg==='select'||modal)return;const mod=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
  if(VIEWER&&mod)return;
  if(mod&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return;}
  if(mod&&k==='y'){e.preventDefault();redo();return;}
  if(mod&&k==='d'){e.preventDefault();duplicate();return;}
  if(mod&&k==='s'){e.preventDefault();exportJSON();return;}
  if(VIEWER){if(k==='?')setModal({kind:'help'});return;}
  if(mod)return;
  if((k==='delete'||k==='backspace')&&sel){e.preventDefault();remove(sel);return;}
  if(view!=='2d')return;
  if(k==='?'){setModal({kind:'help'});return;}
  const st=e.shiftKey?1:(snap||0.05);
  if(sel&&k.startsWith('arrow')){e.preventDefault();nudge(k==='arrowleft'?-st:k==='arrowright'?st:0,k==='arrowup'?-st:k==='arrowdown'?st:0);return;}
  const map={v:'select',m:'wall',h:'room',p:'door',n:'window',d:'measure'};
  if(k==='r'&&sel)rotate(e.shiftKey?-15:90);else if(map[k])setTool(map[k]);};
  addEventListener('keydown',onKey);return ()=>removeEventListener('keydown',onKey);});

 const lotSet=(k,v)=>apply(d=>({...d,lot:{...d.lot,[k]:r2(clamp(v,2,2000))}}));
 const pick=id=>{setTool(tool===id?'select':id);if(view!=='2d'&&id!=='select')setView('2d');};
 const TB=(id,label,icon,extra)=>html`<button key=${id} className=${'tb'+(tool===id?' on':'')} onClick=${()=>pick(id)}>${icon}<span>${label}</span>${extra&&html`<small>${extra}</small>`}</button>`;
 const ql=q.trim().toLowerCase(),match=n=>!ql||n.toLowerCase().includes(ql);
 const zoneList=Object.entries(ZONES).filter(([,z])=>match(z.name)),furnList=Object.entries(FURN).filter(([,f])=>match(f.name));
 const savedTxt=saved.ok?`Guardado ${new Date(saved.at).toLocaleTimeString(CFG.locale,{hour:'2-digit',minute:'2-digit'})}`:'No se pudo guardar: exporta el proyecto';

 return html`<div className="app">
  <header className="top">
   <div className="brand"><div className="mark" title=${CFG.name}><i></i></div><div className="bname"><b>${CFG.name}${ARCH?' · Panel':''}</b>${VIEWER?html`<span className="pname ro">${VD.project}</span>`:html`<input className="pname" aria-label="Nombre del proyecto" value=${design.name} onChange=${e=>apply(d=>({...d,name:e.target.value}),false)}/>`}</div>${VIEWER?html`<span className="saved ver">Versión ${VD.versions[ver].n} de ${VD.versions.length}</span>`:html`<span className=${'saved'+(saved.ok?'':' bad')} title="Tu trabajo se guarda solo en este navegador">${savedTxt}</span>`}</div>
   <div className="seg" role="tablist"><button className=${view==='2d'?'on':''} onClick=${()=>setView('2d')}>Plano 2D</button><button className=${view==='3d'?'on':''} onClick=${()=>{setView('3d');setTool('select');}}>3D</button><button className=${view==='real'?'on':''} onClick=${()=>{setView('real');setTool('select');}}>Realista</button></div>
   ${VIEWER?html`<div className="acts"><button className="btn" onClick=${approve}><span className="t">Aprobar versión</span><span className="m">Aprobar</span></button><button className="btn pri" onClick=${()=>setModal({kind:'comment'})}>Comentar</button><button className="btn ico" title="Ayuda" aria-label="Ayuda" onClick=${()=>setModal({kind:'help'})}>?</button></div>`:html`<div className="acts">
    ${ARCH&&html`<button className="btn pub" onClick=${()=>setModal({kind:'publish'})}><${Ico} d=${IC.send}/><span className="t">Publicar al cliente</span></button>`}${ARCH&&html`<button className="btn ico" title="Contraseña y sesión del panel" aria-label="Contraseña del panel" onClick=${()=>setModal({kind:'password'})}><${Ico} d=${IC.lock}/></button>`}
    <button className="btn" onClick=${()=>setModal({kind:'projects'})}><${Ico} d=${IC.folder}/><span className="t">Proyectos</span></button>
    <button className="btn" onClick=${()=>setModal({kind:'new'})}><${Ico} d=${IC.plus}/><span className="t">Nuevo</span></button>
    <button className="btn ico" title="Deshacer (Ctrl Z)" aria-label="Deshacer" disabled=${!hist.past.length} onClick=${undo}><${Ico} d=${IC.undo}/></button>
    <button className="btn ico" title="Rehacer (Ctrl Y)" aria-label="Rehacer" disabled=${!hist.future.length} onClick=${redo}><${Ico} d=${IC.redo}/></button>
    <button className="btn" aria-label="Importar" onClick=${()=>setModal({kind:'import'})}><${Ico} d=${IC.ul}/><span className="t">Importar</span></button>
    <div className="mwrap"><button className="btn pri menubtn" aria-label="Exportar" aria-expanded=${menu==='export'} onClick=${()=>setMenu(menu==='export'?null:'export')}><${Ico} d=${IC.dl}/><span className="t">Exportar</span></button>
     ${menu==='export'&&html`<div className="menu" role="menu"><button role="menuitem" onClick=${()=>{setMenu(null);setModal({kind:'meta'});}}><b>Datos del proyecto</b><small>Cajetín y cuadro de superficies</small></button><button role="menuitem" onClick=${exportPdf}><b>Plano a escala (PDF)</b><small>A3 con escala 1:50 a 1:500 y cajetín</small></button><button role="menuitem" onClick=${exportDxf}><b>DXF para AutoCAD</b><small>Muros, vanos, recintos y textos, en metros</small></button><button role="menuitem" onClick=${exportPlan}><b>Lámina del plano</b><small>PNG con cajetín, escala y norte</small></button><button role="menuitem" onClick=${exportJSON}><b>Archivo del proyecto</b><small>.json para volver a abrirlo</small></button><button role="menuitem" onClick=${()=>{setMenu(null);setView('real');flash('En la vista Realista usa «Capturar imagen»');}}><b>Imagen 3D</b><small>Desde la vista Realista</small></button></div>`}</div>
    <button className="btn ico" title="Ayuda y atajos" aria-label="Ayuda" onClick=${()=>setModal({kind:'help'})}>?</button>
   </div>`}
  </header>
  <div className=${'main'+(VIEWER?' viewer':'')}>
   ${!VIEWER&&html`<aside className="tools">
    ${!narrow&&html`<div className="search"><input type="search" placeholder="Buscar elemento…" value=${q} onChange=${e=>setQ(e.target.value)} aria-label="Buscar elemento"/></div>`}
    ${!ql&&html`<h3>Construir</h3>`}${!ql&&html`<div className="grp">${TB('select','Seleccionar',html`<${Ico} d=${IC.sel} fill/>`,'V')}${TB('room','Habitación',html`<${Ico} d=${IC.room}/>`,'H')}${TB('wall','Muro',html`<${Ico} d=${IC.wall}/>`,'M')}${TB('door','Puerta',html`<${Ico} d=${IC.door}/>`,'P')}${TB('window','Ventana',html`<${Ico} d=${IC.win}/>`,'N')}${TB('measure','Medir',html`<${Ico} d=${IC.ruler}/>`,'D')}</div>`}
    ${zoneList.length>0&&html`<h3>Superficies</h3>`}${zoneList.length>0&&html`<div className="grp">${zoneList.map(([k,z])=>TB('zone:'+k,z.name,html`<i className="sw" style=${{background:z.color}}></i>`))}</div>`}
    ${furnList.length>0&&html`<h3>Mobiliario y paisaje</h3>`}${furnList.length>0&&html`<div className="grp">${furnList.map(([k,f])=>TB('furn:'+k,f.name,html`<i className=${'sw'+(k==='tree'||k==='shrub'?' round':'')} style=${{background:f.color}}></i>`,`${fmt(f.w).replace(/\.?0+$/,'')}×${fmt(f.d).replace(/\.?0+$/,'')}`))}</div>`}
    ${ql&&!zoneList.length&&!furnList.length&&html`<p className="note">Sin resultados para «${q}».</p>`}
   </aside>`}
   <main className="stage">
    ${view==='2d'?html`<${Plan2D} design=${design} vis=${vis} ghost=${ghost} sel=${sel} setSel=${setSel} tool=${tool} setTool=${setTool} apply=${apply} commitFrom=${commitFrom} snap=${snap} dims=${layers.dims} showContext=${layers.context} defs=${defs} flash=${flash} onTemplates=${()=>setModal({kind:'new'})} apiRef=${planApi} readOnly=${VIEWER}/>`:html`<${View3D} key=${view} mode=${view} design=${viewDesign} sel=${sel} setSel=${setSel} shots=${shots} setShots=${setShots} flash=${flash}/>`}
    ${view==='2d'&&(!VIEWER||nLv>1)&&html`<div className="lvchip" role="group" aria-label="Pisos">${Array.from({length:nLv},(_,l)=>html`<button key=${l} className=${l===level?'on':''} onClick=${()=>setLevel(l)}>${LEVEL_NAMES[l]}</button>`)}${!VIEWER&&nLv<4&&html`<button title="Agregar un piso" onClick=${()=>{apply(d=>({...d,levels:nLv+1}));setLevel(nLv);flash(LEVEL_NAMES[nLv]+' agregado: dibuja sobre el piso de abajo');}}>+ Piso</button>`}${!VIEWER&&nLv>1&&level===nLv-1&&!design.items.some(i=>(i.lv||0)===level)&&html`<button title="Quitar este piso vacío" onClick=${()=>{apply(d=>({...d,levels:nLv-1}));setLevel(nLv-2);}}>Quitar</button>`}</div>`}
    ${view==='2d'&&!VIEWER&&html`<div className="lotchip"><b>Terreno</b><${NumField} label="" value=${design.lot.w} min=${2} onChange=${v=>lotSet('w',v)}/><span className="x">×</span><${NumField} label="" value=${design.lot.d} min=${2} onChange=${v=>lotSet('d',v)}/><span className="area">${fmtA(design.lot.w*design.lot.d)} m²</span></div>`}
    <div className="layers"><button className="btn menubtn" aria-expanded=${menu==='layers'} onClick=${()=>setMenu(menu==='layers'?null:'layers')}><${Ico} d=${IC.layers}/><span className="t">Capas</span></button>
     ${menu==='layers'&&html`<div className="menu up" role="menu">${LAYERS.filter(([k])=>view==='2d'||k!=='dims').map(([k,n])=>html`<label key=${k} className="chk"><input type="checkbox" checked=${layers[k]} onChange=${e=>setLayers(l=>({...l,[k]:e.target.checked}))}/>${n}</label>`)}</div>`}</div>
   </main>
   <aside className="props">${VIEWER&&!(view==='real'&&!sel)?html`<${ViewerPanel} design=${design} sel=${sel} data=${VD} ver=${ver} setVer=${setVer} onComment=${()=>setModal({kind:'comment'})} onApprove=${approve}/>`:html`<${Props} key=${sel||'none'} design=${design} sel=${sel} apply=${apply} remove=${remove} duplicate=${duplicate} rotate=${rotate} snap=${snap} setSnap=${setSnap} defs=${defs} setDefs=${setDefs} narrow=${narrow} view=${view}/>`}</aside>
  </div>
  ${toast&&html`<div className="toast" role="status"><span>${toast.msg}</span>${toast.action&&html`<button onClick=${()=>{toast.action.fn();setToast(null);}}>${toast.action.label}</button>`}</div>`}
  ${modal&&html`<${Modal} modal=${modal} setModal=${setModal} loadText=${loadText} pid=${pid} design=${design} openProject=${openProject} createProject=${createProject} flash=${flash} apply=${apply} data=${VD} ver=${ver}/>`}
 </div>`;
}

function Modal({modal,setModal,loadText,pid,design,openProject,createProject,flash,apply,data,ver}){
 const metaClose=()=>setModal(null);
 const [txt,setTxt]=useState(''),[copied,setCopied]=useState(false),[confirmDel,setConfirmDel]=useState(null),[list,setList]=useState(()=>Store.list()),taRef=useRef();
 const [nw,setNw]=useState({tpl:'seed',name:'Mi casa',w:CFG.defaultLot.w,d:CFG.defaultLot.d});
 const close=()=>setModal(null);
 useEffect(()=>{const k=e=>{if(e.key==='Escape')close();};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k);},[]);
 const Shell=(title,body,wide)=>html`<div className="modal" onPointerDown=${e=>{if(e.target===e.currentTarget)close();}}><div className=${'card'+(wide?' wide':'')} role="dialog" aria-label=${title}><div className="chead"><h2>${title}</h2><button className="btn ico" aria-label="Cerrar" onClick=${close}>×</button></div>${body}</div></div>`;
 const TPL=[['seed','Casa en L con patio y piscina','Boceto completo en un terreno de 35 × 60 m, listo para editar.'],['simple','Casa simple','Casa de 16 × 10 m en un terreno de 30 × 50 m.'],['blank','Terreno en blanco','Solo el terreno con tus medidas, para dibujar desde cero.']];
 const newForm=html`<div className="tpls">${TPL.map(([k,t,d])=>html`<button key=${k} className=${'tpl'+(nw.tpl===k?' on':'')} onClick=${()=>setNw(v=>({...v,tpl:k}))}><b>${t}</b><small>${d}</small></button>`)}</div>
  <div className="fgrid"><label className="fld full"><span>Nombre del proyecto</span><div className="inp"><input value=${nw.name} onChange=${e=>setNw(v=>({...v,name:e.target.value}))}/></div></label>
  ${nw.tpl==='blank'&&html`<${NumField} label="Ancho del terreno" value=${nw.w} min=${2} onChange=${v=>setNw(o=>({...o,w:v}))}/><${NumField} label="Largo del terreno" value=${nw.d} min=${2} onChange=${v=>setNw(o=>({...o,d:v}))}/>`}</div>
  <div className="row"><button className="btn pri" onClick=${()=>createProject(nw.tpl,nw.name.trim()||'Mi casa',nw.w,nw.d)}>Crear proyecto</button></div>`;
 if(modal.kind==='password')return Shell('Contraseña del panel',html`<${PasswordModal} close=${metaClose} flash=${flash}/>`);
 if(modal.kind==='meta')return Shell('Datos del proyecto',html`<${MetaModal} design=${design} apply=${apply} close=${metaClose} flash=${flash}/>`);
 if(modal.kind==='publish')return Shell('Publicar para el cliente',html`<${PublishModal} design=${design} pid=${pid} apply=${apply} close=${close} flash=${flash} openGithub=${()=>setModal({kind:'github'})}/>`);
 if(modal.kind==='github')return Shell('Conectar GitHub',html`<${GithubModal} close=${()=>setModal({kind:'publish'})} flash=${flash}/>`);
 if(modal.kind==='comment')return Shell('Comentar esta versión',html`<${CommentModal} data=${data} ver=${ver} close=${close}/>`);
 if(modal.kind==='welcome')return Shell(`Bienvenido a ${CFG.name}`,html`<p>${CFG.tagline}. Dibuja el terreno y la casa en planta, míralos en 3D y recórrelos como si estuvieras ahí. Tu trabajo se guarda solo en este navegador.</p>
  <ol className="steps"><li><b>Plano 2D:</b> muros, habitaciones, puertas, superficies y muebles con medidas exactas.</li><li><b>3D y Realista:</b> luz solar por hora y estación, techo automático y modo espectador.</li><li><b>Exportar:</b> lámina del plano en PNG, archivo del proyecto e imágenes 3D.</li></ol>
  <div className="row"><button className="btn pri" onClick=${close}>Empezar con la casa de ejemplo</button><button className="btn" onClick=${()=>setModal({kind:'new'})}>Elegir otra plantilla</button></div>`);
 if(modal.kind==='new')return Shell('Nuevo proyecto',newForm);
 if(modal.kind==='projects'){const fmtD=t=>new Date(t).toLocaleString(CFG.locale,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  return Shell('Mis proyectos',html`<p>Guardados en este navegador. Para usarlos en otro equipo, expórtalos como archivo.</p>
  <div className="plist">${list.map(p=>html`<div key=${p.id} className=${'pitem'+(p.id===pid?' cur':'')}><div><b>${p.id===pid?design.name:p.name}</b><small>${p.client?`Cliente: ${p.client} · `:''}${p.lot?`${fmt(p.lot.w)} × ${fmt(p.lot.d)} m · `:''}${p.items||0} elementos · ${fmtD(p.updated)}</small></div>
   <div className="pacts">${p.id===pid?html`<span className="tag">Abierto</span>`:html`<button className="btn" onClick=${()=>openProject(p.id)}>Abrir</button>`}<button className="btn" onClick=${()=>{const d=p.id===pid?design:Store.load(p.id);if(d){const c=clone(d);c.name=d.name+' (copia)';const id=uid();Store.save(id,c);setList(Store.list());flash('Copia creada');}}}>Duplicar</button>
   ${p.id!==pid&&html`<button className="btn del" onClick=${()=>{if(confirmDel===p.id){Store.remove(p.id);setList(Store.list());setConfirmDel(null);}else setConfirmDel(p.id);}}>${confirmDel===p.id?'¿Eliminar?':'Eliminar'}</button>`}</div></div>`)}</div>
  <div className="row"><button className="btn pri" onClick=${()=>setModal({kind:'new'})}>Nuevo proyecto</button></div>`,true);}
 if(modal.kind==='help')return Shell('Ayuda y atajos',html`<div className="kbd2">
  ${[['V','Seleccionar'],['H','Habitación (arrastra un rectángulo)'],['M','Muro'],['P','Puerta'],['N','Ventana'],['D','Medir distancias'],['R','Rotar 90° (Shift R: 15°)'],['Supr','Eliminar'],['Ctrl D','Duplicar'],['Ctrl Z / Ctrl Y','Deshacer / Rehacer'],['Ctrl S','Exportar proyecto'],['Flechas','Mover (Shift: 1 m)'],['Esc','Cancelar / terminar']].map(([k,v])=>html`<div key=${k}><kbd>${k}</kbd><span>${v}</span></div>`)}</div>
  <p className="note">En 3D: arrastra para girar, dos dedos o clic derecho para desplazar, rueda o pellizco para zoom. En el modo espectador, el círculo o W A S D para caminar.</p>`);
 if(modal.kind==='image')return Shell('Lámina del plano',html`<img className="shot" src=${modal.url} alt="Lámina del plano"/><p>Esta vista no permitió descargar el archivo. Mantén presionada la imagen (o clic derecho) para guardarla como <b>${modal.fname}</b>.</p>`,true);
 if(modal.kind==='export')return Shell('Exportar proyecto',html`<p>Esta vista no permitió descargar el archivo. Copia el texto y guárdalo como <b>${modal.fname}</b>; luego puedes abrirlo con Importar.</p>
  <textarea ref=${taRef} readOnly value=${modal.text} onFocus=${e=>e.target.select()}></textarea>
  <div className="row"><button className="btn pri" onClick=${async()=>{try{await navigator.clipboard.writeText(modal.text);setCopied(true);}catch(e){taRef.current&&taRef.current.select();}}}>${copied?'Copiado':'Copiar JSON'}</button></div>`);
 return Shell('Importar proyecto',html`<p>Abre un archivo .json exportado desde ${CFG.name}, o pega su contenido. Se agrega como proyecto nuevo; el actual queda guardado.</p>
  <label className="btn pri" style=${{justifySelf:'start'}}><${Ico} d=${IC.ul}/>Elegir archivo .json<input type="file" accept=".json,application/json" style=${{display:'none'}} onChange=${e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>loadText(String(r.result));r.readAsText(f);e.target.value='';}}/></label>
  <textarea placeholder='{"name":"Mi casa","lot":{"w":30,"d":50},"items":[…]}' value=${txt} onChange=${e=>setTxt(e.target.value)}></textarea>
  ${modal.error&&html`<div className="err">${modal.error}</div>`}
  <div className="row"><button className="btn pri" disabled=${!txt.trim()} onClick=${()=>loadText(txt)}>Abrir texto pegado</button></div>`);
}

ReactDOM.createRoot(document.getElementById('root')).render(html`<${App}/>`);window.__plannerOk=true;
}
