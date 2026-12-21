import * as THREE from './three.js';
// a modern phone: titanium frame, black glass with thin bezel, screen texture, island, side buttons
export function createPhone(canvas,screenURL,opt){
 opt=opt||{};
 const R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:!!opt.keep});
 R.setClearColor(0,0);R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.NoToneMapping;
 const scene=new THREE.Scene();
 let EX=0,AW=1920,AH=1080,FB=opt.fov||30;const cam=new THREE.PerspectiveCamera(opt.fov||30,1920/1080,1,5000);cam.position.set(0,0,1000);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 // environment: soft studio made of a few big light panels
 const pm=new THREE.PMREMGenerator(R);const env=new THREE.Scene();
 env.background=new THREE.Color(0x9aa4ad);
 const pl=(c,w,h,x,y,z,ry,rx)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry||0;m.rotation.x=rx||0;env.add(m)};
 pl(0xffffff,6,2,0,4,0,0,Math.PI/2);pl(0xeaf4ff,2,6,-5,0,0,Math.PI/2);pl(0xffffff,2,6,5,0,0,-Math.PI/2);pl(0x30363c,10,10,0,-5,0,0,-Math.PI/2);pl(0xdde8f2,10,6,0,0,-6);pl(0xf4f8fb,10,6,0,0,6);
 scene.environment=pm.fromScene(env,0.04).texture;
 // dimensions (mm)
 const SW=65.8,SH=142.7,BZ=2.4,W=SW+2*BZ+1.6,H=SH+2*BZ+1.6,D=7.0,RB=11.5;
 function rr(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,1.5*Math.PI);return s}
 function grid(w,h,r){const G=new THREE.PlaneGeometry(w,h,48,104),a=G.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i);const cx=w/2-r,cy=h/2-r,dx=Math.abs(x)-cx,dy=Math.abs(y)-cy;if(dx>0&&dy>0){const d=Math.hypot(dx,dy);if(d>r){x=Math.sign(x)*(cx+dx*r/d);y=Math.sign(y)*(cy+dy*r/d)}}a.setXY(i,x,y)}return G}
 const g=new THREE.Group();scene.add(g);
 const frameMat=new THREE.MeshStandardMaterial({color:0x6b6f76,metalness:1.0,roughness:0.25});
 const bev=1.6;
 const body=new THREE.ExtrudeGeometry(new THREE.Shape(rr(W-2*bev,H-2*bev,RB-bev).getSpacedPoints(480)),{depth:D-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:6,curveSegments:24});
 body.translate(0,0,-(D-2*bev)/2);
 const bm=new THREE.Mesh(body,[new THREE.MeshBasicMaterial({visible:false}),frameMat]);g.add(bm);
 // front glass (black)
 const glass=new THREE.Mesh(grid(W-1.0,H-1.0,RB-0.5),new THREE.MeshBasicMaterial({color:0x0a0b0d}));
 glass.position.z=D/2+0.05;g.add(glass);
 // screen
 const tex=new THREE.TextureLoader().load(screenURL,()=>{R.__dirty=true;opt.onload&&opt.onload()});tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=R.capabilities.getMaxAnisotropy();
 const sg=grid(SW,SH,RB-BZ-0.5);
 const pos=sg.attributes.position,uv=sg.attributes.uv;for(let i=0;i<pos.count;i++){uv.setXY(i,pos.getX(i)/SW+0.5,pos.getY(i)/SH+0.5)}
 const scr=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));scr.position.z=D/2+0.2;g.add(scr);
 // island
 const isl=new THREE.Mesh(new THREE.ShapeGeometry(rr(20.6,5.8,2.9),24),new THREE.MeshBasicMaterial({color:0x000000}));isl.position.set(0,SH/2-2.6-2.9,D/2+0.35);g.add(isl);
 // a faint reflection layer on the glass
 const refl=new THREE.Mesh(new THREE.ShapeGeometry(rr(W-1.0,H-1.0,RB-0.5),48),new THREE.MeshPhysicalMaterial({color:0x000000,transparent:true,opacity:0.0,roughness:0.05,metalness:0,clearcoat:1,clearcoatRoughness:0.02,transmission:0}));
 // side buttons (left: action + volume x2, right: power)
 const btn=(x,y,h)=>{const m=new THREE.Mesh(new THREE.CapsuleGeometry(0.55,h-1.1,6,12),frameMat);m.position.set(x,y,0);g.add(m)};
 btn(-W/2-0.25,H/2-28,6.5);btn(-W/2-0.25,H/2-40,10);btn(-W/2-0.25,H/2-53,10);btn(W/2+0.25,H/2-45,16);
 const box=[];for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1])box.push(new THREE.Vector3(sx*(W/2-RB*0.29),sy*(H/2-RB*0.29),sz*D/2));
 for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1])for(const t of[0,0.38,0.71,0.92,1]){const a=t*Math.PI/2;box.push(new THREE.Vector3(sx*(W/2-RB+RB*Math.cos(a)),sy*(H/2-RB+RB*Math.sin(a)),sz*D/2))}
 // twist along the long axis: bake mesh offsets into geometry, keep originals, rotate each vertex about Y by tw*(y/H)
 g.updateMatrixWorld(true);const TW=[];g.children.forEach(m=>{if(!m.geometry)return;m.geometry=m.geometry.clone();m.geometry.applyMatrix4(m.matrix);m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.set(1,1,1);m.updateMatrix();TW.push([m.geometry.attributes.position,Float32Array.from(m.geometry.attributes.position.array)])});
 const box0=box.map(v=>v.clone());let curTW={t:0,b:0};
 function twist(tw,tb){if(Math.abs(tw-curTW.t)<1e-4&&Math.abs((tb||0)-(curTW.b||0))<1e-4)return;curTW={t:tw,b:tb||0};const k=tw*Math.PI/180/H,kb=(tb||0)*Math.PI/180/H;
  const f=(x,y,z)=>{const a=k*y,c=Math.cos(a),s=Math.sin(a);let X=c*x+s*z,Z=-s*x+c*z;const b=kb*y*y/H,cb=Math.cos(b),sb=Math.sin(b);return [X,cb*y-sb*Z,sb*y+cb*Z]};
  for(const [at,o] of TW){const a=at.array;for(let i=0;i<a.length;i+=3){const r=f(o[i],o[i+1],o[i+2]);a[i]=r[0];a[i+1]=r[1];a[i+2]=r[2]}at.needsUpdate=true}
  /* bbox stays untwisted so the phone keeps its place */}
 function proj(){const out=[1e9,1e9,-1e9,-1e9];g.updateMatrixWorld();for(const p of box){const v=p.clone().applyMatrix4(g.matrixWorld).project(cam);const x=(v.x+1)/2*AW,y=(1-v.y)/2*(AH+2*EX)-EX;out[0]=Math.min(out[0],x);out[1]=Math.min(out[1],y);out[2]=Math.max(out[2],x);out[3]=Math.max(out[3],y)}return out}
 // pose: rotations in degrees, target bbox centre (cx,cy) and height h in art px
 function setPose(P){twist(P.tw||0,P.tb||0);g.rotation.set(P.rx*Math.PI/180,P.ry*Math.PI/180,P.rz*Math.PI/180,'YXZ');
  let z=0;g.position.set(0,0,z);
  for(let k=0;k<8;k++){const b=proj(),h=b[3]-b[1],cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;
   const dist=cam.position.z-g.position.z;const nd=dist*h/P.h;g.position.z=cam.position.z-nd;
   const fh=2*Math.tan(cam.fov*Math.PI/360)*nd;const ppx=(AH+2*EX)/fh;
   g.position.x+=(P.cx-cx)/ppx;g.position.y-=(P.cy-cy)/ppx;}
  if(P.dy){const fh=2*Math.tan(cam.fov*Math.PI/360)*(cam.position.z-g.position.z);g.position.y-=P.dy/((AH+2*EX)/fh)}
  if(P.dx){const fh=2*Math.tan(cam.fov*Math.PI/360)*(cam.position.z-g.position.z);g.position.x+=P.dx/((AH+2*EX)/fh)}
  const dd=cam.position.z-g.position.z;cam.near=Math.max(1,dd-120);cam.far=dd+120;cam.updateProjectionMatrix();
 }
 function ext(e){EX=e;cam.aspect=AW/(AH+2*EX);fx()}
 function fx(){cam.fov=2*Math.atan(Math.tan(FB*Math.PI/360)*(AH+2*EX)/AH)*180/Math.PI;cam.updateProjectionMatrix()}
 function art(w,h){AW=w;AH=h;cam.aspect=AW/(AH+2*EX);fx()}
 function size(wpx,hpx){R.setPixelRatio(1);R.setSize(wpx,hpx,false)}
 function fov(f){FB=f;fx()}
 function render(){R.render(scene,cam)}
 return {ext,art,setPose,render,size,proj,g,cam,R,fov};
}
