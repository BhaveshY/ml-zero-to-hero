(()=>{
'use strict';
const cfg={"course":"dm1","salt":"jaeTHuFGWSfCKPnm5NYCyw==","probe":"cf030e2999afa4846972375fda72c4c3","files":[["d8029971389c9291703ef8cb01970a78"],["1ca75688147b79a050cf6f11c3950f2a"],["c5fe71b1b8edbf5a1beb9f2cde3ac772"],["615b074864eb9061e0e49b45997ad8cb"],["9780d8e0d0db6904f84b47cd4a394272"],["d144909ee787f98b6af596a1d24d141a"],["7323517704ff6e0dbd5bb236b46ebd83"],["8885525fbaafbb00bc570d229b44d313"],["06243db9d5aa6b097340aad9678ac6f1"],["639f57625ebaac7c3516831f29b26114"],["0afefddea88b5e42fa6a8150a543be6e"],["e35b7dd8d0a7cd1086e5700510fc7961"],["0870ce97f5ee2066e58a7745ef5c21f9"],["b9caac9122288a925871c32a96eaeaa4"],["3d175be8ffd9d8c6b717e9c466af20cc"],["7f6605d5d0a30f7e607a7f57a8ea632d"],["1309ebb8fa9da435be7da73d0b8b52ca"],["168c5f246ad9a82c2681f071832e559a"],["f9580a11e72ed402a82113334abbc5eb"],["c9baa4f198545c72f97998c9400688d8"],["9f9a0d554fdb22dbbbf2118b78242142"],["c94bf92c47111ad9523ee54fa9f47ad5"],["8810dbba140378483815d16dabae9753"],["380b384c9ca6b2da70de52c06398aefd"],["c7794ea540bf03e9f17c9155c122e710"],["1c713d44586e8dcb749436fb9ad615c9"],["d2c5e7b43d9e8f851f9dc2840c342059"],["55d75e442cc39920e000918751ba105d"],["ac9df64d22f7e7a53a33efd7124c292e"],["f46a85500318d4f1441612b64f1323cc"],["3d7bb798de2ab9251fdc8bbe2f5c169c"],["24d043bfb084fce5f043bf61094ee610"],["99b40f21b55c6728c0a30c58166f6d44"],["b9281f4ffd3f375f4419c95f0634af39"],["45d39d141cd8f293511845a95ce1eea5"],["4221cbc3c79f58e9cd3cf4259b303dbe"],["6cd6a7480eda054f16b8d202e3855c0c"],["5b010d336c7be0bc1257fd0aae2694d1"],["c8e6ad6b934836524ece4d126573e9bd"],["446727db922631b79717e82e2ee7600f"],["97701da22c57f2994e49073349372fd0"],["006093e4e317ee72d96464ff16ddfd73"],["395d5a07069c424b88fb663e1d068de7"],["f472687f240bab32e785f16d64ec3b19"],["2301294957ad88bc0ffe179934b478ec"],["9024fbc0ec792da0f67785cfaecc9040"],["2eee6c86d09162667dec19eac301cede"],["46235cc2d5b495162c37fa4576b87021"],["c46f74758f7f34b2b529a1efa778efe7"],["7668c0b21cd939356733642e76f4b957"],["a8f2cf14edf4ccb86054e713f8864151"],["a3c6b06de4ba2cb604d0101726a5aeaa"],["eae077cb927144fa43a48e3519745e8c"],["d30d58a1a0aea35330df04bf1e499604"],["7b600b5d690a43a34c448de848fb0486"],["7f9c4bc50d6afaed1a4a02f4fa516663"],["5003edce8e57d361b41a4948f9c0f263"],["5336fa55d21f9fbf274d2a254eaceeef"],["20b3e8a4aff1b2800be91f9cf7e75e78","f18ec71182ec4153a3ab3274a1de383e","43825a476bb952b183d444bf3f4481ad","a087f91ee1f5be168f4df49eaba70145","4c6b2455efbdc09d03270da3f2fc3a24","b91c741fdd60a65495555661a8458121","ff37b2b7613c9315e8df7147b7e13caf","998c05c8dc894ae609d35fe7872b9775"],["0eb18ba609264216db665b5ed73c444e"]]};
const field=document.getElementById('pw'),note=document.getElementById('status'),button=document.getElementById('go');
const utf=new TextEncoder(),read=new TextDecoder();
let key;
async function unseal(name){
 const response=await fetch('v/'+name+'.bin');
 if(!response.ok)throw Error('Missing file');
 const raw=new Uint8Array(await response.arrayBuffer());
 return crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12),additionalData:utf.encode(cfg.course+'/'+name)},key,raw.slice(12));
}
async function load(id){
 const chunks=cfg.files[id],out=[];
 for(let i=0;i<chunks.length;i+=4)out.push(...await Promise.all(chunks.slice(i,i+4).map(unseal)));
 return new Response(new Blob(out).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
document.getElementById('enter').onsubmit=async ev=>{
 ev.preventDefault();button.disabled=true;note.textContent='Checking password…';
 let phase=0;
 try{
  const material=await crypto.subtle.importKey('raw',utf.encode(field.value.trim().normalize('NFKC')),'PBKDF2',false,['deriveKey']);
  key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:Uint8Array.from(atob(cfg.salt),c=>c.charCodeAt(0)),iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt']);
  await unseal(cfg.probe);phase=1;field.value='';note.textContent='Opening lessons…';
  const markup=read.decode(await load(0));
  const parsed=new DOMParser().parseFromString(markup,'text/html');
  const js=parsed.body.querySelector('script:not([type])');const code=js.textContent;js.remove();
  let active,last;
  window.openStudyPage=async(i,j,k)=>{
   const el=document.getElementById('sImage');
   const token=active={};
   if(k===-1){el.textContent='Login example omitted for privacy.';return}
   el.textContent='Opening original…';
   try{
    if(!last||last.id!==k)last={id:k,promise:load(k).then(b=>JSON.parse(read.decode(b)))};
    const src=(await last.promise)[i+'_'+j];
    if(active!==token||!document.getElementById('library').open||el.textContent!=='Opening original…')return;
    if(!src)throw Error('Missing page');
    const img=new Image();img.alt='Original PDF page '+j;img.src='data:image/webp;base64,'+src;el.replaceChildren(img);
   }catch{if(active===token){last=null;const b=document.createElement('button');b.textContent='Retry loading this page';b.onclick=()=>window.openStudyPage(i,j,k);el.replaceChildren(b)}}
  };
  document.addEventListener('click',async e=>{
   const a=e.target.closest('a[data-book]');
   if(!a)return;
   e.preventDefault();e.stopPropagation();
   if(a.dataset.busy)return;
   a.dataset.busy='1';const old=a.innerHTML;a.textContent='Preparing PDF…';
   try{
    const pdf=await load(Number(a.dataset.book));
    const blob=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));
    const dl=document.createElement('a');dl.href=blob;dl.download=a.dataset.filename;dl.target='_blank';dl.rel='noopener';document.body.appendChild(dl);dl.click();dl.remove();
    setTimeout(()=>URL.revokeObjectURL(blob),120000);a.innerHTML=old;
   }catch{a.textContent='Retry PDF download'}
   delete a.dataset.busy;
  },true);
  document.getElementById('welcome').remove();
  document.head.append(...parsed.head.querySelectorAll('style'));
  document.body.replaceChildren(...Array.from(parsed.body.childNodes));
  const start=document.createElement('script');start.textContent=code;document.body.append(start);
  addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 }catch(e){
  note.textContent=phase===0&&e.name==='OperationError'?'Incorrect password. Try again.':'Could not load the guide. Check your connection and try again.';
  field.value='';button.disabled=false;field.focus()
 }
};
})();
