// OLEOLAB | Administración exclusiva y auditoría.
// El propietario debe ser un administrador activo verificado por Google Workspace.
const OWNER_EMAIL_ = 'roberto.digital@oleolab.mx';

function owner_(){
  const u=user_();
  if(!u.owner)throw Error('Acceso reservado al propietario');
  return u;
}

function userRow_(r){
  return [...r.slice(0,4),views_(r).join(',')];
}

function alertVersion_(r){
  return JSON.stringify(r.slice(3,6));
}

// Ejecutar una sola vez desde el editor con la cuenta propietaria.
// Conserva los registros existentes. Puede volver a ejecutarse sin duplicarlos.
function initializeV44(){
  owner_();
  const lock=LockService.getScriptLock();lock.waitLock(15000);
  try{
    const a=sheet_('ALERTAS'),header=a.getRange(1,8).getDisplayValue();
    if(header&&header!=='Baja JSON')throw Error('La columna H de ALERTAS está ocupada. No se modificó.');
    if(!header)a.getRange(1,8).setValue('Baja JSON');
    const defs={
      AUDITORIA:['Fecha','Usuario','Rol','Acción','Referencia'],
      SESIONES:['Sesión','Usuario','Rol','Inicio','Última señal','Dispositivo / navegador']
    };
    Object.keys(defs).forEach(n=>{
      if(!db_().getSheetByName(n)){
        const s=db_().insertSheet(n);s.appendRow(defs[n]);s.setFrozenRows(1);
        s.getRange(1,1,1,defs[n].length).setBackground('#0d4a35').setFontColor('#ffffff');
      }
    });
    SpreadsheetApp.flush();
  }finally{lock.releaseLock()}
}

// Auditoría de acciones de negocio confirmadas. No registra contraseñas,
// contenido de reportes ni actividad externa. Una falla de log no repite una escritura.
function auditAction_(u,action,reference){
  try{
    const s=sheet_('AUDITORIA');
    if(!s)return;
    s.appendRow([new Date(),safe_(u.email),safe_(u.role),safe_(action),safe_(String(reference||'').slice(0,180))]);
  }catch(e){console.error('Auditoría no disponible: '+e.message)}
}

function deleteAlert(id,reason){
  const u=owner_();
  if(typeof reason!=='string'||!reason.trim()||reason.length>500)throw Error('Indica un motivo de hasta 500 caracteres');
  const lock=LockService.getScriptLock();lock.waitLock(15000);
  try{
    owner_();
    const s=sheet_('ALERTAS');
    if(s.getRange(1,8).getDisplayValue()!=='Baja JSON')throw Error('Ejecuta initializeV44 primero');
    const a=find_(id);
    s.getRange(a.i,8).setValue(JSON.stringify({by:u.email,at:new Date().toISOString(),reason:reason.trim()}));
    SpreadsheetApp.flush();
    auditAction_(u,'Baja de alerta',id);
  }finally{lock.releaseLock()}
  return true;
}

function restoreAlert(id){
  const u=owner_(),lock=LockService.getScriptLock();lock.waitLock(15000);
  try{
    owner_();
    const a=findRaw_(id);
    if(!a.r[7])throw Error('La alerta no está eliminada');
    sheet_('ALERTAS').getRange(a.i,8).clearContent();
    SpreadsheetApp.flush();
    auditAction_(u,'Restauración de alerta',id);
  }finally{lock.releaseLock()}
  return true;
}

// Ping mínimo: prueba el recorrido real navegador -> Apps Script -> navegador.
// La respuesta no contiene datos internos.
function pingConnection(){
  const email=Session.getActiveUser().getEmail().toLowerCase();
  if(!email.endsWith('@oleolab.mx'))throw Error('Acceso corporativo requerido');
  return true;
}

// Señal periódica de presencia; duración y desconexión son estimaciones.
// Se registran como máximo cada 90 segundos por sesión.
function sessionPulse(sessionId,device){
  const u=user_();
  if(!uuidOffline_(sessionId))throw Error('Sesión inválida');
  const s=sheet_('SESIONES');
  if(!s)return false;
  const cache=CacheService.getScriptCache(),key='pulse:'+u.email+':'+sessionId;
  if(cache.get(key))return true;
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    if(cache.get(key))return true;
    const n=s.getLastRow(), now=new Date();
    const match=n>1?s.getRange(2,1,n-1,1).createTextFinder(sessionId).matchEntireCell(true).findNext():null;
    if(match){
      const row=match.getRow();
      if(s.getRange(row,2).getDisplayValue()!==u.email)throw Error('Sesión no autorizada');
      s.getRange(row,5).setValue(now);
    }else{
      s.appendRow([sessionId,u.email,u.role,now,now,safe_(String(device||'No identificado').slice(0,220))]);
    }
    SpreadsheetApp.flush();cache.put(key,'1',90);
  }finally{lock.releaseLock()}
  return true;
}

function ownerPanel(){
  owner_();
  function tail(n,limit){
    const s=sheet_(n);if(!s)return [];
    const end=s.getLastRow(), count=Math.min(limit,Math.max(0,end-1));
    return count?s.getRange(end-count+1,1,count,s.getLastColumn()).getDisplayValues().reverse():[];
  }
  const s=sheet_('SESIONES'),sessions=[];
  if(s&&s.getLastRow()>1){
    const count=Math.min(300,s.getLastRow()-1),start=s.getLastRow()-count+1, now=Date.now();
    s.getRange(start,1,count,6).getValues().reverse().forEach(r=>{
      const begin=new Date(r[3]).getTime(),last=new Date(r[4]).getTime();
      sessions.push({user:String(r[1]),role:String(r[2]),start:isNaN(begin)?'':new Date(begin).toISOString(),last:isNaN(last)?'':new Date(last).toISOString(),minutes:Math.max(0,Math.round((last-begin)/60000))||0,online:!isNaN(last)&&now-last<180000,device:String(r[5])});
    });
  }
  return {sessions,logs:tail('AUDITORIA',300),deleted:rows_('ALERTAS').filter(r=>r[7]).slice(-300).reverse().map(r=>{let m={};try{m=JSON.parse(r[7])}catch(e){}return {id:r[0],status:r[3],at:m.at||'',reason:m.reason||'',by:m.by||''}}),initialized:!!s&&!!sheet_('AUDITORIA')};
}
