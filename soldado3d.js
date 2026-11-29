/* M.A.T — visor 3D de «Crea tu soldado».
   Figura: «Soldier Full Tactical Gear (LowPolyGameReady)» de DanlyVostok (Sketchfab), CC BY 4.0 — optimizada por M.A.T (texturas reducidas, meshopt).
   Visor nocturno: «AN/PVS-14 NVD» de knolp (Sketchfab), CC BY 4.0, a escala con la longitud oficial.
   Mochilas, cantimploras y similares: modelos aproximados hechos por M.A.T en código; el arma es el modelo del Armero 3D a escala real.
   Traje ghillie (rol Francotirador): tiras generadas por M.A.T en código, pegadas al esqueleto del modelo.
   Pose: M.A.T recoloca los brazos con cinemática inversa para que las manos sujeten el arma elegida. */
import * as THREE from './three.module.min.js';
const EN=()=>window.MAT_LANG==='en';
const L=(es,en)=>EN()?en:es;
const LL=a=>Array.isArray(a)?(EN()?a[1]:a[0]):a;
const VER=(document.querySelector('script[data-v]')||{getAttribute(){return '1';}}).getAttribute('data-v');
const BASE_H=1.809, U2M=1/1.18, PVS_LEN=0.114;
const GRIP={'m4a1':[-0.03,-0.02],'scar-l':[-0.03,-0.01],'scar-h':[-0.03,-0.01],'mp7a1':[-0.02,-0.05],'sr-25':[-0.02,0.0],'m82a1':[-0.03,0.0],'p90':[-0.03,0.02],'aug':[0.05,-0.05],'l85a2':[0.02,-0.05],'m16a4':[-0.065,0.01],'m24':[-0.10,0.0],'awm':[-0.07,0.04],'hk416':[-0.13,-0.04],'hk417':[-0.28,-0.05],'g36':[-0.25,-0.03],'ak74':[-0.21,-0.04],'ak12':[-0.25,-0.06],'famas':[-0.03,-0.05],'tavor':[0.04,-0.05],'mp5':[-0.08,-0.06],'m249':[-0.27,-0.05],'m240':[-0.36,-0.07],'pkm':[-0.33,-0.04]};
const GRIP_PISTOL=[-0.045,-0.035];
/* armas con empuñadura delantera fija: punto de la mano de apoyo [z,y] en unidades del modelo (se ajusta tras revisar la hoja de contactos) */
const LH={};
/* empuñaduras delanteras (la mano agarra la empuñadura) y lanzagranadas bajo el cañón (la mano agarra el lanzagranadas) */
const GRIPS={'afg':1,'rvg':1,'grippod':1}, UGLS={'m203':1,'gp25':1,'gp34':1,'ag36':1};
const HIP={}; /* «al asalto» retirado (3 nov): con este modelo la culata se hundía en el torso; las ametralladoras y el M82 van al hombro como los fusiles */
/* fracción grip→boca donde va la mano de apoyo (mitad/delante del guardamanos; en armas largas, el guardamanos justo delante del brocal) */
const HF={'m24':0.3,'awm':0.3,'m82':0.32,'m82a1':0.32,'sr-25':0.36,'m240':0.36,'pkm':0.33,'m249':0.36,'aug':0.4,'l85a2':0.45,'famas':0.5,'tavor':0.45,'p90':0.42,'mp7':0.55,'mp7a1':0.55,'mp5':0.62};
/* camuflaje sobre tela con textura: conserva el relieve de la tela (luminancia) y cambia el color */
const CAMV=`varying vec3 vCP; uniform mat4 uInv;`;
/* casco: el auricular (cascos de comunicación), sus almohadillas y el micro no llevan funda — zonas UV del auricular en la textura del modelo */
const HSET='float hl0=dot(diffuseColor.rgb,vec3(0.299,0.587,0.114)); bool hsx=(vMapUv.x>0.74&&vMapUv.y<0.60)||(vMapUv.x>0.30&&vMapUv.x<0.53&&vMapUv.y>0.74&&vMapUv.y<0.96)||hl0<HLT;'; /* y lo que en la textura original es plástico negro/gris oscuro (micro, cable, montura) */
function camoTex(m,U,M,helm){ m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,U);
  sh.vertexShader=CAMV+'\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCP=position*1.6;');
  sh.fragmentShader=M.GHEAD+(helm?'uniform float uHL;\n':'')+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(helm?HSET.replace('HLT','uHL'):'bool hsx=false;')+'\nif(uMode>0&&!hsx){ float lum=dot(diffuseColor.rgb,vec3(0.299,0.587,0.114)); vec3 base=diffuseColor.rgb; '+M.GCOL+' diffuseColor.rgb*=clamp(lum/0.16,0.5,1.5); }').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=max(roughnessFactor,0.72);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=min(metalnessFactor,0.2);'); }; /* tela mate: sin zonas satinadas ni «metálicas» en nailon y algodón */
  m.customProgramCacheKey=()=>'matsoldtex3'+(helm?'h':''); }
let SOLP=null, PVSP=null, GL=null;
function loader(){ return GL?Promise.resolve(GL):import('./gltf.min.js').then(G=>{ const l=new G.GLTFLoader(); l.setMeshoptDecoder(G.MeshoptDecoder); GL=l; return l; }); }
function load(u){ return loader().then(l=>new Promise((res,rej)=>l.load(u+'?v='+VER,res,undefined,rej))); }
function rbox(w,h,d,m){ const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); o.castShadow=true; return o; }
function cyl(r,h,m,n){ const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,n||14),m); o.castShadow=true; return o; }
/* cada visor monta su propia copia del soldado (huesos y pieles incluidos; geometría y texturas compartidas): el visor oculto que hace la foto de la tarjeta ya no comparte cuerpo con el visible, así nada suyo (visor nocturno con tiras, arma) se queda flotando en el otro */
function sdClone(s){ const c=s.clone(true), A=[], C=[]; s.traverse(o=>A.push(o)); c.traverse(o=>C.push(o)); const map=new Map(); A.forEach((o,i)=>map.set(o,C[i]));
  C.forEach((o,i)=>{ const a=A[i]; if(o.isSkinnedMesh&&a.skeleton){ o.bind(new THREE.Skeleton(a.skeleton.bones.map(b=>map.get(b)||b),a.skeleton.boneInverses.map(m=>m.clone())),o.bindMatrix); } }); return c; }
/* precarga (Fase 7): soldado.js la pide mientras eliges papel y nivel, así «Equipar» no espera a la descarga del modelo */
export function prefetch(){ if(!SOLP){ SOLP=load('m3d/soldado/soldado_r.glb').catch(e=>{ SOLP=null; throw e; }); SOLP.catch(()=>{}); } }
export async function mount(stage,st,D,M,opt){
  const V=M.viewer(stage,{yaw:0.5,pitch:0.05,zoom:0.6,ease:1}); if(!V) throw new Error('webgl');
  if(!SOLP) SOLP=load('m3d/soldado/soldado_r.glb').catch(e=>{ SOLP=null; throw e; });
  { const rim=new THREE.DirectionalLight(0xdde6ff,0.45); rim.position.set(2.5,3,-4); V.scene.add(rim); const fill=new THREE.DirectionalLight(0xfff2e2,0.4); fill.position.set(3,1.2,3.5); V.scene.add(fill); }
  const g=await SOLP; const body=sdClone(g.scene); /* copia propia: g.scene queda intacta para el siguiente visor */ const holder=new THREE.Group(); holder.add(body); V.holder.add(holder); body.position.set(0,0,0);
  const UF=M.mkU(), UG=M.mkU(), UW=M.mkU(), UA=M.mkU(), UH=Object.assign(M.mkU(),{uHL:{value:0.03}}), UGL=M.mkU(); [UF,UG,UW,UA,UH,UGL].forEach(u=>V.track(u.uInv));
  const bones={}, mesh={};
  body.traverse(o=>{ if(o.isBone) bones[o.name]=o; if(o.isMesh){ mesh[o.name]=o; o.castShadow=true; o.receiveShadow=true; o.frustumCulled=false;
    if(!o.userData.orig) o.userData.orig=o.material; o.material=o.userData.orig.clone();
    /* tela: mate (sin brillo satinado); el relieve de la tela viene del mapa normal del modelo — ver camoTex */
    if(/^(kitel|pants)/.test(o.name)) camoTex(o.material,UF,M); else if(/^helmet/.test(o.name)) camoTex(o.material,UH,M,true); else if(/^(plate|pouches)/.test(o.name)) camoTex(o.material,UG,M); else if(/^gloves/.test(o.name)) camoTex(o.material,UGL,M); } });
  if(!body.userData.rest){ body.userData.rest={}; Object.values(bones).forEach(b=>body.userData.rest[b.name]=b.quaternion.clone()); }
  Object.values(bones).forEach(b=>{ const q=body.userData.rest[b.name]; if(q) b.quaternion.copy(q); });
  body.updateMatrixWorld(true);
  const B=n=>bones['CC_Base_'+n];
  const gearG=new THREE.Group(); body.add(gearG); const gearH=new THREE.Group(); body.add(gearH); const gearC=new THREE.Group(); body.add(gearC); /* gearC: hombreras, siguen al pecho al 100 % */
  const gm={ k:new THREE.MeshStandardMaterial({color:0x26282a,roughness:0.6,metalness:0.1}), p:new THREE.MeshStandardMaterial({color:0x4a4d3b,roughness:0.95}), d:new THREE.MeshStandardMaterial({color:0x3b3d30,roughness:0.95}) };
  [gm.p,gm.d].forEach(m=>M.camoPatch(m,UG));
  let WTOK=0, DEAD=false; /* DEAD: visor cerrado; ninguna carga que llegue tarde (arma, visor nocturno) se añade ya a la escena */ const dropW=o=>{ body.remove(o); const g=o.userData&&o.userData.ghw; if(g){ o.remove(g); g.geometry.dispose(); o.userData.ghw=null; o.userData.ghk=''; } }; let wpn=null, wkey='', wi=null, pvs=null, bc=null, gmRE=null; const GLC={tan:'fde',negro:'negro',od:'od'}; const DBGH={};
  /* sombra de contacto suave bajo el soldado (de pie, rodilla y tumbado): se pinta la cercanía al suelo vista desde abajo y se desenfoca */
  const CS=(()=>{ if(!V.pre||!V.R||!V.ground) return null; const N=256, R=V.R, gr=V.ground;
    const mk=()=>{ const t=new THREE.WebGLRenderTarget(N,N,{depthBuffer:false}); t.texture.generateMipmaps=false; return t; }; const rtA=mk(), rtB=mk(), rtD=new THREE.WebGLRenderTarget(N,N); rtD.texture.generateMipmaps=false;
    const dm=new THREE.MeshDepthMaterial(); dm.depthTest=false; dm.depthWrite=false; dm.side=THREE.DoubleSide;
    dm.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );','float k=1.0-fragCoordZ; gl_FragColor = vec4( vec3( 0.0 ), k*k*0.55 );'); };
    const camC=new THREE.OrthographicCamera(-1,1,1,-1,0,1); camC.rotation.x=Math.PI/2;
    const bs=new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},depthTest:false,depthWrite:false,
      vertexShader:'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
      fragmentShader:'uniform sampler2D t; uniform vec2 d; varying vec2 u; void main(){ vec4 s=texture2D(t,u)*0.2270270270; s+=(texture2D(t,u+d*1.3846153846)+texture2D(t,u-d*1.3846153846))*0.3162162162; s+=(texture2D(t,u+d*3.2307692308)+texture2D(t,u-d*3.2307692308))*0.0702702703; gl_FragColor=s; }'});
    const qs=new THREE.Scene(), qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1); qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),bs));
    const pm=new THREE.MeshBasicMaterial({map:rtA.texture,transparent:true,opacity:0.85,depthWrite:false,toneMapped:false,side:THREE.DoubleSide,color:0x000000});
    pm.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','vec4 sm=texture2D(map,vMapUv); diffuseColor=vec4(0.0,0.0,0.0,sm.a*opacity);'); };
    const plane=new THREE.Mesh(new THREE.PlaneGeometry(1,1),pm); plane.rotation.x=Math.PI/2; plane.renderOrder=-1; plane.frustumCulled=false; V.scene.add(plane);
    let key='', on=true; const kv=new THREE.Vector3();
    function sig(){ let s=gr.position.x.toFixed(3)+gr.position.y.toFixed(3)+gr.position.z.toFixed(3)+gr.scale.x.toFixed(3); ['Hip','Head','L_Hand','R_Hand','L_Foot','R_Foot','L_Calf','R_Calf','Spine02'].forEach(n=>{ const b=bones['CC_Base_'+n]; if(b){ b.getWorldPosition(kv); s+=kv.x.toFixed(3)+kv.y.toFixed(3)+kv.z.toFixed(3); } }); s+=gearG.children.length+'/'+gearG.visible+'/'+(wpn?wpn.uuid:''); return s; }
    function blur(src,dst,dx,dy){ bs.uniforms.t.value=src.texture; bs.uniforms.d.value.set(dx/N,dy/N); R.setRenderTarget(dst); R.render(qs,qc); }
    V.pre((R_,scene)=>{ plane.visible=on&&gr.visible; if(!plane.visible) return; const k=sig(); if(k===key) return; key=k;
      const w=gr.scale.x*0.62, H=Math.max(0.05,gr.scale.x/2.2*0.32); plane.scale.set(w,w,1); plane.position.set(gr.position.x,gr.position.y+0.0015,gr.position.z);
      camC.left=-w/2; camC.right=w/2; camC.top=w/2; camC.bottom=-w/2; camC.near=0; camC.far=H; camC.position.set(gr.position.x,gr.position.y-0.002,gr.position.z); camC.updateProjectionMatrix(); camC.updateMatrixWorld();
      const gv=gr.visible, bg=scene.background, ov=scene.overrideMaterial, sa=R.shadowMap.autoUpdate, sn=R.shadowMap.needsUpdate, cc=R.getClearColor(new THREE.Color()), ca=R.getClearAlpha(), rt=R.getRenderTarget();
      gr.visible=false; plane.visible=false; scene.background=null; scene.overrideMaterial=dm; R.shadowMap.autoUpdate=false; R.shadowMap.needsUpdate=false; R.setClearColor(0x000000,0);
      R.setRenderTarget(rtD); R.clear(); R.render(scene,camC); scene.overrideMaterial=ov;
      blur(rtD,rtB,1.6,0); blur(rtB,rtA,0,1.6); blur(rtA,rtB,3.2,0); blur(rtB,rtA,0,3.2);
      R.setRenderTarget(rt); R.setClearColor(cc,ca); scene.background=bg; gr.visible=gv; plane.visible=true; R.shadowMap.autoUpdate=sa; R.shadowMap.needsUpdate=sn; });
    gr.material.opacity=0.2;
    return { set(v){ on=v; key=''; V.redraw(); }, dirty(){ key=''; }, dispose(){ [rtA,rtB,rtD].forEach(t=>t.dispose()); dm.dispose(); bs.dispose(); pm.dispose(); } };
  })();

  /* ---- cinemática inversa de dos huesos ---- */
  const wp=o=>o.getWorldPosition(new THREE.Vector3());
  function aim(bone,childPos,newPos){ const p=wp(bone); const v1=childPos.clone().sub(p).normalize(), v2=newPos.clone().sub(p).normalize(); if(v1.lengthSq()<1e-8||v2.lengthSq()<1e-8) return;
    const qw=new THREE.Quaternion().setFromUnitVectors(v1,v2); const bw=bone.getWorldQuaternion(new THREE.Quaternion()); const pw=bone.parent.getWorldQuaternion(new THREE.Quaternion());
    bone.quaternion.copy(pw.invert().multiply(qw.multiply(bw))); bone.updateMatrixWorld(true); }
  function ik(side,tgtL,poleL){ const U=B(side+'_Upperarm'), F=B(side+'_Forearm'), H=B(side+'_Hand'); if(!U||!F||!H) return;
    const t=body.localToWorld(tgtL.clone()); const pU=wp(U), a=wp(F).distanceTo(pU), b=wp(H).distanceTo(wp(F)); const d=t.clone().sub(pU); const dist=Math.min(Math.max(d.length(),0.05),a+b-1e-3); const dir=d.normalize();
    const ca=(a*a+dist*dist-b*b)/(2*a*dist), sa=Math.sqrt(Math.max(0,1-ca*ca)); const pole=body.localToWorld(poleL.clone()).sub(body.localToWorld(new THREE.Vector3())).normalize(); const pp=pole.sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
    const E=pU.clone().addScaledVector(dir,a*ca).addScaledVector(pp,a*sa); aim(U,wp(F),E); aim(F,wp(H),pU.clone().addScaledVector(dir,dist)); }
  function handTo(side,dirL){ const H=B(side+'_Hand'); const m=B(side+'_Mid1')||(H&&H.children[0]); if(!H||!m) return; const t=wp(H).add(body.localToWorld(dirL.clone()).sub(body.localToWorld(new THREE.Vector3())).normalize().multiplyScalar(0.08)); aim(H,wp(m),t); }
  /* pose de «preparado bajo»: arma delante del pecho, boca hacia delante y abajo */
  const AXD=new THREE.Vector3(0.16,-0.5,0.85).normalize(), AXDP=new THREE.Vector3(0.06,-0.62,0.78).normalize(); /* pistola: «preparado bajo» con los brazos extendidos, boca hacia el suelo delante del cuerpo */
  function basis(ax){ const z=(ax||AXD).clone(), up=new THREE.Vector3(0,1,0), y=up.sub(z.clone().multiplyScalar(up.dot(z))).normalize(), x=new THREE.Vector3().crossVectors(y,z); return new THREE.Matrix4().makeBasis(x,y,z); }
  /* ---- postura del fusil (Fase 5): «preparado bajo» con el cuerpo perfilado ----
     Culata en el bolsillo del hombro derecho, torso girado ~20-25° (hombro de apoyo adelantado, como en la postura real perfilada),
     cabeza hacia el arma (mejilla cerca de la culata) y mano de apoyo en el guardamanos, en la empuñadura delantera o en el lanzagranadas.
     El giro del torso y el del arma se resuelven por arma con cinemática inversa de dos huesos hasta que el brazo alcanza el punto elegido. */
  const D2R=Math.PI/180, AY=new THREE.Vector3(0,1,0), AX=new THREE.Vector3(1,0,0), TWB=[['Waist',0.3],['Spine01',0.35],['Spine02',0.35]];
  const SH0=new THREE.Vector3(-0.115,1.375,0.105);
  function rotBody(bone,axL,ang){ if(!bone||!ang) return; const ax=axL.clone().applyQuaternion(body.getWorldQuaternion(new THREE.Quaternion())).normalize(); const qa=new THREE.Quaternion().setFromAxisAngle(ax,ang);
    const bw=bone.getWorldQuaternion(new THREE.Quaternion()), pw=bone.parent.getWorldQuaternion(new THREE.Quaternion()); bone.quaternion.copy(pw.invert().multiply(qa.multiply(bw))); bone.updateMatrixWorld(true); }
  function locM(bone){ body.updateMatrixWorld(true); return new THREE.Matrix4().copy(body.matrixWorld).invert().multiply(bone.matrixWorld); }
  const REST={}; function restM(n){ return REST[n]; }
  function resetBones(){ Object.values(bones).forEach(b=>{ const q=body.userData.rest[b.name]; if(q) b.quaternion.copy(q); }); body.updateMatrixWorld(true); }
  resetBones(); ['Spine01','Spine02','Head'].forEach(n=>{ if(B(n)) REST[n]=locM(B(n)); });
  let TWS={tw:0,lean:0};
  function torso(tw,lean){ TWS={tw,lean}; TWB.forEach(([n,w])=>{ rotBody(B(n),AY,-tw*w*D2R); rotBody(B(n),AX,lean*w*D2R); }); }
  function chestM(){ const b=B('Spine02'); return (b&&REST.Spine02)?locM(b).multiply(REST.Spine02.clone().invert()):new THREE.Matrix4(); }
  function headM(){ const b=B('Head'); return (b&&REST.Head)?locM(b).multiply(REST.Head.clone().invert()):new THREE.Matrix4(); }
  /* el equipo de espalda (mochilas, correas, AT4) sigue al pecho; el visor nocturno sigue a la cabeza */
  function backM(){ /* la espalda de la malla gira algo menos que el hueso del pecho: el equipo de espalda sigue a Spine01-Spine02 a medias */ const a=chestM(), b=B('Spine01')&&REST.Spine01?locM(B('Spine01')).multiply(REST.Spine01.clone().invert()):a; const pa=new THREE.Vector3(),qa=new THREE.Quaternion(),sa=new THREE.Vector3(),pb=new THREE.Vector3(),qb=new THREE.Quaternion(),sb=new THREE.Vector3(); a.decompose(pa,qa,sa); b.decompose(pb,qb,sb); return new THREE.Matrix4().compose(pa.lerp(pb,0.5),qa.slerp(qb,0.5),sa); }
  /* marco de la espalda medido sobre la malla con piel (no sobre los huesos): centro y giro de la zona de la espalda del chaleco/chaqueta */
  let BF0=null; function backFrame(Ci){ const m=(mesh.plate_1&&mesh.plate_1.visible)?mesh.plate_1:mesh.kitel_1; if(!m||!m.geometry) return null; body.updateMatrixWorld(true); if(m.skeleton) m.skeleton.update();
    const pos=m.geometry.attributes.position, v=new THREE.Vector3(); let n=0,sx=0,sz=0,sxx=0,sxz=0,sy=0; const st_=Math.max(1,Math.floor(pos.count/4000));
    for(let i=0;i<pos.count;i+=st_){ m.getVertexPosition(i,v); m.localToWorld(v); body.worldToLocal(v); if(Ci) v.applyMatrix4(Ci); if(v.y>1.1&&v.y<1.3&&v.z<-0.1){ n++; sx+=v.x; sz+=v.z; sy+=v.y; sxx+=v.x*v.x; sxz+=v.x*v.z; } }
    if(n<8) return null; const mx=sx/n, mz=sz/n, b=(sxz/n-mx*mz)/Math.max(1e-6,(sxx/n-mx*mx));
    return {c:new THREE.Vector3(mx,sy/n,mz), a:Math.atan(b), m:m.name}; }
  function skinM(){ const C=chestM(), now=backFrame(C.clone().invert()); if(!now||!BF0||now.m!==BF0.m) return null; const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-(now.a-BF0.a)); const p=now.c.clone().sub(BF0.c.clone().applyQuaternion(q)); p.y=now.c.y-BF0.c.y; p.x+=-0.0026*(TWS.tw||0); /* centrada entre los omóplatos visibles: con el torso girado el hombro derecho retrasado ensancha la espalda hacia ese lado */ return C.multiply(new THREE.Matrix4().compose(p,q,new THREE.Vector3(1,1,1))); /* hueso del pecho + la corrección medida en la malla */ }
  const _pc={v:new THREE.Vector3(),M:new THREE.Matrix4(),I:new THREE.Matrix4()};
  function packContact(){ const fp=gearG.userData.fp; if(!fp||!gearG.children.length) return; body.updateMatrixWorld(true); gearG.updateMatrix(); const I=_pc.I.copy(gearG.matrix).invert(), v=_pc.v, M=_pc.M; const inv=new THREE.Matrix4().copy(body.matrixWorld).invert();
    const w=fp.x1-fp.x0, h=fp.y1-fp.y0, xa=fp.x0+w*0.2, xb=fp.x1-w*0.2, ya=fp.y0+h*0.1, yb=fp.y1-h*0.12, ym=(ya+yb)/2; const Z=[9,9], Yc=[0,0], Nc=[0,0], ZA=[[],[]];
    const ms=[mesh.plate_1&&mesh.plate_1.visible?mesh.plate_1:null,mesh.kitel_1].concat(vestMeshes.filter(m=>m.visible)).filter(m=>m&&m.geometry.attributes.skinIndex); /* chaleco y chaqueta: la mochila apoya en el panel trasero del chaleco */
    ms.forEach(m=>{ m.skeleton&&m.skeleton.update(); const g=vgroups(m), n=m.geometry.attributes.position.count, st_=Math.max(1,Math.floor(n/1500)); M.multiplyMatrices(I,inv).multiply(m.matrixWorld);
      for(let i=0;i<n;i+=st_){ if(g[i]!==0) continue; m.getVertexPosition(i,v); v.applyMatrix4(M); if(v.x>xa&&v.x<xb&&v.y>ya&&v.y<yb&&v.z>fp.zf-0.2&&v.z<fp.zf+0.2){ const k=v.y>ym?0:1; ZA[k].push(v.z); Yc[k]+=v.y; Nc[k]++; } } });
    [0,1].forEach(k=>{ if(ZA[k].length>4){ ZA[k].sort((a,b)=>a-b); Z[k]=ZA[k][Math.floor(ZA[k].length*PR.pq)]; } }); /* superficie general de la espalda (no los picos: hombreras arrugadas, hebillas), que se hunden en el acolchado */
    if(Z[0]>8||Z[1]>8) return; const yT=Yc[0]/Nc[0], yB=Yc[1]/Nc[1]; const al=Math.max(-0.2,Math.min(0.2,Math.atan2(Z[0]-Z[1],yT-yB))); /* inclinación: la cara de la mochila apoya arriba y abajo a la vez */
    const yc=(yT+yB)/2, zm=(Z[0]+Z[1])/2-0.003; const q0=gearG.quaternion.clone(), qa=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-al), q1=q0.clone().multiply(qa);
    const Pv=new THREE.Vector3(0,yc,fp.zf); const shift=Pv.clone().applyQuaternion(q0).sub(Pv.clone().applyQuaternion(q1)); const dz=Math.max(-0.12,Math.min(0.15,zm-fp.zf));
    gearG.quaternion.copy(q1); gearG.position.add(shift).add(new THREE.Vector3(0,0,dz).applyQuaternion(q1));
    if((PO==='tumbado'||(ANIMON&&FROMP))&&PR.pmax!=null){ /* tumbado: la mochila queda casi horizontal (pegada y baja); gira sobre su borde inferior. Durante la animación, en proporción a lo tumbado que está el torso */ let wf=1; if(ANIMON){ const s0=lp('Spine01'), s1=lp('NeckTwist01'); const up=s1.sub(s0).normalize().y; wf=THREE.MathUtils.smoothstep(1-Math.abs(up),0.55,0.95); } const ax=new THREE.Vector3(0,1,0).applyQuaternion(gearG.quaternion); const el=Math.asin(Math.max(-1,Math.min(1,ax.y))); const ex_=(el-PR.pmax*D2R)*wf;
      if(ex_>0){ const piv=new THREE.Vector3(0,fp.y0,fp.zf).applyMatrix4(gearG.matrix.compose(gearG.position,gearG.quaternion,gearG.scale)); const side=new THREE.Vector3(1,0,0).applyQuaternion(gearG.quaternion); const qr=new THREE.Quaternion().setFromAxisAngle(side,ex_);
        gearG.position.sub(piv).applyQuaternion(qr).add(piv); gearG.quaternion.premultiply(qr); } if(window.MAT_DEV) window.MAT_PCEL=+(el/D2R).toFixed(1); }
    if(window.MAT_DEV) window.MAT_PC={Z,yT,yB,al:+(al/D2R).toFixed(1),dz:+dz.toFixed(3),el:window.MAT_PCEL}; }
  /* cambio de equipo durante la animación: el juego anterior (p. ej. la mochila grande) se desvanece pegado a la espalda, nunca en el aire */
  let GH=null, ATIME=0;
  function ghostStart(dur){ ghostEnd(); const G=new THREE.Group(); G.name='mat_ghost'; const mk=src=>{ const g=new THREE.Group(); g.matrixAutoUpdate=false; g.matrix.compose(src.position,src.quaternion,src.scale); [...src.children].forEach(c=>g.add(c)); return g; };
    const gG=mk(gearG), gC=mk(gearC); gC.visible=gearC.visible; G.add(gG); G.add(gC); const mats=[]; G.traverse(o=>{ if(o.isMesh&&o.material){ const m=o.material.clone(); m.transparent=true; m.opacity=1; o.material=m; mats.push(m); o.castShadow=false; } });
    body.add(G); GH={G,gG,gC,mats,t0:ATIME,dur}; }
  function ghostEnd(){ if(!GH) return; body.remove(GH.G); GH.G.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); GH.mats.forEach(m=>m.dispose()); GH=null; }
  function ghostTick(){ if(!GH) return; const a=1-Math.min(1,Math.max(0,(ATIME-GH.t0)/GH.dur)); if(a<=0){ ghostEnd(); return; } GH.mats.forEach(m=>m.opacity=a); GH.gG.matrix.compose(gearG.position,gearG.quaternion,gearG.scale); GH.gC.matrix.compose(gearC.position,gearC.quaternion,gearC.scale); GH.G.updateMatrixWorld(true); }
  function follow(){ /* mochilas y hombreras siguen la espalda medida sobre la malla; si no se puede medir, el hueso del pecho */
    const S_=skinM()||backM(); S_.decompose(gearC.position,gearC.quaternion,gearC.scale); S_.decompose(gearG.position,gearG.quaternion,gearG.scale);
    /* mochilas: el punto de apoyo en la espalda sigue exactamente al torso, pero solo el 60 % del giro horizontal del pecho, para que una mochila profunda no se vaya hacia un lado */
    if(BF0){ const q=gearG.quaternion.clone(), f=new THREE.Vector3(0,0,1).applyQuaternion(q); const psi=Math.atan2(f.x,f.z); const qy=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),psi), qr=qy.clone().invert().multiply(q);
      const upY=new THREE.Vector3(0,1,0).applyQuaternion(q).y, kY=0.6+0.4*(1-THREE.MathUtils.smoothstep(upY,0.35,0.85)); /* de pie: 60 % del giro; inclinado o tumbado el giro horizontal deja de tener sentido y la mochila sigue al torso entero */ const q2=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),psi*kY).multiply(qr); const A0=BF0.c.clone(), A1=A0.clone().applyMatrix4(S_); gearG.quaternion.copy(q2); gearG.position.copy(A1.sub(A0.applyQuaternion(q2))); } hipM().decompose(gearH.position,gearH.quaternion,gearH.scale);
    gearC.visible=ANIMON?!((PO==='tumbado'&&GD)||(FROMP&&!GD)):PO!=='tumbado'; /* tumbado: las hombreras quedan bajo los brazos levantados; dibujadas rígidas cruzarían por delante del brazo */
    if(PO==='tumbado'||ANIMON){ /* tumbado y durante la animación: las mochilas se apoyan sobre la espalda real (malla con piel) en cada fotograma, sin hueco ni hundidas */
      let pw=1; if(ANIMON){ const s0=lp('Spine01'), s1=lp('NeckTwist01'); const up=s1.sub(s0).normalize().y; pw=THREE.MathUtils.smoothstep(1-Math.abs(up),0.55,0.95); }
      if(PO==='tumbado'||FROMP){ const d=PRF().multiplyScalar(-PR.packBack*pw); gearG.position.add(d); } /* tumbado: más abajo en la espalda, lejos de la nuca */
      if(mesh.pouches_1_4) mesh.pouches_1_4.visible=pw<0.5; /* la bolsa trasera del cinturón va rígida a la cadera: tumbado quedaría de pie sobre los riñones; se oculta bajo la mochila */
      packContact(); } else if(mesh.pouches_1_4) mesh.pouches_1_4.visible=true;
    ghostTick();
    if(pvs&&pvs.userData.hm){ const m=headM().multiply(pvs.userData.hm); m.decompose(pvs.position,pvs.quaternion,pvs.scale); } }
  function handRoll(side,palmL){ /* gira la mano sobre el eje de los dedos para que la palma mire hacia palmL (cuerpo) */
    const H=B(side+'_Hand'), m=B(side+'_Mid1'), i1=B(side+'_Index1'), p1=B(side+'_Pinky1'); if(!H||!m||!i1||!p1) return;
    const f=wp(m).sub(wp(H)).normalize(), lat=wp(i1).sub(wp(p1)); let n=new THREE.Vector3().crossVectors(f,lat).normalize(); if(side==='R') n.negate();
    const want=palmL.clone().applyQuaternion(body.getWorldQuaternion(new THREE.Quaternion())); want.sub(f.clone().multiplyScalar(want.dot(f))); if(want.lengthSq()<1e-8) return; want.normalize();
    let ang=Math.acos(Math.max(-1,Math.min(1,n.dot(want)))); if(new THREE.Vector3().crossVectors(n,want).dot(f)<0) ang=-ang;
    const qa=new THREE.Quaternion().setFromAxisAngle(f,ang); const bw=H.getWorldQuaternion(new THREE.Quaternion()), pw=H.parent.getWorldQuaternion(new THREE.Quaternion()); H.quaternion.copy(pw.invert().multiply(qa.multiply(bw))); H.updateMatrixWorld(true); }
/* ---- posturas (Fase 5b): «pie» (preparado bajo), «apunta» (apuntando de pie), «rodilla» (rodilla derecha en tierra, apuntando), «tumbado» (cuerpo a tierra, apuntando) ---- */
  const PKEY='mat_soldado_pose', POSES_ON=true; let PO='pie', PRR=30; try{ PO=localStorage.getItem(PKEY)||'pie'; }catch(e){} if(!POSES_ON||!['pie','apunta','rodilla','tumbado'].includes(PO)) PO='pie';
  const HB=B('Hip'), HIP0=HB?HB.position.clone():null; if(HB) REST.Hip=locM(HB);
  const toW=v=>body.localToWorld(v.clone()).sub(body.localToWorld(new THREE.Vector3()));
  function moveHip(dL){ if(!HB) return; HB.position.copy(HB.parent.worldToLocal(wp(HB).add(toW(dL)))); HB.updateMatrixWorld(true); }
  function hipM(){ return (HB&&REST.Hip)?locM(HB).multiply(REST.Hip.clone().invert()):new THREE.Matrix4(); }
  function ikB(U,F,H,tgtL,poleL){ if(!U||!F||!H) return; const t=body.localToWorld(tgtL.clone()); const pU=wp(U), a=wp(F).distanceTo(pU), b=wp(H).distanceTo(wp(F)); const d=t.clone().sub(pU); const dist=Math.min(Math.max(d.length(),0.05),a+b-1e-3); const dir=d.normalize();
    const ca=(a*a+dist*dist-b*b)/(2*a*dist), sa=Math.sqrt(Math.max(0,1-ca*ca)); const pole=toW(poleL).normalize(); const pp=pole.sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
    const E=pU.clone().addScaledVector(dir,a*ca).addScaledVector(pp,a*sa); aim(U,wp(F),E); aim(F,wp(H),pU.clone().addScaledVector(dir,dist)); }
  const lp=n=>body.worldToLocal(wp(B(n)));
  function footTo(side,toeL){ const Fo=B(side+'_Foot'), Tb=B(side+'_ToeBase'); if(Fo&&Tb) aim(Fo,wp(Tb),body.localToWorld(toeL)); }
  function kneel(){ moveHip(new THREE.Vector3(0,-0.43,-0.06));
    { const T=lp('R_Thigh'), Lt=lp('R_Calf').distanceTo(T), Lc=lp('R_Foot').distanceTo(lp('R_Calf')); const ky=0.075, dy=T.y-ky; const K=new THREE.Vector3(T.x-0.015,ky,T.z+Math.sqrt(Math.max(0.0004,Lt*Lt-dy*dy-0.0002)));
      const A=new THREE.Vector3(K.x-0.01,0.115,K.z-Math.sqrt(Math.max(0.01,Lc*Lc-0.0016))); ikB(B('R_Thigh'),B('R_Calf'),B('R_Foot'),A,K.clone().sub(T.clone().add(A).multiplyScalar(0.5))); footTo('R',A.clone().add(new THREE.Vector3(0,-0.08,0.12))); } /* pie derecho apoyado en la punta, sin hundirse en el suelo */
    { const T=lp('L_Thigh'); const A=new THREE.Vector3(T.x+0.05,0.125,T.z+0.43); ikB(B('L_Thigh'),B('L_Calf'),B('L_Foot'),A,new THREE.Vector3(0.1,0.8,1)); footTo('L',A.clone().add(new THREE.Vector3(0.02,-0.08,0.15))); } }
  /* ---- cuerpo a tierra v2 (Fase 6): cuerpo plano y en ángulo de 12° con la línea de tiro (piernas hacia la izquierda), pierna izquierda estirada,
     rodilla derecha flexionada hacia fuera («pierna de rana»), pies apoyados por su cara interior, pecho levantado sobre los dos codos apoyados en el suelo ---- */
  let PACKDY=null, PACKF=0, ANIMON=false, GD=false, FROMP=false; const PR={hdLean:70,hdDrop:0.16,pq:0.75,pmax:6,packBack:0.08,prr:19,prrP:8,ang:12,spread:12,frogAb:80,frogCalf:4,ky:0.075,ay:0.07,hx:0.13,hz:-0.42,ey:0.056,clear:0.025}; let PHY=0.16;
  const RQ={}; { resetBones(); const bq0=body.getWorldQuaternion(new THREE.Quaternion()).invert(); Object.values(bones).forEach(b=>RQ[b.name]=bq0.clone().multiply(b.getWorldQuaternion(new THREE.Quaternion()))); }
  const relQ=b=>body.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(b.getWorldQuaternion(new THREE.Quaternion()));
  const PRF=()=>new THREE.Vector3(-Math.sin(PR.ang*D2R),0,Math.cos(PR.ang*D2R)), PRL=()=>new THREE.Vector3(Math.cos(PR.ang*D2R),0,Math.sin(PR.ang*D2R));
  function rollTo(bone,axL,restL,wantL){ if(!bone||!RQ[bone.name]) return; const ax=axL.clone().normalize(); const n=restL.clone().applyQuaternion(relQ(bone).multiply(RQ[bone.name].clone().invert()));
    n.sub(ax.clone().multiplyScalar(n.dot(ax))); const w=wantL.clone(); w.sub(ax.clone().multiplyScalar(w.dot(ax))); if(n.lengthSq()<1e-8||w.lengthSq()<1e-8) return; n.normalize(); w.normalize();
    let a=Math.acos(Math.max(-1,Math.min(1,n.dot(w)))); if(new THREE.Vector3().crossVectors(n,w).dot(ax)<0) a=-a; rotBody(bone,ax,a); }
  function footFlat(sd,toeDir,soleWant){ const Fo=B(sd+'_Foot'), Tb=B(sd+'_ToeBase'); if(!Fo||!Tb) return; const p=lp(sd+'_Foot'); footTo(sd,p.clone().addScaledVector(toeDir.clone().normalize(),0.16)); body.updateMatrixWorld(true);
    rollTo(Fo,lp(sd+'_ToeBase').sub(lp(sd+'_Foot')),new THREE.Vector3(0,-1,0),soleWant); }
  function proneLegs(){ const F=PRF(), Lx=PRL(), U=AY, V3=THREE.Vector3;
    /* rodilla y tobillo en el plano del suelo: posiciones exactas con la longitud real de muslo y pierna, y el polo hacia la rodilla elegida */
    const onGround=(P,dirH,len,y)=>{ const dy=P.y-y, h=Math.sqrt(Math.max(1e-4,len*len-dy*dy)); return P.clone().addScaledVector(dirH,h).setY(y); };
    { const T=lp('L_Thigh'), Lt=lp('L_Calf').distanceTo(T), Lc=lp('L_Foot').distanceTo(lp('L_Calf')); const s=PR.spread*D2R; const d=F.clone().multiplyScalar(-Math.cos(s)).addScaledVector(Lx,Math.sin(s));
      const K=onGround(T,d,Lt,PR.ky+LOF[0]), A=onGround(K,d,Lc*0.995,PR.ay+LOF[0]); ikB(B('L_Thigh'),B('L_Calf'),B('L_Foot'),A,K.clone().sub(T.clone().add(A).multiplyScalar(0.5)).addScaledVector(Lx,0.04).addScaledVector(U,-0.04)); body.updateMatrixWorld(true);
      footFlat('L',Lx.clone().multiplyScalar(0.85).addScaledVector(F,-0.35).addScaledVector(U,-0.12),F.clone().multiplyScalar(-0.95).addScaledVector(Lx,-0.2).addScaledVector(U,0.1)); }
    { const T=lp('R_Thigh'), Lt=lp('R_Calf').distanceTo(T), Lc=lp('R_Foot').distanceTo(lp('R_Calf')); const ab=PR.frogAb*D2R; const kd=F.clone().multiplyScalar(-Math.cos(ab)).addScaledVector(Lx,-Math.sin(ab));
      const K=onGround(T,kd,Lt,PR.ky+LOF[1]); const c=PR.frogCalf*D2R; const cd=F.clone().multiplyScalar(-Math.cos(c)).addScaledVector(Lx,Math.sin(c)); const A=onGround(K,cd,Lc*0.995,PR.ay+LOF[1]);
      ikB(B('R_Thigh'),B('R_Calf'),B('R_Foot'),A,K.clone().sub(T.clone().add(A).multiplyScalar(0.5))); body.updateMatrixWorld(true);
      footFlat('R',Lx.clone().multiplyScalar(-0.6).addScaledVector(F,-0.75).addScaledVector(U,-0.1),F.clone().multiplyScalar(-0.6).addScaledVector(Lx,0.75).addScaledVector(U,-0.12)); /* pie derecho sobre su borde interno, suela hacia la otra pierna */ } }
  let LOF=[0,0];
  function prone(){ if(!HB) return; rotBody(HB,AX,90*D2R); rotBody(HB,AY,-PR.ang*D2R); const c=lp('Hip'); moveHip(new THREE.Vector3(PR.hx-c.x,PHY-c.y,PR.hz-c.z));
    const lat=PRL(); TWB.forEach(([n,w])=>rotBody(B(n),lat,-PRR*w*D2R)); body.updateMatrixWorld(true); proneLegs(); body.updateMatrixWorld(true); }
  /* suelo: altura mínima de los vértices con piel, por grupos (0 tronco y piernas, 1 brazo izq., 2 brazo dcho., 3 cabeza), en unidades del cuerpo */
  const GRP=new Map();
  function vgroups(m){ let g=GRP.get(m); if(g) return g; const si=m.geometry.attributes.skinIndex, sw=m.geometry.attributes.skinWeight, n=m.geometry.attributes.position.count; g=new Uint8Array(n); const bs=m.skeleton.bones;
    for(let i=0;i<n;i++){ let bi=0,bw=-1; for(let k=0;k<4;k++){ const w=sw.getComponent(i,k); if(w>bw){ bw=w; bi=si.getComponent(i,k); } } const nm=(bs[bi]&&bs[bi].name)||'';
      g[i]=/L_(Clavicle|Upperarm|Forearm|Elbow|Hand|Index|Mid|Ring|Pinky|Thumb)/.test(nm)?1:/R_(Clavicle|Upperarm|Forearm|Elbow|Hand|Index|Mid|Ring|Pinky|Thumb)/.test(nm)?2:/Neck|Head|Facial|Jaw|Eye|Teeth|Tongue/.test(nm)?3:/^CC_Base_L_(Thigh|Calf|Foot|Toe|Knee)/.test(nm)?4:/^CC_Base_R_(Thigh|Calf|Foot|Toe|Knee)/.test(nm)?5:0; } GRP.set(m,g); return g; }
  function lowY(step){ body.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(body.matrixWorld).invert(), r=[9,9,9,9,9,9], v=new THREE.Vector3(), M=new THREE.Matrix4();
    body.traverse(m=>{ if(!m.isSkinnedMesh||!m.visible||!m.geometry.attributes.skinIndex) return; m.skeleton.update(); const g=vgroups(m), n=m.geometry.attributes.position.count; M.multiplyMatrices(inv,m.matrixWorld);
      for(let i=0;i<n;i+=step){ m.getVertexPosition(i,v); v.applyMatrix4(M); if(v.y<r[g[i]]) r[g[i]]=v.y; } }); return r; }
  function objLow(o){ if(!o) return 9; body.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(body.matrixWorld).invert(), v=new THREE.Vector3(), M=new THREE.Matrix4(); let y=9;
    o.traverse(m=>{ if(!m.isMesh||m.isSkinnedMesh) return; let p=m, vis=true; while(p&&p!==body){ if(!p.visible){ vis=false; break; } p=p.parent; } if(!vis) return; if(m.name==='mat_beams'||(m.parent&&m.parent.name==='mat_beams')) return; { let q=m, bip=false; while(q&&q!==o){ if(q.name==='mat_bipod'){ bip=true; break; } q=q.parent; } if(bip) return; }
      const P=m.geometry.attributes.position; M.multiplyMatrices(inv,m.matrixWorld); const st_=Math.max(1,Math.floor(P.count/600)); for(let i=0;i<P.count;i+=st_){ v.fromBufferAttribute(P,i).applyMatrix4(M); if(v.y<y) y=v.y; } }); return y; }
  /* brazo con el codo en el suelo: de las posiciones posibles del codo (un círculo) elige la que queda a la altura ey, hacia el lado indicado; si no llega, la más baja */
  function elbowMin(sd,tgtL){ const pU=lp(sd+'_Upperarm'), a=lp(sd+'_Forearm').distanceTo(pU), b=lp(sd+'_Hand').distanceTo(lp(sd+'_Forearm')); const d=tgtL.clone().sub(pU), dist=Math.min(Math.max(d.length(),0.05),a+b-1e-3), dir=d.normalize();
    const ca=(a*a+dist*dist-b*b)/(2*a*dist), sa=Math.sqrt(Math.max(0,1-ca*ca)); return pU.y+dir.y*a*ca-a*sa*Math.sqrt(Math.max(0,1-dir.y*dir.y)); }
  function ikG(sd,tgtL,ey,side){ const U=B(sd+'_Upperarm'),Fa=B(sd+'_Forearm'),H=B(sd+'_Hand'); if(!U||!Fa||!H) return 0; const pU=lp(sd+'_Upperarm'), a=lp(sd+'_Forearm').distanceTo(pU), b=lp(sd+'_Hand').distanceTo(lp(sd+'_Forearm'));
    const d=tgtL.clone().sub(pU), dist=Math.min(Math.max(d.length(),0.05),a+b-1e-3), dir=d.normalize(); const ca=(a*a+dist*dist-b*b)/(2*a*dist), sa=Math.sqrt(Math.max(0,1-ca*ca)); const c=pU.clone().addScaledVector(dir,a*ca), r=a*sa;
    const e1=new THREE.Vector3(0,-1,0).addScaledVector(dir,dir.y).normalize(), e2=new THREE.Vector3().crossVectors(dir,e1).normalize(); const ymin=c.y+r*e1.y; let pole=e1.clone();
    if(ymin<ey&&r>1e-4){ const t=Math.acos(Math.max(-1,Math.min(1,(ey-c.y)/(r*e1.y)))); const s=e2.dot(side)>=0?1:-1; pole=e1.clone().multiplyScalar(Math.cos(t)).addScaledVector(e2,s*Math.sin(t)); }
    ikB(U,Fa,H,tgtL,pole); return ymin-ey; }
  /* ---- bípode de las ametralladoras (Fase 6) — modelo aproximado hecho por MAT a partir de medidas oficiales: los modelos 3D de M249, M240 y PKM no traen bípode.
     Datos oficiales usados: M249 — las patas se bajan desde el guardamanos y quedan verticales; patas telescópicas de tres longitudes (TM 9-1005-201-10; TC 3-22.249).
     M240/FN MAG — anchura sobre el bípode 408 mm y plegado 160 mm (FN Herstal, ficha del FN MAG). PKM — bípode sujeto al cilindro de gases bajo el cañón.
     Punto de giro en el cilindro de gases de cada modelo (unidades del modelo); la longitud de las patas se ajusta al suelo (son telescópicas). */
  const BIPS={ m249:{z:0.19,y:-0.035,fold:0.21,sp:null}, m240:{z:0.43,y:-0.052,fold:0.27,sp:0.408,pitch:-4.5}, pkm:{z:0.40,y:0.022,fold:0.24,sp:null} };
  let bip=null, BT=0;
  const gmBip=new THREE.MeshStandardMaterial({color:0x2a2c2d,roughness:0.55,metalness:0.55});
  /* bípodes del Armero (Harris S-BRM, Atlas BT10, bípode integrado del FAMAS F1): de pie y de rodilla van plegados; al tumbarse se despliegan primero y apoyan en el suelo.
     Las patas telescópicas se alargan dentro de su recorrido publicado (Harris S-BRM 6–9″, Atlas BT10 4,75–9″); las de largo fijo (FAMAS) se abren hasta apoyar. */
  const Q4=THREE.Quaternion; const qRel=(o,root)=>{ root.updateMatrixWorld(true); return root.getWorldQuaternion(new Q4()).invert().multiply(o.getWorldQuaternion(new Q4())); };
  const BIPH={bipod:[0.1524,0.2286],atlas:[0.1207,0.2286]}; /* m, de la abrazadera al suelo: Harris S-BRM 6–9″ (harrisbipods.com), Atlas BT10 V8 4,75–9″ (atlas bipods) */
  function accBipBuild(){ let q=null; wpn.children.forEach(c=>{ const a=c.userData&&c.userData.acc; if(a&&M.ACC[a]&&M.ACC[a].slot==='bipod') q=c; }); if(!q) return null;
    const legs=[]; let cfg=null; q.traverse(z=>{ if(z.userData&&z.userData.bip) cfg=z.userData.bip; if(z.isMesh) return; if(z.name==='mat_leg'||(/Harris/.test(z.name)&&/Leg_?1(_?0*1)?$/.test(z.name.replace(/[ .]/g,'_')))) legs.push(z); });
    if(legs.length<2) return null; const harris=!cfg; cfg=cfg||{tel:[1,1.5],fold:1}; wpn.updateMatrixWorld(true);
    const inv=new THREE.Matrix4(), v=new THREE.Vector3();
    legs.forEach(pv=>{ if(pv.userData.qd) pv.quaternion.copy(pv.userData.qd); }); wpn.updateMatrixWorld(true); /* se mide con las patas desplegadas */
    const L=legs.map(pv=>{ let tel=null; pv.traverse(z=>{ if(!tel&&!z.isMesh&&z!==pv&&(z.name==='mat_tel'||(harris&&/Leg_?2/.test(z.name)))) tel=z; });
      const qP=qRel(pv.parent,wpn), qW0=qRel(pv,wpn), q0=pv.quaternion.clone(); inv.copy(pv.matrixWorld).invert(); const ww=new THREE.Matrix4().copy(wpn.matrixWorld).invert();
      let best=null, by=1e9, inTel=false; pv.traverse(m=>{ if(!m.isMesh) return; let t_=false; for(let p=m;p&&p!==pv;p=p.parent) if(p===tel) t_=true; const P=m.geometry.attributes.position, Mw=new THREE.Matrix4().multiplyMatrices(ww,m.matrixWorld), Ml=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld);
        for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i).applyMatrix4(Mw); if(v.y<by){ by=v.y; best=new THREE.Vector3().fromBufferAttribute(P,i).applyMatrix4(Ml); inTel=t_; } } });
      const len0=best.length(), dirL=best.clone().normalize(), dW=dirL.clone().applyQuaternion(qW0), s=dW.x>=0?1:-1;
      const fW=new THREE.Vector3(0,0.06,cfg.fold>0?1:-1).normalize(), qWf=new Q4().setFromUnitVectors(dW,fW).multiply(qW0);
      const tdir=tel?dirL.clone().applyQuaternion(qRel(tel.parent,pv).invert()):null;
      let out=null; { let mo=null, mc=null; pv.children.forEach(z=>{ if(z.name==='mat_out') mo=z; if(z.name==='mat_col') mc=z; }); if(mo){ mo.geometry.computeBoundingBox(); const h=mo.geometry.boundingBox.max.y-mo.geometry.boundingBox.min.y; out={m:mo,h,y:mo.position.y,c:mc,cy:mc?mc.position.y:0,max:len0*0.4}; } }
      let fill=null, fov=0; if(tel&&harris){ /* Harris: tubo interior a la vista al extender la pata (el modelo solo trae el tramo final) */ let tm=null; tel.traverse(z=>{ if(!tm&&z.isMesh) tm=z; });
        if(tm){ tm.geometry.computeBoundingBox(); const bb=tm.geometry.boundingBox, sz=bb.getSize(new THREE.Vector3()), sc=tm.getWorldScale(new THREE.Vector3()).divide(tel.parent.getWorldScale(new THREE.Vector3()));
          const r_=Math.min(sz.x*sc.x,sz.y*sc.y,sz.z*sc.z)*0.42; fov=r_*3; const g=new THREE.CylinderGeometry(r_,r_,1,10); fill=new THREE.Mesh(g,tm.material); fill.castShadow=true; fill.name='mat_fill';
          fill.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),tdir); fill.visible=false; tel.parent.add(fill); } }
      return {pv,tel,tp0:tel?tel.position.clone():null,tdir,qP,qW0,qWf,q0,fp0:best,inTel,len0,s,out,fill,fov}; });
    q.name='mat_bipod'; q.userData.c={acc:1}; q.userData.legs=L; q.userData.tel=BIPH[q.userData.acc]||null; q.userData.L=0; q.userData.spr=0; return q; }
  function accBipSet(t,ext,spr){ const Z=new THREE.Vector3(0,0,1), u=THREE.MathUtils.smoothstep(t,0,0.65), w=THREE.MathUtils.smoothstep(t,0.6,1);
    bip.userData.legs.forEach(l=>{ const qd=new Q4().setFromAxisAngle(Z,l.s*spr*w).multiply(l.qW0); const qW=l.qWf.clone().slerp(qd,u); l.pv.quaternion.copy(l.qP.clone().invert().multiply(qW));
      if(l.tel) l.tel.position.copy(l.tp0).addScaledVector(l.tdir,ext*w);
      if(l.fill){ const e_=Math.max(0,ext*w); l.fill.visible=e_>0.002; if(l.fill.visible){ const Lf=e_+l.fov; l.fill.scale.set(1,Lf,1); l.fill.position.copy(l.tp0).addScaledVector(l.tdir,e_-Lf/2+l.fov*0.0); } }
      if(l.out){ /* Atlas: pasado el recorrido del tubo interior, se alarga también el tramo superior (dos tramos) */ const st_=Math.max(0,ext*w-l.out.max); l.out.m.scale.y=(l.out.h+st_)/l.out.h; l.out.m.position.y=l.out.y-st_/2; if(l.out.c) l.out.c.position.y=l.out.cy-st_; } }); }
  function accFeet(){ wpn.updateMatrixWorld(true); body.updateMatrixWorld(true); return bip.userData.legs.map(l=>{ const p=l.fp0.clone(); if(l.tel&&l.inTel){ /* el pie va en el tramo telescópico */ const d=l.tel.position.clone().sub(l.tp0).applyQuaternion(qRel(l.tel.parent,l.pv)); p.add(d); } return body.worldToLocal(l.pv.localToWorld(p)).y; }); }
  function accBipGround(){ const U=bip.userData, tr=U.tel; let ext=0, spr=0; const lo=()=>Math.min(...accFeet());
    accBipSet(1,0,0); let y0=lo();
    if(tr){ accBipSet(1,U.legs[0].len0*0.1,0); const y1=lo(); const k=(y1-y0)/(U.legs[0].len0*0.1); if(Math.abs(k)>1e-6){ ext=(0.003-y0)/k;
        /* recorrido publicado: altura desde la abrazadera hasta el suelo (Harris S-BRM 6–9″, Atlas BT10 4,75–9″) */ const s_=holder.scale.x||1, my=body.worldToLocal(bip.getWorldPosition(new THREE.Vector3())).y, e0=(my-tr[0]/s_-y0)/k, e1=(my-tr[1]/s_-y0)/k;
        ext=Math.max(Math.min(e0,e1),Math.min(Math.max(e0,e1),ext)); } accBipSet(1,ext,0); y0=lo(); }
    if(y0<0.002){ let a=0, b=1.0; for(let i=0;i<22;i++){ const m=(a+b)/2; accBipSet(1,ext,m); if(lo()<0.003) a=m; else b=m; } spr=b; accBipSet(1,ext,spr); }
    U.L=ext; U.spr=spr; BT=1; const f=accFeet(); return {acc:1,feet:f.map(x=>+x.toFixed(4)),ext:+ext.toFixed(4),spr:+(spr/D2R).toFixed(1)}; }
  function bipodBuild(){ if(bip&&bip.parent&&!bip.userData.acc) bip.parent.remove(bip); bip=null; if(!wpn||!wi) return; const c=BIPS[wi.v.id]||BIPS[wi.w.id]; if(!c){ bip=accBipBuild(); if(bip) bipodSet(BT,null); return; }
    const g=new THREE.Group(); g.name='mat_bipod'; g.userData.c=c; const yoke=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.03,0.035),gmBip); yoke.position.set(0,c.y-0.012,c.z); g.add(yoke);
    const legs=[]; [-1,1].forEach(s=>{ const pv=new THREE.Group(); pv.position.set(s*0.017,c.y-0.02,c.z); const up=new THREE.Mesh(new THREE.CylinderGeometry(0.0085,0.0085,1,10),gmBip); up.castShadow=true; pv.add(up);
      const lo=new THREE.Mesh(new THREE.CylinderGeometry(0.0065,0.0065,1,10),gmBip); lo.castShadow=true; pv.add(lo); const ft=new THREE.Mesh(new THREE.BoxGeometry(0.03,0.008,0.022),gmBip); ft.castShadow=true; pv.add(ft);
      const lt=new THREE.Mesh(new THREE.BoxGeometry(0.012,0.022,0.012),gmBip); lt.position.set(0,-0.04,0); pv.add(lt); /* pestillo de la extensión */
      pv.userData={s,up,lo,ft}; g.add(pv); legs.push(pv); }); g.userData.legs=legs; wpn.add(g); bip=g; bipodSet(BT,null); }
  /* t: 0 plegado (patas hacia atrás bajo el guardamanos), 1 desplegado (verticales y abiertas); L: largo de la pata en unidades del modelo */
  function bipodSet(t,L){ if(!bip) return; const c=bip.userData.c; if(c.acc){ BT=t; if(L!=null) bip.userData.L=L; accBipSet(t,t>0?bip.userData.L||0:0,bip.userData.spr||0); return; } BT=t; if(L) bip.userData.L=L; const Lf=c.fold, Ld=L||Lf; const len=Lf+(Ld-Lf)*Math.max(0,(t-0.6)/0.4);
    const half=c.sp?c.sp/2/0.847:null; const spr=bip.userData.spr!=null?bip.userData.spr:(half&&Ld>half?Math.asin(Math.min(0.8,half/Ld)):0.42);
    bip.userData.legs.forEach(pv=>{ const s=pv.userData.s, u=THREE.MathUtils.smoothstep(t,0,0.6), w=THREE.MathUtils.smoothstep(t,0.45,1);
      pv.rotation.set((1-u)*Math.PI/2,0,s*spr*w); pv.rotation.order='ZXY';
      const lu=Math.min(len,Lf*0.62); pv.userData.up.scale.set(1,lu,1); pv.userData.up.position.set(0,-lu/2,0); pv.userData.lo.scale.set(1,len,1); pv.userData.lo.position.set(0,-len/2,0);
      pv.userData.ft.position.set(0,-len-0.004,0); pv.userData.ft.visible=t>0.5; }); }
  /* largo de pata para que el pie toque el suelo con el arma en su sitio */
  function bipodGround(){ if(!bip) return; const c=bip.userData.c; if(c.acc) return accBipGround(); body.updateMatrixWorld(true); wpn.updateMatrixWorld(true); const hw=body.worldToLocal(wpn.localToWorld(new THREE.Vector3(0,c.y-0.02,c.z))); const k=wpn.scale.x;
    const half=c.sp?c.sp/2/0.847:null; let spr=0.42, L; const h=(hw.y-0.006)/k; if(half){ L=Math.sqrt(h*h+half*half); spr=Math.atan2(half,h); } else L=h/Math.cos(spr); bip.userData.spr=spr; bipodSet(1,L); return {h:+(hw.y).toFixed(3),L:+L.toFixed(3),spr:+(spr/D2R).toFixed(1)}; }
  /* ---- transiciones animadas entre posturas (Fase 6): interpolación suave de los huesos (~1,2 s); las manos siguen sujetando el arma (cinemática inversa en cada fotograma).
     A tumbado: rodilla en tierra → manos al suelo (se despliega el bípode, si lo hay) → cuerpo a tierra → arma arriba. Con «reducir movimiento» del sistema, cambio directo. ---- */
  const BL=Object.values(bones), V3=THREE.Vector3; let ANIM=null;
  function handLoc(sd){ if(!wpn) return null; const H_=B(sd+'_Hand'); if(!H_) return null; const Mw=new THREE.Matrix4().compose(wpn.position,wpn.quaternion,wpn.scale); const p=lp(sd+'_Hand').applyMatrix4(Mw.clone().invert());
    if(p.length()>2.5/wpn.scale.x) return null; return {p, q:wpn.quaternion.clone().invert().multiply(relQ(H_))}; }
  function snap(free){ body.updateMatrixWorld(true); return { q:BL.map(b=>b.quaternion.clone()), hip:HB?HB.position.clone():null, ry:body.rotation.y, wp:wpn?wpn.position.clone():null, wq:wpn?wpn.quaternion.clone():null,
    bt:BT, bl:bip?bip.userData.L||null:null, spr:bip?bip.userData.spr:null, hR:(free&&free.R)?null:handLoc('R'), hL:(free&&free.L)?null:handLoc('L'), gL:(free&&free.L)?holder.worldToLocal(wp(B('L_Hand'))):null, gq:(free&&free.L)?body.quaternion.clone().multiply(relQ(B('L_Hand'))):null }; }
  function restore(S0){ BL.forEach((b,i)=>b.quaternion.copy(S0.q[i])); if(HB&&S0.hip) HB.position.copy(S0.hip); body.rotation.y=S0.ry; if(wpn&&S0.wp){ wpn.position.copy(S0.wp); wpn.quaternion.copy(S0.wq); } if(bip){ if(S0.spr!=null) bip.userData.spr=S0.spr; bipodSet(S0.bt,S0.bl); } body.updateMatrixWorld(true); }
  const JR=[['L_Calf',0.065],['R_Calf',0.065],['L_ToeBase',0.035],['R_ToeBase',0.035],['L_Foot',0.05],['R_Foot',0.05],['L_Hand',0.03],['R_Hand',0.03],['L_Forearm',0.05],['R_Forearm',0.05],['Head',0.13],['Spine02',0.16],['Hip',0.14]];
  const LEGB=BL.map(b=>/_(Thigh|Calf|Foot|Toe|Knee)/.test(b.name));
  function blendTo(SA,SB,t,lt){ const tl=lt!=null?lt:t; BL.forEach((b,i)=>b.quaternion.slerpQuaternions(SA.q[i],SB.q[i],LEGB[i]?tl:t)); if(HB&&SA.hip&&SB.hip) HB.position.lerpVectors(SA.hip,SB.hip,t); body.rotation.y=SA.ry+(SB.ry-SA.ry)*t; body.updateMatrixWorld(true);
    ['L','R'].forEach(sd=>{ const K_=lp(sd+'_Calf'); if(K_.y<0.065){ const T_=lp(sd+'_Thigh'), Lt=K_.distanceTo(T_), dyk=T_.y-0.065; if(Math.abs(dyk)<Lt){ const hd=K_.clone().sub(T_).setY(0); if(hd.lengthSq()<1e-6) hd.set(0,0,-1); hd.normalize(); const K2=T_.clone().addScaledVector(hd,Math.sqrt(Lt*Lt-dyk*dyk)); K2.y=0.065; aim(B(sd+'_Thigh'),wp(B(sd+'_Calf')),body.localToWorld(K2)); body.updateMatrixWorld(true); } } }); /* la rodilla apoya y pivota en el suelo, no lo atraviesa */
    ['L','R'].forEach(sd=>{ const A=lp(sd+'_Foot'), Tb=lp(sd+'_ToeBase'); const lo=Math.min(A.y-0.05,Tb.y-0.035); if(lo<0){ const tg=A.clone(); tg.y-=lo; const K_=lp(sd+'_Calf'), T_=lp(sd+'_Thigh'); ikB(B(sd+'_Thigh'),B(sd+'_Calf'),B(sd+'_Foot'),tg,K_.clone().sub(T_.clone().add(tg).multiplyScalar(0.5))); body.updateMatrixWorld(true);
      const t2=lp(sd+'_ToeBase'); if(t2.y<0.035){ t2.y=0.035; footTo(sd,t2); body.updateMatrixWorld(true); } } }); /* un pie que pasaría por debajo del suelo se levanta solo él (la pierna), no todo el cuerpo */
    let dy=0; JR.forEach(([n,r])=>{ if(/Foot|ToeBase/.test(n)) return; const b=B(n); if(b){ const y=lp(n).y-r; if(y<-dy) dy=-y; } }); window.MAT_DY=[dy,JR.map(([n,r])=>{ const b=B(n); return b?n+':'+(lp(n).y-r).toFixed(2):''; }).join(' ')]; if(dy>0) moveHip(new V3(0,dy,0)); /* nada atraviesa el suelo durante el movimiento */
    if(wpn&&SA.wp&&SB.wp){ wpn.position.lerpVectors(SA.wp,SB.wp,t); wpn.position.y+=dy; wpn.quaternion.slerpQuaternions(SA.wq,SB.wq,t); wpn.updateMatrixWorld(true); body.updateMatrixWorld(true);
      const Mw=new THREE.Matrix4().compose(wpn.position,wpn.quaternion,wpn.scale);
      if(SA.gL||SB.gL){ /* mano izquierda apoyada en el suelo: se queda clavada en su sitio mientras el cuerpo baja y solo al final sube al arma */
        const H_=B('L_Hand'); const gB=g=>body.worldToLocal(holder.localToWorld(g.clone())); const qB=q=>body.quaternion.clone().invert().multiply(q);
        let tg=null, qw=null; const wq_=h=>wpn.quaternion.clone().multiply(h.q);
        if(SA.gL&&SB.gL){ tg=gB(SA.gL); qw=qB(SA.gq); }
        else if(SA.gL&&SB.hL){ const k=THREE.MathUtils.smoothstep(t,0.4,0.92); tg=gB(SA.gL).lerp(SB.hL.p.clone().applyMatrix4(Mw),k); qw=qB(SA.gq).slerp(wq_(SB.hL),k); }
        else if(SB.gL&&SA.hL){ const k=THREE.MathUtils.smoothstep(t,0.08,0.7); tg=SA.hL.p.clone().applyMatrix4(Mw).lerp(gB(SB.gL),k); qw=wq_(SA.hL).slerp(qB(SB.gq),k); }
        if(tg){ const pu=lp('L_Upperarm'), pe=lp('L_Forearm'); ikB(B('L_Upperarm'),B('L_Forearm'),H_,tg,pe.sub(pu.clone().add(tg).multiplyScalar(0.5)).add(new V3(0.15,0,0))); H_.quaternion.copy(relQ(H_.parent).invert().multiply(qw)); H_.updateMatrixWorld(true); } }
      ['R','L'].forEach(sd=>{ const a=SA['h'+sd], b=SB['h'+sd]; if(!a||!b) return; const tg=a.p.clone().lerp(b.p,t).applyMatrix4(Mw); const U=B(sd+'_Upperarm'),F=B(sd+'_Forearm'),H_=B(sd+'_Hand');
        const pu=lp(sd+'_Upperarm'), pe=lp(sd+'_Forearm'); const pole=pe.sub(pu.clone().add(tg).multiplyScalar(0.5)); ikB(U,F,H_,tg,pole);
        const want=wpn.quaternion.clone().multiply(a.q.clone().slerp(b.q,t)); H_.quaternion.copy(relQ(H_.parent).invert().multiply(want)); H_.updateMatrixWorld(true); }); }
    if(bip){ const sp=SB.spr!=null?SB.spr:SA.spr; if(sp!=null) bip.userData.spr=sp; bipodSet(SA.bt+(SB.bt-SA.bt)*t,SB.bl||SA.bl); }
    follow(); }
  /* manos al suelo: desde la rodilla, el torso se inclina, la mano izquierda apoya en el suelo y el arma baja en la mano derecha, boca al frente */
  function handsDown(){ moveHip(new V3(0,-PR.hdDrop,0.0)); body.updateMatrixWorld(true); bothKnees(); TWB.forEach(([n,w])=>rotBody(B(n),AX,PR.hdLean*w*D2R)); body.updateMatrixWorld(true); /* de rodillas con las dos piernas, inclinado hacia delante: la mano izquierda llega al suelo */
    const LK=lp('L_Calf'); BL.forEach(b=>{ if(/^CC_Base_L_(Thumb|Index|Mid|Ring|Pinky)/.test(b.name)&&body.userData.rest[b.name]) b.quaternion.copy(body.userData.rest[b.name]); }); body.updateMatrixWorld(true);
    const SL=lp('L_Upperarm'); const gp_=new V3(SL.x+0.03,0.045,SL.z+0.1); ik('L',gp_,new V3(0.7,0.1,-0.5)); handTo('L',new V3(0.12,-0.06,1)); handRoll('L',new V3(0,-1,0)); body.updateMatrixWorld(true);
    flatHand('L'); { const lo=lowY(2)[1]; if(lo<8){ gp_.y+=0.004-lo; ik('L',gp_,new V3(0.7,0.1,-0.5)); handTo('L',new V3(0.12,-0.06,1)); handRoll('L',new V3(0,-1,0)); body.updateMatrixWorld(true); flatHand('L'); } } /* palma apoyada en el suelo: lo más bajo de la mano a ras de suelo */
    if(!wpn) return; const pist=wi&&wi.w.cat==='pistol'; const k=wpn.scale.x, gp=wpn.userData.gp; const q=new THREE.Quaternion().setFromRotationMatrix(basis(axis(0,pist?40:16))); wpn.quaternion.copy(q);
    const RS=lp('R_Upperarm'); const G=new V3(RS.x-0.02,Math.max(0.36,RS.y-0.3),RS.z+0.26); wpn.position.copy(G).sub(new V3(0,gp[1],gp[0]).multiplyScalar(k).applyQuaternion(q)); wpn.updateMatrixWorld(true);
    const bb=new THREE.Box3().setFromObject(wpn); const by=body.worldToLocal(bb.min.clone()).y; if(by<0.03){ wpn.position.y+=0.03-by; G.y+=0.03-by; }
    const R_=new THREE.Matrix4().makeRotationFromQuaternion(q), ex=new V3().setFromMatrixColumn(R_,0), ey=new V3().setFromMatrixColumn(R_,1), ez=new V3().setFromMatrixColumn(R_,2);
    ik('R',G.clone().addScaledVector(ez,-0.045).addScaledVector(ey,0.035).addScaledVector(ex,-0.02),new V3(-1,-0.4,-0.3)); handTo('R',ey.clone().multiplyScalar(-0.6).addScaledVector(ez,0.3)); handRoll('R',ex.clone()); body.updateMatrixWorld(true); }
  function kneelLeg(sd,dx){ /* rodilla en el suelo delante de la cadera, pie detrás apoyado en la punta */
    const T=lp(sd+'_Thigh'), Lt=lp(sd+'_Calf').distanceTo(T), Lc=lp(sd+'_Foot').distanceTo(lp(sd+'_Calf')); const ky=0.075, dy=T.y-ky; const hz=Math.sqrt(Math.max(0.0004,Lt*Lt-dy*dy-0.0002)); const K=new V3(T.x+dx,ky,T.z+hz); const A=new V3(K.x+dx*0.5,0.115,K.z-Math.sqrt(Math.max(0.01,Lc*Lc-0.0016)));
    ikB(B(sd+'_Thigh'),B(sd+'_Calf'),B(sd+'_Foot'),A,K.clone().sub(T.clone().add(A).multiplyScalar(0.5))); footTo(sd,new V3(A.x,0.04,A.z-0.13)); body.updateMatrixWorld(true); }
  function bothKnees(){ kneelLeg('L',0.02); kneelLeg('R',-0.015); }
  function flatHand(sd){ /* dedos estirados: cada falange sigue la dirección de la anterior (mano abierta apoyada, no en puño) */
    ['Index','Mid','Ring','Pinky'].forEach(f=>{ let prev=B(sd+'_Hand'); for(let i=1;i<=3;i++){ const b=B(sd+'_'+f+i), c=B(sd+'_'+f+(i+1))||(b&&b.children[0]); if(!b||!c||!prev) break; const d=wp(b).sub(wp(prev)).normalize(); const L_=wp(c).distanceTo(wp(b)); aim(b,wp(c),wp(b).addScaledVector(d,L_)); prev=b; } }); body.updateMatrixWorld(true); }
  function kneesUp(){ const F=PRF(); ['L','R'].forEach(sd=>{ const T_=lp(sd+'_Thigh'), K=lp(sd+'_Calf'), A=lp(sd+'_Foot'); const Lc=A.distanceTo(K); const dir=K.clone().sub(T_).setY(0).normalize();
      const tgt=K.clone().addScaledVector(dir,Lc*1.0).add(new V3(0,Lc*0.12,0)); ikB(B(sd+'_Thigh'),B(sd+'_Calf'),B(sd+'_Foot'),tgt,dir.clone().add(new V3(0,-0.3,0))); }); body.updateMatrixWorld(true); }
  function fitPose(){ if(V.fitAll) V.fitAll(PO==='tumbado'?0.92:0, 0.3); else if(V.fitK) V.fitK(PO==='tumbado'?1.3:1); } /* tumbado: la figura y el arma caben enteras con la cámara en cualquier giro, vista algo desde arriba */
  function ease(t){ return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2; }
  function poseKey(po){ PO=po; pose(); return snap(); }
  function transition(to){ const from=PO; const red=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(FK){ FK.settle(); } FKHOLD=false; if(ANIM){ cancelAnimationFrame(ANIM.raf); ANIM=null; } ghostEnd(); ANIMON=false; GD=false; FROMP=from==='tumbado';
    const S0=snap(); const keys=[]; let gearAt=-1;
    if(red){ PO=to; fitPose(); pose(); rebuildGear(); skinBounds(); V.recenter(); V.redraw(); return; }
    if(to==='tumbado'||from==='tumbado'){ const Kp=poseKey('tumbado'); PO='rodilla'; pose(); const Kk=snap(); handsDown(); if(bip){ bip.userData.spr=Kp.spr; bipodSet(1,Kp.bl); } const Kh=snap({L:1});
      restore(Kp); kneesUp(); const K3=snap();
      if(to==='tumbado'){ if(from!=='rodilla') keys.push([Kk,0.38]); keys.push([Kh,0.42]); keys.push([K3,0.42]); keys.push([Kp,0.32]); gearAt=-2; }
      else { const Kt=poseKey(to); keys.push([K3,0.32]); keys.push([Kh,0.42]); keys.push([Kk,0.38]); if(to!=='rodilla') keys.push([Kt,0.38]); gearAt=1; } }
    else keys.push([poseKey(to),0.8]);
    PO=to; fitPose(); /* tumbado: encuadre que cabe entero girando la cámara */ const fin=keys[keys.length-1][0]; const late=to==='rodilla'&&from!=='tumbado'; /* a rodilla desde de pie: se encuadra al final, para no cortar la cabeza al empezar */ if(!late){ restore(fin); skinBounds(); V.recenter(); } restore(S0);
    ATIME=0; if(gearAt===-2){ GD=true; ghostStart(0.35); rebuildGear(); gearAt=-1; } /* hacia tumbado: el equipo de tumbado desde el principio; la mochila grande se desvanece en la espalda mientras se arrodilla */
    follow();
    const tot=keys.reduce((s_,k)=>s_+k[1],0); let tS=performance.now();
    const fin_=()=>{ ANIM=null; ANIMON=false; ghostEnd(); pose(); rebuildGear(); skinBounds(); if(late) V.recenter(); V.redraw(); };
    const step=now=>{ const T=(window.MAT_DEV&&window.MAT_ATIME!=null)?window.MAT_ATIME:(now-tS)/1000; /* MAT_ATIME: reloj manual solo para pruebas */ animAt(T); V.redraw(); if(T>=tot){ fin_(); return; } ANIM.raf=requestAnimationFrame(step); };
    ANIMON=true; ANIM={raf:0, keys, S0, gearAt, tot, gd:0}; if(!window.MAT_ANIM_MANUAL) ANIM.raf=requestAnimationFrame(step); }
  /* reloj de la animación: suavizado global (arranca y termina despacio, sin frenazos entre fases) y cada fase con las esquinas redondeadas */
  function animAt(T){ if(!ANIM) return null; const tot=ANIM.tot, u=Math.min(1,Math.max(0,T/tot)); const Tw=(0.5-0.5*Math.cos(Math.PI*u))*tot; ATIME=T;
    let acc=0, i=0; for(;i<ANIM.keys.length-1;i++){ if(Tw<=acc+ANIM.keys[i][1]) break; acc+=ANIM.keys[i][1]; }
    if(ANIM.gearAt>=0&&i>ANIM.gearAt&&!ANIM.gd){ ANIM.gd=1; GD=true; ghostStart(0.35); rebuildGear(); }
    const d=ANIM.keys[i][1], t=Math.min(1,Math.max(0,(Tw-acc)/d)), tl=0.45*t+0.55*t*t*(3-2*t); blendTo(i?ANIM.keys[i-1][0]:ANIM.S0,ANIM.keys[i][0],tl); return {seg:i,total:tot}; }
  function animSeek(T){ if(!ANIM) return null; const r=animAt(T); V.redraw(); return r; }
  function stopAnim(){ ANIMON=false; if(ANIM){ cancelAnimationFrame(ANIM.raf); ANIM=null; } ghostEnd(); }
  const wpnBody=()=>wpn;
  function proneHip(){ for(let k=0;k<4;k++){ base(); const lo=lowY(3); let ok=Math.abs(lo[0]-0.002)<0.003; PHY-=lo[0]-0.002; [4,5].forEach((g,i)=>{ if(Math.abs(lo[g]-0.003)>0.003){ LOF[i]-=lo[g]-0.003; ok=false; } }); if(ok) break; } base(); }
  function stance(){ if(PO==='rodilla') kneel(); else if(PO==='tumbado') prone(); }
  /* apuntar: cabeza sobre la culata. Busca inclinación, giro y ladeo de cuello/cabeza que llevan el ojo derecho a la línea de mira */
  const EYE=B('R_Eye'), NK=[B('NeckTwist01'),B('NeckTwist02'),B('Head')].filter(Boolean);
  let EL0r=null; if(EYE&&B('Head')){ body.updateMatrixWorld(true); const v=body.worldToLocal(wp(EYE)).sub(body.worldToLocal(wp(B('Head')))); EL0r=Math.atan2(v.y,Math.hypot(v.x,v.z)); }
  function lineDist(p,a,d){ const v=p.clone().sub(a); return v.sub(d.clone().multiplyScalar(v.dot(d))).length(); }
  let HPX=12; function headSolve(a0,dW,yawB,c0){ c0=c0||0; if(!EYE||NK.length<2) return 9; const sv=NK.map(b=>b.quaternion.clone()), fw=new THREE.Vector3(Math.sin(yawB),0,Math.cos(yawB)), lat=new THREE.Vector3(Math.cos(yawB),0,-Math.sin(yawB)), Hd=B('Head'), N1=NK[0];
    const app=(a,b,c)=>{ NK.forEach((bn,i)=>bn.quaternion.copy(sv[i])); body.updateMatrixWorld(true); rotBody(N1,AY,c*0.5*D2R); rotBody(Hd,AY,c*0.5*D2R); rotBody(N1,lat,a*0.5*D2R); rotBody(Hd,lat,a*0.5*D2R); rotBody(Hd,fw,b*D2R); body.updateMatrixWorld(true); };
    const cost=(a,b,c)=>{ app(a,b,c); return lineDist(wp(EYE),a0,dW)+0.0004*(Math.abs(a)+Math.abs(b)+Math.abs(c)); };
    let bb=[0,0,0], bc=cost(0,0,0);
    for(let a=(PO==='tumbado'?-8:-12);a<=(PO==='tumbado'?HPX:32);a+=4) for(let b=-6;b<=24;b+=6) for(let c=c0-30;c<=c0+30;c+=10){ const v=cost(a,b,c); if(v<bc){ bc=v; bb=[a,b,c]; } }
    const AMN=PO==='tumbado'?-8:-12, AMX=PO==='tumbado'?HPX:32; /* tumbado: la cabeza no se hunde sobre el arma (cara visible, casco sin tocar la mira) */
    for(let st_=3; st_>=1; st_-=1){ const [a1,b1,c1]=bb; for(let a=Math.max(AMN,a1-2*st_);a<=Math.min(AMX,a1+2*st_);a+=st_) for(let b=b1-2*st_;b<=b1+2*st_;b+=st_) for(let c=c1-2*st_;c<=c1+2*st_;c+=st_){ const v=cost(a,b,c); if(v<bc){ bc=v; bb=[a,b,c]; } } }
    app(bb[0],bb[1],bb[2]); DBGH.hs=bb.slice(); return lineDist(wp(EYE),a0,dW); }
  /* mirar al frente (pistola, y tumbado): gira cuello y cabeza hasta que la cara mira hacia fw (marco del cuerpo) */
  let EL0=null; function headLook(fwL){ if(!EYE||NK.length<2) return; const Hd=B('Head'); if(EL0==null){ EL0=EL0r!=null?EL0r:0.6; } for(let it=0;it<3;it++){ const hp=wp(Hd), f=wp(EYE).sub(hp).normalize(); const t=body.localToWorld(fwL.clone().setY(0).normalize().multiplyScalar(Math.cos(EL0)).add(new THREE.Vector3(0,Math.sin(EL0),0))).sub(body.localToWorld(new THREE.Vector3())).normalize();
      const q=new THREE.Quaternion().setFromUnitVectors(f,t); const ang=2*Math.acos(Math.min(1,Math.abs(q.w))); if(ang<0.01) break; const ax=new THREE.Vector3(q.x,q.y,q.z).normalize(); const axL=ax.clone().applyQuaternion(body.getWorldQuaternion(new THREE.Quaternion()).invert());
      rotBody(NK[0],axL,ang*0.5); rotBody(Hd,axL,ang*0.5); body.updateMatrixWorld(true); } }
  function axis(yaw,pitch){ return new THREE.Vector3(Math.sin(yaw*D2R)*Math.cos(pitch*D2R),-Math.sin(pitch*D2R),Math.cos(yaw*D2R)*Math.cos(pitch*D2R)).normalize(); }
  const RP={ pitch:22, lean:5, hipPitch:3, hipLean:3, twMax:24, relMin:24, relMax:60 };
  const SHH0=new THREE.Vector3(-0.17,1.12,0.02);
  function base(){ resetBones(); if(HB&&HIP0){ HB.position.copy(HIP0); } body.updateMatrixWorld(true); stance(); body.updateMatrixWorld(true); }
  const AIM=()=>PO!=='pie';
  function skinBounds(){ body.updateMatrixWorld(true); body.traverse(m=>{ if(m.isSkinnedMesh){ m.skeleton&&m.skeleton.update(); m.boundingBox=null; m.boundingSphere=null; } }); } /* la caja y la esfera de las mallas con piel siguen a la postura (encuadre de la cámara y recorte) */
  function pose(){ if(FK) FK.settle(); PACKDY=null; body.rotation.y=0; body.updateMatrixWorld(true); const PRN=PO==='tumbado'; if(PRN){ PRR=(wi&&wi.w.cat==='pistol')?PR.prrP:PR.prr; proneHip(); } base(); TWS={tw:0,lean:0};
    if(!wpn){ const C=chestM(); ik('R',new THREE.Vector3(-0.21,0.93,0.02).applyMatrix4(C),new THREE.Vector3(-0.3,0,-1)); ik('L',new THREE.Vector3(0.2,0.93,0.02).applyMatrix4(C),new THREE.Vector3(0.3,0,-1)); if(PO==='tumbado') headLook(new THREE.Vector3(0,0,1)); follow(); fitGear(); return; }
    const pist=wi&&wi.w.cat==='pistol'; const s=holder.scale.x||1, k=U2M/s; const gp=wpn.userData.gp; wpn.scale.setScalar(k);
    if(pist){ let R,q,G; wpn.updateMatrixWorld(true); let ytop=-1e9; { const inv=new THREE.Matrix4().copy(wpn.matrixWorld).invert(); wpn.traverse(z=>{ if(z.isMesh&&z.visible){ z.geometry.computeBoundingBox(); const bb=z.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,z.matrixWorld)); ytop=Math.max(ytop,bb.max.y); } }); }
      if(AIM()||PO==='tumbado'){ /* pistola apuntada (también tumbado, con los brazos extendidos al frente): brazos extendidos, alza y punto en línea con el ojo derecho */
        headLook(new THREE.Vector3(0,0,1)); const E=body.worldToLocal(wp(EYE)); const dir=new THREE.Vector3(0,0,1); R=basis(dir); q=new THREE.Quaternion().setFromRotationMatrix(R); wpn.quaternion.copy(q);
        ['R','L'].forEach(sd=>{ const C=B(sd+'_Clavicle'), U=B(sd+'_Upperarm'); if(!C||!U) return; const pc=wp(C), pu=wp(U), L0=pu.distanceTo(pc); const tW=body.localToWorld(E.clone().add(new THREE.Vector3(0,-0.1,0.6))); const a1=pu.clone().sub(pc).normalize(), a2=tW.sub(pc).normalize(); aim(C,pu,pc.clone().add(a1.multiplyScalar(0.6).add(a2.multiplyScalar(0.4)).normalize().multiplyScalar(L0))); }); body.updateMatrixWorld(true); /* hombros adelantados, como al extender los brazos */
        const sh=body.worldToLocal(wp(B('R_Upperarm'))), rr=wp(B('R_Forearm')).distanceTo(wp(B('R_Upperarm')))+wp(B('R_Hand')).distanceTo(wp(B('R_Forearm'))); let dz=0.5; for(;dz>0.25;dz-=0.01){ const g=E.clone().add(new THREE.Vector3(0,-0.07,dz)); if(g.distanceTo(sh)<rr*0.93) break; } const S_=E.clone().add(new THREE.Vector3(0,0,dz)); /* tan lejos del ojo como lleguen los brazos casi extendidos */ wpn.position.copy(S_).sub(new THREE.Vector3(0,ytop-0.004/k,gp[0]).multiplyScalar(k).applyQuaternion(q)); wpn.updateMatrixWorld(true);
        G=new THREE.Vector3(0,gp[1],gp[0]).multiplyScalar(k).applyQuaternion(q).add(wpn.position); }
      else { R=basis(AXDP); q=new THREE.Quaternion().setFromRotationMatrix(R); wpn.quaternion.copy(q); G=new THREE.Vector3(-0.03,1.16,0.45).applyMatrix4(chestM()); wpn.position.copy(G).sub(new THREE.Vector3(0,gp[1],gp[0]).multiplyScalar(k).applyQuaternion(q)); }
      const ax=new THREE.Vector3().setFromMatrixColumn(R,2), back=ax.clone().multiplyScalar(-1);
      ik('R',G.clone().addScaledVector(back,0.045).add(new THREE.Vector3(-0.025,0.035,0)),new THREE.Vector3(-0.6,-0.7,-0.3)); handTo('R',new THREE.Vector3(0,-0.6,0.3));
      const ex=new THREE.Vector3().setFromMatrixColumn(R,0), ey=new THREE.Vector3().setFromMatrixColumn(R,1), ez=new THREE.Vector3().setFromMatrixColumn(R,2);
      DBGH.p={pist:1,po:PO}; const Hl=G.clone().addScaledVector(ex,0.022).addScaledVector(ey,-0.058).addScaledVector(ez,0.0); DBGH.t=Hl.clone(); DBGH.g=G.clone();
      ik('L',Hl,new THREE.Vector3(0.8,-0.6,-0.1)); handTo('L',ex.clone().multiplyScalar(-0.55).addScaledVector(ez,0.75).addScaledVector(ey,-0.15)); follow(); return; }
    /* ---- fusiles, carabinas, subfusiles, ametralladoras ---- */
    const m=M.mt(wi.v)||{}, sb=wpn.userData.stock, bore=m.bore!=null?m.bore:(gp[1]+0.08), yLow=(wpn.userData.bmin!=null?wpn.userData.bmin:-0.3)-0.05;
    const hip=!!(HIP[wi.v.id]||HIP[wi.w.id]); /* ametralladoras con bípode (y el M82): «al asalto», culata bajo el brazo y mano de apoyo por encima */
    const ua=st.arma&&st.arma.on&&st.arma.on.under; let uo=null; if(ua&&!hip&&(GRIPS[ua]||UGLS[ua])) wpn.children.forEach(c=>{ if(c.userData&&c.userData.acc===ua) uo=c; });
    const lbox=o=>{ wpn.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(wpn.matrixWorld).invert(), bb=new THREE.Box3(); o.traverse(z=>{ if(z.isMesh&&z.visible){ z.geometry.computeBoundingBox(); bb.union(z.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,z.matrixWorld))); } }); return bb.isEmpty()?null:bb; };
    const ub=uo?lbox(uo):null; if(!ub) uo=null;
    const lh=LH[wi.v.id]||LH[wi.w.id], grip=!!(uo&&GRIPS[ua]);
    let mz=m.muz; if(mz==null){ const bb=lbox(wpn.children[0]); mz=bb?bb.max.z:gp[0]+0.5; }
    /* punto de apoyo deseado (unidades del modelo, z hacia la boca): AFG = la empuñadura; lanzagranadas = su cuerpo; si no, guardamanos */
    let zT; if(uo) zT=grip?(ub.min.z+ub.max.z)/2:(ub.min.z*0.4+ub.max.z*0.6); else if(lh) zT=lh[0]; else zT=gp[0]+(HF[wi.v.id]||HF[wi.w.id]||0.42)*(mz-gp[0]);
    const zMin=gp[0]+0.1, BAND=0.145;
    const U=B('L_Upperarm'), F=B('L_Forearm'), H=B('L_Hand'), C=B('L_Clavicle'); const reach=()=>wp(F).distanceTo(wp(U))+wp(H).distanceTo(wp(F));
    let R=null, MW=null, ex=null, ey=null, ez=null; const bq=()=>body.getWorldQuaternion(new THREE.Quaternion());
    const bpc=bip&&bip.userData.c; const place=(yaw)=>{ R=basis(axis(yaw,AIM()?((PRN&&bpc&&bpc.pitch)||-1):(hip?RP.hipPitch:RP.pitch))); const q=new THREE.Quaternion().setFromRotationMatrix(R); wpn.quaternion.copy(q);
      ex=new THREE.Vector3().setFromMatrixColumn(R,0); ey=new THREE.Vector3().setFromMatrixColumn(R,1); ez=new THREE.Vector3().setFromMatrixColumn(R,2);
      const SH=(hip?SHH0:SH0).clone().add(AIM()?new THREE.Vector3(0.01,0.035,0):new THREE.Vector3()).applyMatrix4(chestM()); wpn.position.copy(SH).sub(new THREE.Vector3(0,sb[1],sb[0]).multiplyScalar(k).applyQuaternion(q)); wpn.updateMatrixWorld(true); body.updateMatrixWorld(true);
      if(AIM()&&EYE){ /* apuntando: el arma sube hasta que la línea de mira pasa 2 cm bajo el ojo y se acerca a él de lado (culata más alta en el hombro, hacia dentro) */
        const oid=st.arma&&st.arma.on&&st.arma.on.optic; let oo=null; if(oid) wpn.children.forEach(c=>{ if(c.userData&&c.userData.acc===oid) oo=c; }); const ob=oo?lbox(oo):null; const sy=ob?(ob.min.y+ob.max.y)/2:bore+0.062/k;
        const E=body.worldToLocal(wp(EYE)), a=new THREE.Vector3(0,sy,gp[0]).multiplyScalar(k).applyQuaternion(q).add(wpn.position), d=new THREE.Vector3(0,0,1).applyQuaternion(q); const cp=a.clone().addScaledVector(d,E.clone().sub(a).dot(d));
        const dy=THREE.MathUtils.clamp(E.y-0.02-cp.y,0,PRN?0.07:0.1), dx=THREE.MathUtils.clamp((E.x-cp.x)*0.6,-0.05,0.05); wpn.position.add(new THREE.Vector3(dx,dy,0)); wpn.updateMatrixWorld(true); body.updateMatrixWorld(true); }
      MW=new THREE.Matrix4().compose(wpn.position,wpn.quaternion,wpn.scale); };
    /* muñeca respecto al punto de contacto: por debajo (guardamanos), detrás (AFG) o por encima (al asalto) */
    const OFFW=()=>hip?ex.clone().multiplyScalar(0.035).addScaledVector(ey,0.05).addScaledVector(ez,-0.035):grip?ex.clone().multiplyScalar(0.03).addScaledVector(ey,-0.01).addScaledVector(ez,-0.055):ex.clone().multiplyScalar(0.03).addScaledVector(ey,-0.05).addScaledVector(ez,-0.035);
    const skipB=h=>{ let p=h.object; while(p){ if(p.name==='mat_beams') return false; p=p.parent; } return h.object.visible; };
    const contact=s=>{ if(grip) return new THREE.Vector3(0,(ub.min.y+ub.max.y)/2,s).applyMatrix4(MW);
      if(lh&&!uo&&!hip&&Math.abs(s-lh[0])<1e-6) return new THREE.Vector3(0,lh[1],s).applyMatrix4(MW);
      const y0=hip?bore+0.6:yLow-(uo?0.2:0); let yl=vhit(uo||wpn,s,y0,hip?-1:1), P_=null;
      if(yl===undefined||window.MAT_VHCHK){ const o=new THREE.Vector3(0,y0,s).applyMatrix4(MW); ray.set(body.localToWorld(o.clone()),(hip?ey.clone().negate():ey.clone()).applyQuaternion(bq())); ray.far=2;
        const hs=ray.intersectObject(uo||wpn,true).filter(skipB); const y2=hs.length?wpn.worldToLocal(hs[0].point.clone()).y:null;
        if(yl!==undefined){ const C_=window.MAT_VHC=window.MAT_VHC||{n:0,bad:0,max:0,fb:0}; C_.n++; const e_=(yl==null)!==(y2==null)?1:(yl==null?0:Math.abs(yl-y2)); if(e_>1e-4){ C_.bad++; } C_.max=Math.max(C_.max,e_); }
        yl=y2; if(hs.length) P_=hs[0].point.clone(); }
      else if(window.MAT_DEV){ const C_=window.MAT_VHC=window.MAT_VHC||{n:0,bad:0,max:0,fb:0}; if(yl===undefined) C_.fb++; else C_.fast=(C_.fast||0)+1; }
      if(yl==null) return null; if(!uo&&(hip?(yl<bore-0.03||yl>bore+0.16):(yl<bore-BAND||yl>bore+0.01))) return null; return P_?body.worldToLocal(P_):new THREE.Vector3(0,yl,s).applyMatrix4(MW); };
    const dist=c=>body.localToWorld(c.clone().add(OFFW())).distanceTo(wp(U));
    const protract=c=>{ if(!C||!U||!c) return; const tW=body.localToWorld(c.clone().add(OFFW())); if(tW.distanceTo(wp(U))>reach()*0.9){ const pc=wp(C), pu=wp(U), L0=pu.distanceTo(pc); const a1=pu.clone().sub(pc).normalize(), a2=tW.clone().sub(pc).normalize(); aim(C,pu,pc.clone().add(a1.multiplyScalar(0.45).add(a2.multiplyScalar(0.55)).normalize().multiplyScalar(L0))); } };
    const setup=(tw,yaw)=>{ base(); torso(tw,PRN?0:(hip?RP.hipLean:RP.lean)); if(PRN) headLook(new THREE.Vector3(0,-0.12,1)); place(yaw); protract(contact(zT)); };
    const search=(z0,z1)=>{ const rr=reach()*0.985; for(let z=z0; z>=z1-1e-6; z-=0.01){ const c=contact(z); if(c&&dist(c)<=rr) return {z,c}; } return null; };
    let best=null, bestD=9;
    if(PRN){ /* tumbado: el arma apunta al frente; el pecho sube lo justo para que el arma (cargador incluido) quede a unos cm del suelo */
      const s=holder.scale.x||1; for(let it=0;it<10;it++){ setup(0,0); const wy=objLow(wpnBody()); const need=PR.clear/s-wy;
        const Gp=new THREE.Vector3(0,gp[1],gp[0]).applyMatrix4(MW), tR=Gp.addScaledVector(ez,-0.045).addScaledVector(ey,0.035).addScaledVector(ex,-0.02), eR=elbowMin('R',tR);
        if(need>0.004&&PRR<44){ PRR=Math.min(44,PRR+need*120); proneHip(); continue; }
        if(eR>PR.ey+0.06&&PRR>13&&need<-0.01){ PRR=Math.max(13,PRR-Math.min(4,(eR-PR.ey-0.055)*60)); proneHip(); continue; } break; } /* y bajo lo justo para que el codo derecho apoye en el suelo */
      best={tw:0,yaw:0,z:null}; }
    for(let rel=RP.relMin; !PRN&&rel<=RP.relMax; rel+=2){ const tw=Math.min(rel*0.5,RP.twMax), yaw=rel-tw; setup(tw,yaw);
      const f=search(zT,Math.max(zMin,zT-0.16)); let d0=9; if(!f&&(!best||best.z==null)){ const c0=contact(zT); if(c0) d0=dist(c0); }
      if(f&&(!best||best.z==null||f.z>best.z+0.005)) best={tw,yaw,z:f.z}; if(!best||best.z==null){ if(d0<bestD){ bestD=d0; best={tw,yaw,z:null}; } }
      if(f&&f.z>=zT-(grip?0.012:0.04)) break; }
    setup(best.tw,best.yaw);
    /* cabeza: mira hacia donde apunta el arma; al hombro, algo inclinada hacia la culata (mejilla cerca del guardamanos de culata) */
    const hy=(best.tw+best.yaw)*D2R; rotBody(B('NeckTwist01'),AY,hy*0.45); rotBody(B('Head'),AY,hy*0.55);
    const hd=new THREE.Vector3(Math.sin(best.yaw*D2R),0,Math.cos(best.yaw*D2R)), lat=new THREE.Vector3(Math.cos(best.yaw*D2R),0,-Math.sin(best.yaw*D2R));
    if(AIM()){ /* apuntando: mejilla en la culata; el ojo derecho busca la línea de mira (óptica montada o alza de hierro) */
      if(!PRN){ NK.forEach(b=>b.quaternion.copy(body.userData.rest[b.name])); body.updateMatrixWorld(true); }
      const oid=st.arma&&st.arma.on&&st.arma.on.optic; let oo=null; if(oid) wpn.children.forEach(c=>{ if(c.userData&&c.userData.acc===oid) oo=c; });
      const obb=oo?lbox(oo):null; const sy=obb?(obb.min.y+obb.max.y)/2:bore+0.062/k;
      const a0=body.localToWorld(new THREE.Vector3(0,sy,gp[0]).applyMatrix4(MW)), dW=body.localToWorld(new THREE.Vector3(0,sy,gp[0]+1).applyMatrix4(MW)).sub(a0).normalize();
      const res=headSolve(a0,dW,best.yaw*D2R,best.tw+best.yaw);
      /* lo que quede (≤ 4 cm) se corrige moviendo el arma hasta el ojo */
      const e=wp(EYE), v=e.clone().sub(a0); const cp=a0.clone().addScaledVector(dW,v.dot(dW)); const dl=body.worldToLocal(e.clone()).sub(body.worldToLocal(cp)); if(dl.length()>0.04) dl.setLength(0.04);
      wpn.position.add(dl); wpn.updateMatrixWorld(true); MW=new THREE.Matrix4().compose(wpn.position,wpn.quaternion,wpn.scale); DBGH.eye=+res.toFixed(3); }
    else if(!hip){ rotBody(B('Head'),lat,11*D2R); rotBody(B('Head'),hd,9*D2R); } else rotBody(B('Head'),lat,6*D2R);
    const G=new THREE.Vector3(0,gp[1],gp[0]).applyMatrix4(MW);
    { const tR=G.clone().addScaledVector(ez,-0.045).addScaledVector(ey,0.035).addScaledVector(ex,-0.02); if(PRN){ const Cl=B('R_Clavicle'); for(let k=0;k<10&&Cl&&elbowMin('R',tR)>PR.ey;k++){ rotBody(Cl,PRF(),2.5*D2R); body.updateMatrixWorld(true); } ikG('R',tR,PR.ey,PRL().negate()); } else ik('R',tR,hip?new THREE.Vector3(-0.6,-0.2,-1):new THREE.Vector3(-1,-0.35,-0.25)); } handTo('R',ey.clone().multiplyScalar(-0.6).addScaledVector(ez,0.3)); handRoll('R',ex.clone());
    let fz=search(zT,grip?Math.max(zMin,ub.min.z+0.025):zMin); let Hl=fz?fz.c:null;
    if(!Hl&&grip) Hl=contact(Math.max(ub.min.z+0.012,Math.min(zT,best.z!=null?best.z:zT))); /* empuñadura: la mano en su parte trasera si el brazo no da para más */
    if(!Hl){ for(let z=zT; z>=zMin-1e-6; z-=0.01){ const c=contact(z); if(c){ Hl=c; break; } } }
    if(!Hl) Hl=new THREE.Vector3(0,bore-0.05,zMin).applyMatrix4(MW);
    let stH=false; if(PRN&&bip){ const zS=sb[0]+0.16; ray.set(body.localToWorld(new THREE.Vector3(0,bore-0.6,zS).applyMatrix4(MW)),ey.clone().applyQuaternion(bq())); ray.far=2; /* por debajo de la culata */ const hs=ray.intersectObject(wpn,true).filter(h=>{ let p=h.object; while(p){ if(p.name==='mat_bipod'||p.name==='mat_beams') return false; p=p.parent; } return true; }); if(hs.length){ Hl=body.worldToLocal(hs[0].point.clone()); stH=true; } } /* ametralladora sobre bípode: la mano izquierda bajo la culata, apretándola contra el hombro, con el codo en el suelo */
    if(PRN&&Hl&&!grip&&!stH){ const z0=wpn.worldToLocal(body.localToWorld(Hl.clone())).z; for(let z=z0; z>=zMin-1e-6; z-=0.01){ const c=contact(z); if(!c) continue; Hl=c; if(elbowMin('L',c.clone().add(OFFW()))<=PR.ey+0.045) break; } } /* tumbado: la mano de apoyo retrocede por el guardamanos hasta que el codo izquierdo apoya en el suelo */
    DBGH.t=Hl.clone(); DBGH.g=G.clone(); DBGH.p={po:PO,bip:DBGH.bip,eye:DBGH.eye,tw:best.tw,yaw:best.yaw,zT:+zT.toFixed(3),z:+wpn.worldToLocal(body.localToWorld(Hl.clone())).z.toFixed(3),ua:uo?ua:null,hip,ok:!!fz};
    const OFFS=()=>ex.clone().multiplyScalar(0.02).addScaledVector(ey,-0.042).addScaledVector(ez,-0.02);
    if(PRN){ const tL=Hl.clone().add(stH?OFFS():OFFW()), Cl=B('L_Clavicle'); for(let k=0;k<6&&Cl&&elbowMin('L',tL)>PR.ey;k++){ rotBody(Cl,PRF(),-2.5*D2R); body.updateMatrixWorld(true); } ikG('L',tL,PR.ey,PRL().negate()); } else ik('L',Hl.clone().add(OFFW()),hip?new THREE.Vector3(0.6,-0.3,-0.6):grip?new THREE.Vector3(0.5,-0.85,-0.1):new THREE.Vector3(0.55,-0.8,-0.15));
    if(stH){ handTo('L',ex.clone().multiplyScalar(-0.75).addScaledVector(ey,0.25).addScaledVector(ez,0.35)); handRoll('L',ey.clone()); } /* palma hacia arriba, sujetando la culata por debajo */
    else if(hip){ handTo('L',ex.clone().multiplyScalar(-0.6).addScaledVector(ey,-0.5).addScaledVector(ez,0.45)); handRoll('L',ey.clone().negate()); }
    else if(grip){ handTo('L',ex.clone().multiplyScalar(-0.85).addScaledVector(ez,0.35).addScaledVector(ey,0.1)); handRoll('L',ez.clone()); }
    else { handTo('L',ex.clone().multiplyScalar(-0.55).addScaledVector(ey,0.55).addScaledVector(ez,0.45)); handRoll('L',ey.clone().addScaledVector(ex,-0.3)); }
    if(bip){ if(PRN) DBGH.p.bip=bipodGround(); else bipodSet(0,null); }
    if(PRN){ const s_=lowY(2); [['R',2],['L',1]].forEach(([sd,gi])=>{ if(s_[gi]<-0.006){ const H_=B(sd+'_Hand'), F_=B(sd+'_Forearm'), U_=B(sd+'_Upperarm'); const sv=[U_,F_,H_].map(b=>b.quaternion.clone()); const t=lp(sd+'_Hand');
      const hq=relQ(H_); ikG(sd,t,PR.ey-s_[gi]+0.002,PRL().negate()); H_.quaternion.copy(relQ(H_.parent).invert().multiply(hq)); H_.updateMatrixWorld(true); /* la mano conserva su orientación */ } }); }
    if(PRN){ /* codos apoyados: si un brazo queda en el aire (ametralladoras, AK), baja el codo y, si hace falta, el hombro, sin mover la mano */
      [['R',2],['L',1]].forEach(([sd,gi])=>{ const H_=B(sd+'_Hand'), Cl=B(sd+'_Clavicle'); const t=lp(sd+'_Hand'), hq=relQ(H_); let lo=lowY(3)[gi]; window.MAT_EL=window.MAT_EL||{}; window.MAT_EL[sd]=[+lo.toFixed(3)];
        for(let k=0;k<16&&lo>0.012;k++){ const e0=lp(sd+'_Forearm').y; ikG(sd,t,e0-(lo-0.006),PRL().negate()); H_.quaternion.copy(relQ(H_.parent).invert().multiply(hq)); H_.updateMatrixWorld(true); body.updateMatrixWorld(true); const l2=lowY(3)[gi];
          if(l2>lo-0.003&&Cl){ /* el brazo no baja más: prueba a bajar o adelantar el hombro y se queda con lo que más acerque el codo al suelo */
            const arm=[Cl,B(sd+'_Upperarm'),B(sd+'_Forearm'),H_], sv=arm.map(b=>b.quaternion.clone()); let bestL=l2, bestQ=sv; const sg=sd==='L'?-1:1;
            [[PRF(),sg*4],[PRL(),3],[PRL(),-3]].forEach(([ax,a])=>{ arm.forEach((b,i)=>b.quaternion.copy(sv[i])); body.updateMatrixWorld(true); rotBody(Cl,ax,a*D2R); body.updateMatrixWorld(true); ikG(sd,t,lp(sd+'_Forearm').y-0.02,PRL().negate()); H_.quaternion.copy(relQ(H_.parent).invert().multiply(hq)); H_.updateMatrixWorld(true); body.updateMatrixWorld(true); const l3=lowY(3)[gi]; if(l3<bestL-0.001&&l3>-0.006){ bestL=l3; bestQ=arm.map(b=>b.quaternion.clone()); } });
            arm.forEach((b,i)=>b.quaternion.copy(bestQ[i])); body.updateMatrixWorld(true); if(bestL>=l2-0.001){ lo=l2; break; } lo=bestL; } else lo=l2; window.MAT_EL[sd].push(+lo.toFixed(3)); }
        if(lo<-0.006){ ikG(sd,t,lp(sd+'_Forearm').y-lo+0.004,PRL().negate()); H_.quaternion.copy(relQ(H_.parent).invert().multiply(hq)); H_.updateMatrixWorld(true); }
        { body.updateMatrixWorld(true); const lf=lowY(1)[gi]; if(lf<-0.006){ /* control con todos los vértices: el codo apoya sin hundirse más de 6 mm (búsqueda de la altura del codo) */
            const arm=[B(sd+'_Upperarm'),B(sd+'_Forearm'),H_], sv=arm.map(b=>b.quaternion.clone()), e0=lp(sd+'_Forearm').y; let a=0, b_=0.05, bq=null;
            for(let k=0;k<9;k++){ const m=(a+b_)/2; arm.forEach((bn,i)=>bn.quaternion.copy(sv[i])); body.updateMatrixWorld(true); ikG(sd,t,e0+m,PRL().negate()); H_.quaternion.copy(relQ(H_.parent).invert().multiply(hq)); H_.updateMatrixWorld(true); body.updateMatrixWorld(true);
              const l2=lowY(1)[gi]; if(l2<-0.004) a=m; else { b_=m; bq=arm.map(bn=>bn.quaternion.clone()); } }
            if(bq) arm.forEach((bn,i)=>bn.quaternion.copy(bq[i])); else arm.forEach((bn,i)=>bn.quaternion.copy(sv[i])); body.updateMatrixWorld(true); } } }); }
    follow(); /* postura perfilada: los pies giran con el cuerpo para que el arma apunte al frente (apuntando: exactamente al frente) */ body.rotation.y=-best.yaw*(AIM()?1:0.75)*D2R; body.updateMatrixWorld(true);
    if(PRN&&bip&&bip.userData.c.acc&&!pose.inB){ /* bípode del Armero: si las patas no llegan al suelo ni extendidas, la boca baja unos grados (giro sobre el hombro) hasta que apoyan; se calcula una vez por arma y talla */
      const c=bip.userData.c, key=wkey+'|'+(holder.scale.x||1).toFixed(3); if(c.pk!==key){ c.pk=key; c.pitch=null; let pt=-1;
        for(let it=0;it<4;it++){ const f=Math.min(...accFeet()); if(f<0.006) break; const m=body.worldToLocal(bip.getWorldPosition(new THREE.Vector3())), sh=lp('R_Upperarm'); const d=Math.max(0.2,Math.hypot(m.x-sh.x,m.z-sh.z));
          pt=Math.min(7,pt+Math.atan2(f-0.002,d)/D2R); c.pitch=pt; pose.inB=1; try{ pose(); }finally{ pose.inB=0; } } }
      else if(c.pitch!=null){ /* ya calculado: el arma ya salió con esa inclinación */ }
      DBGH.p.bipPitch=c.pitch; } if(!pose.inB) fitGear(); }
  async function setWeapon(){ stopAnim(); const b=st.arma; const key=b?JSON.stringify([b.id,b.v||0,b.on||{}]):''; if(key===wkey) return; wkey=key; const tk=++WTOK; /* cada carga lleva su ficha: solo la última pedida llega a la escena */
    if(wpn){ dropW(wpn); wpn=null; wi=null; } if(bc){ bc.dispose(); bc=null; } beamUI(); if(FK){ FK.dispose(); FK=null; } fireUI(); if(!b){ pose(); rebuildGear(); skinBounds(); V.recenter(); return; }
    try{ const r=await M.buildWeapon(b,UW,UA); if(tk!==WTOK||key!==wkey||DEAD) return; const o=r.o; if(wpn){ dropW(wpn); wpn=null; wi=null; } [...body.children].forEach(c=>{ if(c!==o&&c.userData&&c.userData.gp) dropW(c); }); /* nunca dos armas: si una carga anterior llegó antes, se quita */ o.userData.gp=GRIP[r.v.id]||GRIP[r.w.id]||(r.w.cat==='pistol'?GRIP_PISTOL:[0,0]); { const bb=new THREE.Box3().setFromObject(o); const m=M.mt(r.v)||{}; o.userData.bmin=bb.min.y; o.userData.stock=[bb.min.z+0.01,(m.sty!=null?m.sty:(m.bore!=null?m.bore-0.02:(bb.min.y+bb.max.y)/2))]; } o.traverse(q=>{ if(q.isMesh) q.castShadow=true; });
      wpn=o; wi=r; body.add(o); BT=PO==='tumbado'?1:0; bipodBuild(); pose(); rebuildGear(); skinBounds(); V.recenter(); credits(r); fireSetup(r); ghWpn();
      if(M.beamCtl){ bc=M.beamCtl(o,o.children.filter(c=>c.userData&&c.userData.acc).map(c=>({a:c.userData.acc,o:c}))); if(!bc.has()) bc=null; } beamUI(); }catch(e){ console.warn('soldado arma',e); }
  }
  function credits(r){ if(!opt.cred) return; const w=r?r.w:null; opt.cred.innerHTML=L('Figura: «','Figure: “')+'<a href="https://sketchfab.com/3d-models/soldier-full-tactical-gear-lowpolygameready-850593a8c7114c188395ba1849a66eb9" target="_blank" rel="noopener">Soldier Full Tactical Gear</a>'+L('» de ','” by ')+'<a href="https://sketchfab.com/1799danly" target="_blank" rel="noopener">DanlyVostok</a> (Sketchfab, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>); '+L('visor nocturno «','night vision “')+'<a href="https://sketchfab.com/3d-models/anpvs-14-nvd-ed14bb49bdf94cd7b572daf206f1ccfb" target="_blank" rel="noopener">AN/PVS-14 NVD</a>'+L('» de knolp (CC BY 4.0). M.A.T ha optimizado los modelos, recolocado los brazos para sujetar el arma y añadido los camuflajes.','” by knolp (CC BY 4.0). M.A.T optimized the models, re-posed the arms to hold the weapon and added the camouflages.')+' <b>'+L('Mochilas, cantimploras, pala y lanzador: modelo aproximado hecho por MAT a partir de medidas oficiales','Packs, canteens, shovel and launcher: approximate model made by MAT from official dimensions')+'</b>.'+(w?' '+L('Arma: modelo del Armero 3D','Weapon: 3D Gunsmith model')+' (<a href="#/armero/'+w.id+'">'+w.n+'</a>), '+L('a escala real','at real scale')+'.':'')+(bip&&!bip.userData.c.acc?' <b>'+L('Bípode: modelo aproximado hecho por MAT a partir de medidas oficiales','Bipod: approximate model made by MAT from official dimensions')+'</b> '+L('(el modelo 3D del arma no lo trae; patas telescópicas que bajan hasta quedar verticales según el manual del M249 TM 9-1005-201-10; anchura sobre bípode del FN MAG/M240: 408 mm según FN Herstal; la longitud de las patas se ajusta al suelo).','(the weapon’s 3D model has none; telescopic legs that swing down to vertical per the M249 manual TM 9-1005-201-10; FN MAG/M240 width on bipod: 408 mm per FN Herstal; leg length is adjusted to the ground).'):'')+' <a href="#/license">'+L('Licencias','Licences')+'</a>'; }
  const has=id=>(st.q[id]||0)>0, anyOf=c=>Object.keys(st.q).some(k=>st.q[k]>0&&D.items[k]&&D.items[k].c===c), visTag=t=>Object.keys(st.q).some(k=>st.q[k]>0&&D.items[k]&&D.items[k].vis===t);
  const ray=new THREE.Raycaster();
  /* apoyo de la mano (Fase 8, carga rápida): el rayo vertical del arma (x=0, z=s, en ejes del arma) se prueba contra los triángulos del arma pasados una vez a ejes del arma
     y agrupados por z, en vez de un Raycaster completo en cada paso de la búsqueda (era ~4 s de CPU en un móvil lento). Mismo resultado: caras visibles, cara frontal según el lado del material,
     el primer impacto y el mismo alcance; si el arma lleva algo que esta prueba no cubre (líneas, instancias, morfos…), se usa el Raycaster de siempre. */
  const VHC=new WeakMap(), VHM=new THREE.Matrix4(), VHI=new THREE.Matrix4(), MRC=THREE.Mesh.prototype.raycast;
  function vhMesh(o){ const g=o.geometry, me=VHM.elements; let c=VHC.get(o);
    if(c&&c.g===g&&c.gv===(g.attributes.position.version|0)){ let same=true; for(let i=0;i<16;i++) if(Math.abs(c.me[i]-me[i])>1e-9){ same=false; break; } if(same) return c; }
    const P=g.attributes.position, I=g.index, nt=I?I.count/3|0:P.count/3|0, tri=new Float32Array(nt*9), v=new THREE.Vector3(); let z0=Infinity, z1=-Infinity;
    for(let t=0;t<nt;t++) for(let k=0;k<3;k++){ v.fromBufferAttribute(P,I?I.getX(3*t+k):3*t+k).applyMatrix4(VHM); tri[t*9+k*3]=v.x; tri[t*9+k*3+1]=v.y; tri[t*9+k*3+2]=v.z; if(v.z<z0) z0=v.z; if(v.z>z1) z1=v.z; }
    const nb=Math.max(1,Math.min(512,nt>>2)), bz=(z1-z0)/nb||1, bins=Array.from({length:nb},()=>[]);
    for(let t=0;t<nt;t++){ const a=tri[t*9+2], b=tri[t*9+5], d=tri[t*9+8]; const lo=Math.max(0,Math.floor((Math.min(a,b,d)-z0)/bz)), hi=Math.min(nb-1,Math.floor((Math.max(a,b,d)-z0)/bz)); for(let q=lo;q<=hi;q++) bins[q].push(t); }
    const det=VHM.determinant(); c={g,gv:P.version|0,me:Float64Array.from(me),tri,bins,z0,bz,nb,fl:det<0?-1:1}; VHC.set(o,c); return c; }
  function vhit(root,s,y0,sg){ if(!wpn||!root) return undefined; VHI.copy(wpn.matrixWorld).invert(); const wsc=new THREE.Vector3().setFromMatrixColumn(wpn.matrixWorld,1).length()||1, far=2/wsc;
    let best=Infinity, by=null, bad=false;
    const walk=o=>{ if(bad||o.name==='mat_beams') return; if(o.layers.test(ray.layers)){
        if(o.isMesh){ if(o.raycast!==MRC){ if(!(o.userData&&o.userData.ghillie)) bad=true; } else if(o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(o.material)||!o.geometry||!o.geometry.attributes.position||(o.geometry.morphAttributes&&o.geometry.morphAttributes.position)||o.geometry.drawRange.start!==0||o.geometry.drawRange.count!==Infinity) bad=true;
          else if(o.visible){ VHM.multiplyMatrices(VHI,o.matrixWorld); const c=vhMesh(o), sd=o.material.side; const q=Math.floor((s-c.z0)/c.bz); if(q>=0&&q<c.nb){ const T_=c.tri;
            for(const t of c.bins[q]){ const i=t*9, ax=T_[i], az=T_[i+2], bx=T_[i+3], bzz=T_[i+5], cx=T_[i+6], cz=T_[i+8]; const d=(bx-ax)*(cz-az)-(cx-ax)*(bzz-az); if(Math.abs(d)<1e-14) continue;
              const u=((0-ax)*(cz-az)-(cx-ax)*(s-az))/d, w=((bx-ax)*(s-az)-(0-ax)*(bzz-az))/d; if(u<0||w<0||u+w>1) continue;
              /* cara frontal: la normal (b-a)x(c-a) mira contra el rayo; en ejes de la malla, como el Raycaster */ const ny=-d*c.fl, front=sg*ny<0; if(sd===THREE.FrontSide&&!front) continue; if(sd===THREE.BackSide&&front) continue;
              const y=T_[i+1]+u*(T_[i+4]-T_[i+1])+w*(T_[i+7]-T_[i+1]), tt=sg*(y-y0); if(tt<0||tt>far) continue; if(tt<best){ best=tt; by=y; } } } } }
        else if(o.isLine||o.isPoints||o.isSprite){ if(o.raycast!==THREE.Object3D.prototype.raycast) bad=true; } }
      for(const ch of o.children) walk(ch); };
    walk(root); return bad?undefined:by; }
  function hitF(objs,o,d,ok){ body.updateMatrixWorld(true); objs.forEach(m=>{ if(m&&m.isSkinnedMesh&&m.skeleton) m.skeleton.update(); }); ray.set(body.localToWorld(o.clone()),d.clone().transformDirection(body.matrixWorld)); ray.far=3; for(const h of ray.intersectObjects(objs.filter(Boolean),false)){ const p=body.worldToLocal(h.point.clone()); if(ok(p)) return p; } return null; }
  function hit(objs,o,d){ body.updateMatrixWorld(true); objs.forEach(m=>{ if(m&&m.isSkinnedMesh&&m.skeleton) m.skeleton.update(); }); /* las mallas con piel se prueban con la postura actual de los huesos, no con la del último fotograma */ ray.set(body.localToWorld(o.clone()),d.clone().transformDirection(body.matrixWorld)); /* la dirección también en el marco del cuerpo (gira en la postura perfilada) */ ray.far=3; const h=ray.intersectObjects(objs.filter(Boolean),false)[0]; return h?body.worldToLocal(h.point.clone()):null; }
  const vestMeshes=Object.values(mesh).filter(m=>m.name==='plate_1'||(/^pouches/.test(m.name)&&(()=>{ const bb=new THREE.Box3().setFromObject(m); const c=(bb.min.y+bb.max.y)/2; return c>1.05&&c<1.56; })()));

  /* mochilas: bloques redondeados con tela y cinchas MOLLE generadas en código (modelo aproximado de M.A.T) */
  /* mochilas: formas blandas redondeadas (cuerpo abombado, tapa, bolsillos laterales, cinchas y hombreras sobre los hombros), tela y MOLLE generadas en código — modelo aproximado de M.A.T */
  function canvasTex(draw,rep){ const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'); draw(x); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep,rep); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; }
  function noise(x,n,a){ for(let k=0;k<n;k++){ x.fillStyle='rgba(0,0,0,'+(Math.random()*a)+')'; x.fillRect(Math.random()*128,Math.random()*128,1+Math.random()*1.5,1); x.fillStyle='rgba(255,255,255,'+(Math.random()*a*0.6)+')'; x.fillRect(Math.random()*128,Math.random()*128,1,1); } }
  /* (Fase 8: las texturas de tela de 128 px se sustituyen por CORD2/MOLLE2 con mapa normal, abajo) */
  /* tela de nailon (Fase 8): tejido de cesta de 256 px con su mapa de relieve (normal) — antes, un mapa de bultos de 128 px; en las cinchas, el tejido de cinta (sarga) */
  function fabN(tex,st){ try{ const c=tex.image, n=c.width, x=c.getContext('2d'), d=x.getImageData(0,0,n,n).data, hv=new Float32Array(n*n); for(let i=0;i<n*n;i++) hv[i]=(d[i*4]*0.3+d[i*4+1]*0.59+d[i*4+2]*0.11)/255;
      const N=document.createElement('canvas'); N.width=N.height=n; const nx=N.getContext('2d'), id=nx.createImageData(n,n), o=id.data;
      for(let y=0;y<n;y++) for(let x_=0;x_<n;x_++){ const g=(xx,yy)=>hv[((yy+n)%n)*n+((xx+n)%n)]; const vx=(g(x_-1,y)-g(x_+1,y))*st, vy=(g(x_,y+1)-g(x_,y-1))*st, il=1/Math.sqrt(vx*vx+vy*vy+1), j=(y*n+x_)*4; o[j]=(vx*il*0.5+0.5)*255; o[j+1]=(vy*il*0.5+0.5)*255; o[j+2]=(il*0.5+0.5)*255; o[j+3]=255; }
      nx.putImageData(id,0,0); const t=new THREE.CanvasTexture(N); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.copy(tex.repeat); t.colorSpace=THREE.NoColorSpace; t.anisotropy=4; return t; }catch(e){ return null; } }
  function canvasTex2(draw,rep){ const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d',{willReadFrequently:true}); draw(x); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep,rep); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; }
  function weave(x,step,amp){ for(let y=0;y<256;y+=step) for(let xx=0;xx<256;xx+=step){ const h_=((xx/step+y/step)&1); const g=x.createLinearGradient(xx,y,h_?xx+step:xx,h_?y:y+step); g.addColorStop(0,'rgba(0,0,0,'+amp+')'); g.addColorStop(0.5,'rgba(255,255,255,'+(amp*0.7)+')'); g.addColorStop(1,'rgba(0,0,0,'+amp+')'); x.fillStyle=g; x.fillRect(xx,y,step,step); } }
  function noise2(x,n,a){ for(let k=0;k<n;k++){ x.fillStyle='rgba(0,0,0,'+(Math.random()*a)+')'; x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2,1); x.fillStyle='rgba(255,255,255,'+(Math.random()*a*0.6)+')'; x.fillRect(Math.random()*256,Math.random()*256,1,1); } }
  const CORD2=canvasTex2(x=>{ x.fillStyle='#c4c4c4'; x.fillRect(0,0,256,256); weave(x,4,0.10); noise2(x,3000,0.06); for(let k=0;k<5;k++){ x.fillStyle='rgba(0,0,0,0.04)'; x.fillRect(0,Math.random()*256,256,6+Math.random()*20); } },0.5);
  const MOLLE2=canvasTex2(x=>{ x.fillStyle='#c4c4c4'; x.fillRect(0,0,256,256); weave(x,4,0.08); noise2(x,1800,0.06); for(let i=0;i<4;i++){ const y=i*64+12; x.fillStyle='#b0b0b0'; x.fillRect(0,y,256,32); for(let yy=y+1;yy<y+32;yy+=3){ x.fillStyle='rgba(0,0,0,0.07)'; x.fillRect(0,yy,256,1); } x.fillStyle='rgba(0,0,0,0.26)'; x.fillRect(0,y+32,256,4); x.fillStyle='rgba(255,255,255,0.12)'; x.fillRect(0,y,256,2); for(let s=0;s<256;s+=72){ x.fillStyle='rgba(0,0,0,0.28)'; x.fillRect(s,y,4,32); x.fillStyle='rgba(255,255,255,0.08)'; x.fillRect(s+4,y,2,32); } } },0.5);
  const TWILL=canvasTex2(x=>{ x.fillStyle='#c4c4c4'; x.fillRect(0,0,256,256); for(let k=-256;k<256;k+=5){ x.strokeStyle='rgba(0,0,0,0.12)'; x.lineWidth=2; x.beginPath(); x.moveTo(k,0); x.lineTo(k+256,256); x.stroke(); } noise2(x,1200,0.05); },1);
  [CORD2,MOLLE2].forEach(t=>t.repeat.set(1,1)); const CORDn=fabN(CORD2,2.2), MOLLEn=fabN(MOLLE2,3.0), TWILLn=fabN(TWILL,2.0);
  const gmP=new THREE.MeshStandardMaterial({color:0x5c5f49,map:CORD2,normalMap:CORDn,normalScale:new THREE.Vector2(0.8,0.8),roughness:0.92}), gmM=new THREE.MeshStandardMaterial({color:0x5c5f49,map:MOLLE2,normalMap:MOLLEn,normalScale:new THREE.Vector2(1,1),roughness:0.92}), gmS=new THREE.MeshStandardMaterial({color:0x3f4234,map:TWILL,normalMap:TWILLn,normalScale:new THREE.Vector2(0.6,0.6),roughness:0.82}), gmB=new THREE.MeshStandardMaterial({color:0x1d1e1c,roughness:0.45,metalness:0.25}), gmT=new THREE.MeshStandardMaterial({color:0x44473a,map:CORD2,normalMap:CORDn,normalScale:new THREE.Vector2(0.6,0.6),roughness:0.9,side:THREE.DoubleSide});
  M.camoPatch(gmP,UG); M.camoPatch(gmM,UG);
  /* caja blanda: caja subdividida con esquinas de radio r, normales analíticas (sin costuras) y UV en metros (una tesela cada 10 cm) */
  function softGeo(w,h,d,r,o){ o=o||{}; r=Math.min(r,w/2-1e-3,h/2-1e-3,d/2-1e-3); const g=new THREE.BoxGeometry(w,h,d,Math.max(3,Math.round(w/0.025)),Math.max(3,Math.round(h/0.025)),Math.max(3,Math.round(d/0.025)));
    const p=g.attributes.position, nA=g.attributes.normal, uv=g.attributes.uv, v=new THREE.Vector3(), c=new THREE.Vector3(), n=new THREE.Vector3(), hx=w/2-r, hy=h/2-r, hz=d/2-r, T=o.tile||0.1;
    for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); c.set(Math.max(-hx,Math.min(hx,v.x)),Math.max(-hy,Math.min(hy,v.y)),Math.max(-hz,Math.min(hz,v.z))); n.copy(v).sub(c); if(n.lengthSq()<1e-12) n.fromBufferAttribute(nA,i); n.normalize(); v.copy(c).addScaledVector(n,r);
      const ex=Math.max(0,1-Math.pow(v.x/(w/2),2)), ey=Math.max(0,1-Math.pow(v.y/(h/2),2));
      if(o.bulge&&v.z<0) v.z-=o.bulge*ex*ey*Math.min(1,-v.z/(d/2));                                  // cara exterior abombada (carga dentro)
      if(o.taper) v.x*=1-o.taper*(v.y/h+0.5);                                                             // algo más estrecha arriba
      if(o.dome&&v.y>0) v.y+=o.dome*ex*Math.max(0,1-Math.pow(v.z/(d/2),2));                              // tapa redondeada
      p.setXYZ(i,v.x,v.y,v.z); nA.setXYZ(i,n.x,n.y,n.z);
      const ax=Math.abs(n.x), ay=Math.abs(n.y), az=Math.abs(n.z); if(az>=ax&&az>=ay) uv.setXY(i,v.x/T,v.y/T); else if(ax>=ay) uv.setXY(i,v.z/T,v.y/T); else uv.setXY(i,v.x/T,v.z/T); }
    if(o.bulge||o.taper||o.dome) g.computeVertexNormals(); return g; }
  function soft(w,h,d,r,m,o){ const s=new THREE.Mesh(softGeo(w,h,d,r,o),m); s.castShadow=true; s.receiveShadow=true; return s; }
  /* cincha plana a lo largo de una curva (sección w×t), orientada contra la superficie del cuerpo */
  function strap(pts,w,t,m,ctr){ const cv=new THREE.CatmullRomCurve3(pts,false,'centripetal'); const N=Math.max(12,pts.length*8), P=[], I=[]; const up=new THREE.Vector3();
    for(let i=0;i<=N;i++){ const u=i/N, q=cv.getPointAt(u), tg=cv.getTangentAt(u); const out=q.clone().sub(ctr(q)); out.sub(tg.clone().multiplyScalar(out.dot(tg))).normalize(); const sd=new THREE.Vector3().crossVectors(tg,out).normalize().multiplyScalar(w/2); const o2=out.clone().multiplyScalar(t);
      P.push(q.x-sd.x,q.y-sd.y,q.z-sd.z, q.x+sd.x,q.y+sd.y,q.z+sd.z, q.x+sd.x+o2.x,q.y+sd.y+o2.y,q.z+sd.z+o2.z, q.x-sd.x+o2.x,q.y-sd.y+o2.y,q.z-sd.z+o2.z);
      if(i<N){ const a=i*4, b=a+4; for(let k=0;k<4;k++){ const k2=(k+1)%4; I.push(a+k,b+k,a+k2, a+k2,b+k,b+k2); } } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals(); const s=new THREE.Mesh(g,m); s.castShadow=true; return s; }
  function buckle(x,y,z){ const b=rbox(0.045,0.022,0.012,gmB); b.position.set(x,y,z); return b; }
  /* mochila principal MOLLE: cuerpo, armazón, tapa, bolsillos laterales de sostenimiento, bolsillo frontal, cinchas de compresión y saco de dormir debajo */
  function ruckMesh(noFP){ /* mochila grande (~80-100 L): cuerpo acolchado, tapa con cremallera, bolsillo frontal con cremallera en U, bolsillos laterales MOLLE, ribetes en las aristas, cinchas de compresión con hebillas y asa — forma aproximada de M.A.T */
    const G=new THREE.Group(), W=0.38, Hh=0.58, Dd=0.27, V3=THREE.Vector3;
    const body=soft(W,Hh,Dd,0.06,gmM,{bulge:0.04,taper:0.05}); body.position.set(0,0,-Dd/2); G.add(body); /* cuerpo con cintas MOLLE en frente y lados, como las mochilas MOLLE reales */
    [0.12,-0.13].forEach(y=>{ const sm=rbox(W+0.004,0.006,Dd-0.02,gmS); sm.position.set(0,y,-Dd/2); G.add(sm); }); /* costuras horizontales */
    const pad=soft(W-0.04,Hh-0.05,0.05,0.022,gmS,{bulge:0.01}); pad.position.set(0,-0.005,-0.012); G.add(pad);
    for(let k=0;k<4;k++){ const q=rbox(W-0.08,0.008,0.012,gmB); q.position.set(0,-0.2+k*0.12,0.012); G.add(q); } /* acolchado del panel de espalda */
    const zip=(x0,y0,x1,y1,z,G2)=>{ const L=Math.hypot(x1-x0,y1-y0), t=rbox(L,0.007,0.005,gmB); t.position.set((x0+x1)/2,(y0+y1)/2,z); t.rotation.z=Math.atan2(y1-y0,x1-x0); (G2||G).add(t); };
    const pull=(x,y,z)=>{ const p=rbox(0.011,0.03,0.004,gmB); p.position.set(x,y-0.016,z-0.002); G.add(p); const rg=new THREE.Mesh(new THREE.TorusGeometry(0.006,0.0016,5,10),gmB); rg.position.set(x,y-0.035,z-0.002); G.add(rg); };
    /* ribetes: cordón oscuro en las cuatro aristas verticales */
    [-1,1].forEach(s=>[-0.03,-Dd+0.03].forEach(z=>{ const c=cyl(0.0055,Hh-0.1,gmS,8); c.position.set(s*(W/2-0.012),0,z); G.add(c); }));
    /* tapa abombada con cremallera perimetral y tirador */
    const lid=soft(W*0.98,0.12,Dd+0.05,0.05,gmP,{dome:0.03,bulge:0.02}); lid.position.set(0,Hh/2+0.03,-Dd/2-0.022); lid.rotation.x=-0.08; G.add(lid);
    { const zl=rbox(W*0.86,0.009,0.008,gmB); zl.position.set(0,Hh/2+0.005,-Dd-0.064); zl.rotation.x=-0.08; G.add(zl); pull(W*0.3,Hh/2+0.005,-Dd-0.066); }
    const h=new THREE.Mesh(new THREE.TorusGeometry(0.035,0.008,6,14,Math.PI),gmS); h.position.set(0,Hh/2+0.09,-0.03); G.add(h);
    /* cinchas de la tapa (verticales) con hebilla */
    [-1,1].forEach(s=>{ const v=rbox(0.026,0.22,0.006,gmS); v.position.set(s*0.1,Hh/2-0.08,-Dd-0.046); v.rotation.x=0.12; G.add(v); G.add(buckle(s*0.1,Hh/2-0.17,-Dd-0.058)); });
    /* bolsillos laterales de sostenimiento (MOLLE) con cremallera arriba y cincha de compresión */
    [-1,1].forEach(s=>{ const pk=soft(0.1,0.32,0.17,0.04,gmM,{bulge:0.014}); pk.rotation.y=s*Math.PI/2; pk.position.set(s*(W/2+0.04),-0.08,-Dd/2-0.005); G.add(pk);
      const zt=rbox(0.006,0.007,0.13,gmB); zt.position.set(s*(W/2+0.04),0.085,-Dd/2-0.005); G.add(zt);
      const cs=rbox(0.008,0.026,0.19,gmS); cs.position.set(s*(W/2+0.092),0.0,-Dd/2-0.005); G.add(cs); G.add(buckle(s*(W/2+0.096),0.0,-Dd/2-0.07)); });
    /* cintas «daisy chain» verticales en el frente, con presillas */
    [-1,1].forEach(s=>{ const dz=rbox(0.022,Hh-0.14,0.005,gmS); dz.position.set(s*0.145,0.0,-Dd-0.012); G.add(dz); for(let k=0;k<6;k++){ const t=rbox(0.026,0.006,0.008,gmB); t.position.set(s*0.145,-0.2+k*0.08,-Dd-0.016); G.add(t); } });
    if(!noFP){ const fp=soft(0.27,0.27,0.08,0.035,gmM,{bulge:0.012}); fp.position.set(0,-0.1,-Dd-0.04); G.add(fp);
      const zf=-Dd-0.082; zip(-0.115,-0.21,-0.115,0.02,zf); zip(0.115,-0.21,0.115,0.02,zf); zip(-0.115,0.02,0.115,0.02,zf); pull(0.06,0.02,zf);
      /* cinchas de compresión horizontales sobre el frente, con hebilla */
      [[0.19,-Dd-0.006,W+0.012],[-0.12,-Dd-0.086,0.29]].forEach(([y,z,w])=>{ const c=rbox(w,0.025,0.006,gmS); c.position.set(0,y,z); G.add(c); G.add(buckle(0.05,y,z-0.009)); }); }
    G.userData.depth=Dd+(noFP?0.02:0.085); G.userData.h=Hh; return G; }
  /* mochila de asalto: cuerpo de tapa redondeada, panel MOLLE frontal y asa */
  function apMesh(thin){ /* mochila de asalto (~30-35 L): cuerpo acolchado con tapa redondeada, cremallera en arco con tiradores, panel frontal MOLLE, ribetes, cinchas laterales con hebilla, asa y panel de espalda acolchado — forma aproximada de M.A.T */
    const G=new THREE.Group(), W=0.32, Hh=0.46, Dd=typeof thin==='number'?thin:(thin?0.15:0.2); /* tumbado: comprimida y plana (12 cm) */
    const body=soft(W,Hh,Dd,0.055,gmP,{bulge:0.03,dome:0.04,taper:0.05}); body.position.set(0,0,-Dd/2); G.add(body);
    const pad=soft(W-0.04,Hh-0.06,0.04,0.016,gmS,{bulge:0.008}); pad.position.set(0,-0.01,-0.008); G.add(pad);
    for(let k=0;k<3;k++){ const q=rbox(W-0.08,0.008,0.01,gmB); q.position.set(0,-0.13+k*0.12,0.013); G.add(q); }
    [-1,1].forEach(s=>[-0.03,-Dd+0.03].forEach(z=>{ const c=cyl(0.005,Hh-0.12,gmS,8); c.position.set(s*(W/2-0.012),-0.02,z); G.add(c); }));
    const pan=soft(0.24,0.26,0.035,0.015,gmM,{bulge:0.006}); pan.position.set(0,-0.06,-Dd-0.015); G.add(pan);
    /* cremallera en arco de la tapa (dos tramos y la curva superior) con dos tiradores */
    const zz=-Dd-0.004; const arc=[]; for(let k=0;k<=10;k++){ const t=Math.PI*k/10; arc.push(new THREE.Vector3(Math.cos(t)*(W/2-0.035),Hh/2-0.075+Math.sin(t)*0.055,zz)); }
    const zl=strap([new THREE.Vector3(W/2-0.035,-0.02,zz)].concat(arc).concat([new THREE.Vector3(-(W/2-0.035),-0.02,zz)]),0.009,0.004,gmB,q=>new THREE.Vector3(q.x,q.y,q.z+1)); G.add(zl);
    [[-1,0.12],[1,0.12]].forEach(([s,y])=>{ const p=rbox(0.011,0.03,0.004,gmB); p.position.set(s*(W/2-0.035),y,zz-0.006); G.add(p); const rg=new THREE.Mesh(new THREE.TorusGeometry(0.006,0.0016,5,10),gmB); rg.position.set(s*(W/2-0.035),y-0.02,zz-0.006); G.add(rg); });
    const h=new THREE.Mesh(new THREE.TorusGeometry(0.032,0.008,6,12,Math.PI),gmS); h.position.set(0,Hh/2+0.035,-0.03); G.add(h);
    [-1,1].forEach(s=>[0.08,-0.12].forEach(y=>{ const cs=rbox(0.008,0.024,Dd*0.85,gmS); cs.position.set(s*(W/2+0.003),y,-Dd/2); G.add(cs); G.add(buckle(s*(W/2+0.006),y,-Dd*0.75)); }));
    G.userData.depth=Dd+0.03; G.userData.h=Hh; return G; }
  /* ---- hombreras y cinturón de la mochila ajustados a la postura real (7 nov): en cada postura quieta se vuelven a trazar sobre la malla del cuerpo ya colocada
     (hombro, pecho, costado y cadera medidos con rayos), así siguen al torso y a los hombros sin hueco ni atravesar el chaleco, de pie y de rodilla.
     El cinturón ventral de la mochila grande abraza la cadera por encima del cinturón de combate y se cierra delante con su hebilla. Durante la animación van rígidos. ---- */
  let STR=[], FITK='';
  function fitGear(){ if(ANIMON||!STR.length||PO==='tumbado') return; body.updateMatrixWorld(true); const V3=THREE.Vector3;
    const key=PO+'|'+BL.map(b=>b.quaternion.x.toFixed(3)+b.quaternion.y.toFixed(3)).join('')+'|'+STR.length; if(key===FITK) return; FITK=key;
    gearC.updateMatrix(); gearG.updateMatrix(); gearH.updateMatrix(); const C=chestM(), Ci=C.clone().invert(), Gm=gearG.matrix, Hm=hipM(), Hi=Hm.clone().invert();
    DBGH.belt=null; const T=[mesh.plate_1&&mesh.plate_1.visible?mesh.plate_1:null,mesh.kitel_1].concat(vestMeshes.filter(m=>m.visible)), rIn=(v,M_)=>v.clone().applyMatrix3(new THREE.Matrix3().setFromMatrix4(M_)), cIn=(p,M_)=>p.clone().applyMatrix4(M_), dIn=(d,M_)=>d.clone().transformDirection(M_);
    /* rayo en el marco del pecho (o de la cadera): origen y dirección en reposo, resultado en el cuerpo actual; ok() se mira en el marco de reposo */
    const ray_=(objs,o,d,M_,Mi,ok,t,def)=>{ const p=hitF(objs,cIn(o,M_),dIn(d,M_),q=>!ok||ok(q.clone().applyMatrix4(Mi))); const dd=dIn(d,M_); return p?p.addScaledVector(dd,-t):cIn(def,M_); };
    [...gearC.children].forEach(c=>{ if(c.userData.st){ gearC.remove(c); if(c.geometry) c.geometry.dispose(); } }); [...gearH.children].forEach(c=>{ if(c.userData.bt){ gearH.remove(c); if(c.geometry) c.geometry.dispose(); } });
    const toC=new THREE.Matrix4().copy(gearC.matrix).invert(), toH=new THREE.Matrix4().copy(gearH.matrix).invert();
    STR.forEach(S0=>{ const {top,bot,zb,w,t}=S0;
      const ctr=q=>{ const r=q.clone().applyMatrix4(Ci); return new V3(0,Math.min(r.y,1.36),-0.04).applyMatrix4(C); };
      [-1,1].forEach(s=>{ const tpH=ray_(T,new V3(s*0.1,2.2,-0.04),new V3(0,-1,0),C,Ci,null,0,new V3(s*0.1,1.46,-0.04)); const sy=tpH.clone().applyMatrix4(Ci).y; const top_=tpH.clone().addScaledVector(dIn(new V3(0,1,0),C),t*0.6);
        const back=y=>ray_(T,new V3(s*0.095,y,-1),new V3(0,0,1),C,Ci,null,t,new V3(s*0.095,y,-0.15-t));
        const front=(x,y,tt)=>ray_(T,new V3(x,y,1),new V3(0,0,-1),C,Ci,q=>q.z<0.2,tt,new V3(x,y,0.13+tt));
        const side=y=>ray_(T,new V3(s,y,-0.04),new V3(-s,0,0),C,Ci,q=>Math.abs(q.x)<0.24,0.012,new V3(s*0.2,y,-0.04));
        const pts=[new V3(s*0.085,top-0.05,zb-0.012).applyMatrix4(Gm), back(sy-0.035), top_, front(s*0.105,sy-0.07,t), front(s*0.108,1.36,t), front(s*0.11,1.30,t), front(s*0.118,1.235,t), front(s*0.125,1.17,t*0.8)];
        const low=[pts[7], side(1.08), new V3(s*0.15,bot+0.07,zb-0.012).applyMatrix4(Gm)];
        [strap(pts,w,t,gmT,ctr),strap(low,w*0.45,t*0.6,gmT,ctr)].forEach(m_=>{ m_.geometry.applyMatrix4(toC); m_.userData.st=1; gearC.add(m_); });
        const b=buckle(0,0,0); b.userData.st=1; const bp=pts[7].clone(), bn=bp.clone().sub(ctr(bp)).setY(0).normalize(); b.position.copy(bp.clone().addScaledVector(bn,0.004).applyMatrix4(toC)); b.lookAt(bp.clone().add(bn).applyMatrix4(toC)); gearC.add(b); });
      if(S0.belt){ /* cinturón ventral: dos alas acolchadas desde la base de la mochila, abrazan la cadera y se cierran delante */
        const HO=[mesh.pouches_1,mesh.pants_1].filter(m=>m&&m.visible), yB=0.99, tB=0.007;
        const hc=q=>new V3(0,yB,-0.03).applyMatrix4(Hm); const ctrB=q=>{ const r=q.clone().applyMatrix4(Hi); return new V3(0,r.y,-0.03).applyMatrix4(Hm); };
        const around=a=>{ const d=new V3(Math.sin(a),0,Math.cos(a)); const o=new V3(0,yB,-0.03).addScaledVector(d,0.8); const p=hitF(HO,cIn(o,Hm),dIn(d.clone().negate(),Hm),q=>{ const r=q.clone().applyMatrix4(Hi); return Math.abs(r.y-yB)<0.2&&Math.hypot(r.x,r.z+0.03)<0.34; });
          return p?p.addScaledVector(dIn(d,Hm),tB):cIn(new V3(0,yB,-0.03).addScaledVector(d,0.24),Hm); };
        const fz=around(0); const bk=new THREE.Group(); 
        [-1,1].forEach(s=>{ const AN=[]; for(let a=176;a>=8;a-=8) AN.push(a); const raw=AN.map(a=>around(s*a*D2R)), cH=new V3(0,yB,-0.03).applyMatrix4(Hm);
          const rad=raw.map(p=>{ const d=p.clone().sub(cH); d.y=0; return d.length(); }); const P_=raw.map((p,i)=>{ const r0=rad[i], rs=(rad[Math.max(0,i-1)]+2*r0+rad[Math.min(rad.length-1,i+1)])/4; const d=p.clone().sub(cH); const yy=d.y; d.y=0; d.setLength(Math.max(r0,rs)-0.5*Math.max(0,Math.max(r0,rs)-r0)*0); d.y=yy; return cH.clone().add(d); }); /* el ala nace bajo el panel de espalda de la mochila; ciñe la cadera (suavizado sin despegarse) */ P_.push(fz.clone().add(rIn(new V3(s*0.022,0,0),Hm)));
          if(window.MAT_DEV){ DBGH.belt=DBGH.belt||[]; DBGH.belt.push(P_.map(p=>p.toArray().map(x=>+x.toFixed(3)))); }
          const nW=Math.round(P_.length*0.5), wing=strap(P_.slice(0,nW),0.06,0.009,gmT,ctrB), web=strap(P_.slice(nW-1),0.035,0.005,gmT,ctrB); [wing,web].forEach(m_=>{ m_.geometry.applyMatrix4(toH); m_.userData.bt=1; gearH.add(m_); }); });
        const bu=rbox(0.055,0.034,0.014,gmB); bu.userData.bt=1; const fn=dIn(new V3(0,0,1),Hm); bu.position.copy(fz.clone().addScaledVector(fn,0.006).applyMatrix4(toH)); bu.lookAt(fz.clone().addScaledVector(fn,1).applyMatrix4(toH)); gearH.add(bu); /* hebilla de apertura rápida */ } }); }
  function rebuildGear(){ PACKDY=null; gearG.clear(); gearH.clear(); gearC.clear(); STR=[]; FITK='';
    /* el equipo se construye con el torso en reposo y después sigue al pecho (follow) */
    const svq={}; Object.values(bones).forEach(b=>{ svq[b.name]=b.quaternion.clone(); const r=body.userData.rest[b.name]; if(r) b.quaternion.copy(r); }); const svh=HB?HB.position.clone():null; if(HB&&HIP0) HB.position.copy(HIP0); body.updateMatrixWorld(true); skinBounds(); /* cajas de las mallas con piel en reposo: los rayos que colocan cantimploras y bolsas no fallan por una caja de la postura anterior (tumbado) */ /* todo el esqueleto en reposo (también cadera y piernas: rodilla y tumbado) */
    gearG.position.set(0,0,0); gearG.quaternion.identity(); gearG.scale.set(1,1,1); gearC.position.set(0,0,0); gearC.quaternion.identity(); gearC.scale.set(1,1,1); body.updateMatrixWorld(true);
    const vest=anyOf('vest')||Object.keys(st.q).some(k=>D.items[k]&&D.items[k].c==='plate'&&st.q[k]>0);
    vestMeshes.forEach(m=>m.visible=vest&&(st.pc!=='slick'||m.name==='plate_1')); /* portaplacas ligero tipo JPC: sin las bolsas del pecho */ BF0=backFrame();
    const hel=anyOf('helmet'); ['helmet1','helmet1_2'].forEach(n=>{ if(mesh[n]) mesh[n].visible=hel; });
    if(mesh.sunglusses_glus) mesh.sunglusses_glus.visible=!ghFaceOff(); /* con el ghillie, la capucha tapa la cara y las gafas */ /* gafas balísticas siempre: con el visor nocturno levantado se siguen llevando */
    const torso=[mesh.plate_1&&mesh.plate_1.visible?mesh.plate_1:null,mesh.kitel_1];
    const backZ=y=>{ const p=hit(torso,new THREE.Vector3(0,y,-1),new THREE.Vector3(0,0,1)); return p?p.z:-0.24; };
    const ruck=has('ruck')&&PO!=='tumbado', ap=has('apack')&&PO!=='tumbado'; /* tumbado: ninguna mochila a la espalda (ni la grande ni la de asalto); la espalda queda con el portaplacas */ ['pouches_1_2','pouches_1_10'].forEach(n=>{ if(mesh[n]) mesh[n].visible=!ruck&&PO!=='tumbado'; }); /* las bolsas traseras del cinturón quedan bajo la base de la mochila grande (se atravesarían); tumbado, la espalda queda solo con el portaplacas */ /* tumbado: la mochila grande se deja en el suelo (no se lleva puesta); la de asalto sí */
    const tor=()=>[mesh.plate_1&&mesh.plate_1.visible?mesh.plate_1:null,mesh.kitel_1].concat(vestMeshes.filter(m=>m.visible));
    function straps(top,bot,zb,w,t){ const T=tor(), V3=THREE.Vector3, ctr=q=>new V3(0,Math.min(q.y,1.36),-0.04);
      [-1,1].forEach(s=>{ const tp=hit(T,new V3(s*0.1,2.2,-0.04),new V3(0,-1,0)); const sy=tp?tp.y:1.46;
        const fz=y=>{ const p=hitF(T,new V3(s*0.11,y,1),new V3(0,0,-1),q=>q.z<0.2); return p?p.z:0.13; }, bz=y=>{ const p=hit(T,new V3(s*0.1,y,-1),new V3(0,0,1)); return p?p.z:-0.15; }, sx=y=>{ const p=hitF(T,new V3(s,y,-0.04),new V3(-s,0,0),q=>Math.abs(q.x)<0.24); return p?p.x:s*0.19; }; /* hitF ignora el brazo que cruza por delante del pecho */
        const pts=[new V3(s*0.085,top-0.05,zb-0.012), new V3(s*0.095,sy-0.035,bz(sy-0.035)-t), new V3(s*0.1,sy+t*0.6,-0.035), new V3(s*0.105,sy-0.07,fz(sy-0.07)+t), new V3(s*0.11,1.30,fz(1.30)+t), new V3(s*0.125,1.17,fz(1.17)+t*0.8),
          new V3(sx(1.08)+s*0.012,1.08,-0.03), new V3(s*0.15,bot+0.07,zb-0.012)];
        [strap(pts.slice(0,6),w,t,gmT,ctr),strap(pts.slice(5),w*0.45,t*0.6,gmT,ctr)].forEach(m_=>{ m_.userData.st=1; gearC.add(m_); }); const b=buckle(0,0,0); b.userData.st=1; b.position.copy(pts[5]); b.lookAt(pts[5].clone().add(new V3(0,0,1))); gearC.add(b); }); STR.push({top,bot,zb,w,t,belt:ruck}); }
    let rD=0.22; if(ruck){ const zb=backZ(1.22); const rp=null, r=ruckMesh(ap); rD=r.userData.depth; const ry=1.41-r.userData.h/2; r.position.set(-0.01,ry,zb+0.014); r.rotation.x=0.07; /* la parte alta se apoya en los omóplatos, como con los tensores de carga */ gearG.add(r); straps(1.43,0.91,zb,0.062,0.013);
      if(has('sbag')||has('pad')){ /* esterilla/saco enrollado: hijo de la mochila (sigue su inclinación), metido contra la base y sujeto con dos cinchas de compresión con hebilla — mismo tono que la mochila */
        if(!gmRE){ const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'); x.strokeStyle='rgba(12,13,9,.6)'; x.lineWidth=2.2; x.beginPath(); for(let t=0;t<7.5*Math.PI*2;t+=0.08){ const rr_=4+t*2.6; x.lineTo(64+Math.cos(t)*rr_,64+Math.sin(t)*rr_); } x.stroke(); /* espiral del rollo */
          const tx=new THREE.CanvasTexture(c); tx.colorSpace=THREE.SRGBColorSpace; gmRE=new THREE.MeshStandardMaterial({map:tx,roughness:0.95,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}); }
        const Hh=r.userData.h, Dd=0.27, rr=0.075, yb=-Hh/2-rr+0.032, zc=-Dd/2+0.006;
        const sb=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,0.42,22,1),gmP); sb.castShadow=true; sb.receiveShadow=true; sb.rotation.z=Math.PI/2; sb.position.set(0,yb,zc); r.add(sb);
        [-1,1].forEach(s=>{ const ec=new THREE.Mesh(new THREE.CircleGeometry(rr*0.99,22),gmP); ec.rotation.y=s*Math.PI/2; ec.position.set(s*0.2102,yb,zc); r.add(ec); const sp=new THREE.Mesh(new THREE.CircleGeometry(rr*0.97,22),gmRE); sp.rotation.y=s*Math.PI/2; sp.position.set(s*0.2112,yb,zc); r.add(sp); /* tapas del rollo */
          const band=new THREE.Mesh(new THREE.CylinderGeometry(rr+0.004,rr+0.004,0.024,24,1,true),gmB); band.rotation.z=Math.PI/2; band.position.set(s*0.125,yb,zc); r.add(band);
          const up=rbox(0.024,0.06,0.005,gmB); up.position.set(s*0.125,yb+rr*0.55,zc-rr-0.002); up.rotation.x=-0.5; r.add(up); /* la cincha sube a la base de la mochila */
          const bk=buckle(s*0.125,yb-rr*0.2,zc-rr-0.006); bk.rotation.z=Math.PI/2; r.add(bk); }); } }
    if(ap){ const zb=backZ(1.25); const apo=null, a=apMesh(ruck?true:(PO==='tumbado'?0.12:false)); a.position.set(-0.01,ruck?1.2:1.2,ruck?zb+0.01-rD+0.004:zb+0.012); gearG.add(a); if(!ruck) straps(1.41,1.03,zb,0.05,0.011); }
    if(has('medbag')){ const zb=backZ(1.0); const mb=soft(0.36,0.26,0.18,0.05,gmP,{bulge:0.02}); mb.position.set(-0.01,ruck?0.8:1.0,zb-0.09-(ruck?0.13:0)); gearG.add(mb); }
    if(visTag('at4')){ const zb=backZ(1.25); const t=cyl(0.042,1.0,gm.d,14); t.position.set(0.04,1.28,zb-(ruck?0.27:0.06)); t.rotation.z=0.45; gearG.add(t); }
    if(has('cant')&&!ruck){ /* el cinturón del modelo ya lleva bolsas; las cantimploras van detrás, en la cadera */ for(let i=0;i<Math.min(2,st.q.cant);i++){ const s=i?1:-1; const p=hit([mesh.pants_1,mesh.pouches_1],new THREE.Vector3(s*0.12,0.97,-0.8),new THREE.Vector3(0,0,1)); if(!p) continue; const c=cyl(0.042,0.17,gm.d,14); c.position.set(s*0.12,0.95,p.z-0.04); gearH.add(c); } }
    if(has('etool')&&!ruck&&!ap){ const p=hit([mesh.pants_1,mesh.pouches_1],new THREE.Vector3(0,0.95,-0.8),new THREE.Vector3(0,0,1)); if(p){ const e=rbox(0.15,0.21,0.05,gm.d); e.position.set(0,0.93,p.z-0.03); gearH.add(e); } }
    { const bx=new THREE.Box3(); gearG.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(gearG.matrixWorld).invert(); gearG.traverse(m=>{ if(m.isMesh){ m.geometry.computeBoundingBox(); bx.union(m.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld))); } }); gearG.userData.fp=bx.isEmpty()?null:{x0:bx.min.x,x1:bx.max.x,y0:bx.min.y,y1:bx.max.y,zf:bx.max.z}; } /* huella de las mochilas en reposo: sirve para apoyarlas sobre la espalda real en cada fotograma */
    gearG.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); gearH.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } });
    Object.values(bones).forEach(b=>{ if(svq[b.name]) b.quaternion.copy(svq[b.name]); }); if(HB&&svh) HB.position.copy(svh); body.updateMatrixWorld(true); skinBounds(); follow();
    fitGear(); nvg(hel&&(visTag('nvg')||visTag('nvg2')),visTag('nvg2')); ghWpn(); }
  let NVT=0; async function nvg(on,two){ const tok=++NVT; if(pvs){ body.remove(pvs); pvs=null; } if(!on) return;
    try{ if(!PVSP) PVSP=load('m3d/soldado/pvs14.glb'); const g2=await PVSP; if(tok!==NVT||DEAD) return; if(pvs){ body.remove(pvs); pvs=null; } /* una sola copia aunque se pida dos veces seguidas */ const one=()=>{ const o=g2.scene.clone(true); const bb=new THREE.Box3().setFromObject(o); const sz=bb.getSize(new THREE.Vector3()); const k=PVS_LEN/Math.max(sz.x,sz.y,sz.z); o.scale.setScalar(k); const c=bb.getCenter(new THREE.Vector3()).multiplyScalar(k); o.position.sub(c); const w=new THREE.Group(); w.add(o); return w; };
      const HMc=headM(), HMi=HMc.clone().invert(); /* el visor se coloca en el marco de la cabeza en reposo (sirve de pie, de rodillas y tumbado) */
      const fc=hit([mesh.helmet1_2],new THREE.Vector3(-0.02,1.74,1).applyMatrix4(HMc),new THREE.Vector3(0,0,-1).transformDirection(HMc)); const f=fc?fc.applyMatrix4(HMi):new THREE.Vector3(-0.02,1.74,0.16);
      const grp=new THREE.Group(); const n=two?2:1; for(let i=0;i<n;i++){ const w=one(); w.position.set(two?(i?0.034:-0.034):0.0,0,0); grp.add(w); }
      const mnt=rbox(0.05,0.03,0.025,gm.k); mnt.position.set(0,-0.005,-0.06); grp.add(mnt);
      grp.position.set(f.x-0.01,f.y+0.005,f.z+0.065); body.add(grp); pvs=grp; grp.updateMatrix(); grp.userData.hm=grp.matrix.clone(); headM().multiply(grp.userData.hm).decompose(grp.position,grp.quaternion,grp.scale); grp.traverse(q=>{ if(q.isMesh) q.castShadow=true; }); ghWpn(); if(!ANIMON){ skinBounds(); V.recenter(); } /* durante la animación el encuadre ya está calculado para la postura final */ }catch(e){ console.warn('pvs',e); } }
  function camos(){ const gu=ghOn()?GHP[ghOn()].u:null; M.setU(UF,gu||st.ucamo||'orig'); M.setU(UG,gu||st.gcamo||'orig'); M.setU(UH,gu||st.hcamo||st.gcamo||'orig'); M.setU(UGL,GLC[st.gl]||'orig'); M.setU(UW,(st.arma&&st.arma.camo)||'orig'); M.setU(UA,(st.arma&&st.arma.ca)?(st.arma.camo||'orig'):'orig'); V.redraw(); }
  function scale(){ const s=Math.max(140,Math.min(215,+st.h||175))/100/BASE_H; holder.scale.setScalar(s); body.updateMatrixWorld(true); pose(); skinBounds(); V.recenter(); }
  function camUI(){ if(!opt.cam) return; const C=M.CAMO; const row=(id,lab,cur)=>'<div class="sd-src" style="margin-top:6px"><b>'+lab+'</b></div><div class="sd-cam" data-k="'+id+'">'+C.map(c=>{ const lk=c[0]!==(cur||'orig')&&M.camoLock&&M.camoLock(c[0]); return '<button type="button" title="'+LL(c[1])+(lk?' · 🔒 '+lk:'')+'" aria-label="'+LL(c[1])+(lk?' · 🔒 '+lk:'')+'" data-c="'+c[0]+'"'+(lk?' disabled':'')+' class="'+(c[0]===(cur||'orig')?'on':'')+'" style="background:'+(c[0]==='orig'?(id==='ucamo'?'#6d6a55':'#4d5240'):M.sw(c[2]))+(lk?';opacity:.5;filter:grayscale(.7);font-size:15px;line-height:1;color:#fff;text-shadow:0 0 3px #000':'')+'">'+(lk?'🔒':'')+'</button>'; }).join('')+(C.some(c=>c[3])?'':'')+'</div>';
    const chip=(k,cur,opts)=>'<div class="sd-chips sd-cam2" data-k="'+k+'" style="margin:4px 0 2px">'+opts.map(([v,es,en,swc])=>'<button type="button" class="sd-chip'+(v===cur?' on':'')+'" data-c="'+v+'" aria-pressed="'+(v===cur)+'">'+(swc?'<i style="display:inline-block;width:11px;height:11px;border-radius:50%;vertical-align:-1px;margin-right:5px;background:'+swc+'"></i>':'')+L(es,en)+'</button>').join('')+'</div>';
    const a_=(t,u)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
    opt.cam.innerHTML=(ghOn()?'<div class="sd-src" style="margin-top:6px"><b>'+L('Con el traje ghillie puesto, el uniforme, el equipo y el casco toman el color del ghillie. Quítalo en «2 · Rol» para cambiarlos.','With the ghillie suit on, uniform, gear and helmet take the ghillie colour. Remove it under “2 · Role” to change them.')+'</b></div>':'')+row('ucamo',L('Camuflaje del uniforme','Uniform camouflage'),st.ucamo)+row('gcamo',L('Camuflaje del equipo','Gear camouflage'),st.gcamo)+
      row('hcamo',L('Funda del casco','Helmet cover'),st.hcamo||st.gcamo)+((M.camoLockList&&M.camoLockList().length)?'<div class="sd-src">🔒 '+M.camoLockList().join(' · ').replace(/[&<>"]/g,'')+'. '+L('Sube de empleo y gana medallas (🎖) en los juegos.','Rank up and earn medals (🎖) in the games.')+'</div>':'')+'<div class="sd-src">'+L('Funda de tela sobre el casco, como las reales: la del casco ACH del Ejército de EE. UU. en camuflaje ('+a_('Wikipedia','https://en.wikipedia.org/wiki/Advanced_Combat_Helmet')+') o la Ops-Core Mesh Helmet Cover del casco FAST ('+a_('Gentex','https://shop.gentexcorp.com/ops-core-mesh-helmet-cover-fast/')+'). Los cascos auriculares no llevan funda.','Cloth cover over the helmet, like the real ones: the US Army ACH helmet cover in camouflage ('+a_('Wikipedia','https://en.wikipedia.org/wiki/Advanced_Combat_Helmet')+') or the Ops-Core Mesh Helmet Cover for the FAST helmet ('+a_('Gentex','https://shop.gentexcorp.com/ops-core-mesh-helmet-cover-fast/')+'). The headset is not covered.')+'</div>'+
      '<div class="sd-src" style="margin-top:6px"><b>'+L('Guantes','Gloves')+'</b></div>'+chip('gl',st.gl||'orig',[['orig','De serie','Stock',null],['tan','Coyote (tan)','Coyote (tan)','#7a6649'],['negro','Negro','Black','#1d1e20'],['od','Verde oliva','OD green','#485033']])+
      '<div class="sd-src">'+L('Colores reales de guantes de combate: Coyote, Black y Ranger Green del Outdoor Research Ironsight II ('+a_('fabricante','https://www.outdoorresearch.com/products/ironsight-ii-glove-322658')+').','Real combat-glove colours: Coyote, Black and Ranger Green of the Outdoor Research Ironsight II ('+a_('maker','https://www.outdoorresearch.com/products/ironsight-ii-glove-322658')+').')+'</div>'+
      '<div class="sd-src" style="margin-top:6px"><b>'+L('Portaplacas','Plate carrier')+'</b></div>'+chip('pc',st.pc||'molle',[['molle','MOLLE completo con bolsas','Full MOLLE with pouches'],['slick','Ligero tipo JPC (sin bolsas)','Light JPC-style (slick)']])+
      '<div class="sd-src">'+L('Configuraciones reales: portaplacas con MOLLE y bolsas, como el Crye AVS ('+a_('manual','https://www.cryeprecision.com/Resources/en/Manuals/CryePrecision-AVS_Manual(Web).pdf')+'), o mínimo y ligero, como el Crye JPC 2.0 ('+a_('fabricante','https://www.cryeprecision.com/JPC-2-0')+'). Modelo aproximado hecho por MAT a partir del chaleco del modelo 3D.','Real configurations: a MOLLE carrier with pouches, like the Crye AVS ('+a_('manual','https://www.cryeprecision.com/Resources/en/Manuals/CryePrecision-AVS_Manual(Web).pdf')+'), or minimal and light, like the Crye JPC 2.0 ('+a_('maker','https://www.cryeprecision.com/JPC-2-0')+'). Approximate model built by MAT from the 3D model\'s own vest.')+'</div>'+'<div class="sd-src">'+L('Patrones genéricos generados por M.A.T (sin archivos de patrones con marca). El camuflaje del arma se elige en el Armero.','Generic patterns generated by M.A.T (no trademarked pattern files). The weapon camouflage is chosen in the Gunsmith.')+'</div>'; }
  if(opt.cam) opt.cam.addEventListener('click',e=>{ const b=e.target.closest('button[data-c]'); if(!b) return; const k=b.parentNode.dataset.k; if(!k) return; V.xfade&&V.xfade(0.35); st[k]=b.dataset.c; camUI(); camos(); if(k==='pc'&&!ANIMON){ rebuildGear(); if(CS) CS.dirty(); V.redraw(); } opt.save&&opt.save(); });
  const ld=stage.querySelector('.sd-load'); if(ld) ld.remove();
  /* disparo animado en el soldado (Fase 6): mismo fogonazo, retroceso y vainas que el Armero; sonido solo con grabación real del arma */
  let FK=null, FKO=null, FKM=null, FKMODE=null, FKHOLD=false, FKUP=false; const fr=document.createElement('div'); fr.className='sd-fire'; fr.style.margin='4px 0 2px';
  const FMN={semi:['Tiro a tiro','Semi'],burst:['Ráfaga','Burst'],auto:['Automático','Auto']};
  function fireUI(){ if(!fr) return; const ok=!!(FK&&wpn&&PO!=='pie'); fr.hidden=!ok; if(!ok){ fr.innerHTML=''; return; } const s=FKO.snd, md=FKM;
    const LLs=a=>Array.isArray(a)?L(a[0],a[1]||a[0]):(a||'');
    fr.innerHTML='<div class="sd-chips"><button type="button" class="sd-chip sd-firebtn" data-fire="1">'+L('Disparar','Fire')+'</button>'+md.modes.map(x=>'<button type="button" class="sd-chip'+(x===FKMODE?' on':'')+'" data-fm="'+x+'" aria-pressed="'+(x===FKMODE)+'">'+L(FMN[x][0],FMN[x][1])+(x==='burst'?' ('+md.burst+')':'')+'</button>').join('')+'</div>'+
      '<div class="sd-firenote" style="font-size:12px;opacity:.75;margin-top:4px">'+(s?L('Sonido: grabación real (','Sound: real recording (')+LLs(s.t)+' — '+LLs(s.a)+', '+(s.lu?'<a href="'+s.lu+'" target="_blank" rel="noopener">'+LLs(s.lic)+'</a>':LLs(s.lic))+').':L('Sin grabación real de esta arma en M.A.T: el disparo es solo visual.','No real recording of this weapon in M.A.T: firing is visual only.'))+'</div>'; }
  function fireSetup(r){ if(FK){ FK.dispose(); FK=null; } if(!M.fireKit||!wpn||!r) return; const m=M.mt(r.v)||{}, pist=r.w.cat==='pistol', mg=r.w.cat==='mg', bb=M.visBox(wpn);
    const md=M.fireModes(r.w,r.v); FKM=md; FKMODE=md.modes[0]; const EJ={m249:[-0.35,-1,0.1],m240:[0,-1,0.1],pkm:[1,0.25,0.1]};
    const muzAcc=()=>wpn.children.find(c=>c.userData&&c.userData.acc&&M.ACC[c.userData.acc]&&M.ACC[c.userData.acc].slot==='muzzle');
    FKO={holder, root:()=>wpn, recoil:()=>[wpn], cal:r.v.st&&r.v.st.cal?r.v.st.cal[0]:'', pist, mg,
      muz:()=>{ const a=muzAcc(); if(a){ const b=M.visBox(a).applyMatrix4(a.matrix); return [m.bore!=null?m.bore:(b.min.y+b.max.y)/2,b.max.z]; } return [m.bore!=null?m.bore:(pist?bb.max.y-(bb.max.y-bb.min.y)*0.18:(bb.min.y+bb.max.y)/2), m.muz!=null?m.muz:bb.max.z]; },
      port:()=>pist?[-0.012,bb.max.y-(bb.max.y-bb.min.y)*0.12,bb.min.z+(bb.max.z-bb.min.z)*0.55]:[-0.02,m.bore!=null?m.bore:(bb.min.y+bb.max.y)/2,m.oz!=null?m.oz:(bb.min.z+bb.max.z)/2],
      ej:EJ[r.w.id]||[-1,0.45,-0.15], pivot:()=>pist?[bb.min.y,bb.min.z+(bb.max.z-bb.min.z)*0.25]:[m.sty!=null?m.sty:(m.bore!=null?m.bore:(bb.min.y+bb.max.y)/2),m.stz!=null?m.stz:bb.min.z],
      sup:()=>{ const a=muzAcc(); return !!(a&&M.ACC[a.userData.acc].b==='can'); }, slides:()=>{ const out=[]; wpn.traverse(n=>{ if(n!==wpn&&n.name&&/bolt[ _]?carrier|(^|_)bolt(?![ _]?(catch|release))|slide(?![ _]?(lock|stop))/i.test(n.name)&&!out.some(p=>{ let q=n.parent; while(q){ if(q===p) return true; q=q.parent; } return false; })) out.push(n); }); return out.slice(0,2); },
      ground:()=>{ holder.updateMatrixWorld(true); return holder.worldToLocal(body.localToWorld(new THREE.Vector3(0,0,0))).y; }, redraw:()=>V.redraw&&V.redraw(), snd:null, buf:null};
    FK=M.fireKit(FKO); const my=FK; M.fireSnd(r.w,r.v).then(s=>{ if(FK!==my) return; FKO.snd=s; fireUI(); }); fireUI(); }
  function fireGo(){ if(!FK) return; const iv=FKM.rate?60/FKM.rate:0.16; if(FKMODE==='semi') FK.fire(1,0.12); else if(FKMODE==='burst') FK.fire(FKM.burst,iv); else if(FKUP) FK.fire(3,iv); else { FKHOLD=true; FK.fire(400,iv); } }
  function fireStart(){ if(!FK||ANIMON) return; FKUP=false; const C=M.audioOn&&M.audioOn(); if(C&&FKO.snd&&!FKO.buf){ const k=FK; let done=false; const go=()=>{ if(done||FK!==k) return; done=true; fireGo(); }; M.shotBuf(FKO.snd.f).then(b=>{ FKO.buf=b; go(); }); setTimeout(go,450); return; } fireGo(); }
  function fireEnd(){ FKUP=true; if(FKHOLD){ FKHOLD=false; FK&&FK.stop(3); } }
  fr.addEventListener('pointerdown',e=>{ const b=e.target.closest('button[data-fire]'); if(!b) return; e.preventDefault(); b.setPointerCapture&&b.setPointerCapture(e.pointerId); fireStart(); });
  ['pointerup','pointercancel'].forEach(t=>fr.addEventListener(t,fireEnd)); fr.addEventListener('lostpointercapture',fireEnd,true);
  fr.addEventListener('click',e=>{ const b=e.target.closest('button[data-fm]'); if(b){ FKMODE=b.dataset.fm; fireUI(); return; } const f=e.target.closest('button[data-fire]'); if(f&&e.detail===0){ fireStart(); FKUP=true; if(FKHOLD){ FKHOLD=false; FK.stop(5); } } });
  /* selector de postura bajo el visor */
  const POS=[['pie','De pie','Standing'],['apunta','Apuntando','Aiming'],['rodilla','Rodilla en tierra','Kneeling'],['tumbado','Tumbado','Prone']];
  const pr=document.createElement('div'); pr.className='sd-chips sd-pose'; pr.style.margin='8px 0 2px';

  function poseUI(){ if(typeof fireUI==='function') try{ fireUI(); }catch(_){} pr.innerHTML=POS.map(p=>'<button type="button" class="sd-chip'+(PO===p[0]?' on':'')+'" data-po="'+p[0]+'" aria-pressed="'+(PO===p[0])+'">'+L(p[1],p[2])+'</button>').join(''); }
  fitPose(); poseUI(); if(POSES_ON&&stage.parentNode){ stage.parentNode.insertBefore(pr,stage.nextSibling); pr.parentNode.insertBefore(fr,pr.nextSibling); } fireUI();
  pr.addEventListener('click',e=>{ const b=e.target.closest('button[data-po]'); if(!b||b.dataset.po===PO) return; const to=b.dataset.po; try{ localStorage.setItem(PKEY,to); }catch(_){} const was=PO; PO=to; poseUI(); PO=was; const go=()=>{ if(PO===to) return; transition(to); { const d=V.dbg(); V.look(d.yaw,PO==='tumbado'?0.3:0.05); } V.redraw&&V.redraw(); }; /* en la página: primero se pinta el botón pulsado y luego se calcula la postura (en el móvil el cálculo tarda) */ if(opt.cam) requestAnimationFrame(()=>setTimeout(go,0)); else go(); });
  const bt=document.createElement('div'); bt.className='arm-btns'; bt.innerHTML='<button type="button" data-x="rot">'+L('Pausar giro','Pause spin')+'</button><button type="button" data-x="rs">'+L('Vista inicial','Reset view')+'</button>'; stage.appendChild(bt);
  let spin=true; bt.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; e.stopPropagation(); if(b.dataset.x==='rot'){ spin=!spin; V.setAuto(spin); b.textContent=spin?L('Pausar giro','Pause spin'):L('Girar','Spin'); } else V.reset(); });
  bt.addEventListener('pointerdown',e=>e.stopPropagation());
  /* linterna / láser del arma: Encender-Apagar (y vista IR si el láser es infrarrojo) */
  const lb=document.createElement('div'); lb.className='arm-btns sd-lb'; lb.style.cssText='left:8px;right:auto;flex-direction:column;align-items:flex-start'; lb.innerHTML='<button type="button" data-b="on"></button><button type="button" data-b="ir"></button>'; stage.appendChild(lb);
  const bn=document.createElement('div'); bn.style.cssText='position:absolute;left:8px;right:8px;bottom:8px;font-size:11px;line-height:1.3;color:#d8dde2;background:rgba(10,12,14,.55);padding:4px 7px;border-radius:6px;pointer-events:none'; stage.appendChild(bn);
  lb.addEventListener('pointerdown',e=>e.stopPropagation());
  lb.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||!bc) return; e.stopPropagation(); if(b.dataset.b==='on'){ const v=!bc.on(); bc.set(v,v?bc.ir():false); } else bc.set(true,!bc.ir()); beamUI(); V.redraw(); });
  function beamUI(){ const has=!!bc; lb.style.display=has?'flex':'none'; bn.style.display=has&&bc.on()?'block':'none'; if(!has){ const cv=stage.querySelector('canvas'); if(cv) cv.style.filter=''; return; }
    const what=bc.hasLight()&&bc.hasLaser()?L('luz y láser','light and laser'):bc.hasLaser()?L('láser','laser'):L('linterna','light');
    const [b1,b2]=lb.querySelectorAll('button'); b1.textContent=(bc.on()?L('Apagar ','Turn off '):L('Encender ','Turn on '))+what; b1.style.background=bc.on()?'#c9a227':''; b1.style.color=bc.on()?'#15181a':'';
    b2.style.display=bc.on()&&bc.hasIR()?'':'none'; b2.textContent=bc.ir()?L('Ver láser visible','Show visible laser'):L('Ver en IR (visor nocturno)','View in IR (night vision)');
    const cv=stage.querySelector('canvas'); if(cv) cv.style.filter=bc.on()&&bc.ir()?M.NVG_FILTER:''; bn.textContent=bc.on()?bc.note(EN()):''; }

  /* ---- traje ghillie (solo con el rol Francotirador): tiras de yute/arpillera hechas por M.A.T en código sobre la chaqueta, el pantalón, el chaleco y la funda del casco.
     Cada tira va pegada al hueso del modelo más cercano, así sigue la postura (de pie, rodilla, tumbado). Aspecto orientativo: sin peso publicado, no se suma. */
  const GHP={bosque:{c:[0x3a4626,0x52602f,0x67583a,0x2c3420,0x77753f,0x4a3b27,0x5d6b3a],u:'od'},montana:{c:[0x8c8068,0x6e695b,0xa59679,0x5d584e,0xb3a78b,0x7b6e58,0x928a7a],u:'arido'},
    nieve:{c:[0xf4f5f2,0xe2e6e5,0xccd2d3,0xeceee9,0xb9c1c3,0xffffff,0xd8dcda],u:'nieve'},desierto:{c:[0xc9aa79,0xb79560,0xdac29c,0xa88654,0xe2d0aa,0x9c7c4e,0xc4a46f],u:'fde'}};
  let GHM=null, GHK='', GHT=null, GHC0=null, GHK0='';
  const ghOn=()=>(st.role==='tirador'&&GHP[st.gh])?st.gh:'';
  function ghTex(){ if(GHT) return GHT; const t0=performance.now(), S=512, c=document.createElement('canvas'); c.width=c.height=S; const x=c.getContext('2d',{willReadFrequently:true}); let s=7; const R=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
    /* atlas 512 (Fase 8). Izquierda: tira de arpillera — tres cintas de tejido (trama y urdimbre) que en su último tramo se deshilachan en fibras sueltas de distinta longitud.
       Derecha: dos celdas de vegetación (ramita con hojas de varias formas y tonos; hierba seca con hojitas). Todo en gris: el color lo pone la paleta en cada tira.
       Del mismo dibujo sale el mapa de relieve (normal): fibras y nervios con volumen. */
    const H=document.createElement('canvas'); H.width=H.height=S; const h=H.getContext('2d',{willReadFrequently:true});
    const gs=g=>{ g=Math.max(0,Math.min(255,g|0)); return 'rgb('+g+','+g+','+g+')'; };
    /* ---- arpillera: x 0..256 ---- */
    for(let b=0;b<3;b++){ const cx0=44+b*84+(R()-0.5)*10, w0=58+R()*16, solid=0.42+R()*0.25, len=0.72+R()*0.28, g0=165+R()*60, lean=(R()-0.5)*16;
      const X=t=>cx0+lean*t*t;
      /* cuerpo tejido */ x.fillStyle=gs(g0); h.fillStyle='rgb(150,150,150)';
      const yS=S*solid; for(const cc of [x,h]){ cc.beginPath(); cc.moveTo(X(0)-w0/2,0); for(let y=0;y<=yS;y+=16){ const t=y/S; cc.lineTo(X(t)-w0/2*(1-t*0.25)+(R()-0.5)*4,y); } for(let y=yS;y>=0;y-=16){ const t=y/S; cc.lineTo(X(t)+w0/2*(1-t*0.25)+(R()-0.5)*4,y); } cc.closePath(); cc.fill(); }
      /* trama: hilos horizontales; urdimbre: verticales (relieve y tono) */
      for(let y=2;y<yS;y+=4){ const t=y/S, hw=w0/2*(1-t*0.25); x.fillStyle='rgba(0,0,0,'+(0.10+R()*0.12)+')'; x.fillRect(X(t)-hw,y,hw*2,1.4); h.fillStyle='rgba(255,255,255,0.55)'; h.fillRect(X(t)-hw,y+1.5,hw*2,1.6); }
      for(let k=0;k<w0;k+=4){ x.fillStyle='rgba(255,255,255,'+(R()*0.10)+')'; x.fillRect(X(0)-w0/2+k,0,1.6,yS); }
      /* fibras sueltas: de la cinta salen hilos que cuelgan hasta la punta, cada uno con su largo */
      const nf=16+(R()*8|0);
      for(let f_=0;f_<nf;f_++){ const u=(f_/(nf-1)-0.5), fl=len*(0.55+R()*0.45), g=g0+(R()-0.5)*60, lw=1.4+R()*1.8, sp=(R()-0.5)*18, ph=R()*6;
        const FX=t=>X(t)+u*w0*(1-t*0.25)*(1+Math.max(0,t-solid)*1.2)+sp*Math.max(0,t-solid)+Math.sin(t*10+ph)*2.2;
        for(const [cc,st] of [[x,gs(g)],[h,'rgba(255,255,255,0.95)']]){ cc.lineCap='round'; cc.strokeStyle=st; cc.lineWidth=lw; cc.beginPath(); cc.moveTo(FX(solid*0.6),S*solid*0.6); for(let y=S*solid*0.6+8;y<=S*fl;y+=8) cc.lineTo(FX(y/S),y); cc.stroke(); } }
      /* borde deshilachado de la cinta */
      for(let k=0;k<26;k++){ const y=R()*yS, sd=R()<0.5?-1:1, t=y/S, x0=X(t)+sd*w0/2*(1-t*0.25); x.strokeStyle=gs(g0-20+R()*40); x.lineWidth=1; x.beginPath(); x.moveTo(x0,y); x.lineTo(x0+sd*(2+R()*7),y+4+R()*10); x.stroke(); } }
    /* nudo en la red, arriba */ for(let k=0;k<4;k++){ const kx=40+R()*170, kw=26+R()*30, g=190+R()*50; x.fillStyle=gs(g); h.fillStyle='rgb(255,255,255)'; for(const cc of [x,h]){ cc.beginPath(); cc.ellipse(kx,8,kw/2,13,0,0,Math.PI*2); cc.fill(); } }
    /* ---- vegetación: x 256..512 ---- */
    const leaf=(cx,cy,w,l,rot,kind,g)=>{ for(const hh of [0,1]){ const cc=hh?h:x; cc.save(); cc.translate(cx,cy); cc.rotate(rot); cc.beginPath(); const N=14;
        const wf=t=>kind===0?Math.sin(t*Math.PI)*(0.74+0.26*Math.abs(Math.sin(t*Math.PI*4.5))):kind===1?Math.pow(Math.sin(t*Math.PI),0.8):Math.sin(Math.pow(t,0.7)*Math.PI);
        cc.moveTo(0,0); for(let i=1;i<=N;i++){ const t=i/N; cc.lineTo(wf(t)*w*0.5,t*l); } for(let i=N;i>=0;i--){ const t=i/N; cc.lineTo(-wf(t)*w*0.5,t*l); } cc.closePath();
        if(hh){ cc.fillStyle='rgb(170,170,170)'; cc.fill(); cc.strokeStyle='rgb(70,70,70)'; cc.lineWidth=2; cc.beginPath(); cc.moveTo(0,1); cc.lineTo(0,l*0.95); cc.stroke(); }
        else { cc.fillStyle=gs(g); cc.fill(); cc.fillStyle='rgba(0,0,0,0.14)'; cc.beginPath(); cc.moveTo(0,0); for(let i=1;i<=N;i++){ const t=i/N; cc.lineTo(-wf(t)*w*0.5,t*l); } cc.closePath(); cc.fill(); /* media hoja en sombra: volumen */
          cc.strokeStyle='rgba(0,0,0,0.35)'; cc.lineWidth=1.1; cc.beginPath(); cc.moveTo(0,1); cc.lineTo(0,l*0.95); cc.lineWidth=0.7; for(let i=1;i<6;i++){ const t=i/6.5; cc.moveTo(0,t*l); cc.lineTo(wf(t+0.08)*w*0.4,(t+0.08)*l); cc.moveTo(0,t*l); cc.lineTo(-wf(t+0.08)*w*0.4,(t+0.08)*l); } cc.stroke();
          for(let i=0;i<4;i++){ cc.fillStyle='rgba(0,0,0,'+(0.06+R()*0.12)+')'; cc.beginPath(); cc.arc((R()-0.5)*w*0.5,R()*l*0.9,1+R()*3,0,Math.PI*2); cc.fill(); } }
        cc.restore(); } };
    const twig=(pts,lw,g)=>{ for(const [cc,st] of [[x,gs(g)],[h,'rgb(235,235,235)']]){ cc.lineCap='round'; cc.lineJoin='round'; cc.strokeStyle=st; cc.lineWidth=lw; cc.beginPath(); cc.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++) cc.lineTo(pts[i][0],pts[i][1]); cc.stroke(); } };
    { const ox=256; const tw=[[ox+128,0]]; for(let i=1;i<=8;i++) tw.push([ox+128+Math.sin(i*0.7)*18+(R()-0.5)*8,i*27]); twig(tw,4.5,120);
      for(let i=1;i<tw.length;i++){ for(const sd of [-1,1]){ if(R()<0.15) continue; const kind=(R()*3)|0, l=50+R()*46, w=kind===2?l*0.75:l*(0.4+R()*0.2); leaf(tw[i][0]+sd*3,tw[i][1]-6,w,l,sd*(0.5+R()*0.9),kind,Math.min(250,165+R()*85)); } } }
    { const ox=256, oy=256; for(let k=0;k<13;k++){ const bx=ox+26+R()*204, l=120+R()*125, bend=(R()-0.5)*90, pts=[]; for(let i=0;i<=6;i++){ const t=i/6; pts.push([bx+bend*t*t,oy+t*l]); } twig(pts,2.4+R()*1.8,175+R()*70); }
      for(let k=0;k<10;k++){ const kind=(R()*3)|0, l=32+R()*36; leaf(ox+30+R()*196,oy+6+R()*150,kind===2?l*0.8:l*0.45,l,(R()-0.5)*1.6,kind,Math.min(250,170+R()*80)); }
      twig([[ox+128,oy],[ox+122,oy+70],[ox+132,oy+150],[ox+126,oy+230]],3.5,110); }
    GHT=new THREE.CanvasTexture(c); GHT.colorSpace=THREE.SRGBColorSpace; GHT.anisotropy=8; const t1=performance.now();
    try{ /* mapa normal desde la altura (diferencias centrales); la máscara del dibujo da canto a cada fibra */
      const a=x.getImageData(0,0,S,S).data, hd=h.getImageData(0,0,S,S).data, hv=new Float32Array(S*S); for(let i=0,j=3;i<S*S;i++,j+=4) hv[i]=(a[j]/255)*(0.5+0.5*hd[j-3]/255);
      const N=document.createElement('canvas'); N.width=N.height=S; const nx=N.getContext('2d'), id=nx.createImageData(S,S), o=id.data, st=2.4;
      for(let y=0;y<S;y++){ const y0=(y>0?y-1:0)*S, y1=(y<S-1?y+1:y)*S, yr=y*S; for(let x_=0;x_<S;x_++){ const vx=(hv[yr+(x_>0?x_-1:0)]-hv[yr+(x_<S-1?x_+1:x_)])*st, vy=(hv[y1+x_]-hv[y0+x_])*st, il=1/Math.sqrt(vx*vx+vy*vy+1), j=(yr+x_)*4;
        o[j]=(vx*il*0.5+0.5)*255; o[j+1]=(vy*il*0.5+0.5)*255; o[j+2]=(il*0.5+0.5)*255; o[j+3]=255; } }
      nx.putImageData(id,0,0); const nt=new THREE.CanvasTexture(N); nt.colorSpace=THREE.NoColorSpace; nt.anisotropy=8; GHT.userData.n=nt; }catch(e){}
    if(window.MAT_DEV) window.MAT_GHTEX=[Math.round(t1-t0),Math.round(performance.now()-t1)];
    return GHT; }
  /* material del ghillie (Fase 8): color + relieve del atlas; con antialiasing MSAA, «alpha to coverage» suaviza el borde recortado de cada fibra y hoja (sin coste extra) */
  function ghMat(){ if(ghil.mat) return ghil.mat; const t=ghTex(); let a2c=false; try{ const ca=V.R&&V.R.getContext().getContextAttributes(); a2c=!!(ca&&ca.antialias); }catch(e){}
    ghil.mat=new THREE.MeshStandardMaterial({map:t,normalMap:t.userData.n||null,normalScale:new THREE.Vector2(0.9,0.9),vertexColors:true,alphaTest:0.42,alphaToCoverage:a2c,side:THREE.DoubleSide,roughness:0.93,metalness:0});
    if(window.MAT_DEV) window.MAT_GHA2C=a2c; return ghil.mat; }
  /* variación por tira (Fase 8): un hash propio (no toca la secuencia aleatoria que coloca las tiras, así la disposición aprobada no cambia):
     tono y luz algo distintos en cada tira, ~7 % de tiras más secas/claras y ~6 % más oscuras (humedad); la capa interior, más cerca de la tela, algo en sombra (ver ao) */
  const ghH=(i,k)=>{ let h_=(i*374761393+k*668265263)|0; h_=Math.imul(h_^(h_>>>13),1274126177); h_^=h_>>>16; return (h_>>>0)/4294967296; };
  const GHC=new THREE.Color(), GHN=new THREE.Vector3();
  function ghVar(cl,i,lf,PL,lift){ const r1=ghH(i,1), r2=ghH(i,2), r3=ghH(i,3); cl.offsetHSL((r1-0.5)*0.035,(r2-0.5)*0.12,(r3-0.5)*0.07);
    const r4=ghH(i,4); if(r4<0.07){ let li=PL[0]; PL.forEach(c_=>{ if(c_.r+c_.g+c_.b>li.r+li.g+li.b) li=c_; }); cl.lerp(GHC.copy(li).offsetHSL(0,-0.08,0.05),0.6); } else if(r4>0.94) cl.multiplyScalar(0.72); if(lf) cl.offsetHSL(0,0.04,0); }
  /* normal por tira: entre la de la tela y la de la propia tira, con una inclinación propia — cada tira recoge la luz a su manera (antes todas la de la tela) */
  function ghNrm(nv,nr,d,w,i){ GHN.crossVectors(d,w); if(GHN.lengthSq()<1e-9) GHN.copy(nr); GHN.normalize(); if(GHN.dot(nr)<0) GHN.negate();
    nv.copy(nr).multiplyScalar(0.55).addScaledVector(GHN,0.45).add(new THREE.Vector3(ghH(i,5)-0.5,ghH(i,6)-0.5,ghH(i,7)-0.5).multiplyScalar(0.5)); if(nv.lengthSq()<1e-9) nv.copy(nr); nv.normalize(); }
  /* hebras del ghillie pegadas al esqueleto: cada una toma los pesos del vértice más cercano.  o: {n, L:[min,max], W:[min,max], leaf, out, lift, seg, up} */
  function ghBuild(src,o,pal,R,mg,dn,upF){ const g=src.geometry, P=g.attributes.position, NA=g.attributes.normal, SI=g.attributes.skinIndex, SW=g.attributes.skinWeight, I=g.index; if(!P||!NA||!SI||!SW) return null; const n=o.n;
    const tri=I?I.count/3|0:P.count/3|0, id=i=>I?I.getX(i):i, cum=new Float64Array(tri); const a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3(), e1=new THREE.Vector3(), e2=new THREE.Vector3(); let A=0;
    for(let t=0;t<tri;t++){ a.fromBufferAttribute(P,id(3*t)); b.fromBufferAttribute(P,id(3*t+1)); c.fromBufferAttribute(P,id(3*t+2)); let ar=e1.subVectors(b,a).cross(e2.subVectors(c,a)).length()/2; if(upF){ const nz=e1.normalize().dot(dn); ar*=upF(a,b,c); } A+=ar; cum[t]=A; }
    if(!(A>0)) return null; const SEG=o.seg||4, VP=(SEG+1)*2; const pos=new Float32Array(n*VP*3), nor=new Float32Array(n*VP*3), uv=new Float32Array(n*VP*2), col=new Float32Array(n*VP*3), si=new Uint16Array(n*VP*4), sw=new Float32Array(n*VP*4), ix=[];
    const nv=new THREE.Vector3(), p=new THREE.Vector3(), nr=new THREE.Vector3(), na=new THREE.Vector3(), nb=new THREE.Vector3(), nc=new THREE.Vector3(), d=new THREE.Vector3(), w=new THREE.Vector3(), q=new THREE.Vector3(), rv=new THREE.Vector3(), cl=new THREE.Color(); const PL=pal.map(h=>new THREE.Color(h));
    let dom=0; const up=dn.clone().negate(), b2_=new THREE.Vector3(), wj_=new THREE.Vector3();
    for(let s=0;s<n;s++){ const clump=s>0&&R()<0.55; if(!clump){ const r=R()*A; let lo=0, hi=tri-1; while(lo<hi){ const m=(lo+hi)>>1; if(cum[m]<r) lo=m+1; else hi=m; } const t=lo; let u=R(), v=R(); if(u+v>1){ u=1-u; v=1-v; } const i0=id(3*t), i1=id(3*t+1), i2=id(3*t+2);
      a.fromBufferAttribute(P,i0); b.fromBufferAttribute(P,i1); c.fromBufferAttribute(P,i2); p.copy(a).multiplyScalar(1-u-v).addScaledVector(b,u).addScaledVector(c,v);
      na.fromBufferAttribute(NA,i0); nb.fromBufferAttribute(NA,i1); nc.fromBufferAttribute(NA,i2); nr.copy(na).multiplyScalar(1-u-v).addScaledVector(nb,u).addScaledVector(nc,v).normalize();
      dom=(1-u-v>=u&&1-u-v>=v)?i0:(u>=v?i1:i2); } /* «clump»: varias tiras salen del mismo nudo de la red */ const lf=o.leaf&&R()<o.leaf;
      const L=(lf?0.05+R()*0.06:o.L[0]+Math.pow(R(),0.8)*(o.L[1]-o.L[0]))*mg*(lf?1.35:1), W=(lf?0.045+R()*0.04:o.W[0]+R()*(o.W[1]-o.W[0]))*mg*(lf?1.4:1.3); /* Fase 8: tiras más anchas (cada una lleva un manojo de 3 cintas del atlas) y hojas más grandes: más cobertura con los mismos vértices */
      rv.set(R()-0.5,R()-0.5,R()-0.5); const out=lf?1.1:o.out; d.copy(nr).multiplyScalar(out).addScaledVector(dn,lf?0.3:(o.dnw||0.9)).addScaledVector(rv,lf?1.4:0.8).normalize(); { const vu=d.dot(up); if(vu>0.25) d.addScaledVector(up,-(vu-0.25)*1.6).normalize(); } w.crossVectors(d,nr); if(w.lengthSq()<1e-6) w.crossVectors(d,rv); w.normalize(); w.addScaledVector(nr,(R()-0.5)*0.8).normalize();
      cl.copy(PL[(R()*PL.length)|0]); if(lf) cl.multiplyScalar(0.9+R()*0.25); const br=0.72+R()*0.42; const base=s*VP; const lift=(o.lift||0.006)*mg*(0.4+R());
      ghVar(cl,s*7+n,lf,PL,o.lift||0.006); const ao=(o.lift||0.006)<0.01?0.8:1; ghNrm(nv,nr,d,w,s*13+n);
      const u0=lf?0.5+((R()*2)|0)*0:0, u1=lf?1:0.5, vr=lf?((R()*2)|0)*0.5:0, vh=lf?0.5:1;
      const tw_=(ghH(s*5+n,9)-0.5)*(lf?1.2:1.8); b2_.crossVectors(d,w).normalize(); /* giro de la tira a lo largo de su caída (no son papeles planos) */
      for(let j=0;j<=SEG;j++){ const tt=j/SEG; { const ca=Math.cos(tw_*tt), sa=Math.sin(tw_*tt); wj_.copy(w).multiplyScalar(ca).addScaledVector(b2_,sa); } q.copy(p).addScaledVector(nr,lift+L*0.2*tt*(1-tt*0.5)).addScaledVector(d,L*tt).addScaledVector(dn,(lf?0.1:(o.droop||0.45))*L*tt*tt); const hw=W*(lf?1:(1-0.45*tt))*0.5, sh=(lf?0.85+0.15*tt:0.5+0.5*tt)*br;
        for(let k=0;k<2;k++){ const vi=base+j*2+k, sg=k?1:-1; pos[vi*3]=q.x+wj_.x*hw*sg; pos[vi*3+1]=q.y+wj_.y*hw*sg; pos[vi*3+2]=q.z+wj_.z*hw*sg; nor[vi*3]=nv.x; nor[vi*3+1]=nv.y; nor[vi*3+2]=nv.z; uv[vi*2]=k?u1:u0; uv[vi*2+1]=1-(vr+tt*vh);
          col[vi*3]=cl.r*sh*ao; col[vi*3+1]=cl.g*sh*ao; col[vi*3+2]=cl.b*sh*ao; for(let z=0;z<4;z++){ si[vi*4+z]=SI.getComponent(dom,z); sw[vi*4+z]=SW.getComponent(dom,z); } }
        if(j<SEG){ const o_=base+j*2; ix.push(o_,o_+1,o_+2, o_+1,o_+3,o_+2); } } }
    const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.BufferAttribute(pos,3)); G.setAttribute('normal',new THREE.BufferAttribute(nor,3)); G.setAttribute('uv',new THREE.BufferAttribute(uv,2)); G.setAttribute('color',new THREE.BufferAttribute(col,3));
    G.setAttribute('skinIndex',new THREE.BufferAttribute(si,4)); G.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4)); G.setIndex(ix); return G; }
  function ghFaceOff(){ try{ return !!ghOn(); }catch(e){ return false; } }
  /* con el ghillie puesto la cara queda en sombra bajo la capucha: sin gafas ni ojos visibles, piel oscurecida (como el hueco oscuro de un traje real) */
  function ghFace(on){ const h=mesh.headmasked; if(h){ if(!ghFace.m0) ghFace.m0=h.material; if(on){ if(!ghFace.md) ghFace.md=new THREE.MeshStandardMaterial({color:0x14150f,roughness:1,metalness:0}); h.material=ghFace.md; } else h.material=ghFace.m0; }
    ['eye','eye_2'].forEach(n=>{ if(mesh[n]) mesh[n].visible=!on; }); if(mesh.sunglusses_glus) mesh.sunglusses_glus.visible=!on;
    const bt=mesh.boots_2; if(bt&&bt.material&&!Array.isArray(bt.material)){ if(!ghFace.b0) ghFace.b0=bt.material; if(on){ if(!ghFace.bd){ ghFace.bd=ghFace.b0.clone(); ghFace.bd.color=new THREE.Color(0x6a6450); } bt.material=ghFace.bd; } else bt.material=ghFace.b0; } /* botas manchadas de barro bajo el ghillie: el color arena ya no salta a la vista */ }
  /* yute enrollado en el arma: tiras cortas sobre cañón, visor y culata; libres la boca del cañón, las lentes del visor y el bípode */
  function ghTag(o){ if(!o) return ''; o.updateMatrixWorld(true); const d=new THREE.Vector3(0,-1,0).transformDirection(new THREE.Matrix4().copy(o.matrixWorld).invert()); return [d.x,d.y,d.z].map(v=>Math.round(v*4)).join(','); }
  function ghWpn(){ let k=''; try{ k=ghOn(); }catch(e){ return; } ghWrap(wpn,k,1700,0.13,0.85,ghTag(wpn)); ghWrap(pvs,k,380,0,0.55,ghTag(pvs)); /* las tiras del arma y del visor cuelgan hacia el suelo en cada postura: se rehacen cuando el arma cambia de inclinación */ [gearG,gearH,gearC].forEach(g=>{ if(!g) return; const ms=[]; g.traverse(o=>{ if(o.isMesh&&!o.userData.ghillie&&o.geometry&&o.geometry.attributes.position&&o.visible) ms.push(o); }); ms.forEach(o=>{ o.geometry.computeBoundingBox(); const ex=o.geometry.boundingBox.getSize(new THREE.Vector3()); const ws=new THREE.Vector3(); o.getWorldScale(ws); const ar=2*(ex.x*ex.y+ex.y*ex.z+ex.x*ex.z)*ws.x*ws.x; ghWrap(o,k,Math.max(30,Math.min(500,ar*9000|0)),0,0.6); }); }); /* bolsas y cantimploras: cada pieza con sus tiras, que la siguen */ }
  function ghWrap(w,k,N,muz,ls,tag){ ls=ls||1; if(!w) return; if(w.userData.ghw&&w.userData.ghw.parent!==w){ w.userData.ghw=null; w.userData.ghk=''; } /* el grupo se vació (equipo rehecho) */ const key=k?k+'|'+(tag||''):''; if((w.userData.ghk||'')===key) return; if(w.userData.ghw){ w.remove(w.userData.ghw); w.userData.ghw.geometry.dispose(); w.userData.ghw=null; } w.userData.ghk=key; if(!k) return;
    try{ const mob=Math.min(screen.width,screen.height)<700, n=Math.round((mob?0.8:1)*N); w.updateMatrixWorld(true); const ws=new THREE.Vector3(); w.getWorldScale(ws); const mg=1/(ws.x||1); const inv=new THREE.Matrix4().copy(w.matrixWorld).invert(); const dn=new THREE.Vector3(0,-1,0).transformDirection(inv); let ax='z';
      const T_=[], TT=[]; let A=0; const a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3(), e1=new THREE.Vector3(), e2=new THREE.Vector3(), bb=new THREE.Box3();
      w.traverse(o=>{ if(!o.isMesh||o.userData.ghillie||!o.geometry||!o.geometry.attributes.position||/harris|bipod|mat_fill/i.test(o.name)) return; if(o.parent&&/bipod/i.test(o.parent.name||'')) return; const Mx=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld); const g=o.geometry, Pp=g.attributes.position, I=g.index, nt=I?I.count/3|0:Pp.count/3|0, id=i=>I?I.getX(i):i;
        for(let t=0;t<nt;t++){ a.fromBufferAttribute(Pp,id(3*t)).applyMatrix4(Mx); b.fromBufferAttribute(Pp,id(3*t+1)).applyMatrix4(Mx); c.fromBufferAttribute(Pp,id(3*t+2)).applyMatrix4(Mx); bb.expandByPoint(a);
          const nn=e1.subVectors(b,a).cross(e2.subVectors(c,a)); const ar=nn.length()/2; if(!(ar>0)) continue; nn.normalize(); TT.push([ar,a.clone(),b.clone(),c.clone(),nn.clone()]); } });
      { const ex=bb.max.clone().sub(bb.min); ax=ex.x>ex.y&&ex.x>ex.z?'x':(ex.y>ex.z?'y':'z'); } TT.forEach(t=>{ if(Math.abs(t[4][ax])>0.6) return; A+=t[0]; T_.push([A,t[1],t[2],t[3],t[4]]); }); /* caras que miran a lo largo del eje largo: lentes y boca, sin tiras */
      if(!T_.length) return; const zM=muz?bb.max.z-muz*mg:1e9, PL=GHP[k].c.map(h=>new THREE.Color(h)); let sd=(k.charCodeAt(1)*97+5)|0; const R=()=>{ sd=(sd*16807+11)%2147483647; if(sd<=0) sd+=2147483646; return sd/2147483647; };
      const SEG=3, VP=(SEG+1)*2, pos=[], nor=[], uv=[], col=[], ix=[], nv=new THREE.Vector3(); const p=new THREE.Vector3(), d=new THREE.Vector3(), q=new THREE.Vector3(), ww=new THREE.Vector3(), rv=new THREE.Vector3(), cl=new THREE.Color(); let m_=0;
      for(let s_=0;s_<n*3&&m_<n;s_++){ const r=R()*A; let lo=0, hi=T_.length-1; while(lo<hi){ const md=(lo+hi)>>1; if(T_[md][0]<r) lo=md+1; else hi=md; } const tr=T_[lo]; let u=R(), v=R(); if(u+v>1){ u=1-u; v=1-v; }
        p.copy(tr[1]).multiplyScalar(1-u-v).addScaledVector(tr[2],u).addScaledVector(tr[3],v); if(p.z>zM) continue; const nr=tr[4]; m_++;
        const lf=R()<0.2, L=(lf?0.035+R()*0.04:0.05+Math.pow(R(),0.9)*0.13)*mg*ls, W=(lf?0.03+R()*0.025:0.022+R()*0.02)*mg; rv.set(R()-0.5,R()-0.5,R()-0.5);
        d.copy(nr).multiplyScalar(lf?1:0.55).addScaledVector(dn,lf?0.3:0.8).addScaledVector(rv,0.9).normalize(); ww.crossVectors(d,nr); if(ww.lengthSq()<1e-6) ww.crossVectors(d,rv); ww.normalize();
        cl.copy(PL[(R()*PL.length)|0]); ghVar(cl,m_*7+N,lf,PL,0.004); ghNrm(nv,nr,d,ww,m_*13+N); const br=0.7+R()*0.4, base=m_*0+pos.length/3, lift=0.004*mg, u0=lf?0.5:0, u1=lf?1:0.5, vr=lf?((R()*2)|0)*0.5:0, vh=lf?0.5:1;
        for(let j=0;j<=SEG;j++){ const tt=j/SEG; q.copy(p).addScaledVector(nr,lift+L*0.15*tt).addScaledVector(d,L*tt).addScaledVector(dn,(lf?0.1:0.5)*L*tt*tt); const hw=W*(lf?1:(1-0.45*tt))*0.5, sh=(lf?0.85+0.15*tt:0.5+0.5*tt)*br;
          for(let k2=0;k2<2;k2++){ const sg=k2?1:-1; pos.push(q.x+ww.x*hw*sg,q.y+ww.y*hw*sg,q.z+ww.z*hw*sg); nor.push(nv.x,nv.y,nv.z); uv.push(k2?u1:u0,1-(vr+tt*vh)); col.push(cl.r*sh,cl.g*sh,cl.b*sh); }
          if(j<SEG){ const o_=base+j*2; ix.push(o_,o_+1,o_+2, o_+1,o_+3,o_+2); } } }
      const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); G.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); G.setIndex(ix);
      ghMat();
      const ctr=bb.getCenter(new THREE.Vector3()); G.boundingBox=new THREE.Box3(ctr.clone(),ctr.clone()); G.boundingSphere=new THREE.Sphere(ctr.clone(),bb.getSize(new THREE.Vector3()).length()); /* las tiras no cuentan para medir el arma (bípode, encuadre) */
      const mm=new THREE.Mesh(G,ghil.mat); mm.raycast=()=>{}; mm.frustumCulled=false; mm.userData.ghillie=1; mm.castShadow=false; mm.receiveShadow=true; w.add(mm); w.userData.ghw=mm; }catch(e){ console.warn('ghillie arma',e); } }
  function ghil(){ const k=ghOn(); const mob=Math.min(screen.width,screen.height)<700, K=mob?0.8:1; ghFace(k); ghWpn();
    /* capas: base corta y tupida (rompe la tela), tiras largas que cuelgan hasta las botas (rompen la silueta), restos de hoja; delante, el chaleco y el pecho quedan tapados por tiras que caen;
       capucha sobre el casco que cae por delante como un velo hasta el pecho (solo queda un hueco oscuro a la altura de los ojos), a la nuca y a los hombros */
    const S=(nm,n,L,W,extra)=>[nm,Object.assign({n:Math.round(n*K),L,W,out:0.6,leaf:0.18,seg:3},extra||{})];
    const plan=[S('kitel_1',1100,[0.05,0.12],[0.045,0.075],{out:0.4,leaf:0.3,seg:2,lift:0.008,dnw:1.0,front:1,arm:2.0}),S('kitel_1',1700,[0.08,0.2],[0.045,0.07],{out:0.9,leaf:0.3,seg:2,top:1,lift:0.014,dnw:0.8}),S('kitel_1',2100,[0.16,0.4],[0.035,0.06],{out:0.6,leaf:0.1,lift:0.014,dnw:1.3,front:1.8,arm:2.2}),S('kitel_1_2',700,[0.08,0.2],[0.04,0.06],{out:1.0,leaf:0.3,seg:2,dnw:0.8}),
      S('pants_1',1500,[0.05,0.11],[0.045,0.075],{out:0.4,leaf:0.3,seg:2,lift:0.008,dnw:1.0}),S('pants_1',2100,[0.14,0.34],[0.035,0.058],{out:0.5,leaf:0.1,lift:0.012,dnw:1.6,droop:0.6,front:1.6}),S('boots_2',850,[0.06,0.13],[0.04,0.06],{out:0.6,leaf:0.25,seg:2,lift:0.008,top:1}),
      S('plate_1',3000,[0.16,0.4],[0.04,0.065],{out:0.45,leaf:0.2,lift:0.016,dnw:1.6,droop:0.6}),S('pouches_1',800,[0.1,0.26],[0.04,0.065],{out:0.7,leaf:0.25,dnw:1.3}),S('pouches_1_2',250,[0.08,0.22],[0.04,0.065],{dnw:1.3}),S('pouches_1_3',300,[0.1,0.24],[0.04,0.065],{dnw:1.3}),S('pouches_1_4',500,[0.1,0.24],[0.04,0.065],{dnw:1.3}),S('pouches_1_5',250,[0.1,0.24],[0.04,0.065],{dnw:1.3}),S('pouches_1_6',350,[0.1,0.24],[0.04,0.065],{out:0.7,leaf:0.25,dnw:1.3}),S('pouches_1_7',120,[0.1,0.24],[0.035,0.055],{dnw:1.4}),S('pouches_1_8',450,[0.1,0.26],[0.04,0.065],{out:0.7,leaf:0.25,dnw:1.3}),S('pouches_1_9',450,[0.1,0.26],[0.04,0.065],{out:0.7,leaf:0.25,dnw:1.3}),S('pouches_1_10',250,[0.08,0.22],[0.04,0.065],{dnw:1.3}),S('pouches_1_11',100,[0.1,0.24],[0.035,0.055],{dnw:1.4}),
      S('helmet1_2',2200,[0.12,0.3],[0.035,0.06],{out:1.1,leaf:0.3,hood:1,lift:0.022}),S('helmet1',700,[0.1,0.26],[0.035,0.06],{out:1.2,leaf:0.3,lift:0.02}),S('helmet1_2',800,[0.28,0.48],[0.035,0.06],{out:0.9,leaf:0.04,hood:2,lift:0.016}),
      S('helmet1_2',1400,[0.14,0.32],[0.035,0.06],{out:0.4,leaf:0.12,hood:3,lift:0.035,dnw:2.2,droop:0.3}),S('headmasked',1000,[0.08,0.22],[0.035,0.06],{out:0.7,leaf:0.2,hood:4,lift:0.035,dnw:2.0,droop:0.3}),S('helmet1_2',1400,[0.05,0.1],[0.045,0.07],{out:0.35,leaf:0.35,seg:2,hood:1,lift:0.012,dnw:1.2})];
    const key=k?k+'|'+plan.map(([nm])=>mesh[nm]?1:0).join(''):''; /* las tiras de cada pieza se ven solo cuando la pieza se ve (bolsas que se ocultan con la mochila o tumbado, casco) */ if(key===GHK) return; GHK=key; let hit=null; if(GHC0&&GHC0.k===key){ hit=GHC0; GHC0=null; } if(GHM){ GHM.forEach(o=>holder.remove(o)); if(GHC0) GHC0.m.forEach(o=>o.geometry.dispose()); GHC0=GHK0?{k:GHK0,m:GHM}:null; GHM=null; } GHK0=key; if(!k){ V.redraw&&V.redraw(); return; } /* el último traje quitado se guarda (una sola copia): quitar y volver a poner el ghillie, o volver a la paleta anterior, es instantáneo */ if(hit){ GHM=hit.m; GHM.forEach(o=>holder.add(o)); V.redraw&&V.redraw(); return; }
    try{ const t0_=performance.now(); const bb=new THREE.Box3(); Object.values(mesh).forEach(m=>{ if(!m.isSkinnedMesh||!m.geometry) return; if(!m.geometry.boundingBox) m.geometry.computeBoundingBox(); bb.union(m.geometry.boundingBox.clone().applyMatrix4(m.bindMatrix)); });
      const Hb=Math.max(1e-3,bb.max.y-bb.min.y); let sd=(k.charCodeAt(0)*131+k.length*7)|0; const R=()=>{ sd=(sd*16807+11)%2147483647; if(sd<=0) sd+=2147483646; return sd/2147483647; };
      ghMat();
      GHM=[]; plan.forEach(([nm,o])=>{ const src=mesh[nm]; if(!src||!src.isSkinnedMesh||!src.skeleton) return; const sc=new THREE.Vector3().setFromMatrixScale(src.bindMatrix).x||1, mg=(Hb/1.8)/sc;
        const iv=new THREE.Matrix4().copy(src.bindMatrix).invert(), dn=new THREE.Vector3(0,-1,0).transformDirection(iv), fw=new THREE.Vector3(0,0,1).transformDirection(iv);
        let upF=null; if(o.hood||o.front||o.top){ const ctr=new THREE.Vector3(); src.geometry.computeBoundingBox(); src.geometry.boundingBox.getCenter(ctr); const ex=src.geometry.boundingBox.max.clone().sub(src.geometry.boundingBox.min), m_=new THREE.Vector3();
          /* hood 1: casco entero; 2: largas solo detrás; 3: velo que cae por delante de la cara desde el borde del casco; 4: velo sobre la propia cara */
          upF=(a,b,c)=>{ m_.copy(a).add(b).add(c).multiplyScalar(1/3).sub(ctr); const f=m_.dot(fw)/(m_.length()||1);
            if(o.hood===1) return 1; if(o.hood===2) return f<-0.15?1:0; if(o.hood===3) return f>0.25&&m_.dot(dn)>-0.2*ex.y?1:0; if(o.hood===4) return f>0.05?1:0;
            if(o.top) return m_.dot(dn)<-0.15*ex.y?1:0; const sx=Math.abs(m_.x)/(0.5*ex.x||1); return (f>0.25?o.front:1)*(o.arm&&sx>0.62?o.arm:1); }; } /* arm: más tiras en los brazos (que no se vea la manga) */
        const G=ghBuild(src,o,GHP[k].c,R,mg,dn,upF); if(!G) return; const sm=new THREE.SkinnedMesh(G,ghil.mat); sm.bind(src.skeleton,src.bindMatrix); sm.frustumCulled=false; sm.castShadow=false; sm.receiveShadow=true; sm.userData.ghillie=1; Object.defineProperty(sm,'visible',{configurable:true,get:()=>src.visible,set:()=>{}}); holder.add(sm); GHM.push(sm); }); DBGH.ghms=Math.round(performance.now()-t0_); if(window.MAT_DEV) (window.MAT_GHMS=window.MAT_GHMS||[]).push(DBGH.ghms);
    }catch(e){ console.warn('ghillie',e); }
    V.redraw&&V.redraw(); }
  camUI(); camos(); scale(); rebuildGear(); let GHFIRST=!!ghOn(); if(!GHFIRST) ghil(); else ghFace(ghOn()); V.fit(holder); credits(null); beamUI(); /* carga rápida (Fase 8): con el ghillie puesto, el primer fotograma sale sin esperar a las tiras; se tejen justo después y entran con un fundido */ if(GHFIRST){ const go=()=>{ if(!GHFIRST) return; GHFIRST=false; if(!stage.isConnected) return; if(ANIMON){ setTimeout(go,120); return; } V.xfade&&V.xfade(0.35); ghil(); }; requestAnimationFrame(()=>requestAnimationFrame(go)); } await setWeapon();
  if(window.MAT_DEV) window.MAT_DEV_K={hd:()=>{ PO='rodilla'; pose(); const a=lp('L_Upperarm').y, hy=lp('Hip').y; handsDown(); return [a,hy,lp('L_Upperarm').y,lp('Hip').y,lp('Spine02').y,lp('L_Hand').y,lp('L_Calf').y]; },lowY,THREE,body,B,bones,mesh,wpn:()=>wpn,wi:()=>wi,pose,V,lp,st,holder,gearG,gearH,gearC,UH,skinBounds,setPO:v=>{PO=v;}, PR, transition, animSeek, stopAnim, fk:()=>FK, zoom:(f,dx,dy,dz)=>{ const p=V.holder.parent; p.scale.setScalar(f); p.position.set(dx||0,dy||0,dz||0); V.redraw(); }};
  if(window.MAT_DEV&&window.MAT_DEV_K) (window.MAT_DEV_KL=window.MAT_DEV_KL||[]).push(window.MAT_DEV_K);
  window.MAT_SOLDADO_DBG={ w:()=>wpn&&[wpn.position.toArray(),wpn.userData.stock,wpn.userData.gp,wpn.scale.x,new THREE.Box3().setFromObject(wpn).min.toArray(),wp(B('R_Hand')).toArray(),wp(B('R_Upperarm')).toArray()], still:(y,p)=>{ V.setAuto(false); V.reset(); if(y!=null) V.look(y,p==null?undefined:p); V.settle&&V.settle(); }, gear:()=>gearG.children.length,    weapon:()=>!!wpn, ground:()=>{ const s=holder.scale.x||1, g=lowY(1); return {legL:+(g[4]*s).toFixed(3),legR:+(g[5]*s).toFixed(3),lof:LOF.map(x=>+x.toFixed(3)),torso:+(g[0]*s).toFixed(3),armL:+(g[1]*s).toFixed(3),armR:+(g[2]*s).toFixed(3),head:+(g[3]*s).toFixed(3),gearG:+(objLow(gearG)*s).toFixed(3),gearH:+(objLow(gearH)*s).toFixed(3),gearC:+(objLow(gearC)*s).toFixed(3),wpn:+(objLow(wpn)*s).toFixed(3),bip:bip&&bip.userData.c.acc?accFeet().map(y=>+(y*s).toFixed(4)):null,prr:+PRR.toFixed(1),phy:+PHY.toFixed(3)}; }, helmet:()=>!!(mesh.helmet1_2&&mesh.helmet1_2.visible), scale:()=>holder.scale.x, hands:()=>{ body.updateMatrixWorld(true); const l=body.worldToLocal(wp(B('L_Hand'))), r=body.worldToLocal(wp(B('R_Hand'))); return {t:DBGH.t&&DBGH.t.toArray(),g:DBGH.g&&DBGH.g.toArray(),L:l.toArray(),R:r.toArray(),Lu:body.worldToLocal(wp(B('L_Upperarm'))).toArray(), mt:wi&&M.mt(wi.v), gp:wpn&&wpn.userData.gp, p:DBGH.p, hs:DBGH.hs, belt:DBGH.belt}; } };
  /* ---- caída para «Combate» (repetición 3D): tres posturas clave sin el arma en las manos — 0 la actual, 1 las rodillas ceden y el torso cae hacia delante con los brazos sueltos,
     2 cuerpo a tierra inerte (boca abajo, cabeza girada, un brazo junto a la cabeza y el otro a lo largo del cuerpo). Todo se apoya en el suelo con la misma medida de vértices que «tumbado». ---- */
  function deathKeys(o){ o=o||{}; stopAnim(); if(FK) FK.settle(); const PO0=PO, PHY0=PHY, LOF0=LOF.slice(), PRR0=PRR, ANG0=PR.ang, RY0=body.rotation.y; const S0=snap();
    const nf=k=>{ k.wp=null; k.wq=null; k.hR=null; k.hL=null; k.gL=null; k.gq=null; return k; }; const K0=nf(snap()); const sd=o.side===-1?-1:1, su=sd;
    /* 1: rodillas al suelo, cadera baja, torso hacia delante, brazos colgando, cabeza vencida */
    PO='rodilla'; body.rotation.y=RY0*0.5; resetBones(); if(HB&&HIP0) HB.position.copy(HIP0); body.updateMatrixWorld(true);
    moveHip(new V3(0,-0.42,0.06)); body.updateMatrixWorld(true); bothKnees(); TWB.forEach(([n,w])=>rotBody(B(n),AX,(o.lean||34)*w*D2R)); body.updateMatrixWorld(true);
    ['L','R'].forEach(s=>{ const Sh=lp(s+'_Upperarm'), x=s==='L'?1:-1; ik(s,new V3(Sh.x+x*0.07,Math.max(0.14,Sh.y-0.5),Sh.z+0.2),new V3(x*0.35,0,-1)); body.updateMatrixWorld(true); handTo(s,new V3(x*0.1,-1,0.25)); }); body.updateMatrixWorld(true);
    NK.forEach(b=>rotBody(b,AX,14*D2R)); body.updateMatrixWorld(true); const K1=nf(snap());
    /* 2: cuerpo a tierra inerte */
    PO='tumbado'; PRR=0; PR.ang=o.ang!=null?o.ang:16; body.rotation.y=0; proneHip(); body.updateMatrixWorld(true);
    const F=PRF(), Lx=PRL(), U=AY, s_=holder.scale.x||1;
    const arm=(s,tgt,pole,palm)=>{ for(let it=0;it<4;it++){ ik(s,tgt,pole); body.updateMatrixWorld(true); handRoll(s,palm); body.updateMatrixWorld(true); const lo=lowY(2)[s==='L'?1:2]; if(Math.abs(lo-0.004)<0.002) break; tgt.y-=lo-0.004; } };
    const SL=lp('L_Upperarm'), SR=lp('R_Upperarm'); const up=su>0?'L':'R', dn=su>0?'R':'L', Su=su>0?SL:SR, Sd=su>0?SR:SL;
    arm(up,Su.clone().addScaledVector(F,0.2).addScaledVector(Lx,su*0.3).setY(0.05),Lx.clone().multiplyScalar(su).addScaledVector(U,0.35).addScaledVector(F,-0.25),new V3(0,-1,0));
    arm(dn,Sd.clone().addScaledVector(F,-0.5).addScaledVector(Lx,-su*0.13).setY(0.05),Lx.clone().multiplyScalar(-su).addScaledVector(U,0.6),new V3(0,-1,0).addScaledVector(Lx,su*0.5));
    { const Hd=B('Head'), N1=NK[0]; const sv=NK.map(b=>b.quaternion.clone()); const turn=(o.turn||68)*su*D2R;
      const app=n=>{ NK.forEach((b,i)=>b.quaternion.copy(sv[i])); body.updateMatrixWorld(true); rotBody(N1,F,turn*0.45); rotBody(Hd,F,turn*0.55); body.updateMatrixWorld(true); rotBody(N1,Lx,n*0.5*D2R); rotBody(Hd,Lx,n*0.5*D2R); body.updateMatrixWorld(true); };
      const hl=()=>{ const a=lowY(2)[3], b=objLow(gearH), c=pvs?objLow(pvs):9; return Math.min(a,b,c); };
      let best=0, bc=1e9; for(let n=-40;n<=40;n+=5){ app(n); const v=Math.abs(hl()-0.004); if(v<bc){ bc=v; best=n; } }
      for(let st_=2;st_>=0.25;st_/=2){ const b0=best; for(const n of [b0-st_,b0+st_]){ app(n); const v=Math.abs(hl()-0.004); if(v<bc){ bc=v; best=n; } } } app(best); }
    { const lo=lowY(2); const m=Math.min(lo[0],lo[4],lo[5]); if(Math.abs(m-0.002)>0.001){ moveHip(new V3(0,0.002-m,0)); body.updateMatrixWorld(true); } }
    follow(); const K2=nf(snap()); K2.po='tumbado'; const hp_=n=>holder.worldToLocal(wp(B(n))), hq=holder.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(body.getWorldQuaternion(new THREE.Quaternion())); const pts={chest:hp_('Spine02'),hip:hp_('Hip'),hR:hp_('R_Hand'),hL:hp_('L_Hand'),head:hp_('Head'),F:F.clone().applyQuaternion(hq),Lx:Lx.clone().applyQuaternion(hq),su}; /* en el marco de holder (no cambia con el giro del cuerpo) */ { const cl=[]; body.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(holder.matrixWorld).invert(), v=new V3(), Mm=new THREE.Matrix4(); body.traverse(m=>{ if(!m.isSkinnedMesh||!m.visible) return; Mm.multiplyMatrices(inv,m.matrixWorld); const n=m.geometry.attributes.position.count; for(let i=0;i<n;i+=3){ m.getVertexPosition(i,v); v.applyMatrix4(Mm); cl.push(v.x,v.y,v.z); } }); pts.cloud=new Float32Array(cl); } /* nube de puntos del cuerpo ya caído: el arma se deja en el suelo sin atravesarlo */
    PR.ang=ANG0; PRR=PRR0; PHY=PHY0; LOF=LOF0; PO=PO0; restore(S0); follow();
    return {K0,K1,K2,pts}; }
  function deathBlend(A,B_,t,lt){ ANIMON=true; GD=false; FROMP=false; if(B_.po) PO=B_.po; blendTo(A,B_,t,lt); follow(); }
  function deathEnd(K){ restore(K); PO='tumbado'; ANIMON=false; follow(); }
  function deathGround(){ const s=holder.scale.x||1, g=lowY(1); return {torso:+(g[0]*s).toFixed(4),armL:+(g[1]*s).toFixed(4),armR:+(g[2]*s).toFixed(4),head:+(g[3]*s).toFixed(4),legL:+(g[4]*s).toFixed(4),legR:+(g[5]*s).toFixed(4),gearG:+(objLow(gearG)*s).toFixed(4),gearH:+(objLow(gearH)*s).toFixed(4),gearC:gearC.visible?+(objLow(gearC)*s).toFixed(4):null,pvs:pvs?+(objLow(pvs)*s).toFixed(4):null}; }
    /* precalentado de sombreadores (solo en la página, en reposo): las piezas del equipo que se desvanecen al tumbarse usan materiales transparentes;
     se compilan ahora para que el primer cambio de postura no se trabe en el móvil */
  const WARM=[]; if(opt.cam&&V.R&&V.cam){ const warm=()=>{ try{ const G=new THREE.Group(); [gearG,gearC].forEach(src=>src.traverse(o=>{ if(o.isMesh&&o.material&&!Array.isArray(o.material)){ const m=o.material.clone(); m.transparent=true; m.opacity=0.999; WARM.push(m); const q=new THREE.Mesh(o.geometry,m); G.add(q); } }));
      G.position.set(0,-1000,0); V.scene.add(G); if(V.R.compileAsync) V.R.compileAsync(G,V.cam,V.scene).catch(()=>{}).finally(()=>V.scene.remove(G)); else { V.R.compile(G,V.cam,V.scene); V.scene.remove(G); } }catch(e){} };
    (window.requestIdleCallback||((f)=>setTimeout(f,1200)))(warm,{timeout:3000}); }
  /* ── foto 3D para la tarjeta «Compartir»: un render fuera de pantalla del soldado tal como está (rol, equipo, ghillie, postura), encuadrado de 3/4, fondo transparente ── */
  function snapshot(w,h,o){ o=o||{}; const R=V.R; body.updateMatrixWorld(true);
    const bb=new THREE.Box3(), tb=new THREE.Box3();
    body.traverse(m=>{ if(!m.visible||!(m.isMesh||m.isSkinnedMesh)||m.material&&m.material.depthWrite===false&&m.material.transparent) return; let p=m.parent, vis=true; while(p&&p!==holder){ if(!p.visible){ vis=false; break; } p=p.parent; } if(!vis) return;
      if(m.isSkinnedMesh){ m.boundingBox=null; m.computeBoundingBox(); tb.copy(m.boundingBox).applyMatrix4(m.matrixWorld); } else { if(!m.geometry) return; if(!m.geometry.boundingBox) m.geometry.computeBoundingBox(); tb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); }
      if(isFinite(tb.min.x)&&isFinite(tb.max.x)) bb.union(tb); });
    if(bb.isEmpty()) return null;
    const fov=o.fov||24, yaw=o.yaw!=null?o.yaw:0.42, pit=o.pitch!=null?o.pitch:(PO==='tumbado'?0.32:0.1), mg=o.margin||1.06;
    const cam=new THREE.PerspectiveCamera(fov,w/h,0.02,60); const dir=new THREE.Vector3(Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit));
    const q=new THREE.Quaternion(); V.holder.getWorldQuaternion(q); dir.applyQuaternion(q).normalize();
    const up0=new THREE.Vector3(0,1,0), rt=new THREE.Vector3().crossVectors(up0,dir).normalize(), up=new THREE.Vector3().crossVectors(dir,rt).normalize();
    const C=[]; for(let i=0;i<8;i++) C.push(new THREE.Vector3(i&1?bb.max.x:bb.min.x,i&2?bb.max.y:bb.min.y,i&4?bb.max.z:bb.min.z));
    let c=bb.getCenter(new THREE.Vector3()); const tV=Math.tan(fov*Math.PI/360), tH=tV*w/h; let d=1;
    for(let it=0;it<3;it++){ d=0; let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
      C.forEach(p=>{ const v=p.clone().sub(c), x=v.dot(rt), y=v.dot(up), z=v.dot(dir); d=Math.max(d,z+Math.abs(x)/tH,z+Math.abs(y)/tV); });
      C.forEach(p=>{ const v=p.clone().sub(c), z=v.dot(dir), k=d/(d-z); const x=v.dot(rt)*k, y=v.dot(up)*k; x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y); });
      c.addScaledVector(rt,(x0+x1)/2).addScaledVector(up,(y0+y1)/2); }
    d*=mg; cam.position.copy(c).addScaledVector(dir,d); cam.up.copy(up0); cam.lookAt(c); V.scene.add(cam); cam.updateMatrixWorld(true);
    const old=new THREE.Vector2(); R.getSize(old); const pr=R.getPixelRatio(), cc=new THREE.Color(); R.getClearColor(cc); const ca=R.getClearAlpha(), bg=V.scene.background;
    const out=document.createElement('canvas'); out.width=w; out.height=h;
    /* fuera de la foto: suelo, sombra de contacto y todo lo que no es el soldado (la tarjeta pinta su propio suelo) */ const hid=[]; V.scene.traverse(m=>{ if((m.isMesh||m.isSprite||m.isPoints)&&m.visible){ let p=m, inH=false; while(p){ if(p===holder){ inH=true; break; } p=p.parent; } if(!inH){ m.visible=false; hid.push(m); } } });
    try{ R.setPixelRatio(1); R.setSize(w,h,false); R.setClearColor(0x000000,0); V.scene.background=null; R.shadowMap.needsUpdate=true; R.render(V.scene,cam); out.getContext('2d').drawImage(R.domElement,0,0,w,h); }
    finally{ hid.forEach(m=>{ m.visible=true; }); V.scene.background=bg; R.setClearColor(cc,ca); R.setPixelRatio(pr); R.setSize(old.x,old.y,false); V.scene.remove(cam); V.redraw&&V.redraw(); }
    /* recorte justo al soldado (por la transparencia) */ try{ const dt=out.getContext('2d').getImageData(0,0,w,h).data; let x0=w,x1=-1,y0=h,y1=-1; for(let yy=0;yy<h;yy+=2){ const ro=yy*w*4; for(let xx=0;xx<w;xx+=2){ if(dt[ro+xx*4+3]>12){ if(xx<x0)x0=xx; if(xx>x1)x1=xx; if(yy<y0)y0=yy; if(yy>y1)y1=yy; } } }
      if(x1>x0&&y1>y0){ x0=Math.max(0,x0-3); y0=Math.max(0,y0-3); x1=Math.min(w-1,x1+3); y1=Math.min(h-1,y1+3); const cw=x1-x0+1, ch=y1-y0+1; const o2=document.createElement('canvas'); o2.width=cw; o2.height=ch; o2.getContext('2d').drawImage(out,x0,y0,cw,ch,0,0,cw,ch); return o2; } }catch(e){}
    return out; }
  return { snapshot, V, body, holder, death:{keys:deathKeys,blend:deathBlend,end:deathEnd,ground:deathGround}, update(s){ const xh=V.xhold?V.xhold():null; /* fundido del equipo anterior al nuevo (también el arma, que llega después) */ stopAnim(); scale(); rebuildGear(); camUI(); camos(); ghil(); const pw=setWeapon(); if(xh) Promise.resolve(pw).then(()=>xh(0.4),()=>xh(0.4)); }, destroy(){ DEAD=true; WTOK++; NVT++; if(window.MAT_DEV){ const L=(window.MAT_DEV_KL||[]).filter(k=>k.body!==body); window.MAT_DEV_KL=L; if(window.MAT_DEV_K&&window.MAT_DEV_K.body===body) window.MAT_DEV_K=L[L.length-1]||null; } WARM.forEach(m=>{ try{ m.dispose(); }catch(e){} }); try{ [GHM,GHC0&&GHC0.m].forEach(a_=>a_&&a_.forEach(o=>o.geometry.dispose())); GHC0=null; }catch(e){} try{ if(CS) CS.dispose(); }catch(e){} try{ if(FK){ FK.dispose(); FK=null; } stopAnim(); if(bc) bc.dispose(); body.remove(gearG); body.remove(gearH); body.remove(gearC); pr.remove(); if(wpn) body.remove(wpn); if(pvs) body.remove(pvs); holder.remove(body); V.holder.remove(holder); }catch(e){} V.destroy(); } };
}
