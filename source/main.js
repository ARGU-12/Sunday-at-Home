import {Software} from './software.js'
import * as T from './three.module.min.js'
import {RoundedBoxGeometry} from './round.js'
import {mergeGeometries} from './utils.js'
const $=s=>document.querySelector(s), C=$('#game'),pi=Math.PI, sin=Math.sin, cos=Math.cos, V=T.Vector3, clamp=T.MathUtils.clamp
let renderer
try{if(!C.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true}))throw Error();renderer=new T.WebGLRenderer({canvas:C,antialias:true,alpha:false,preserveDrawingBuffer:true})}catch(err){renderer=new Software(C);renderer.theme=()=>state.theme+'-'+state.night;renderer.night=()=>state.night}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,60),ray=new T.Raycaster()
scene.background=new T.Color('#fed9a0')
const mats={},geos={}, mat=c=>typeof c!='string'?c:mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.82})
function at(parent,obj,x,y,z){parent.add(obj);obj.position.set(x,y,z);return obj}
const grp=(p,x=0,y=0,z=0)=>at(p,new T.Group(),x,y,z)
function mesh(p,g,c,x,y,z){let m=at(p,new T.Mesh(g,mat(c)),x,y,z);m.castShadow=!m.material.transparent&&!m.material.isMeshBasicMaterial;m.receiveShadow=!m.material.transparent;return m}
function box(p,c,x,y,z,w,h,d,r=0,n=2){let id=[w,h,d,r,n].join();return mesh(p,geos[id]??=r?new RoundedBoxGeometry(w,h,d,n,r):new T.BoxGeometry(w,h,d),c,x,y,z)}
function ball(p,c,x,y,z,w,h=w,d=w){let b=mesh(p,geos.ball??=new T.SphereGeometry(1,24,16),c,x,y,z);b.scale.set(w,h,d);return b}
function cyl(p,c,x,y,z,a,h,b=a,n=32){return mesh(p,new T.CylinderGeometry(a,b,h,n),c,x,y,z)}
function ring(p,c,x,y,z,r,w){return mesh(p,new T.TorusGeometry(r,w,10,52),c,x,y,z)}
function line(p,c,points,w){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(t=>new V(...t))),18,w,7,false),c,0,0,0)}
function tex(w,h,draw){let el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'),w,h);let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function flat(p,m,x,y,z,w,h,ground=false){let a=mesh(p,new T.PlaneGeometry(w,h,w>4?8:1,h>4?12:1),m,x,y,z);a.castShadow=false;if(ground)a.rotation.x=-pi/2;return a}
const ao=new T.MeshBasicMaterial({map:tex(128,128,g=>{let f=g.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'#391702a6');f.addColorStop(.52,'#57240852');f.addColorStop(1,'#44150300');g.fillStyle=f;g.fillRect(0,0,128,128)}),transparent:true,depthWrite:false})
const shadow=(p,x,z,w,d,y=.009)=>flat(p,ao,x,y,z,w,d,true)
const room=grp(scene),cream='#fff0cc',oak='#b96a3b',light='#eda968',dark='#66382a',gold='#ffb643',white='#fffcf0',teal='#349786',pine='#17574e',coral='#ed6239'
const ambient=at(scene,new T.HemisphereLight(0xfff6ea,0xffd5c3,1.77),0,8,2),sun=at(scene,new T.DirectionalLight(0xffebcc,2.14),-4.9,8,4)
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-8,right:8,bottom:-7,top:7,near:.1,far:25});sun.shadow.normalBias=.018;sun.shadow.bias=-.0002
at(scene,new T.DirectionalLight(0xe4f8ff,.58),3,4,4)
const wall=mat('#ffe3b4'),panel=mat('#80b7a3'),sofa=mat('#ef7136'),cupboard=mat('#388f88'),doors=mat('#58b0a1')
let seed=17;function rand(){return (seed=seed*16807%2147483647)/2147483647}
const floor=tex(1536,1536,(g,w,h)=>{
g.fillStyle='#aa6541';g.fillRect(0,0,w,h)
for(let j=0;j<20;j++)for(let i=-1;i<4;i++){let x=i*384+Math.round(rand()*0)+(j%3)*128,y=j*h/20;g.fillStyle=['#dfa366','#e9ae72','#ebb87d','#e9ad6c','#e4a466'][Math.floor(rand()*5)];g.fillRect(x+1,y+1,382,h/20-2);for(let n=0;n<16;n++){g.strokeStyle=rand()<.5?'#aa49221c':'#fff2a928';g.lineWidth=rand()*2.2;g.beginPath();let yy=y+rand()*74,xx=x+rand()*220;g.moveTo(xx,yy);g.bezierCurveTo(xx+65,yy-5,xx+94,yy+4,xx+160,yy);g.stroke()}}})
flat(room,new T.MeshStandardMaterial({map:floor}),0,0,1.8,14,12,true)
box(room,wall,0,3,-4.13,13.4,6,.22)
for(let s of [-1,1]){let side=grp(room,6.65*s,0,2);side.rotation.y=-s*pi/2;for(let j=-5;j<=5;j+=2){box(side,wall,j,3,0,2,6,.2).castShadow=false;box(side,panel,j,.65,.12,2,1.3,.09);box(side,cream,j,1.3,.2,2,.1,.11)};art(side,s*2.52,2.69,.2,1.38,1.55,['#ffd58c','#ff723b','#db7932','#499181','#235f59'])}
box(room,panel,0,.63,-3.96,13.3,1.26,.14)
for(let i=-13;i<=13;i++)box(room,panel,i*.5,.68,-3.87,.044,1.18,.06,.012)
for(let [y,h] of [[1.29,.085],[.105,.19]])box(room,cream,0,y,-3.83,13.2,h,.16,.025)
const windowArt=tex(1024,840,(g,w,h)=>{
let grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#66c5f6');grad.addColorStop(1,'#fffae5');g.fillStyle=grad;g.fillRect(0,0,w,h)
function disk(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
disk(684,188,88,'#fff8c4')
for(let x of [173,441,923]){let y=106+rand()*160;for(let i=-2;i<=2;i++)disk(x+i*44,y+10*Math.abs(i)**2,56-8*Math.abs(i),'#fffff6')}
for(let i=0;i<5;i++){let c=['#95d4cc','#76bc9a','#b1d860','#64b35f','#3a9662'][i];g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=2)g.lineTo(x,400+88*i+sin(x*.008+i*2)*65);g.lineTo(w,h);g.fill();if(i===2)for(let x=0;x<w;x+=37){let y=540+rand()*120;g.fillStyle='#479464';g.beginPath();g.moveTo(x-38,y+40);g.lineTo(x,y-130*rand()-40);g.lineTo(x+38,y+40);g.fill()}}
for(let i=0;i<23;i++)disk(rand()*w,700+rand()*160,rand()*85+60,rand()>.5?'#449855':'#80be52')
})
const sky=new T.MeshBasicMaterial({map:windowArt})
function windowFrame(p,x,y,z,w,h){
let f=grp(p,x,y,z);box(f,light,0,0,-.05,w+.26,h+.25,.13,.06);flat(f,sky,0,0,.03,w,h)
for(let i of [-1,0,1]){box(f,cream,i*w/2,0,.09,i?.12:.07,h+.12,.13,.02);box(f,cream,0,i*h/2,.09,w+.12,i?.12:.07,.13,.02)}
box(f,cream,0,-h/2-.05,.17,w+.43,.13,.43,.045)
box(f,dark,0,h/2+.24,.25,w+.84,.055,.055,.02)
for(let a of [-1,1]){ball(f,light,a*(w/2+.42),h/2+.24,.25,.082);for(let j=0;j<5;j++){let v=cyl(f,j%2?'#e98e27':'#ffb631',a*(w/2+(j-2)*.126),0,.22+.05*(j%2),.12,h+.32+rand()*.07,.137,14);v.rotation.z=a*(2-j)*.018}}}
windowFrame(room,-3.76,2.66,-3.77,3.54,2.66)
function plant(p,x,y,z,s=1,pot=cream){let q=grp(p,x,y,z);q.scale.setScalar(s)
shadow(q,0,0,1.15,.85);cyl(q,pot,0,.27,0,.31,.54,.22);cyl(q,pot,0,.51,0,.337,.1);cyl(q,dark,0,.57,0,.29,.02)
for(let j=0;j<11;j++){let a=j*2.4,r=.16+.18*(j%3),h=.89+rand()*.73;let leaf=grp(q,0,.53,0);leaf.rotation.y=a;line(leaf,'#347645',[[0,0,0],[r*.3,(h-.53)*.76,0],[r,h-.53,0]],.013);let b=ball(leaf,['#4a9952','#82b849','#318055','#6dab41'][j%4],r,h-.53,0,.14,.322,.07);b.rotation.z=-.42-r*1.6}}
function cushion(p,x,y,z,w,h,c,angle){let q=grp(p,x,y,z);q.rotation.set(-.19,angle*.6,angle);box(q,c,0,0,0,w,h,.28,.14,4);for(let s of [-1,1])box(q,cream,s*w*.285,0,.136,.045,h-.15,.016,.008)}
function legs(p,w,d,h){for(let a of [-1,1])for(let b of [-1,1])cyl(p,dark,a*w,h/2,b*d,.078,h,.056)}
let couch=grp(room,-3.58,0,-1.02);couch.rotation.y=.34;shadow(couch,0,0,5.3,2.6);legs(couch,1.42,.51,.39)
box(couch,sofa,0,.45,0,3.62,.49,1.46,.17);box(couch,sofa,0,1.04,-.53,3.47,1.18,.47,.21)
for(let a of [-1,1]){box(couch,sofa,a*1.61,.85,0,.46,.91,1.55,.215,4);box(couch,sofa,a*.68,.78,.095,1.34,.32,1.28,.14);box(couch,sofa,a*.67,1.31,-.34,1.33,.87,.39,.18).rotation.x=-.14}
cushion(couch,-1,.0+1.25,.04,.68,.68,'#ffcc57',.22);cushion(couch,.98,1.25,.03,.69,.66,'#fff0c8',-.24);cushion(couch,-.52,1.2,.19,.59,.56,teal,-.24)
plant(room,-5.7,0,-1,1.46);plant(room,-1.8,0,-2.62,1.12,'#f1ac45')
const cabinet=grp(room,3.28,0,-2.74);cabinet.rotation.y=-.19;legs(cabinet,.97,.4,.32);shadow(cabinet,0,0,4,2)
box(cabinet,cupboard,0,1.82,0,2.39,3.31,1.15,.14)
for(let s of [-1,1]){
box(cabinet,doors,s*.56,1.99,.584,1.085,2.65,.115,.065)
box(cabinet,cupboard,s*.56,2.04,.653,.882,2.34,.06,.03)
box(cabinet,doors,s*.56,2.04,.69,.803,2.26,.055,.027)
for(let y of [2.77,2.9,3.03])box(cabinet,cupboard,s*.56,y,.727,.47,.043,.03,.015)
box(cabinet,gold,s*.17,1.82,.786,.069,.36,.13,.033);ball(cabinet,gold,s*.58,.423,.712,.06)}
box(cabinet,doors,0,.43,.58,2.19,.36,.15,.06);box(cabinet,light,0,3.48,0,2.53,.145,1.26,.065)
for(let i=0;i<2;i++){let q=grp(cabinet,-.37+i*.26,3.72+i*.32,0);q.rotation.y=.16-i*.37;box(q,i?'#eda040':'#b85732',0,0,0,1.28,.31,.76,.075);for(let s of [-1,1])box(q,cream,.4*s,0,0,.085,.324,.77,.037);box(q,dark,0,0,.4,.28,.076,.06,.027)}
plant(cabinet,.82,3.56,0,.55)
const bed=grp(room,5.54,0,-.36);bed.rotation.y=-.25;shadow(bed,0,0,3.5,5)
box(bed,oak,0,.48,0,2.44,.46,3.64,.12);box(bed,light,0,.91,-1.81,2.55,1.8,.22,.11)
box(bed,cream,0,.84,0,2.42,.4,3.62,.18);box(bed,'#e29444',0,.91,.49,2.48,.46,2.74,.178)
box(bed,cream,0,1.19,-1.28,1.76,.4,.76,.2)
for(let i=0;i<4;i++)box(bed,cream,0,.945,-.68+i*.67,2.495,.417,.108,.05)
function book(p,x,y,z,c,h,w=.105){box(p,c,x,y+h/2,z,w,h,.28,.015);box(p,cream,x,y+h*.76,z+.141,w-.02,.022,.008)}
let consoleTable=grp(room,0,0,-3.26);legs(consoleTable,1.21,.32,.32);shadow(consoleTable,0,0,4.35,1.6)
box(consoleTable,oak,0,.62,0,2.88,.84,.9,.09);box(consoleTable,light,0,1.04,0,3,.12,1,.045);box(consoleTable,dark,0,.625,.46,1.05,.59,.018,.009)
for(let a of [-1,1]){box(consoleTable,light,a*.96,.623,.46,.767,.648,.075,.037);ball(consoleTable,gold,.74*a,.63,.54,.044);box(consoleTable,dark,a*1,1.375,0,.38,.55,.42,.045);for(let i=0;i<2;i++){ball(consoleTable,'#2d2424',a*1,1.27+.23*i,.212,.127-i*.05,.127-i*.05,.024);ball(consoleTable,light,a*1,1.27+.23*i,.234,.043-i*.02,.043-i*.02,.016)}}
for(let j=0;j<7;j++)book(consoleTable,-.424+j*.118,.34,.402,[teal,cream,coral,gold,'#427088'][j%5],.32+rand()*.2)
box(consoleTable,'#e59150',0,1.2,.05,1.11,.196,.65,.043)
let vinyl=cyl(consoleTable,'#222128',-.08,1.32,.08,.314,.048);cyl(consoleTable,coral,-.08,1.352,.08,.102,.017);box(consoleTable,cream,.3,1.38,.05,.033,.036,.41,.016).rotation.y=-.44
plant(room,1.57,0,-2.32,.85,cream)
function art(p,x,y,z,w,h,pal){let a=grp(p,x,y,z);box(a,oak,0,0,0,w+.12,h+.12,.105,.04);box(a,white,0,0,.056,w,h,.03)
let t=tex(450,550,(g,W,H)=>{g.fillStyle=pal[0];g.fillRect(0,0,W,H);g.fillStyle=pal[1];g.beginPath();g.arc(285,152,86,0,pi*2);g.fill();for(let i=0;i<3;i++){g.fillStyle=pal[i+2];g.beginPath();g.moveTo(0,H);for(let j=0;j<=W;j++)g.lineTo(j,302+i*78+sin(j*.012+3*i-2.6)*67);g.lineTo(W,H);g.fill()}});flat(a,new T.MeshStandardMaterial({map:t}),0,0,.074,w-.15,h-.15)}
art(room,-.93,2.79,-3.91,1.25,1.56,['#ffd58c','#ff723b','#db7932','#499181','#235f59'])
art(room,.35,2.54,-3.91,.73,.85,['#87d6de','#fff4ba','#599591','#ffbf6a','#ec7444'])
let clock=grp(room,1.23,3.36,-3.86);ring(clock,oak,0,0,0,.379,.053);ball(clock,cream,0,0,0,.36,.36,.035);for(let i=0;i<12;i++)ball(clock,dark,.31*sin(i*pi/6),.31*cos(i*pi/6),.042,.014);line(clock,dark,[[-.17,.094,.059],[0,0,.059],[.1,.215,.059]],.019)
box(room,light,0,4.11,-3.743,3.15,.096,.52,.034)
plant(room,-1.13,4.17,-3.73,.54,coral)
for(let i=0;i<6;i++)book(room,.29+i*.14,4.165,-3.72,[teal,coral,gold,cream][i%4],.37+rand()*.22,.132)
let lamp=grp(room,-5.33,0,-2.6);cyl(lamp,dark,0,1.22,0,.041,2.4);cyl(lamp,cream,0,2.48,0,.34,.61,.58);ball(lamp,gold,0,2.17,0,.161)
plant(room,5.91,0,1.77,.84,'#e57449');plant(room,-6.07,0,1.92,.76,cream)
const rugMat=new T.MeshStandardMaterial({color:0xffffff})
function weave(color){rugMat.map?.dispose();rugMat.map=tex(1024,1024,(g,w,h)=>{g.translate(512,512);for(let [r,c] of [[509,color],[481,cream],[472,color],[450,cream],[396,color],[379,cream],[371,color],[292,'#ffffff28'],[278,color]]){g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,pi*2);g.fill()}
for(let i=0;i<64;i++){g.rotate(pi/32);g.fillStyle=color;g.beginPath();g.moveTo(-19,423);g.lineTo(0,402);g.lineTo(19,423);g.lineTo(0,444);g.fill();if(i%4==0){g.fillStyle=cream;g.beginPath();g.arc(0,334,7,0,2*pi);g.fill()}}
for(let j=0;j<50000;j++){let x=rand()*1024-512,y=rand()*1024-512;if(x*x+y*y<253000){g.fillStyle=rand()>.5?'#30140013':'#ffffff21';g.fillRect(x,y,3,1)}}});rugMat.alphaTest=.5;rugMat.needsUpdate=true}
flat(room,rugMat,0,.016,.84,6.33,4.24,true)
const sunlight=new T.MeshBasicMaterial({color:0xffe6a1,transparent:true,opacity:.22,blending:T.AdditiveBlending,depthWrite:false})
for(let i=0;i<2;i++)for(let j=0;j<2;j++){let q=flat(room,sunlight,-3.14+i*1.41+j*.22,.024,1.4+j*1.37,1.31,1.27,true);q.rotation.z=.19}
function batch(root){root.updateMatrixWorld(true);let batches=new Map();root.traverse(o=>{if(!o.isMesh||o.material.transparent||o.material.map)return;let a=batches.get(o.material)||[];a.push(o);batches.set(o.material,a)});for(let [m,objects] of batches){if(objects.length<2)continue;let geoms=objects.map(obj=>{let geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone();geo.applyMatrix4(obj.matrixWorld);obj.removeFromParent();return geo});mesh(root,mergeGeometries(geoms),m,0,0,0);geoms.forEach(g=>g.dispose())}}batch(room)
const player=grp(scene,0,0,.68),body=grp(player,0,.688,0),head=grp(body,0,1.27,0),feet=[],arms=[],shoes=[],extras=[],tops=[]
const footShadow=shadow(player,0,0,1.8,1.08,.031)
const skin='#d98c64',shirt=new T.MeshStandardMaterial(),pants=new T.MeshStandardMaterial(),shoe=new T.MeshStandardMaterial()
function lathe(p,c,rows,zs){let q=mesh(p,new T.LatheGeometry(rows.map(([y,w])=>new T.Vector2(w,y)),48),c,0,0,0);q.scale.z=zs;return q}
cyl(body,skin,0,.754,0,.163,.315,.19)
lathe(body,shirt,[[-.073,0],[-.073,.28],[-.064,.314],[-.033,.334],[.08,.34],[.32,.316],[.56,.351],[.61,.342],[.66,.301],[.717,.187],[.722,.145],[.71,0]],.729)
cyl(body,shirt,0,.715,0,.187,.047,.223).scale.z=.88
box(body,pants,0,-.071,0,.57,.203,.39,.083)
for(let s of [-1,1]){
let arm=grp(body,s*.312,.561,0);arms.push(arm)
ball(arm,shirt,0,-.067,0,.144,.205,.157)
cyl(arm,shirt,0,-.168,0,.144,.212,.133).scale.z=1.07
cyl(arm,skin,0,-.364,0,.107,.253,.086)
ball(arm,skin,0,-.536,.01,.101,.136,.11);ball(arm,skin,-s*.047,-.51,.091,.056,.075,.05)
if(s<0){cyl(arm,'#3b2d26',0,-.454,0,.098,.067);ball(arm,gold,-.086,-.452,0,.033,.052,.054)}
let leg=grp(body,s*.157,-.043,0);feet.push(leg)
cyl(leg,pants,0,-.225,0,.155,.454,.13).scale.z=1.21;box(leg,pants,0,-.423,0,.272,.097,.325,.043)
let foot=grp(leg,0,-.532,.057);shoes.push(foot)
box(foot,white,0,-.047,0,.306,.098,.51,.048);box(foot,shoe,0,.013,0,.309,.155,.505,.071)
for(let j of [0,1,2])box(foot,cream,0,.091,.047+j*.047,.161,.017,.022,.008)
box(foot,shoe,0,.061,-.093,.285,.108,.27,.046)
}
const logo=grp(body,.151,.475,.218)
ball(logo,gold,0,0,0,.047,.047,.012);for(let i=0;i<8;i++)ball(logo,gold,.065*cos(i*pi/4),.065*sin(i*pi/4),0,.009)
logo.rotation.y=.37
let hoodie=grp(body);ball(hoodie,shirt,0,.67,-.164,.314,.161,.209);for(let s of [-1,1])line(hoodie,cream,[[s*.116,.712,.128],[s*.085,.61,.255],[s*.097,.441,.251]],.011)
box(hoodie,shirt,0,.127,.218,.36,.175,.064,.03)
let stripes=grp(body)
for(let j=0;j<4;j++){let y=.066+j*.139,w=[.343,.333,.323,.34][j];cyl(stripes,cream,0,y,0,w,.055,w+.004).scale.z=.747}
let collar=grp(body);for(let s of [-1,1])box(collar,cream,s*.11,.668,.155,.174,.142,.037,.018).rotation.set(-.83,s*.22,s*.4)
for(let j=0;j<3;j++)ball(collar,cream,0,.584-j*.093,.253,.016)
const specs=grp(head,0,0,0),hat=grp(head),beanie=grp(head),phones=grp(head),crown=grp(head)
extras.push(null,specs,hat,beanie,phones,crown)
for(let s of [-1,1]){
specs.position.y=-.062;let lens=grp(specs,s*.193,.049,.454);lens.rotation.y=s*.28
box(lens,'#201f26',0,0,0,.347,.209,.071,.035);box(lens,'#304453',0,0,.031,.286,.161,.032,.016);box(lens,'#69818a',-.075,.026,.049,.067,.018,.006).rotation.z=.76
line(specs,'#242328',[[s*.337,.09,.43],[s*.439,.084,.269],[s*.455,.03,-.01]],.018)
ball(phones,'#2d3747',s*.474,.014,0,.109,.195,.181);ball(phones,'#f1a336',s*.551,.014,0,.057,.151,.143)
}
box(specs,'#201f26',0,.091,.476,.135,.041,.046,.017)
line(phones,'#2d3747',Array.from({length:15},(_,i)=>[.491*cos(i*pi/14),.636*sin(i*pi/14),-.015]),.041)
ball(hat,'#224e61',0,.399,-.033,.466,.294,.49);ball(hat,'#265b69',0,.33,.346,.46,.046,.377);ball(hat,cream,0,.692,-.031,.047,.029,.047);ball(hat,gold,0,.479,.442,.065,.065,.027)
ball(beanie,'#db5326',0,.44,0,.466,.332,.495);cyl(beanie,'#ff7737',0,.338,0,.458,.16,.472).scale.z=1.05;ball(beanie,cream,0,.777,-.019,.098)
cyl(crown,gold,0,.535,0,.401,.193,.378)
for(let j=0;j<10;j++){let a=j*pi/5;cyl(crown,gold,.344*cos(a),.702,.344*sin(a),.009,.191,.122,6);ball(crown,coral,.344*cos(a),.799,.344*sin(a),.031)}
function image(src){return new Promise((ok,no)=>{let i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})}
async function face(){
let [front,hair]=await Promise.all([image('head.jpg'),image('hair.jpg')])
let rows=[[0,268,1,0,0,0],[22,260,89,116,119,0],[50,257,142,171,180,0],[100,247,193,215,229,0],[163,247,220,234,264,0],[230,245,233,243,282,0],[311,244,226,250,284,0],[342,244,222,247,281,5],[380,244,216,231,275,37],[430,242,211,236,262,64],[466,240,208,246,249,83],[494,239,206,244,234,105],[510,239,205,239,224,112],[527,240,204,238,216,98],[546,241,203,241,204,44],[559,242,202,245,198,7],[580,244,199,251,178,0],[613,245,190,244,163,0],[655,246,177,236,135,0],[696,246,158,232,92,0],[739,247,124,226,4,0],[759,247,91,209,-82,0],[772,247,47,194,-138,0],[777,247,1,167,-167,0]]
function params(y){let k=1;while(rows[k][0]<y&&k<rows.length-1)k++;let a=rows[k-1],b=rows[k],f=(y-a[0])/(b[0]-a[0]);return a.map((v,i)=>v+(b[i]-v)*f)}
let W=1536,H=848
function sample(img){let g=document.createElement('canvas').getContext('2d');g.canvas.width=img.width;g.canvas.height=img.height;g.drawImage(img,0,0);let d=g.getImageData(0,0,img.width,img.height).data;return(x,y)=>{let j=4*(Math.floor(clamp(y,0,img.height-1))*img.width+Math.floor(clamp(x,0,img.width-1)));return [d[j],d[j+1],d[j+2]]}}
let pic=sample(front),locks=sample(hair)
let map=tex(W,H,g=>{let im=g.createImageData(W,H);for(let j=0;j<H;j++){let y=j/H*777,[,cx,r]=params(y)
for(let i=0;i<W;i++){let a=(i/W-.5)*2*pi,t=Math.abs(a),s=Math.sign(a),u=sin(Math.min(t,1.32)),k=clamp((t-.97)/.52,0,1)
let half=s<0?r*.866:r*1.014;if(y<150)half*=.92
let col=pic(cx+s*u*half,y+25-(y/777)*14)
let f=clamp((y-(146+295*clamp((t-1.07)/.7,0,1)+154*clamp((t-1.6)/.49,0,1)))/36,0,1)
let strand=locks(Math.abs((i+19*sin(y*.017))%260-130),Math.abs((j+9*sin(i*.033))%238-119))
let cheek=clamp((y-477)/124,0,1),noise=rand()*14
for(let n=0;n<3;n++){let side=([204,130,92][n]-noise-33*cheek)*f+(strand[n]*.44+13)*(1-f);im.data[(j*W+i)*4+n]=col[n]*(1-k)+side*k}
im.data[(j*W+i)*4+3]=255}}g.putImageData(im,0,0)})
let geometry=new T.PlaneGeometry(1,1,128,112),pos=geometry.attributes.position
for(let i=0;i<pos.count;i++){let y=(.5-pos.getY(i))*777,a=pos.getX(i)*pi*2,[,cx,r,d,b,n]=params(y),x=sin(a)*r,z=(d-b)*.5+(d+b)*.5*cos(a);if(cos(a)>0){z+=n*Math.exp(-(x*x)/(y<464?1420:2070));if(y>345&&y<430)z-=11*Math.exp(-((Math.abs(x)-94)**2)/1369-((y-386)**2)/729)}
pos.setXYZ(i,x*.00194,(391-y)*.00153,z*.00165)}
geometry.computeVertexNormals()
mesh(head,geometry,new T.MeshBasicMaterial({map,color:'#fff5ed'}),0,0,0)
for(let s of [-1,1]){let ear=grp(head,s*.427,-.015,.009);ear.rotation.y=s*.53;ear.rotation.z=-s*.195;ball(ear,skin,0,0,0,.08,.149,.072);ball(ear,'#bf674e',0,.015,.048,.052,.097,.026);ball(ear,skin,-.02*s,-.034,.063,.029,.052,.026)}
}
await face()
const outfits=[
[['Classic','#202128'],['Lagoon','#138c86'],['Hoodie','#ec6b32'],['Sailor','#244971'],['Polo','#b63538'],['Honey','#ecad32']],
[['Denim','#375578'],['Charcoal','#252933'],['Khaki','#bf905c'],['Forest','#3c6149'],['Stone','#dfd8bd'],['Burgundy','#752e41']],
[['Cloud','#fff9ec'],['Coffee','#643c31'],['Cherry','#ca3935'],['Ocean','#267183'],['Black','#24222c'],['Lemon','#edac24']],
[['None','#c4b8ac'],['Shades','#34465b'],['Cap','#265b69'],['Beanie','#ed6c30'],['Headset','#384659'],['Crown','#f7b622']]]
const themes=[['Citrus','#f17138','#52ac9c','#389c98','#ffe3b4','#80b7a3'],['Rose','#ce6370','#95ad72','#d58177','#ffdbcd','#af996b'],['Coast','#3e86b9','#d18345','#267396','#ffedc8','#80b7c3'],['Lavender','#8f73b7','#6a99b6','#886eaf','#f9e4dc','#a299c8']]
let state={wear:[0,0,0,0],day:1,theme:0,done:[],night:false}
try{Object.assign(state,JSON.parse(localStorage.getItem('sunday1')))}catch{}
function save(){try{localStorage.setItem('sunday1',JSON.stringify(state))}catch{}}
function dress(){let [t,b,s,e]=state.wear
shirt.color.set(outfits[0][t][1]);pants.color.set(outfits[1][b][1]);shoe.color.set(outfits[2][s][1])
extras.forEach((v,i)=>{if(v)v.visible=i==e});hoodie.visible=t==2;stripes.visible=t==3;collar.visible=t==4;logo.visible=[0,1,5].includes(t);save()}
let glow=at(scene,new T.PointLight(0xff9c32,0,9),-4.9,2.4,-2.14)
function decorate(){let [,c,d,r,w,b]=themes[state.theme];sofa.color.set(c);doors.color.set(d);cupboard.color.set(d).multiplyScalar(.64);panel.color.set(b);wall.color.set(w);weave(r)
let n=state.night;ambient.intensity=n?1.06:1.77;ambient.color.set(n?0xa9b8ff:0xfff6ea);sun.intensity=n?.4:2.14;glow.intensity=n?12:0;sky.color.set(n?'#535993':'#ffffff');sunlight.visible=!n;save()}
dress();decorate()

const svg=(name,size=24,cls='')=>'<svg width="'+size+'" height="'+size+'" class="'+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round">'+icons[name].map(([tag,o])=>'<'+tag+' '+Object.entries(o).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
const artIcon=(d)=>'<svg viewBox="0 0 52 52" stroke="#53372b" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">'+d+'</svg>'
const dockPics=[
'<path fill="#56c6aa" d="M17 7 6 13 2 24 12 28 15 23 14 44Q26 47 38 44L37 23 40 28 50 24 46 13 35 7Z"/><path fill="#fff7d1" d="M17 7Q26 17 35 7C34 20 18 20 17 7Z"/><path stroke="#297870" d="M18 40h16M8 16l-2 6"/><path fill="#ffda59" stroke-width="1.5" d="m31 21 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>',
'<path fill="#ff8477" d="M24 45C18 40 1 28 3 17 5 5 18 5 24 15 32 4 46 9 45 21 44 31 30 41 24 45Z"/><path stroke="white" fill="none" d="M9 21q-1-6 5-7"/><path fill="#ffda58" d="M40 1Q41 11 50 12 41 13 40 22 38 13 30 12 39 10 40 1Z"/>',
'<path fill="#92502f" d="M8 36h5v9H8zM39 36h5v9h-5z"/><rect x="7" y="9" width="38" height="27" rx="9" fill="#ffb747"/><path d="M26 14V27" stroke="#c77c29"/><path fill="#ffcd5c" d="M3 25C3 18 13 18 13 25V30H39V25C39 18 49 18 49 25V36Q49 41 44 41H8Q3 41 3 36Z"/><path stroke="#fff5c3" d="M13 18q0-4 5-4"/>',
'<path fill="#7eb7ef" d="M8 14H16L19 8H33L36 14H44Q49 14 49 20V38Q49 44 43 44H9Q3 44 3 38V20Q3 14 8 14Z"/><circle fill="#fff8de" cx="26" cy="29" r="11"/><circle fill="#4973a2" cx="26" cy="29" r="6.5"/><path stroke="white" d="M23 27l2-1M40 20h3"/>']
const titles={dress:'Dress up',activities:'Activities',decor:'Decor',photo:'Photo',tasks:'Daily stars',help:'How to play'}
$('#dock').innerHTML=Object.keys(titles).slice(0,4).map((k,i)=>'<button data-go="'+k+'">'+artIcon(dockPics[i])+titles[k]+'</button>').join('')
document.querySelectorAll('[data-i]').forEach(b=>b.innerHTML=svg(b.dataset.i))
const jobs={dress:['Shirt','Change outfit',3.3,2.1,-1.98,2.88,-1.11],rest:['Coffee','Coffee break',-3.63,1.98,-1,-2.62,.39],dance:['Music','Dance',-.14,1.76,-2.77,0,-1.66],nap:['BedDouble','Take a nap',5.13,1.82,.02,3.98,.52],water:['Droplets','Water the plant',-1.74,2.02,-2.35,-.84,-1.42]}
let spots={}
for(let [k,[i,label,x,y,z]] of Object.entries(jobs)){let q=document.createElement('div');q.innerHTML='<button data-go="walk-'+k+'" class="marker" aria-label="'+label+'">'+svg(i,23)+'<span>'+label+'</span></button>';$('#spots').append(q);spots[k]=[q,new V(x,y,z)]}
function hud(){$('#stars').innerHTML=svg('Star',27)+state.done.length+' / 5';$('#day').innerHTML=svg(state.night?'Moon':'Sun',16)+' Day '+state.day+' &nbsp;·&nbsp; '+(state.night?'Evening':'Morning')}
hud()
let menu='',tab=0,spin=0,closeup=false,pose=0,action='',elapsed=0,goal=null,walking=0,phase=0,rotation=.12,nearest='',timer,pressed={},joy=[0,0],drag=null,modeTime=0
function toast(s){let e=$('#toast');e.textContent=s;e.style.display='block';clearTimeout(timer);timer=setTimeout(()=>e.style.display='none',2300)}
function earn(k){if(state.done.includes(k))return;state.done.push(k);hud();save();toast(state.done.length==5?'All 5 stars! Tap the stars to start a new day.':'★  '+jobs[k][1]+'   +1')}
const btn=(a,t,c='')=>'<button class="'+c+'" data-go="'+a+'">'+t+'</button>'
function clothing(t,j,c){let shape=[
'<path fill="'+c+'" d="M18 7 7 12 1 24 12 29 15 24V45H37V24L40 29 51 24 45 12 34 7Q26 16 18 7Z"/>'+(j===2?'<path fill="none" stroke="#fff" d="M23 14v8m6-8v8"/>':j===3?'<path stroke="#fff" d="M17 23H35M17 30H35M17 37H35"/>':j===4?'<path fill="#fff" d="M18 7 26 11 34 7 32 18 26 12 20 18Z"/>':'<circle fill="#ffbf3e" cx="31" cy="20" r="3"/>'),
'<path fill="'+c+'" d="M12 5H40L44 46H30L26 22 22 46H8Z"/><path fill="none" d="M12 11H40M20 11Q19 18 12 18M32 11Q33 18 40 18"/>',
'<path fill="'+c+'" d="M6 17 16 19 24 12Q30 24 43 27Q50 29 48 39H4Z"/><path fill="white" d="M4 35H48V41H4Z"/><path stroke="#caab87" d="m28 22-4 4m10 0-3 3"/>',
['<circle cx="26" cy="26" r="16" stroke="#b09a80" fill="none"/><path stroke="#b09a80" d="m15 15 22 22"/>','<path fill="#30394c" d="M2 19H22V26A10 10 0 0 1 2 26ZM30 19H50V26A10 10 0 0 1 30 26ZM22 22H30"/>','<path fill="#367385" d="M6 31C6 3 39 3 39 29L50 35 38 37Z"/>','<path fill="#ed6337" d="M9 32C9 5 43 5 43 32Z"/><rect x="6" y="30" width="40" height="10" rx="4" fill="#ff8755"/><circle fill="#fff" cx="26" cy="10" r="5"/>','<path stroke-width="6" d="M8 31V25A18 18 0 0 1 44 25V31" fill="none"/><rect fill="#ffaa37" x="4" y="24" width="12" height="18" rx="5"/><rect fill="#ffaa37" x="36" y="24" width="12" height="18" rx="5"/>','<path fill="#ffbe29" d="m4 12 12 11 10-16 10 16 12-11-6 29H10Z"/><path d="M10 35H42"/>'][j]]
return artIcon(shape[t])}
function show(m){menu=m;goal=null;action='';pressed={};joy=[0,0];$('#nub').style.transform='none';modeTime=0;$('#toast').style.display='none';let side=['dress','decor'].includes(m)
$('#hud').style.display=m?'none':'block';$('#shade').className=m&&!side&&m!='photo'?'show':'';$('#photo').className=m=='photo'?'show':''
let p=$('#panel');p.className=m&&m!='photo'?'show'+(side?' side':''):''
if(!m||m=='photo')return
let html='<div class="heading">'+titles[m]+btn('close',svg('X',20),'round')+'</div>'
if(m=='dress'){
html+='<div class="tabs">'+['Tops','Pants','Shoes','Extras'].map((l,i)=>btn('tab-'+i,l,i===tab?'on':'')).join('')+'</div><div class="items">'+outfits[tab].map(([l,c],i)=>btn('wear-'+i,clothing(tab,i,c)+l,'item '+(state.wear[tab]==i?'on':''))).join('')+'</div><div class="actions">'+btn('spin',svg('RefreshCw',20)+' Turn')+btn('shuffle',svg('Shuffle',20))+btn('close',svg('Check',20)+' Done','done')+'</div>'}
if(m=='activities'||m=='tasks'){if(m=='tasks')html+='<small>Try each activity to collect all five stars.</small>'
for(let [k,[i,l]] of Object.entries(jobs))html+=btn('walk-'+k,svg(i)+l+svg('Star',22,state.done.includes(k)?'gold':''),'row')
if(m=='tasks'&&state.done.length==5)html+='<div class="actions">'+btn('day','Start day '+(state.day+1),'done')+'</div>'}
if(m=='decor'){html+='<small>Room colors</small>'+themes.map(([n,c,d,r],i)=>btn('theme-'+i,[c,d,r].map(t=>'<b class="sw" style="background:'+t+'"></b>').join('')+n+(state.theme==i?svg('Check',20):''),'row')).join('')+'<div class="actions">'+btn('light',svg(state.night?'Sun':'Moon',20)+(state.night?' Morning':' Evening'))+btn('close','Done','done')+'</div>'}
if(m=='help')html+='<div class="help"><p>Tap the floor to walk. You can also drag the joystick or use WASD and the arrow keys.</p><p>Tap a floating icon to visit that spot, or press <b>E</b> when you’re nearby. Walking stops an activity.</p><p>Open <b>Dress up</b> to change clothes. Drag him to turn. Try all five activities for a new day.</p><p>Your outfit, decor and stars save in this browser.</p></div><div class="actions">'+btn('close','Got it','done')+'</div>'
p.innerHTML=html;let x=p.querySelector('.round');if(x)x.ariaLabel='Close';let sh=p.querySelector('[data-go=shuffle]');if(sh)sh.ariaLabel='Random outfit'}
function go(a){let [k,v]=a.split('-')
if(k in titles){spin=.025;pose=0;closeup=false;show(k)}
if(k=='close')show('')
if(k=='day'){state.day++;state.done=[];state.night=false;decorate();hud();show('');toast('Good morning!')}
if(k=='full'){if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>toast('Full screen unavailable'));else document.exitFullscreen()}
if(k=='tab'){tab=+v;show('dress')}
if(k=='wear'||k=='shuffle'){if(k=='wear')state.wear[tab]=+v;else state.wear=state.wear.map(()=>Math.floor(Math.random()*6));dress();show('dress');earn('dress')}
if(k=='spin')spin+=pi/2
if(k=='theme'||k=='light'){if(k=='light')state.night=!state.night;else state.theme=+v;decorate();hud();show('decor')}
if(k=='walk'){show('');let j=jobs[v];target(j[5],j[6],v)}
if(k=='pose')pose=(pose+1)%4
if(k=='zoom')closeup=!closeup
if(k=='snap'){renderer.render(scene,camera);let a=document.createElement('a');a.href=C.toDataURL();a.download='Sunday-Day-'+state.day+'.png';a.click();toast('Photo taken!')}}
document.addEventListener('click',e=>{let b=e.target.closest('[data-go]');if(b)go(b.dataset.go)})
$('#shade').onclick=()=>show('')
document.onfullscreenchange=()=>$('#full').innerHTML=svg(document.fullscreenElement?'Minimize':'Maximize')
if(!document.documentElement.requestFullscreen)$('#full').style.display='none'
onkeydown=e=>{if(e.key=='Escape')show('');if(menu)return;pressed[e.code]=1;if(!e.repeat&&e.code=='KeyE'&&nearest)go('walk-'+nearest);if(e.code=='KeyQ')go('dress')}
onkeyup=e=>delete pressed[e.code];onblur=()=>{pressed={};joy=[0,0]}
const stick=$('#stick')
function stickMove(e){let r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,f=Math.max(r.width*.29,Math.hypot(x,y));joy=[x/f,y/f];$('#nub').style.transform='translate('+joy[0]*r.width*.248+'px,'+joy[1]*r.width*.248+'px)'}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stickMove(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))stickMove(e)}
stick.onlostpointercapture=()=>{joy=[0,0];$('#nub').style.transform='none'}
C.onpointerdown=e=>{if(menu=='dress'||menu=='photo'){C.setPointerCapture(e.pointerId);drag=e.clientX;return}if(menu)return;ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
if(ray.intersectObject(player,true).some(a=>!a.object.material.transparent&&a.object.parent.visible)){go('dress');return}
let p=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),new V());if(p){action='';target(clamp(p.x,-5.7,5.7),clamp(p.z,-2.5,3.1))}}
C.onpointermove=e=>{if(drag!==null){spin+=(e.clientX-drag)*.016;drag=e.clientX}}
C.onlostpointercapture=()=>drag=null
const bounds=[[-5.7,-1.42,-2.6,.18],[1.73,5.9,-2.7,-1.35],[4.32,6,-1.45,1.94],[5.35,6.35,1.27,2.27],[-1.95,1.92,-3,-2.02],[-6.59,-5.56,1.34,2.48]]
function open(x,z){return Math.abs(x)<5.76&&z<3.19&&z>-2.6&&!bounds.some(([l,r,t,b])=>x>l&&x<r&&z>t&&z<b)}
function target(x,z,job){
let p=player.position
for(let pass=0;pass<3&&!open(x,z);pass++){
 for(let [l,r,t,b] of bounds)if(x>l&&x<r&&z>t&&z<b){
 let opts=[[x,b+.08],[x,t-.08],[l-.08,z],[r+.08,z]].filter(o=>open(...o)).sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z))
 if(opts.length)[x,z]=opts[0]
 }}
if(!open(x,z))return
let nodes=[{x:p.x,z:p.z,d:0},{x,z,job,d:Infinity}]
for(let [l,r,t,b] of bounds)for(let i of [l-.17,r+.17])for(let j of [t-.17,b+.17])if(open(i,j))nodes.push({x:i,z:j,d:Infinity})
function clear(a,b,d){let steps=Math.ceil(d/.035);for(let i=1;i<steps;i++)if(!open(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps))return false;return true}
for(;;){let u=null;for(let n of nodes)if(!n.vis&&n.d<(u?.d??Infinity))u=n
if(!u||u===nodes[1])break;u.vis=true
for(let b of nodes){let d=Math.hypot(b.x-u.x,b.z-u.z);if(!b.vis&&u.d+d<b.d&&clear(u,b,d)){b.d=u.d+d;b.prev=u}}}
goal=null;for(let u=nodes[1];u.prev;u=u.prev)goal={x:u.x,z:u.z,job:u.job,next:goal}
}
function move(dt){
let p=player.position,x=joy[0]+(pressed.KeyD||pressed.ArrowRight||0)-(pressed.KeyA||pressed.ArrowLeft||0),z=joy[1]+(pressed.KeyS||pressed.ArrowDown||0)-(pressed.KeyW||pressed.ArrowUp||0)
if(menu)x=z=0
if(Math.hypot(x,z)>.06){goal=null;action=''}
else if(goal){x=goal.x-p.x;z=goal.z-p.z
if(Math.hypot(x,z)<.094){let job=goal.job;goal=goal.next;x=z=0;if(job=='dress'){go('dress')}else if(job){action=job;elapsed=0;earn(action)}}
}
let d=Math.hypot(x,z),speed=2.61*dt,was=p.clone()
if(d>.05){let dx=x/d*speed,dz=z/d*speed
if(open(p.x+dx,p.z))p.x+=dx;if(open(p.x,p.z+dz))p.z+=dz
if(was.distanceTo(p)<.00001)goal=null;else rotation=Math.atan2(x,z)}
walking+=(Number(was.distanceTo(p)>.0001)-walking)*Math.min(1,dt*15)
if(walking<.1)rotation=.08
let near='',min=.93;for(let [k,j] of Object.entries(jobs)){let r=Math.hypot(j[5]-p.x,j[6]-p.z);if(r<min){near=k;min=r}}
if(near!==nearest){nearest=near;let b=$('#use');b.style.display=near?'flex':'none';if(near){b.dataset.go='walk-'+near;b.innerHTML=svg(jobs[near][0],20)+jobs[near][1]}}}

const mug=grp(arms[1],0,-.565,.111);cyl(mug,cream,0,.033,0,.114,.211,.098);cyl(mug,dark,0,.138,0,.105,.006);ring(mug,cream,0,.04,-.118,.06,.018).rotation.y=pi/2
const drops=Array.from({length:13},()=>ball(scene,'#67d6ff',0,0,0,.028,.052,.028))
let sleepy=grp(scene,5.24,1.98,-1.34)
for(let j=0;j<3;j++){let t=tex(96,96,g=>{g.fillStyle='white';g.strokeStyle='#584269';g.font='900 72px sans-serif';g.lineWidth=7;g.strokeText('Z',21,74);g.fillText('Z',21,74)});let q=flat(sleepy,new T.MeshBasicMaterial({map:t,transparent:true}),j*.18,j*.28,0,.24+j*.075,.24+j*.075)}
let time=0
function animate(dt){move(dt);time+=dt;phase+=dt*walking*10;elapsed+=dt
if(elapsed>5.5)action=''
let t=time,w=walking,step=sin(phase)*w,dance=action=='dance'||menu=='photo'&&pose==1,nap=action=='nap',sit=action=='rest',water=action=='water',wave=menu=='photo'&&pose==2,proud=menu=='photo'&&pose==3
let theta=menu=='dress'||menu=='photo'?spin:water?-1.77:sit?.34:nap?-.25:rotation
player.rotation.y+=(Math.atan2(sin(theta-player.rotation.y),cos(theta-player.rotation.y)))*(1-Math.exp(-dt*13))
let p=player.position
body.position.set(0,.688+Math.abs(step)*.073+(dance?.13*Math.abs(sin(t*5)):0)+sin(t*2.7)*.006,0)
body.rotation.set(0,0,dance?.18*sin(t*6):0)
footShadow.visible=!nap&&!sit
if(sit){body.position.set(-.73,1.085,-.987).applyAxisAngle(new V(0,1,0),-.34);body.rotation.x=-.14}
if(nap){body.position.set(1.48,1.45,-.66).applyAxisAngle(new V(0,1,0),.25);body.rotation.x=-pi/2}
head.rotation.set(-.087+.021*sin(t*2)+(nap?.49:dance?.13*sin(t*6):0),.047*sin(t*1.6)+step*.09,nap?.19:dance?.134*cos(t*6):.028*sin(t*1.8))
mug.visible=sit||water;sleepy.visible=nap;sleepy.position.y=2.03+.09*sin(t*3)
drops.forEach((v,j)=>{v.visible=water;if(water){let l=(t*1.45+j*.137)%1;v.position.set(-1.56-.18*l+.07*sin(j*6.86),1.42-l*.69,-1.97-l*.58)}})
for(let i=0;i<2;i++){let s=i*2-1;feet[i].rotation.x=sit?-1.49:step*.63*s;feet[i].rotation.z=dance?s*(.18+.16*sin(6*t)):0
let arm=arms[i];arm.rotation.z=s*(.127+.025*cos(t*3)+(dance?1.67+.78*sin(t*5+i*pi):wave&&i?2.36+.32*sin(7*t):proud?1.35:0));arm.rotation.x=-step*s*.577-(sit&&i?1.48+.38*sin(t*3):water&&i?1.78:.045)
if(i)mug.rotation.x=-arm.rotation.x+(water?.9:0)}
}
function size(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,Math.sqrt(2350000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight}
onresize=size;size()
let camX=0,camZ=0,look=1.2,dist=7.5,elev=2.26,ox=0,oy=0,fov=36
function view(dt){let W=innerWidth,H=innerHeight,a=W/H,portrait=a<=.9,p=player.position,fit=menu=='dress',decor=menu=='decor',shot=menu=='photo',k=1-Math.exp(-dt*8.6),tight=shot&&closeup
let tx=fit||shot?p.x:decor?0:action=='nap'?5.38:action=='rest'?-3.2:action=='water'?-1.26:p.x*(a<1?1:.78),tz=fit||shot?p.z:decor?0:action=='rest'?-.65:action=='nap'?-.32:p.z*.65
camX+=(tx-camX)*k;camZ+=(tz-camZ)*k
let off=fit||decor?$('#panel').getBoundingClientRect():null
ox+=((off&&!portrait?(off.width+W-off.right)*.5:0)-ox)*k;oy+=((off&&portrait?off.height*.5:0)-oy)*k
dist+=((fit?portrait?5.12/(1-off.height/H)*.92:5.25:shot?tight?portrait?4.1:3.24:5.91:decor?9.5:8.03)-dist)*k
look+=((tight?1.82:fit||shot?1.28:portrait?1.05:1.38)-look)*k;elev+=((fit||shot?.56:portrait?2.85:2.33)-elev)*k
fov+=((fit||shot?36:portrait?44:36)-fov)*k
camera.fov=fov;camera.setViewOffset(W,H,ox,oy,W,H);camera.position.set(camX,look+elev,camZ+dist);camera.lookAt(camX,look,camZ);camera.updateMatrixWorld()
if(!menu){let used=[];for(let [n,[el,v]] of Object.entries(spots)){let q=v.clone().project(camera),x=(q.x+1)*W/2,y=(1-q.y)*H/2,r=W<741?42:52,skip=x<26||x>W-26||y<(H<520?81:W<741?90:117)||y>H-(H<520?99:133)||used.some(([u,v])=>Math.hypot(u-x,v-y)<r)
let center=new V(p.x,1.88,p.z).project(camera);if(Math.abs((center.x-q.x)*W)<H*.26&&Math.abs((center.y-q.y)*H)<H*.43)skip=true
if(action===n||skip){el.style.display='none';continue}used.push([x,y]);el.style.display='block';el.style.transform='translate('+x+'px,'+(y+Math.sin(time*1.75+v.x)*3)+'px)'}}
}
let last=performance.now()
function frame(now){let dt=Math.min(.23,(now-last)/1000);last=now;let count=Math.max(1,Math.ceil(dt/.04));for(let i=0;i<count;i++)animate(dt/count);view(dt);renderer.render(scene,camera);requestAnimationFrame(frame)}
view(1);frame(last);$('#load').remove()
