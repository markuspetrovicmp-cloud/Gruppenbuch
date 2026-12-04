/* Gruppenbuch. – portable local data model, without network access. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GruppenbuchModel=api;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const VERSION=1;
const PALETTE=['petrol','sage','clay','honey','terracotta','slate'];
const text=(value,max=80)=>typeof value==='string'?value.trim().slice(0,max):'';
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const clone=value=>JSON.parse(JSON.stringify(value));
function dateKey(date=new Date()){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
function validDate(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const date=new Date(value+'T12:00:00Z');return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;}
function weekKey(value=dateKey()){if(!validDate(value))throw Error('Ungültiges Datum');const date=new Date(value+'T12:00:00Z');date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);return date.toISOString().slice(0,10);}
function viennaSchoolWeek(value){
  const monday=new Date(value+'T12:00:00Z');
  if(!Number.isFinite(monday.getTime()))throw Error('Ungültiges Datum');
  monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);
  const startOfYear=year=>{const start=new Date(Date.UTC(year,8,1,12));start.setUTCDate(1+(8-start.getUTCDay())%7);return start;};
  let year=monday.getUTCFullYear(),start=startOfYear(year);
  if(monday<start)start=startOfYear(--year);
  return Math.floor((monday-start)/604800000)+1;
}
function weekInfo(value){const monday=weekKey(value),date=new Date(monday+'T12:00:00Z'),thursday=new Date(date);thursday.setUTCDate(thursday.getUTCDate()+3);const year=thursday.getUTCFullYear(),first=new Date(Date.UTC(year,0,1,12)),number=Math.ceil(((thursday-first)/86400000+1)/7),sunday=new Date(date);sunday.setUTCDate(sunday.getUTCDate()+6);const fmt=d=>d.toLocaleDateString('de-AT',{day:'2-digit',month:'2-digit',timeZone:'UTC'});return {key:monday,year,number,schoolWeek:viennaSchoolWeek(monday),schoolLabel:`SW ${viennaSchoolWeek(monday)}`,calendarLabel:`KW ${number} · ${year}`,label:`SW ${viennaSchoolWeek(monday)} · KW ${number} · ${year}`,range:fmt(date)+'–'+fmt(sunday)};}
function displayDate(value){return validDate(value)?new Date(value+'T12:00:00Z').toLocaleDateString('de-AT',{weekday:'long',day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}):'';}
function schoolYear(value=dateKey()){if(!validDate(value))throw Error('Ungültiges Datum');return Number(value.slice(0,4))-(Number(value.slice(5,7))<9?1:0);}
function names(value){const seen=new Set(),rows=Array.isArray(value)?value:typeof value==='string'?value.split(/\r?\n/):[];return rows.map(v=>text(v,80)).filter(v=>v&&!seen.has(v.toLocaleLowerCase('de-AT'))&&seen.add(v.toLocaleLowerCase('de-AT'))).slice(0,100);}
function empty(){return {version:VERSION,classes:[],profile:{teacher:'',school:''},theme:'eucalyptus',lastBackupAt:0,backupSnoozedUntil:0};}
function normalize(raw){
  if(!raw||raw.version!==VERSION||!Array.isArray(raw.classes))throw Error('Dieses Backup hat ein unbekanntes Format.');
  if(raw.classes.length>100)throw Error('Zu viele Klassen im Backup.');
  const classIds=new Set();let total=0;
  const classes=raw.classes.map((c,index)=>{
    if(!c||!text(c.name,40)||!Array.isArray(c.entries))throw Error('Klasse oder Einträge im Backup fehlen.');
    const id=text(c.id,80)||uid();if(classIds.has(id))throw Error('Doppelte Klasse im Backup.');classIds.add(id);
    const entryIds=new Set();total+=c.entries.length;if(total>20000)throw Error('Zu viele Einträge im Backup.');
    const entries=c.entries.map(e=>{if(!e||!validDate(e.date))throw Error('Ein Eintrag enthält kein gültiges Datum.');const eid=text(e.id,80)||uid();if(entryIds.has(eid))throw Error('Doppelter Eintrag im Backup.');entryIds.add(eid);return {id:eid,date:e.date,integrative:e.integrative!==false,children:names(e.children),notes:text(e.notes,4000),createdAt:Number(e.createdAt)||0,updatedAt:Number(e.updatedAt)||0,dateNeedsReview:e.dateNeedsReview===true,sourceWeek:validDate(e.sourceWeek)?e.sourceWeek:undefined};});
    return {id,name:text(c.name,40),color:PALETTE.includes(c.color)?c.color:PALETTE[index%PALETTE.length],entries,sourceListId:text(c.sourceListId,80)||undefined};
  });
  return {version:VERSION,classes,profile:{teacher:text(raw.profile?.teacher,80),school:text(raw.profile?.school,100)},theme:'eucalyptus',lastBackupAt:Number(raw.lastBackupAt)||0,backupSnoozedUntil:Number(raw.backupSnoozedUntil)||0};
}
function createClass(state,name,color){const next=clone(state),clean=text(name,40);if(!clean)throw Error('Bitte einen Klassennamen eingeben.');if(next.classes.length>=100)throw Error('Maximal 100 Klassen möglich.');next.classes.push({id:uid(),name:clean,color:PALETTE.includes(color)?color:PALETTE[next.classes.length%PALETTE.length],entries:[]});return normalize(next);}
function saveEntry(state,classId,entry){const next=clone(state),c=next.classes.find(c=>c.id===classId);if(!c)throw Error('Klasse nicht gefunden.');if(!validDate(entry.date))throw Error('Bitte ein gültiges Datum auswählen.');const previous=entry.id?c.entries.find(e=>e.id===entry.id):null;if(entry.id&&!previous)throw Error('Eintrag nicht mehr vorhanden.');const row={...previous,id:previous?.id||uid(),date:entry.date,integrative:entry.integrative!==false,children:names(entry.children),notes:text(entry.notes,4000),createdAt:previous?.createdAt||Date.now(),updatedAt:Date.now(),dateNeedsReview:false};if(previous)c.entries[c.entries.indexOf(previous)]=row;else c.entries.push(row);return normalize(next);}
function deleteEntry(state,classId,entryId){const next=clone(state),c=next.classes.find(c=>c.id===classId);if(c)c.entries=c.entries.filter(e=>e.id!==entryId);return normalize(next);}
function deleteClass(state,id){const next=clone(state);next.classes=next.classes.filter(c=>c.id!==id);return normalize(next);}
function backup(state){return {format:'gruppenbuch-backup-v1',exportedAt:new Date().toISOString(),data:normalize(state)};}
function importBackup(raw,current=empty()){
  if(raw?.format==='gruppenbuch-backup-v1')return {state:normalize(raw.data),review:0,kind:'replace'};
  if(raw?.format!=='einkauf-v1'||!Array.isArray(raw.data?.lists))throw Error('Kein Gruppenbuch-Backup erkannt.');
  const next=clone(current);let review=0,found=0;
  for(const list of raw.data.lists.filter(l=>l?.store==='Listen. · Gruppenbuch')){
    found++;let c=next.classes.find(c=>c.sourceListId===list.id);
    if(!c){c={id:uid(),name:text(list.groupBookClass||list.name,40)||'Klasse',color:PALETTE[next.classes.length%PALETTE.length],entries:[],sourceListId:text(list.id,80)};next.classes.push(c);}
    for(const entry of Array.isArray(list.groupBookWeeks)?list.groupBookWeeks:[]){
      if(!validDate(entry?.week)||!(entry.recorded||entry.children?.length||entry.notes||entry.title))continue;
      if(c.entries.some(e=>e.sourceWeek===entry.week))continue;
      c.entries.push({id:uid(),date:entry.week,integrative:entry.integrative===true,children:names(entry.children),notes:[text(entry.title,80),text(entry.notes,4000)].filter(Boolean).join('\n').slice(0,4000),dateNeedsReview:true,sourceWeek:entry.week,createdAt:Date.now(),updatedAt:Date.now()});review++;
    }
  }
  if(!found)throw Error('Das Backup enthält keine Gruppenbücher aus Liste.');
  return {state:normalize(next),review,kind:'merge'};
}
function report(c,year){return c.entries.filter(e=>!e.dateNeedsReview&&(year==='all'||schoolYear(e.date)===Number(year))).sort((a,b)=>a.date.localeCompare(b.date)||a.createdAt-b.createdAt).map(e=>({weekKey:weekKey(e.date),weekLabel:weekInfo(e.date).label,weekSchoolLabel:weekInfo(e.date).schoolLabel,weekCalendarLabel:weekInfo(e.date).calendarLabel,weekRange:weekInfo(e.date).range,dateLabel:displayDate(e.date),modeLabel:e.integrative?'Integrativ in der Klasse':'Förderung in der Gruppe',heading:displayDate(e.date)+' · KW '+weekInfo(e.date).number,lines:[...(e.integrative?['Integrativ in der Klasse']:e.children.length?['Kinder:',...e.children.map(n=>'• '+n)]:['Keine Kinder eingetragen']),...(e.notes?['Notiz: '+e.notes]:[])]}));}
return {VERSION,PALETTE,text,uid,clone,dateKey,validDate,weekKey,weekInfo,viennaSchoolWeek,displayDate,schoolYear,names,empty,normalize,createClass,saveEntry,deleteEntry,deleteClass,backup,importBackup,report};
});
