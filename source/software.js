import * as T from './three.module.min.js'
// A depth-buffered software path for embedded browsers without WebGL.
export class Software {
constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.shadowMap={};this.textures=new WeakMap();this.v=new Float32Array(1);this.cacheKey=''}
setPixelRatio(){}
setSize(w,h){let s=Math.min(1.5,Math.sqrt(940000/(w*h)));this.w=this.canvas.width=Math.round(w*s);this.h=this.canvas.height=Math.round(h*s);this.image=this.ctx.createImageData(this.w,this.h);this.z=new Float32Array(this.w*this.h);this.base=new Float32Array(this.z.length);this.bg=new Uint8ClampedArray(this.image.data.length);this.cacheKey=''}
render(scene,cam){
scene.updateMatrixWorld();cam.updateMatrixWorld()
this.vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
let key=this.vp.elements.map(n=>Math.round(n*2200)).join()+':'+this.theme()
let room=scene.children[0]
if(key!==this.cacheKey){this.image.data.fill(245);this.z.fill(0);this.draw(room);this.base.set(this.z);this.bg.set(this.image.data);this.cacheKey=key}
else {this.image.data.set(this.bg);this.z.set(this.base)}
for(let i=1;i<scene.children.length;i++)this.draw(scene.children[i])
this.ctx.putImageData(this.image,0,0)
}
draw(group){let translucent=[]
group.traverseVisible(o=>{if(o.isMesh||o.isSprite){if(o.material.transparent)translucent.push(o);else this.drawMesh(o)}})
for(let o of translucent)this.drawMesh(o)}
drawMesh(obj){
let m=obj.material;if(!m.visible)return
let g=obj.geometry,att=g.attributes,p=att.position.array,n=att.normal?.array,uv=att.uv.array,inds=g.index?.array,ct=att.position.count
let mf=new T.Matrix4().multiplyMatrices(this.vp,obj.matrixWorld).elements,normal=new T.Matrix3().getNormalMatrix(obj.matrixWorld).elements
let w=this.w,h=this.h,D=this.image.data,Z=this.z
if(this.v.length<ct*6)this.v=new Float32Array(ct*6)
let v=this.v,c=m.color.clone().convertLinearToSRGB(),R=c.r,G=c.g,B=c.b
let basic=m.isMeshBasicMaterial||obj.isSprite,night=this.night(),ambient=night?.52:.762,power=night?.18:.37
let texture=m.map,tw=0,th=0,tex=null
if(texture){tw=texture.image.width;th=texture.image.height;tex=this.textures.get(texture);if(!tex){tex=texture.image.getContext('2d').getImageData(0,0,tw,th).data;this.textures.set(texture,tex)}}
for(let i=0,k=0;i<ct;i++,k+=6){
let j=i*3,x=p[j],y=p[j+1],z=p[j+2]
let q=1/(mf[3]*x+mf[7]*y+mf[11]*z+mf[15])
v[k]=((mf[0]*x+mf[4]*y+mf[8]*z+mf[12])*q+1)*w*.5
v[k+1]=(1-(mf[1]*x+mf[5]*y+mf[9]*z+mf[13])*q)*h*.5
v[k+2]=q;v[k+3]=uv[i*2]*q;v[k+4]=(1-uv[i*2+1])*q
if(basic){v[k+5]=1;continue}
x=n[j];y=n[j+1];z=n[j+2]
let nx=normal[0]*x+normal[3]*y+normal[6]*z,ny=normal[1]*x+normal[4]*y+normal[7]*z,nz=normal[2]*x+normal[5]*y+normal[8]*z,len=Math.sqrt(nx*nx+ny*ny+nz*nz)||1
v[k+5]=ambient+.115*ny/len+power*Math.max(0,(-.52*nx+.696*ny+.49*nz)/len)
}
let N=inds?inds.length:ct,blend=m.transparent,opacity=m.opacity
for(let i=0;i<N;i+=3){
let a=(inds?inds[i]:i)*6,b=(inds?inds[i+1]:i+1)*6,c=(inds?inds[i+2]:i+2)*6
let ax=v[a],ay=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1],dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,area=dx*ey-dy*ex
if(area>=-.001||v[a+2]<=0||v[b+2]<=0||v[c+2]<=0)continue
let x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx))),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
if(x0>x1||y0>y1)continue
let ux=ey/area,uy=-ex/area,vx=-dy/area,vy=dx/area
for(let y=y0;y<=y1;y++){
let u=ux*(x0-ax)+uy*(y-ay),t=vx*(x0-ax)+vy*(y-ay),idx=y*w+x0
for(let x=x0;x<=x1;x++,u+=ux,t+=vx,idx++){
let f=1-u-t;if(u<-.00001||t<-.00001||f<-.00001)continue
let depth=v[a+2]*f+v[b+2]*u+v[c+2]*t
if(depth<Z[idx])continue
let light=v[a+5]*f+v[b+5]*u+v[c+5]*t,red=255,green=255,blue=255,alpha=opacity
if(tex){
let tx=Math.min(tw-1,((v[a+3]*f+v[b+3]*u+v[c+3]*t)/depth*tw)|0),ty=Math.min(th-1,((v[a+4]*f+v[b+4]*u+v[c+4]*t)/depth*th)|0)
let l=(tx+ty*tw)*4;alpha*=tex[l+3]/255;if(alpha<.005)continue
red=tex[l];green=tex[l+1];blue=tex[l+2]}
let o=idx*4;if(!blend)Z[idx]=depth
let rem=1-alpha,L=alpha*light
D[o]=red*R*L+D[o]*rem;D[o+1]=green*G*L+D[o+1]*rem;D[o+2]=blue*B*L+D[o+2]*rem;D[o+3]=255
}}}
}
}
