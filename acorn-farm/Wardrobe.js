// Share one skeleton, one expression set and a single mixer for all wearables.
export const Wardrobe=(()=>{
 const names=[['없음','은빛 가르마','은빛 웨이브','은빛 숏컷'],['기본 몸통','눈꽃 니트','숲지기 망토','세일러 셔츠'],['드로즈','골덴 바지','가죽 바지','남색 반바지'],['맨발','겨울 부츠','탐험 부츠','갑판화']];
 const presets=['기본 몸체','첫눈','숲지기','바다별'];
 const labels=['머리','상의','하의','신발'];
 const slots=[[[ ],[5,6,7,8,9,10],[31],[32]], [[26],[12,13,14,15,16,17],[41],[51]], [[27],[19,20],[42],[52]], [[28],[21,22,23,24,25],[43],[53]]];
 const common=[1,2,3,18];
 function include(look){return new Set([...common,...look.flatMap((v,i)=>slots[i][v]),...((look[3]!==0&&(look[2]!==1||look[3]!==1))?[29]:[])])}
 const tones=[['호박색','#713616','#ffbc4f'],['청록색','#134957','#4ce3be'],['하늘색','#1d357c','#65bdff'],['보라색','#512f88','#c596ff'],['장밋빛','#812546','#ff8884'],['밤색','#442830','#c68454']];
 const bound=new WeakMap();
 async function prepare(gltf,T){
    const ids=gltf.parser.json.asset.extras?.irisMaps;
    if(!ids)return;
    const textures=await Promise.all(ids.map(i=>gltf.parser.getDependency('texture',i)));
    for(const texture of textures){texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;texture.needsUpdate=true}
    const mats=new Set();gltf.scene.traverse(o=>{if(o.isMesh&&o.material.name==='Amber')mats.add(o.material)});
    if(!mats.size)throw Error('홍채 재질을 찾지 못했습니다.');
    bound.set(gltf.scene,{textures,mats});
 }
 function wear(model,look,eye=2){
   const iris=bound.get(model);if(iris)for(const mat of iris.mats)mat.map=iris.textures[eye]||iris.textures[2];
   const chosen=include(look);
   function walk(m,n=0){
     const id=+m.name.slice(0,2);if(id>0)n=id;
     if(m.isMesh){m.userData.equipped=chosen.has(n);m.visible=m.userData.equipped}
     for(const child of m.children)walk(child,n);
   }
   walk(model);
 }
 function menu(el,look,change,eye=2){
   el.innerHTML='<div class="suitset">'+presets.map((v,i)=>'<button data-set="'+i+'">'+v+'</button>').join('')+'</div>'+labels.map((title,i)=>'<label>'+title+'<select aria-label="'+title+'" data-look="'+i+'">'+names[i].map((s,j)=>'<option value="'+j+'">'+s+'</option>').join('')+'</select></label>').join('');
   el.insertAdjacentHTML('beforeend','<div class="eyeLabel">눈 색<output aria-live="polite"></output></div><div class="irisSet" role="group" aria-label="눈 색">'+tones.map(([label,a,b],i)=>'<button type="button" title="'+label+'" aria-label="'+label+'" data-eye="'+i+'" style="--deep:'+a+';--light:'+b+'"></button>').join('')+'</div>');
   function sync(){
     el.querySelectorAll('select').forEach((e,i)=>e.value=look[i]);
     el.querySelectorAll('[data-set]').forEach((e,i)=>e.setAttribute('aria-pressed',look.every(n=>n===i)));
     el.querySelectorAll('[data-eye]').forEach((e,i)=>e.setAttribute('aria-pressed',eye===i));
     el.querySelector('output').textContent=tones[eye][0]
   }
   el.querySelectorAll('[data-eye]').forEach((e,i)=>e.onclick=()=>{eye=i;sync();change(look,eye)});
   el.querySelectorAll('select').forEach((e,i)=>e.onchange=()=>{look[i]=+e.value;sync();change(look,eye)});
   el.querySelectorAll('[data-set]').forEach((e,i)=>e.onclick=()=>{look.splice(0,4,i,i,i,i);sync();change(look,eye)});
   sync();return sync
 }
 // Repack the active set and remap the node tree without changing joint order.
 function extract(bytes,chosen,withAnimation=true,eye=2){
   const h=new DataView(bytes.buffer,bytes.byteOffset,bytes.length),len=h.getUint32(12,true),start=28+len;
   const doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+len)));
   const ids=doc.asset.extras?.irisMaps;
   if(ids){
     doc.materials.find(o=>o.name==='Amber').pbrMetallicRoughness.baseColorTexture.index=ids[eye]??ids[2];
     delete doc.asset.extras.irisMaps;
   }
   doc.asset.extras.character='Juniper';doc.asset.extras.eye=eye;
   const parts=[],maps={},tables={};let size=0;
   function take(type,key,cb){
     const map=maps[type]??=new Map(),arr=tables[type]??=[];
     if(map.has(key))return map.get(key);
     let i=arr.length,rec=doc[type][key];arr.push(rec);map.set(key,i);cb(rec);return i
   }
   const view=id=>take('bufferViews',id,o=>{
      const k=o.byteOffset||0;parts.push([size,bytes.subarray(start+k,start+k+o.byteLength)]);o.byteOffset=size;size+=o.byteLength;size+=(-size)&3
   });
   const acc=id=>take('accessors',id,o=>{if(o.bufferView!=null)o.bufferView=view(o.bufferView)});
   const mat=id=>take('materials',id,o=>{
     const b=o.pbrMetallicRoughness?.baseColorTexture;
     if(b)b.index=take('textures',b.index,t=>{t.source=take('images',t.source,i=>i.bufferView=view(i.bufferView))});
   });
   const attr=o=>{for(const a of Object.keys(o))o[a]=acc(o[a])};
   for (const n of doc.nodes)if(n.mesh!=null){
      if(!chosen.has(+n.name.slice(0,2))){delete n.mesh;delete n.skin;delete n.name;continue}
      n.mesh=take('meshes',n.mesh,m=>{for(const p of m.primitives){attr(p.attributes);p.indices=acc(p.indices);p.material=mat(p.material);(p.targets||[]).forEach(attr)}})
   }
   for(const sk of doc.skins)sk.inverseBindMatrices=acc(sk.inverseBindMatrices);
   if(!withAnimation)delete doc.animations;
   for(const a of (doc.animations||[]))for(const s of a.samplers){s.input=acc(s.input);s.output=acc(s.output)}
   // Do not leave empty transform nodes for wardrobe items in exported assets.
   const remap=new Map(),live=[];
   doc.nodes.forEach((n,i)=>{if(n.name||n.mesh!=null||n.children?.length){remap.set(i,live.length);live.push(n)}});
   const nodeIndex=i=>{if(!remap.has(i))throw Error('Missing rig node '+i);return remap.get(i)};
   for(const n of [...doc.scenes,...live]){
     const key=n.nodes?'nodes':'children';if(!n[key])continue;
     n[key]=n[key].filter(id=>remap.has(id)).map(nodeIndex);
     if(!n[key].length)delete n[key]
   }
   doc.nodes=live;
   for(const sk of doc.skins){sk.joints=sk.joints.map(nodeIndex);if(sk.skeleton!=null)sk.skeleton=nodeIndex(sk.skeleton)}
   for(const a of doc.animations||[])for(const c of a.channels)c.target.node=nodeIndex(c.target.node);
   Object.assign(doc,tables);
   for(const m of doc.materials)if(m.name==='Amber')m.name='Iris '+['Amber','Lagoon','Azure','Lilac','Rose','Cocoa'][eye];
   if(!tables.textures){delete doc.textures;delete doc.images;delete doc.samplers}
   doc.buffers=[{byteLength:size}];const json=new TextEncoder().encode(JSON.stringify(doc)),n=(json.length+3)&~3;
   const result=new Uint8Array(28+n+size),dv=new DataView(result.buffer);
   [0x46546c67,2,result.length,n,0x4e4f534a].forEach((v,i)=>dv.setUint32(4*i,v,true));
   result.fill(32,20,20+n);result.set(json,20);dv.setUint32(n+20,size,true);dv.setUint32(n+24,0x004e4942,true);
   parts.forEach(([off,part])=>result.set(part,28+n+off));
   return result
 }
 return {names,presets,tones,prepare,labels,slots,common,include,wear,menu,extract}
})();
