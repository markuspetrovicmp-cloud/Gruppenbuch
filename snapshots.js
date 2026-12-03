/* Daily snapshots are local recovery points, not off-device backups. */
(()=>{'use strict';let database;
function open(){if(database)return database;database=new Promise((resolve,reject)=>{if(!window.indexedDB)return reject(Error('Sicherungsstände werden hier nicht unterstützt.'));const request=indexedDB.open('gruppenbuch.recovery.v1',1);request.onupgradeneeded=()=>request.result.createObjectStore('snapshots',{keyPath:'id'});request.onsuccess=()=>{request.result.onversionchange=()=>request.result.close();resolve(request.result);};request.onerror=()=>reject(request.error);});return database;}
async function list(){const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction('snapshots','readonly'),request=tx.objectStore('snapshots').getAll();request.onsuccess=()=>resolve(request.result.sort((a,b)=>b.at-a.at));request.onerror=()=>reject(request.error);});}
async function save(data,kind='daily'){
  if(!data.classes.length&&kind==='daily')return;
  const db=await open(),at=Date.now(),id=kind==='daily'?'day-'+GruppenbuchModel.dateKey():'safety-'+at+'-'+Math.random().toString(36).slice(2);
  return new Promise((resolve,reject)=>{const tx=db.transaction('snapshots','readwrite'),store=tx.objectStore('snapshots');store.put({id,at,kind,data:GruppenbuchModel.clone(data)});const request=store.getAll();request.onsuccess=()=>{const all=request.result.sort((a,b)=>b.at-a.at);for(const type of ['daily','safety'])for(const row of all.filter(s=>s.kind===type).slice(type==='daily'?14:5))store.delete(row.id);};tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Sicherungsstand fehlgeschlagen'));});
}
window.GruppenbuchSnapshots={list,save};})();
