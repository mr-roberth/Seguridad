// OLEOLAB | Flujo de responsables, indicadores y notificaciones v4.5.
const SENIORITY45_=['0 a 3 meses','3 a 6 meses','6 a 12 meses','1 a 2 años','2 a 3 años','3 a 5 años','5 a 10 años','10 años o más'];

function initializeV45(){
  owner_();
  initializeV44();
  const lock=LockService.getScriptLock();lock.waitLock(15000);
  try{
    const s=sheet_('EVIDENCIAS'),h=s.getRange(1,6).getDisplayValue();
    if(h&&h!=='Etapa')throw Error('Columna F de EVIDENCIAS ocupada. No se sobrescribió.');
    if(!h)s.getRange(1,6).setValue('Etapa');
    SpreadsheetApp.flush();
  }finally{lock.releaseLock()}
}

function emails45_(value){
  return [...new Set(String(value||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean))];
}
function assigned45_(u,r){return emails45_(r[4]).includes(u.email)}
function validDate45_(s){
  if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
  const d=new Date(s+'T00:00:00Z');
  return !isNaN(d.getTime())&&d.toISOString().slice(0,10)===s;
}
function canUpload45_(u,r,file){
  if(u.role==='Direccion'||r[3]==='Cerrado'||!file)return false;
  if(file.purpose==='Seguimiento')return u.views.includes('Seguimiento')&&(u.role==='Admin'||assigned45_(u,r));
  return u.views.includes('Nueva alerta')&&r[2]===u.email;
}
function validateMetrics45_(m){
  if(!m||typeof m!=='object')throw Error('Indicadores inválidos');
  const days=m.days===''||m.days==null?null:Number(m.days);
  if(days!==null&&(!Number.isInteger(days)||days<0||days>36500))throw Error('Días de incapacidad inválidos');
  const incapacitating=String(m.incapacitating||'');
  const classification=String(m.classification||'');
  const seniority=String(m.seniority||'');
  if(!['','Sí','No'].includes(incapacitating)||!['','Pérdida de material','Lesión menor','Incapacitante','Otro'].includes(classification)||seniority&&!SENIORITY45_.includes(seniority))throw Error('Indicadores inválidos');
  if(classification==='Incapacitante'&&incapacitating==='No'||classification&&classification!=='Incapacitante'&&incapacitating==='Sí')throw Error('Clasificación e incapacidad contradictorias');
  return {days,incapacitating,classification,seniority};
}

// Los correos de flujo se auditan por revisión y destinatario.
// Nunca se revierte una actualización por un error de entrega.
function workflowMail45_(record,u,note,to,type,revision,evidences){
  const id=record[0],f=JSON.parse(record[6]);
  const mailType=type==='Cierre'?'closure':'assignment',config=mailConfig47_(mailType);
  if(!config.enabled)return true;
  const recipients=[...new Set(to)].filter(x=>/^[a-z0-9._%+-]+@oleolab\.mx$/i.test(x));
  const files=[];let bytes=0,complete=true;
  if(type==='Cierre'&&config.attachments){
    for(const r of evidences){
      try{
        const file=DriveApp.getFileById(r[3]),size=file.getSize();
        if(bytes+size>15*1024*1024){complete=false;continue}
        files.push(file.getBlob().setName(String(r[4]||'Evidencia').slice(0,180)));bytes+=size;
      }catch(err){complete=false;console.error('Evidencia no adjuntada: '+err.message)}
    }
  }
  const evidenceText=type==='Cierre'&&config.attachments?'Evidencias de seguimiento: '+evidences.map(r=>r[4]).join(', ')+(complete?'':' · Algunos archivos no se adjuntaron por tamaño o acceso. Consulta el expediente.'):type==='Cierre'?'Consulta las evidencias en el expediente.':'';
  const mail=mailContent47_(mailType,config,record,f,true,{actor:u.email,note,evidenceText});
  let ok=true;
  for(const email of recipients){
    const channel='Flujo:'+type+':'+revision;
    let row=0,lock=LockService.getScriptLock();
    try{
      lock.waitLock(10000);
      try{
        if(rows_('NOTIFICACIONES').some(r=>r[0]===id&&r[4]===email&&r[3].startsWith(channel+':')))continue;
        const sh=sheet_('NOTIFICACIONES');sh.appendRow([id,new Date(),u.email,channel+':enviando',email]);row=sh.getLastRow();SpreadsheetApp.flush();
      }finally{lock.releaseLock()}
      try{
        const active=rows_('USUARIOS').find(r=>r[0].toLowerCase()===email&&r[3].toLowerCase()==='true');
        const latest=find_(id).r;
        if(!active||(type==='Cierre'?active[2]!=='Admin':!emails45_(latest[4]).includes(email)||active[2]==='Direccion'||!views_(active).includes('Seguimiento'))){
          sheet_('NOTIFICACIONES').getRange(row,4).setValue(channel+':omitido');continue;
        }
        MailApp.sendEmail({to:email,subject:mail.subject,body:mail.body,htmlBody:mail.htmlBody,attachments:files,name:'Oleolab | Seguridad e higiene'});
        sheet_('NOTIFICACIONES').getRange(row,4).setValue(channel+':enviado');
      }catch(err){ok=false;sheet_('NOTIFICACIONES').getRange(row,4).setValue(channel+':error');console.error(err.message)}
    }catch(err){ok=false;console.error(err.message)}
  }
  return ok;
}
