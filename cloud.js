'use strict';
// Development only. Browser-visible publishable key; no business sync.
(() => {
 const url='https://qtboipxwedfdaoggiire.supabase.co';
 const key='sb_publishable_hJ-N5YE3Z_FX2D01BnAC_Q_hmFLdD4A';
 const storageKey='vs-vault-dev-alpha11-session';
 const el=id=>document.getElementById(id), form=el('cloudLogin'), logout=el('cloudLogout'), status=el('cloudStatus');
 let session=null,timer=null,busy=false;
 const panel=el('cloudRead'), picker=el('cloudWorkspace'), load=el('cloudLoad'), output=el('cloudRows'), readStatus=el('cloudReadStatus');
 let owned=[], generation=0, selected=null, writing=false;
 const name=el('cloudName'), create=el('cloudCreate'), update=el('cloudUpdate'), del=el('cloudDelete'), writeStatus=el('cloudWriteStatus');
 const editable=r=>r.record_id.startsWith('alpha22-test-')&&r.payload?.alpha22_test===true;
 function controls(){create.disabled=writing;update.disabled=writing||!selected;del.disabled=writing||!selected;picker.disabled=writing;load.disabled=writing;}
 function resetEditor(){selected=null;name.value='';writeStatus.textContent='';controls();}
 async function mutate(action){
  const workspace=picker.value, token=session?.access_token, row=selected;
  if(writing||busy||!token||!owned.includes(workspace)||(!['create'].includes(action)&&(!row||!editable(row)||row.workspace_id!==workspace)))return;
  const value=name.value.trim();if(action!=='delete'&&(!value||value.length>100)){writeStatus.textContent='Enter a test scarf name (1–100 characters).';return;}
  if(action==='delete'&&!confirm('Delete this designated dummy record?'))return;
  const id=action==='create'?'alpha22-test-'+Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join(''):row.record_id;
  const ticket=++generation;writing=true;controls();logout.disabled=true;writeStatus.textContent='Saving…';
  try{
   const base='/rest/v1/vault_records';const filter='?workspace_id=eq.'+encodeURIComponent(workspace)+'&record_id=eq.'+encodeURIComponent(id)+'&revision=eq.'+encodeURIComponent(row?.revision??1);
   const payload={name:value,alpha22_test:true};
   const result=await request(base+(action==='create'?'':filter),action==='create'?'POST':action==='update'?'PATCH':'DELETE',action==='create'?{workspace_id:workspace,record_id:id,payload}:action==='update'?{payload,revision:Number(row.revision)+1,updated_at:new Date().toISOString()}:null,token,true);
   if(ticket!==generation)return;
   if(!Array.isArray(result)||result.length!==1||result[0].workspace_id!==workspace||result[0].record_id!==id)throw Error('No matching record confirmed; reload before retrying');
   resetEditor();writeStatus.textContent='Confirmed: '+action+' · '+id;
  }catch(e){if(ticket===generation)writeStatus.textContent='Write not confirmed: '+e.message+'. Reload records before retrying.';}
  finally{writing=false;controls();logout.disabled=false;if(ticket===generation)load.click();}
 }
 create.addEventListener('click',()=>mutate('create'));update.addEventListener('click',()=>mutate('update'));del.addEventListener('click',()=>mutate('delete'));
 
 const bf=el('bcForm'), bl=el('bcLoad'), br=el('bcRows'), bs=el('bcStatus'), bw=el('bcWrite');
 const bkeys=['alias', 'fullName', 'countryCode', 'phone', 'email', 'address', 'address2', 'postcode', 'city', 'state', 'country', 'rating', 'tags', 'notes']; let bselected=null, bg=0, bbusy=false;
 const bi=k=>el('bc_'+k), beditable=r=>r.buyer_key.startsWith('alpha23-test-')&&r.payload?.alpha23_test===true;
 function bcontrols(){bl.disabled=bbusy;el('bcCreate').disabled=bbusy;el('bcUpdate').disabled=bbusy||!bselected;el('bcDelete').disabled=bbusy||!bselected;for(const k of ['Name','Phone','Address','All'])el('bcCopy'+k).disabled=bbusy||!bselected;}
 function breset(){bg++;bselected=null;bf.reset();br.replaceChildren();bs.textContent='';bw.textContent='';bcontrols();}
 function bpayload(){const p=Object.fromEntries(bkeys.map(k=>[k,bi(k).value.trim()]));p.rating=Number(p.rating||0);p.tags=p.tags.split(',').map(x=>x.trim()).filter(Boolean);p.alpha23_test=true;if(!p.alias||!Number.isInteger(p.rating)||p.rating<0||p.rating>5)throw Error('Enter username and rating 0–5');return p;}
 async function bread(){const w=picker.value,t=session?.access_token;if(!t||busy||writing||bbusy||!owned.includes(w))return;const ticket=++bg;bselected=null;bf.reset();br.replaceChildren();bs.textContent='Loading…';bbusy=true;bcontrols();try{const rows=await request('/rest/v1/buyer_profiles?select=workspace_id,buyer_key,payload,revision&workspace_id=eq.'+encodeURIComponent(w)+'&order=buyer_key.asc&limit=100','GET',null,t);if(ticket!==bg)return;if(!Array.isArray(rows)||rows.some(r=>r.workspace_id!==w))throw Error('Unexpected workspace response');for(const r of rows){const a=document.createElement('article'),h=document.createElement('strong'),m=document.createElement('p');h.textContent=r.payload?.alias||r.buyer_key;m.textContent='Revision: '+r.revision;a.append(h,m);if(beditable(r)){const b=document.createElement('button');b.type='button';b.textContent='Select dummy buyer';b.onclick=()=>{if(bbusy||ticket!==bg)return;bselected=r;for(const k of bkeys)bi(k).value=Array.isArray(r.payload[k])?r.payload[k].join(', '):String(r.payload[k]??'');bw.textContent='Selected: '+r.buyer_key;bcontrols();};a.append(b);}br.append(a);}bs.textContent=rows.length+' buyer profile(s)'+(rows.length===100?' (first 100 only)':'');}catch(e){if(ticket===bg)bs.textContent='Read failed: '+e.message;}finally{bbusy=false;bcontrols();}}
 async function bmut(action){const w=picker.value,t=session?.access_token,r=bselected;if(!t||busy||writing||bbusy||!owned.includes(w)||(action!=='create'&&(!r||!beditable(r)||r.workspace_id!==w)))return;let p;try{if(action!=='delete')p=bpayload();}catch(e){bw.textContent=e.message;return;}if(action==='delete'&&!confirm('Delete this dummy buyer?'))return;const id=action==='create'?'alpha23-test-'+Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join(''):r.buyer_key;const ticket=++bg;bbusy=true;writing=true;controls();bcontrols();logout.disabled=true;bw.textContent='Saving…';try{const filter='?workspace_id=eq.'+encodeURIComponent(w)+'&buyer_key=eq.'+encodeURIComponent(id)+'&revision=eq.'+encodeURIComponent(r?.revision??1);const result=await request('/rest/v1/buyer_profiles'+(action==='create'?'':filter),action==='create'?'POST':action==='update'?'PATCH':'DELETE',action==='create'?{workspace_id:w,buyer_key:id,payload:p}:action==='update'?{payload:p,revision:Number(r.revision)+1,updated_at:new Date().toISOString()}:null,t,true);if(ticket!==bg)return;if(!Array.isArray(result)||result.length!==1||result[0].workspace_id!==w||result[0].buyer_key!==id)throw Error('No matching row confirmed');bw.textContent='Confirmed: '+action;}catch(e){if(ticket===bg)bw.textContent='Write not confirmed: '+e.message+'. Reload before retrying.';}finally{bbusy=false;writing=false;controls();logout.disabled=false;bcontrols();if(ticket===bg)await bread();}}
 bl.onclick=bread;bf.onsubmit=e=>{e.preventDefault();bmut('create');};el('bcUpdate').onclick=()=>bmut('update');el('bcDelete').onclick=()=>bmut('delete');
 for(const k of ['Name','Phone','Address','All'])el('bcCopy'+k).onclick=()=>{if(!bselected||bbusy)return;const p=bselected.payload,a=[p.address,p.address2,p.postcode,p.city,p.state,p.country].filter(Boolean).join(', '),n=p.fullName||p.alias||'',v={Name:n,Phone:phoneFormat(p),Address:a,All:[n,phoneFormat(p,true),p.email,a].filter(Boolean).join('\n')}[k];if(!v)return;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(v).then(()=>bw.textContent='Copied saved profile').catch(()=>prompt('Copy this text:',v));else prompt('Copy this text:',v);};
 bcontrols();

 function resetRead(){breset();resetEditor();generation++;owned=[];panel.hidden=true;picker.replaceChildren();output.replaceChildren();readStatus.textContent='';load.disabled=false;}
 picker.addEventListener('change',()=>{breset();resetEditor();generation++;output.replaceChildren();readStatus.textContent='';load.disabled=false;});
 load.addEventListener('click',async()=>{
  const workspace=picker.value, token=session?.access_token;
  if(!token||busy||writing||!owned.includes(workspace))return;
  selected=null;controls();const ticket=++generation;load.disabled=true;output.replaceChildren();readStatus.textContent='Loading…';
  try{
   const rows=await request('/rest/v1/vault_records?select=workspace_id,record_id,payload,revision,updated_at&workspace_id=eq.'+encodeURIComponent(workspace)+'&order=record_id.asc&limit=100','GET',null,token);
   if(ticket!==generation)return;
   if(!Array.isArray(rows)||rows.some(r=>r.workspace_id!==workspace))throw Error('Unexpected workspace response');
   for(const r of rows){const card=document.createElement('article');const heading=document.createElement('strong');heading.textContent=String(r.payload?.name||r.record_id);const meta=document.createElement('p');meta.textContent='Record: '+r.record_id+' · Revision: '+r.revision;card.append(heading,meta);if(editable(r)){const b=document.createElement("button");b.type="button";b.textContent="Select dummy record";b.addEventListener("click",()=>{if(writing||ticket!==generation)return;selected=r;name.value=String(r.payload.name||"");writeStatus.textContent="Selected: "+r.record_id;controls();});card.append(b);}output.append(card);}
   readStatus.textContent=rows.length?rows.length+' record(s) returned'+(rows.length===100?' (first 100 only)':'')+'.':'No cloud records in this workspace.';
  }catch(e){if(ticket===generation){output.replaceChildren();readStatus.textContent='Cloud read failed: '+e.message;}}finally{if(ticket===generation)load.disabled=false;}
 });
 async function request(path,method='GET',body,access,representation=false){
  const r=await fetch(url+path,{method,cache:'no-store',headers:{apikey:key,...(representation?{Prefer:"return=representation"}:{}),...(access?{Authorization:'Bearer '+access}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
  if(!r.ok){const e=Error('HTTP '+r.status);e.status=r.status;throw e;}
  return r.status===204?null:r.json();
 }
 function forget(){try{localStorage.removeItem(storageKey);}catch{}}
 function clear(message){resetRead();session=null;clearTimeout(timer);forget();form.hidden=false;logout.hidden=true;status.textContent=message;}
 function save(s){if(!s.access_token||!s.refresh_token)throw Error('Missing session tokens');session={access_token:s.access_token,refresh_token:s.refresh_token,expires_at:Date.now()+Number(s.expires_in||3600)*1000};try{localStorage.setItem(storageKey,JSON.stringify(session));return true;}catch{return false;}}
 async function verify(){const user=await request('/auth/v1/user','GET',null,session.access_token);const rows=await request('/rest/v1/workspaces?select=id,owner_id&owner_id=eq.'+encodeURIComponent(user.id),'GET',null,session.access_token);if(!Array.isArray(rows)||rows.some(w=>w.owner_id!==user.id))throw Error('Unexpected workspace response');resetRead();owned=rows.map(w=>w.id);for(const id of owned){const option=document.createElement('option');option.value=id;option.textContent=id;picker.append(option);}panel.hidden=!owned.length;form.hidden=true;logout.hidden=false;status.textContent='Authenticated. '+rows.length+' owned workspace(s) visible. '+rows.map(w=>w.id).join(', ');}
 function schedule(){clearTimeout(timer);timer=setTimeout(()=>run(true),Math.max(1000,session.expires_at-Date.now()-60000));}
 async function run(force=false){if(writing){clearTimeout(timer);timer=setTimeout(()=>run(force),1000);return;}if(busy||!session)return;busy=true;resetRead();logout.disabled=true;form.hidden=true;status.textContent='Verifying session…';try{let stored=true;if(force||session.expires_at<Date.now()+60000){stored=save(await request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:session.refresh_token}));}await verify();if(!stored)status.textContent+=' Browser storage unavailable; refresh may require sign-in.';schedule();}catch(e){if(e.status===400||e.status===401||e.status===403){clear('Session invalid or expired. Sign in again.');}else{logout.hidden=false;status.textContent='Session verification unavailable. Retrying in 30 seconds, or sign out.';clearTimeout(timer);timer=setTimeout(()=>run(true),30000);}}finally{busy=false;logout.disabled=false;}}
 form.addEventListener('submit',async e=>{e.preventDefault();if(busy)return;busy=true;const button=form.querySelector('button');button.disabled=true;status.textContent='Connecting…';try{const stored=save(await request('/auth/v1/token?grant_type=password','POST',{email:el('cloudEmail').value.trim(),password:el('cloudPassword').value}));await verify();if(!stored)status.textContent+=' Browser storage unavailable; refresh may require sign-in.';schedule();}catch(e){clear('Connection verification failed: '+e.message);}finally{el('cloudPassword').value='';button.disabled=false;busy=false;}});
 logout.addEventListener('click',async()=>{if(busy||writing)return;busy=true;logout.disabled=true;const access=session?.access_token;clear('Signing out…');form.hidden=true;try{if(access)await request('/auth/v1/logout?scope=local','POST',null,access);clear('Signed out.');}catch{clear('Local session cleared; server logout could not be confirmed.');}finally{busy=false;logout.disabled=false;}});
 try{const raw=localStorage.getItem(storageKey);if(raw){const s=JSON.parse(raw);if(typeof s.access_token==='string'&&typeof s.refresh_token==='string'&&Number.isFinite(s.expires_at)){session=s;run();}else forget();}}catch{forget();}
})();
