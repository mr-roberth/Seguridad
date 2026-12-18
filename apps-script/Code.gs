const P=PropertiesService.getScriptProperties();
function setup_(){
 if(P.getProperty('DB')) throw Error('Ya configurado');
 const email=Session.getEffectiveUser().getEmail();
 const db=SpreadsheetApp.create('OLEOLAB | Seguridad - BD');
 const defs={ALERTAS:['Folio','Creado','Autor','Estado','Responsables','Compromiso','Datos JSON'],USUARIOS:['Correo','Nombre','Rol','Activo','Vistas'],SEGUIMIENTO:['Folio','Fecha','Autor','Estado','Comentario'],EVIDENCIAS:['Folio','Fecha','Autor','Archivo','Nombre'],CATALOGOS:['Area'],NOTIFICACIONES:['Folio','Fecha','Autor','Canal','Destinatarios']};
 Object.keys(defs).forEach(n=>{const s=db.insertSheet(n);s.appendRow(defs[n]);s.setFrozenRows(1);s.getRange(1,1,1,defs[n].length).setBackground('#0d4a35').setFontColor('#ffffff');});
 db.deleteSheet(db.getSheets()[0]);db.getSheetByName('USUARIOS').appendRow([email.toLowerCase(),email,'Admin',true,'Nueva alerta,Seguimiento,Dashboard,Usuarios']);
 const folder=DriveApp.createFolder('OLEOLAB Seguridad - Evidencias privadas');
 P.setProperties({DB:db.getId(),FOLDER:folder.getId()});cargarAreas_();Logger.log(db.getUrl());
}
let dbExecution_;
function db_(){return dbExecution_||(dbExecution_=SpreadsheetApp.openById(P.getProperty('DB')))}
function sheet_(n){return db_().getSheetByName(n)}
function rows_(n){return sheet_(n).getDataRange().getDisplayValues().slice(1)}
function user_(userRows){const email=Session.getActiveUser().getEmail().toLowerCase();const u=(userRows||rows_('USUARIOS')).find(r=>r[0].toLowerCase()===email&&r[3].toLowerCase()==='true');if(!email||!u)throw Error('Acceso no autorizado');return {email,role:u[2],name:u[1],views:views_(u),owner:email===OWNER_EMAIL_&&u[2]==='Admin'}}
const VIEWS=['Nueva alerta','Seguimiento','Dashboard','Usuarios','Catálogos','Correo automático'];
function views_(r){if(r[2]==='Admin')return VIEWS.slice();const base={Colaborador:['Nueva alerta'],Responsable:['Nueva alerta','Seguimiento'],Seguridad:['Nueva alerta','Seguimiento','Dashboard'],Direccion:['Dashboard']};const defaults=base[r[2]]||[];const v=r.length<5||r[4]===''?defaults:r[4]==='NINGUNA'?[]:r[4].split(',');return v.filter(x=>VIEWS.includes(x)&&!['Usuarios','Catálogos','Correo automático'].includes(x)&&(r[2]!=='Direccion'||x!=='Nueva alerta'))}
function requireView_(u,v){if(!u.views.includes(v))throw Error('Vista no autorizada');}
function migratePermissions_(){const s=sheet_('USUARIOS');if(s.getRange(1,5).getDisplayValue()==='')s.getRange(1,5).setValue('Vistas');}
function manager_(u){return ['Admin','Seguridad'].includes(u.role)}
function safe_(s){s=String(s||'');return /^[=+@-]/.test(s)?"'"+s:s}
function doGet(){return HtmlService.createHtmlOutputFromFile('Index').setTitle('OLEOLAB | Seguridad').setFaviconUrl('https://raw.githubusercontent.com/mr-roberth/Seguridad/main/favicon.png')}
function visible_(u,r){return manager_(u)||r[2]===u.email||r[4].split(',').includes(u.email)}
// RPC estable: la app ya usa data() para autenticar y cargar sus vistas.
// Las operaciones de correo se despachan de forma explícita y conservan
// la autorización y el bloqueo de las funciones originales.
function data(action, payload) {
  if(action!==undefined&&action!==null){
    const u=user_();
    if(u.role!=='Admin')throw Error('Solo administradores');
    if(action==='mail.settings.read')return {mailApi:2,settings:getMailSettings()};
    if(action==='mail.settings.write'){
      if(!payload||typeof payload!=='object'||Array.isArray(payload))throw Error('Configuración inválida');
      return {mailApi:2,saved:saveMailSettings(payload.type,payload.config,payload.revision)};
    }
    throw Error('Operación no reconocida');
  }
  const userRows = rows_('USUARIOS'), u = user_(userRows);
  const canFollow = u.views.includes('Seguimiento'), canDash = u.views.includes('Dashboard');
  const catalog = catalogState46_();
  const form = catalogForm46_(catalog);
  const records = canFollow || canDash ? rows_('ALERTAS').filter(r => !r[7]) : [];
  const alerts = canFollow ? records.map(r => {
    const full = visible_(u,r), f = JSON.parse(r[6]);
    const fields = full ? f : {evento:f.evento,area:f.area,fechaEvento:f.fechaEvento,turno:f.turno,severidad:f.severidad};
    return {id:r[0],created:r[1],author:full?r[2]:'',status:r[3],owners:full?r[4]:'',due:full?r[5]:'',fields,limited:!full,assigned:assigned45_(u,r)};
  }) : [];
  return {
    serverVersion:'4.8.0',
    u,
    fields:u.views.includes('Nueva alerta')||canFollow?form.fields:[],
    areas:u.views.includes('Nueva alerta')||canDash?form.areas:[],
    catalogs:u.role==='Admin'?catalog:[],
    users:u.role==='Admin'?userRows.map(userRow_):[],
    alerts,
    summary:canDash?records.map(r=>{
      const f=JSON.parse(r[6]);
      return {status:r[3],fields:{area:f.area,turno:f.turno,evento:f.evento,severidad:f.severidad,fechaEvento:f.fechaEvento,clasificacion:f.clasificacion,parte:f.parte,metricasSSO:f.metricasSSO||{}}};
    }):[]
  };
}
function createAlert(d,requestId,capturedAt){
  const u=user_();requireView_(u,'Nueva alerta');if(u.role==='Direccion')throw Error('Solo consulta');
  if(!d||typeof d!=='object')throw Error('Reporte inválido');
  if(requestId!=null&&!uuidOffline_(requestId))throw Error('Identificador de captura inválido');
  const captured=typeof capturedAt==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(capturedAt)&&!isNaN(Date.parse(capturedAt));
  const id='SEG-'+(requestId||Utilities.getUuid()), lock=LockService.getScriptLock();lock.waitLock(15000);
  try{
    const current=user_();requireView_(current,'Nueva alerta');if(current.role==='Direccion'||current.email!==u.email)throw Error('Sin permiso');
    const prior=rows_('ALERTAS').find(r=>r[0]===id);
    if(prior){
      if(prior[2]!==u.email)throw Error('Identificador ocupado');
      if(prior[7])throw Error('Alerta eliminada por administración');
    }else{
      // Las capturas en cola pueden contener opciones que estaban en el formulario anterior.
      // Se aceptan únicamente valores conocidos del catálogo (incluidos los archivados) en ese flujo.
      const form=catalogForm46_(catalogStateLocked46_(),!!requestId&&captured);
      const event=form.fields.find(f=>f[0]==='evento');
      if(!event[2].includes(d.evento))throw Error('Tipo de evento inválido');
      const out={};
      for(const f of form.fields){
        const [k,l,t,,m]=f;if(!applicable_(k,d))continue;let v=d[k];
        if(required_(f,d)&&(!v||Array.isArray(v)&&!v.length||typeof v==='string'&&!v.trim()))throw Error('Falta '+l);
        if(v==null||v===''||Array.isArray(v)&&!v.length)continue;
        if(Array.isArray(t)){
          if(m==='multi'){
            if(!Array.isArray(v)||v.some(x=>!t.includes(x))||!selectedValid_(k,v))throw Error('Revise '+l);
            v=[...new Set(v)];
          }else if(!t.includes(v))throw Error('Revise '+l);
        }else{
          if(typeof v!=='string'||v.length>5000)throw Error('Revise '+l);
          v=v.trim();
          if(t==='date'&&!/^\d{4}-\d{2}-\d{2}$/.test(v)||t==='time'&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(v))throw Error('Fecha u hora inválida');
          if(t==='area'&&!form.areas.includes(v))throw Error('Área inválida');
        }
        out[k]=v;
        if((Array.isArray(t)||t==='area')&&otherSelected_(v)){
          const detail=d[k+'Otro'];if(typeof detail!=='string'||!detail.trim()||detail.trim().length>500)throw Error('Especifica la opción Otro: '+l);
          out[k+'Otro']=detail.trim();
        }
      }
      const now=new Date();out.fechaReporte=Utilities.formatDate(now,'America/Mexico_City','yyyy-MM-dd');
      out.horaReporte=Utilities.formatDate(now,'America/Mexico_City','HH:mm:ss');
      out.aviso=[out.avisoNombre,out.avisoPuesto].filter(Boolean).join(' · ');
      if(captured)out.capturadoLocal=capturedAt;
      sheet_('ALERTAS').appendRow([id,now,u.email,'Abierto','','',JSON.stringify(out)]);
    }
    if(!rows_('SEGUIMIENTO').some(r=>r[0]===id))sheet_('SEGUIMIENTO').appendRow([id,new Date(),u.email,'Abierto','Registro inicial']);
    SpreadsheetApp.flush();
  }finally{lock.releaseLock()}
  auditAction_(u,'Registro de alerta',id);
  try{autoAlertMail_(id)}catch(e){console.error('Notificación automática pendiente: '+id+' · '+e.message)}
  return id;
}
function findRaw_(id){const records=rows_('ALERTAS');const i=records.findIndex(r=>r[0]===id);if(i<0)throw Error('No existe');return {i:i+2,r:records[i]}}
function find_(id){const a=findRaw_(id);if(a.r[7])throw Error('Alerta eliminada por administración');return a}
function detail(id) {
  const u=user_();requireView_(u,'Seguimiento');
  const a=find_(id);
  const full=visible_(u,a.r), assigned=assigned45_(u,a.r);
  auditAction_(u,full?'Consulta de expediente':'Consulta de resumen',id);
  const f=JSON.parse(a.r[6]);
  if(!full)return {limited:true,fields:{evento:f.evento,area:f.area,fechaEvento:f.fechaEvento,turno:f.turno,severidad:f.severidad},status:a.r[3],owners:'',due:'',canManage:false,canWork:false,canUpload:false,canNotify:false,history:[],photos:[]};
  const canManage=u.role==='Admin', canWork=canManage||(assigned&&u.role!=='Direccion'&&a.r[3]!=='Cerrado');
  const photos=rows_('EVIDENCIAS').filter(r=>r[0]===id).map(r=>({id:r[3],name:r[4],purpose:r[5]||'Inicial'}));
  return {limited:false,fields:f,status:a.r[3],owners:a.r[4],due:a.r[5],version:alertVersion_(a.r),canManage,canWork,canUpload:canWork&&a.r[3]!=='Cerrado',canNotify:manager_(u),history:rows_('SEGUIMIENTO').filter(r=>r[0]===id),photos};
}
function updateAlert(id,status,owners,due,note,expected) {
  if(!['Abierto','En proceso','Cerrado'].includes(status))throw Error('Selecciona un estatus válido.');
  if(typeof note!=='string'||note.length>5000)throw Error('El comentario debe tener máximo 5000 caracteres.');
  if(typeof owners!=='string'||typeof due!=='string')throw Error('Responsables o fecha compromiso inválidos.');
  note=note.trim();
  const lock=LockService.getScriptLock();lock.waitLock(15000);
  let u,record,added=[],closed=false,changedDue=false,revision,closureFiles=[],recipients=[];
  try{
    const users=rows_('USUARIOS');u=user_(users);requireView_(u,'Seguimiento');
    const a=find_(id), previous=emails45_(a.r[4]), admin=u.role==='Admin';
    if(!admin&&(!assigned45_(u,a.r)||u.role==='Direccion'||a.r[3]==='Cerrado'||status==='Abierto'))throw Error('Sin permiso para esta acción');
    if(expected!==alertVersion_(a.r))throw Error('Otro usuario modificó el expediente. Vuelve a abrirlo antes de guardar.');
    if(!admin){owners=a.r[4];due=a.r[5];}
    const next=emails45_(owners);
    if(admin){
      const eligible=users.filter(r=>r[3].toLowerCase()==='true'&&r[2]!=='Direccion'&&views_(r).includes('Seguimiento')).map(r=>r[0].toLowerCase());
      if(next.some(x=>!eligible.includes(x)))throw Error('El responsable debe estar activo y tener acceso a Seguimiento');
      if(due&&!validDate45_(due))throw Error('Fecha compromiso inválida');
    }
    const f=JSON.parse(a.r[6]);
    closed=status==='Cerrado'&&a.r[3]!=='Cerrado';
    if(closed&&!note)throw Error('Describe la acción correctiva y el resultado antes de cerrar.');
    if(!note){
      const changes=[];
      if(status!==a.r[3])changes.push('Estatus: '+a.r[3]+' → '+status);
      if(next.join(',')!==previous.join(','))changes.push('Responsables actualizados');
      if(due!==a.r[5])changes.push('Fecha compromiso actualizada');
      if(!changes.length)throw Error('No hay cambios para guardar. Agrega un comentario o modifica el seguimiento.');
      note=changes.join(' · ');
    }
    if(closed){
      closureFiles=rows_('EVIDENCIAS').filter(r=>r[0]===id&&r[5]==='Seguimiento'&&(admin||r[2]===u.email));
      if(!closureFiles.length)throw Error('Guarda al menos una evidencia de seguimiento antes de cerrar.');
      recipients=users.filter(r=>r[3].toLowerCase()==='true'&&r[2]==='Admin'&&/@oleolab\.mx$/i.test(r[0])).map(r=>r[0].toLowerCase());
    }
    added=next.filter(x=>!previous.includes(x));changedDue=admin&&due!==a.r[5];
    if(status==='Cerrado'&&added.length)throw Error('No se pueden asignar nuevos responsables a una alerta cerrada.');
    revision=Utilities.getUuid();f._revision=revision;
    const sh=sheet_('ALERTAS');
    sh.getRange(a.i,6).setNumberFormat('@');
    sh.getRange(a.i,4,1,4).setValues([[status,next.join(','),safe_(due),JSON.stringify(f)]]);
    sheet_('SEGUIMIENTO').appendRow([id,new Date(),u.email,status,safe_(note)]);
    SpreadsheetApp.flush();
    record=[id,a.r[1],a.r[2],status,next.join(','),due,JSON.stringify(f)];
  }finally{lock.releaseLock()}
  auditAction_(u,closed?'Cierre de alerta':'Actualización de seguimiento',id);
  const warnings=[];
  if(added.length||changedDue&&record[3]!=='Cerrado'){
    const to=changedDue?emails45_(record[4]):added;
    try{if(!workflowMail45_(record,u,note,to,'Asignación',revision,[]))warnings.push('asignación')}catch(e){warnings.push('asignación');console.error(e.message)}
  }
  if(closed){try{if(!workflowMail45_(record,u,note,recipients,'Cierre',revision,closureFiles))warnings.push('cierre')}catch(e){warnings.push('cierre');console.error(e.message)}}
  return {saved:true,warnings};
}
function upload(id,file){const u=user_(),a=find_(id);if(!canUpload45_(u,a.r,file))throw Error('Sin permiso para cargar evidencia');if(!file||!['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime','video/3gpp'].includes(file.type)||typeof file.base64!=='string'||file.base64.length>13981016)throw Error('Formato o tamaño no admitido (10 MB)');const bytes=Utilities.base64Decode(file.base64);if(!bytes.length||bytes.length>10485760)throw Error('Máximo 10 MB');const lock=LockService.getScriptLock();lock.waitLock(10000);try{const current=user_(),latest=find_(id);if(!canUpload45_(current,latest.r,file))throw Error('Sin permiso para cargar evidencia');if(sheet_('EVIDENCIAS').getRange(1,6).getDisplayValue()!=='Etapa')throw Error('Ejecuta initializeV45 antes de registrar evidencias');const folder=DriveApp.getFolderById(P.getProperty('FOLDER'));const key=file.clientKey;if(key!=null&&!uuidOffline_(key))throw Error('Identificador de evidencia inválido');const filename=id+'-'+(key||Utilities.getUuid());const previous=key?folder.getFilesByName(filename):null;const found=previous&&previous.hasNext()?previous.next():null;const records=rows_('EVIDENCIAS').filter(r=>r[0]===id);if(found&&records.some(r=>r[3]===found.getId()))return true;const purpose=file.purpose==='Seguimiento'?'Seguimiento':'Inicial';if(records.filter(r=>(r[5]||'Inicial')===purpose).length>=5)throw Error('Máximo 5 archivos por etapa');const f=found||folder.createFile(Utilities.newBlob(bytes,file.type,filename));sheet_('EVIDENCIAS').appendRow([id,new Date(),u.email,f.getId(),safe_(file.name),purpose]);auditAction_(u,'Carga de evidencia',id);SpreadsheetApp.flush();return true}finally{lock.releaseLock()}}
function photo(id,file){const u=user_();requireView_(u,'Seguimiento');const a=find_(id);if(!visible_(u,a.r)||!rows_('EVIDENCIAS').some(r=>r[0]===id&&r[3]===file))throw Error('Sin permiso');const b=DriveApp.getFileById(file).getBlob();auditAction_(u,'Consulta de evidencia',id);return 'data:'+b.getContentType()+';base64,'+Utilities.base64Encode(b.getBytes())}
function saveUser(email,name,role,active,views,expected){
  if(typeof email!=='string'||typeof name!=='string'||!name.trim()||name.length>180)throw Error('Nombre o correo inválido');
  email=email.trim().toLowerCase();
  if(!/^[a-z0-9._%+-]+@oleolab\.mx$/.test(email)||!['Admin','Seguridad','Responsable','Colaborador','Direccion'].includes(role)||email===OWNER_EMAIL_)throw Error('Usuario inválido o cuenta protegida');
  if(!Array.isArray(views)||views.some(v=>!VIEWS.includes(v)||['Usuarios','Catálogos','Correo automático'].includes(v)&&role!=='Admin'||v==='Nueva alerta'&&role==='Direccion'))throw Error('Vistas inválidas');
  const vals=[email,safe_(name.trim()),role,!!active,role==='Admin'?VIEWS.join(','):[...new Set(views)].join(',')||'NINGUNA'];
  const lock=LockService.getScriptLock();lock.waitLock(15000);
  let u, result, action;
  try{
    const users=rows_('USUARIOS');u=user_(users);if(u.role!=='Admin'||email===u.email)throw Error('Sin permiso');
    const i=users.findIndex(r=>r[0].toLowerCase()===email);
    if(i<0&&expected!==null||i>=0&&expected!==JSON.stringify(userRow_(users[i])))throw Error('Otro administrador modificó o registró este usuario. Actualiza la lista y revisa sus datos.');
    const sheet=sheet_('USUARIOS');migratePermissions_();
    if(i<0){sheet.appendRow(vals);action='Alta de usuario'}else{sheet.getRange(i+2,1,1,5).setValues([vals]);action='Edición de usuario'}
    SpreadsheetApp.flush();
    result=userRow_(sheet.getRange(i<0?sheet.getLastRow():i+2,1,1,5).getDisplayValues()[0]);
  }finally{lock.releaseLock()}
  auditAction_(u,action,email);return result;
}
function notify(id,emails){const u=user_();requireView_(u,'Seguimiento');const a=find_(id);if(!manager_(u))throw Error('Sin permiso');const valid=rows_('USUARIOS').filter(r=>r[3].toLowerCase()==='true').map(r=>r[0]);const list=[...new Set(emails.split(',').map(x=>x.trim().toLowerCase()).filter(Boolean))];if(!list.length||list.some(x=>!valid.includes(x)))throw Error('Destinatarios no autorizados');list.forEach(e=>MailApp.sendEmail(e,'Alerta de seguridad '+id,'Folio: '+id+'\nEstado: '+a.r[3]+'\nConsulte el sistema interno: '+ScriptApp.getService().getUrl()));sheet_('NOTIFICACIONES').appendRow([id,new Date(),u.email,'Correo',list.join(',')]);auditAction_(u,'Correo manual',id)}

function historicSheet_(){const id=P.getProperty('DASHBOARD_ID');if(!id)throw Error('TI debe configurar el Dashboard histórico');const s=SpreadsheetApp.openById(id).getSheetByName('Dashboard Resumen');if(!s)throw Error('No existe Dashboard Resumen');return s}
function historicDashboard(){const u=user_();requireView_(u,'Dashboard');auditAction_(u,'Consulta de dashboard histórico','');const s=historicSheet_();const coords=[['Total accidentes','A9'],['Con días perdidos','D9'],['Sin días perdidos','G9'],['Días de incapacidad','J9'],['Accidentes incapacitantes','M9'],['Fecha del último accidente','A14'],['Días transcurridos sin accidentes','I14']];return {kpis:coords.map(([label,cell])=>({label,value:s.getRange(cell).getDisplayValue()})),filters:['C5','G5','K5','O5'].map(a=>s.getRange(a).getDisplayValue()),charts:s.getCharts().map((c,i)=>({i,title:c.getOptions().get('title')||'Gráfica '+(i+1)}))}}
function historicChart(i){const u=user_();requireView_(u,'Dashboard');const charts=historicSheet_().getCharts();if(!Number.isInteger(i)||i<0||i>=charts.length)throw Error('Gráfica inválida');const b=charts[i].getAs('image/png');return 'data:image/png;base64,'+Utilities.base64Encode(b.getBytes())}

function otherSelected_(v){return (Array.isArray(v)?v:[v]).some(x=>typeof x==='string'&&/^otr[oa](?: lesión)?$/i.test(x.trim()))}
function cargarAreas_(){const s=sheet_('CATALOGOS');const wanted=["Compras","Almacén de PT","Almacén de materias primas","Almacén de empaque","Almacén de mantenimiento","Extracción","Envasado","Formulación","Granel","Taller de mantenimiento","Plancha 1","Plancha 2","Plancha 3","Plancha 4","Plancha 5","Plancha 6","Tráfico y logística","Caseta de vigilancia","Selección","Oficina de calidad","Oficina DH","Oficina TI"];const lock=LockService.getScriptLock();lock.waitLock(10000);try{const existing=new Set(rows_('CATALOGOS').map(r=>r[0].trim().toLowerCase()));const add=wanted.filter(x=>!existing.has(x.toLowerCase()));if(add.length)s.getRange(s.getLastRow()+1,1,add.length,1).setValues(add.map(x=>[x]));Logger.log('Áreas agregadas: '+add.length+'; catálogo: '+rows_('CATALOGOS').filter(r=>r[0]).length)}finally{lock.releaseLock()}}


// Sincronización y correo institucional de nuevas alertas.
function uuidOffline_(v) {
  return typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
}

function escapeMail_(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// v4.7 — configuración privada de correos automáticos.
const MAIL_TYPES47_={new:'Nueva alerta',assignment:'Asignación y cambio de compromiso',closure:'Cierre de alerta'};
const MAIL_GROUPS47_={author:'Autor del reporte',admins:'Administradores activos',security:'Personal de seguridad con seguimiento',involved:'Personas involucradas identificadas (solo resumen)'};
const MAIL_SUMMARY47_=['evento','area','status'];
function sentence47_(value){
  if(Array.isArray(value))return value.map(sentence47_);
  if(typeof value!=='string'||!/[A-ZÁÉÍÓÚÜÑ]/.test(value)||value!==value.toUpperCase())return value;
  let s=value.toLocaleLowerCase('es-MX').replace(/(^|[.!?]\s+)([a-záéíóúüñ])/g,(_,p,l)=>p+l.toUpperCase());
  s=s.replace(/\b(epp|ti|dh|pt|mp|erp|sso|kpi|pdf|html|sql|gps|usb|iso)\b/gi,m=>m.toUpperCase()).replace(/\boleolab\b/gi,'Oleolab');
  return s.replace(/\bpanico\b/gi,'pánico').replace(/\bmedica\b/gi,'médica');
}
function mailValue47_(key,value){
  const f=FIELDS.find(x=>x[0]===key);
  const v=f&&(Array.isArray(f[2])||f[2]==='area')?sentence47_(value):value;
  return Array.isArray(v)?v.join(', '):String(v==null?'':v);
}
function mailFieldDefs47_(type){
  const defs=[['status','Estatus'],['author','Registrado por'],...FIELDS.filter(f=>f[0]!=='aviso').map(f=>[f[0],f[0]==='evento'?'Tipo de evento':f[0]==='area'?'Área o departamento':f[1]]),['captured','Fecha y hora de captura en dispositivo']];
  if(type!=='new')defs.push(['due','Fecha compromiso'],['actor','Acción registrada por'],['note','Comentario de seguimiento'],['owners','Responsables asignados']);
  return defs;
}
function mailDefaults47_(type){
  const title=type==='new'?'Nueva alerta de seguridad':type==='assignment'?'Seguimiento asignado / actualizado':'Alerta cerrada';
  const intro=type==='new'?'Se ha registrado una nueva alerta de seguridad. Agradecemos su apoyo para revisar el evento y realizar el seguimiento correspondiente.':type==='assignment'?'Se ha asignado o actualizado una alerta para tu atención. Ingresa a Mis asignadas para gestionar el compromiso.':'Se ha registrado el cierre de una alerta. Se solicita revisar las acciones y evidencias.';
  return {enabled:true,subject:'Oleolab | '+title+' · {folio}',title,intro,fields:mailFieldDefs47_(type).map(x=>x[0]).filter(k=>type==='new'||['evento','area','status','due','actor','note'].includes(k)),labels:{},groups:type==='new'?Object.keys(MAIL_GROUPS47_):[],attachments:type==='closure'};
}
function mailRevision47_(c){return JSON.stringify([c.enabled,c.subject,c.title,c.intro,c.fields,Object.keys(c.labels||{}).sort().map(k=>[k,c.labels[k]]),c.groups,c.attachments])}
function validMailConfig47_(type,c){
  if(!Object.prototype.hasOwnProperty.call(MAIL_TYPES47_,type)||!c||typeof c!=='object'||typeof c.enabled!=='boolean'||typeof c.attachments!=='boolean')throw Error('Configuración de correo inválida');
  const short=(v,max,label,required)=>{
    if(typeof v!=='string'||v.length>max||required&&!v.trim()||label==='Asunto'&&/[\r\n]/.test(v))throw Error(label+' inválido (máximo '+max+' caracteres)');
    return v.trim();
  };
  const allowed=mailFieldDefs47_(type).map(x=>x[0]),groups=type==='new'?Object.keys(MAIL_GROUPS47_):[];
  if(!Array.isArray(c.fields)||c.fields.some(x=>!allowed.includes(x))||!Array.isArray(c.groups)||c.groups.some(x=>!groups.includes(x))||c.attachments&&type!=='closure')throw Error('Campos o destinatarios inválidos');
  if(type==='new'&&c.enabled&&!c.groups.length)throw Error('Selecciona al menos un grupo destinatario o desactiva el envío');
  // Las claves del formulario conservan su identidad y permisos; solo
  // se personalizan sus etiquetas y secuencia en el correo.
  const labels={},custom=c.labels==null?{}:c.labels;
  if(typeof custom!=='object'||Array.isArray(custom)||Object.keys(custom).some(k=>!allowed.includes(k)))throw Error('Etiquetas de correo inválidas');
  Object.keys(custom).forEach(k=>{
    const value=short(custom[k],120,'Etiqueta',true);
    if(/[\r\n\x00-\x1f\x7f]/.test(value))throw Error('La etiqueta debe escribirse en una sola línea');
    labels[k]=sentence47_(value);
  });
  return {enabled:c.enabled,subject:short(c.subject,180,'Asunto',true),title:short(c.title,120,'Título',true),intro:short(c.intro,1200,'Mensaje',false),fields:[...new Set(c.fields)],labels,groups:groups.filter(x=>c.groups.includes(x)),attachments:c.attachments};
}
function mailConfig47_(type){
  if(!Object.prototype.hasOwnProperty.call(MAIL_TYPES47_,type))throw Error('Tipo de correo inválido');
  const sh=sheet_('CONFIG_CORREO'),row=sh&&sh.getDataRange().getDisplayValues().slice(1).find(r=>r[0]===type);
  return row?validMailConfig47_(type,JSON.parse(row[1])):mailDefaults47_(type);
}
function mailSetting47_(type){
  const config=mailConfig47_(type);
  return {type,label:MAIL_TYPES47_[type],config,revision:mailRevision47_(config),fields:mailFieldDefs47_(type),groups:type==='new'?Object.entries(MAIL_GROUPS47_):[]};
}
function getMailSettings(){
  const u=user_();if(u.role!=='Admin')throw Error('Solo administradores');
  return Object.keys(MAIL_TYPES47_).map(mailSetting47_);
}
function saveMailSettings(type,config,expected){
  const lock=LockService.getScriptLock();lock.waitLock(15000);let u,answer;
  try{
    u=user_();if(u.role!=='Admin')throw Error('Solo administradores');
    const current=mailConfig47_(type);
    if(expected!==mailRevision47_(current))throw Error('La configuración cambió. Actualiza la lista antes de guardar.');
    const next=validMailConfig47_(type,config);
    let sh=sheet_('CONFIG_CORREO');
    if(!sh){sh=db_().insertSheet('CONFIG_CORREO');sh.appendRow(['Tipo','Configuración JSON','Actualizado','Administrador']);sh.setFrozenRows(1);sh.getRange(1,1,1,4).setBackground('#0d4a35').setFontColor('#ffffff');}
    const rows=sh.getDataRange().getDisplayValues().slice(1),idx=rows.findIndex(r=>r[0]===type);
    sh.getRange(idx<0?sh.getLastRow()+1:idx+2,1,1,4).setValues([[type,JSON.stringify(next),new Date(),u.email]]);
    SpreadsheetApp.flush();answer=mailSetting47_(type);
  }finally{lock.releaseLock()}
  auditAction_(u,'Configuración de correo automático',MAIL_TYPES47_[type]);
  return answer;
}
function alertRecipients_(record,fields,config){
  config=config||mailConfig47_('new');
  if(!config.enabled)return [];
  const groups=config.groups,active=rows_('USUARIOS').filter(r=>r[3].toLowerCase()==='true'&&/^[a-z0-9._%+-]+@oleolab\.mx$/i.test(r[0]));
  const result=new Map();
  function add(r,full){
    const email=r[0].toLowerCase(),previous=result.get(email);
    result.set(email,{email,full:full||!!(previous&&previous.full)});
  }
  active.forEach(r=>{
    if(groups.includes('author')&&r[0].toLowerCase()===record[2].toLowerCase()||
      groups.includes('admins')&&r[2]==='Admin'||
      groups.includes('security')&&r[2]==='Seguridad'&&views_(r).includes('Seguimiento'))add(r,true);
  });
  if(groups.includes('involved')){
    const normalize=x=>String(x||'').trim().replace(/\s+/g,' ').toLowerCase();
    [fields.trabajador,fields.supervisor,fields.avisoNombre,fields.testigos].filter(Boolean).forEach(value=>{
      const name=normalize(value),matches=active.filter(r=>normalize(r[0])===name||normalize(r[1])===name);
      if(matches.length===1)add(matches[0],false);
    });
  }
  return [...result.values()];
}
function mailSubject47_(config,record,fields){
  const tokens={folio:record[0],evento:mailValue47_('evento',fields.evento),area:mailValue47_('area',fields.area),estado:record[3]};
  return config.subject.replace(/\{(folio|evento|area|estado)\}/g,(_,k)=>String(tokens[k]||'').replace(/[\r\n]/g,' ')).slice(0,250);
}
function mailEntries47_(type,config,record,fields,full=true,context={}){
  const values={...fields,status:record[3],author:record[2],due:record[5]||'Sin definir',actor:context.actor,note:context.note,owners:record[4]};
  if(fields.capturadoLocal&&!isNaN(Date.parse(fields.capturadoLocal)))values.captured=Utilities.formatDate(new Date(fields.capturadoLocal),'America/Mexico_City','yyyy-MM-dd HH:mm:ss');
  const definitions=new Map(mailFieldDefs47_(type)),labels=config.labels||{};
  const selected=[...new Set(config.fields)].filter(key=>definitions.has(key)&&(full||MAIL_SUMMARY47_.includes(key)));
  return selected.filter(key=>values[key]!=null&&values[key]!==''&&(!Array.isArray(values[key])||values[key].length)).map(key=>[Object.prototype.hasOwnProperty.call(labels,key)?labels[key]:definitions.get(key),mailValue47_(key,values[key])+(full&&fields[key+'Otro']?' · '+fields[key+'Otro']:'')]);
}
function mailContent47_(type,config,record,fields,full=true,context={}){
  const e=escapeMail_,entries=mailEntries47_(type,config,record,fields,full,context),subject=mailSubject47_(config,record,fields),url=ScriptApp.getService().getUrl();
  const detail=entries.map(([label,value])=>'<tr><td style="padding:10px 12px;color:#435951;font-weight:bold;border-bottom:1px solid #e5ebe7;width:38%">'+e(label)+'</td><td style="padding:10px 12px;color:#163129;border-bottom:1px solid #e5ebe7;white-space:pre-wrap">'+e(value)+'</td></tr>').join('');
  const note=type==='new'?(full?'Las evidencias se consultan dentro del expediente conforme a los permisos. Pueden estar pendientes de sincronización.':'Por confidencialidad, los datos personales y médicos están reservados al personal autorizado.'):context.evidenceText||'';
  const body=['Estimado equipo,',config.title,config.intro,'Folio: '+record[0],...entries.map(([k,v])=>k+': '+v),note,'Consulta el sistema interno: '+url,'Seguridad e higiene | Oleolab. Mensaje automático de uso interno.'].filter(Boolean).join('\n\n');
  const htmlBody='<div style="background:#f2f6f3;padding:24px;font-family:Arial,sans-serif;color:#163129"><div style="max-width:650px;margin:auto;background:#fff;border:1px solid #dce6e1;border-radius:14px;overflow:hidden"><div style="padding:24px;background:#0d4a35;color:#fff;border-bottom:5px solid #a9cf38"><div style="font-size:12px">Oleolab · Seguridad e higiene</div><h1 style="font-size:24px;margin:10px 0 0">'+e(config.title)+'</h1></div><div style="padding:24px"><p>Estimado equipo,</p><p style="white-space:pre-wrap">'+e(config.intro)+'</p><div style="background:#eaf5ee;border-radius:8px;padding:14px"><strong>Folio: '+e(record[0])+'</strong></div>'+(detail?'<h2 style="font-size:17px;margin-top:24px">Información del reporte</h2><table role="presentation" style="border-collapse:collapse;width:100%;font-size:14px">'+detail+'</table>':'')+(note?'<p style="font-size:13px;color:#52675f;white-space:pre-wrap">'+e(note)+'</p>':'')+'<p><a href="'+e(url)+'" style="display:inline-block;padding:13px 20px;background:#087a50;color:white;text-decoration:none;border-radius:7px;font-weight:bold">Consultar sistema de seguridad</a></p><p>Atentamente,<br><strong>Seguridad e higiene | Oleolab</strong></p></div><div style="background:#f0f5f1;padding:16px;font-size:11px;color:#52675f">Notificación automática · Información de uso interno y confidencial. No responder a este mensaje.</div></div></div>';
  return {subject,body,htmlBody};
}
// Una alerta conserva su plan de envío inicial para que cambios futuros en la
// plantilla no alteren destinatarios ni disparen nuevos envíos en reintentos.
function initialMailPlan47_(record,fields){
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const logs=rows_('NOTIFICACIONES').filter(r=>r[0]===record[0]),existing=logs.find(r=>r[3]==='Plan automático');
    if(existing)return JSON.parse(existing[4]);
    if(logs.some(r=>r[3].startsWith('Auto:')))return null; // Alertas previas: no reenviar.
    const config=mailConfig47_('new'),plan={config,recipients:alertRecipients_(record,fields,config)};
    sheet_('NOTIFICACIONES').appendRow([record[0],new Date(),record[2],'Plan automático',JSON.stringify(plan)]);
    SpreadsheetApp.flush();return plan;
  }finally{lock.releaseLock()}
}
function autoAlertMail_(id){
  const record=find_(id).r,fields=JSON.parse(record[6]),plan=initialMailPlan47_(record,fields);
  if(!plan||!plan.config.enabled)return;
  for(const recipient of plan.recipients){
    const lock=LockService.getScriptLock();lock.waitLock(10000);let row;
    try{
      if(rows_('NOTIFICACIONES').some(r=>r[0]===id&&r[3].startsWith('Auto:')&&r[4]===recipient.email))continue;
      const sheet=sheet_('NOTIFICACIONES');
      sheet.appendRow([id,new Date(),record[2],'Auto: enviando',recipient.email]);row=sheet.getLastRow();SpreadsheetApp.flush();
    }finally{lock.releaseLock()}
    let status='Auto: enviado';
    try{
      const eligible=alertRecipients_(record,fields,plan.config).find(x=>x.email===recipient.email);
      if(!eligible){status='Auto: omitido';}
      else{
        const mail=mailContent47_('new',plan.config,record,fields,recipient.full&&eligible.full);
        MailApp.sendEmail({to:recipient.email,subject:mail.subject,body:mail.body,htmlBody:mail.htmlBody,name:'Oleolab | Seguridad e higiene'});
      }
    }catch(err){status='Auto: error';console.error('Correo '+id+': '+err.message)}
    sheet_('NOTIFICACIONES').getRange(row,4).setValue(status);
  }
}
function alertMailStatus(id){
  const u=user_(),record=find_(id).r;if(record[2]!==u.email&&!manager_(u))throw Error('Sin permiso');
  const records=rows_('NOTIFICACIONES').filter(r=>r[0]===id),plan=records.find(r=>r[3]==='Plan automático'),logs=records.filter(r=>r[3].startsWith('Auto:'));
  const expected=plan?JSON.parse(plan[4]).recipients.length:logs.length?logs.length:alertRecipients_(record,JSON.parse(record[6])).length;
  return {expected,sent:logs.filter(r=>r[3]==='Auto: enviado').length,failed:logs.filter(r=>r[3]==='Auto: error').length,uncertain:logs.filter(r=>r[3]==='Auto: enviando').length};
}

// v4.6: Catálogos administrables; los nombres históricos nunca se sobrescriben.
const CATALOG_NAMES46_={area:'Áreas y departamentos',turno:'Turnos',lesion:'Tipos de lesión',parte:'Partes del cuerpo',clasificacion:'Clasificación de lesiones',riesgos:'Factores de riesgo',epp:'Equipos de protección personal',eppAdecuado:'EPP adecuado',traslado:'Traslado médico'};
const CATALOG_PROTECTED46_={lesion:['NO PRESENTA LESIÓN','POR DETERMINAR'],epp:['Ninguno']};
function catalogProtected46_(key,value){return (CATALOG_PROTECTED46_[key]||[]).includes(value)}
function catalogNorm46_(v){return String(v).trim().replace(/\s+/g,' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
// La revisión se genera en el servidor a partir de tuplas, no del orden
// de propiedades de objetos (google.script.run puede reordenarlas).
function catalogRevision46_(options){
  return 'v1:'+JSON.stringify(options.map(o=>[o.value,o.active,o.protected]));
}
function catalogExpected46_(expected,options){
  if(typeof expected!=='string')return false;
  const current=catalogRevision46_(options);
  if(expected.startsWith('v1:'))return expected===current;
  // Compatibilidad con pestañas 4.6.0 que enviaban JSON de objetos.
  try{
    const legacy=JSON.parse(expected);
    if(!Array.isArray(legacy)||legacy.some(o=>!o||typeof o.value!=='string'||typeof o.active!=='boolean'||typeof o.protected!=='boolean'))return false;
    return catalogRevision46_(legacy)===current;
  }catch(e){return false;}
}
function catalogStateLocked46_(){
  let sh=sheet_('CATALOGOS_OPCIONES');
  if(!sh){
    const initialAreas=rows_('CATALOGOS').map(r=>r[0]).filter(x=>x&&x.trim());
    const fallback=["Compras","Almacén de PT","Almacén de materias primas","Almacén de empaque","Almacén de mantenimiento","Extracción","Envasado","Formulación","Granel","Taller de mantenimiento","Plancha 1","Plancha 2","Plancha 3","Plancha 4","Plancha 5","Plancha 6","Tráfico y logística","Caseta de vigilancia","Selección","Oficina de calidad","Oficina DH","Oficina TI"];
    const seeds=Object.keys(CATALOG_NAMES46_).flatMap(key=>{
      const values=key==='area'?(initialAreas.length?initialAreas:fallback):FIELDS.find(f=>f[0]===key)[2];
      return [...new Set(values)].map(v=>[key,v,'Activo']);
    });
    sh=db_().insertSheet('CATALOGOS_OPCIONES');
    const rows=[['Categoría','Opción','Estado'],...seeds];
    sh.getRange(1,1,rows.length,3).setNumberFormat('@').setValues(rows.map(r=>r.map(safe_)));
    sh.setFrozenRows(1);sh.getRange(1,1,1,3).setBackground('#0d4a35').setFontColor('#ffffff');
    SpreadsheetApp.flush();
  }
  const rows=sh.getDataRange().getDisplayValues().slice(1);
  return Object.keys(CATALOG_NAMES46_).map(key=>{
    const options=rows.filter(r=>r[0]===key&&r[1]).map(r=>({value:r[1],active:r[2]==='Activo',protected:catalogProtected46_(key,r[1])}));
    if(!options.some(x=>x.active))throw Error('Catálogo sin opciones activas: '+CATALOG_NAMES46_[key]);
    return {key,label:CATALOG_NAMES46_[key],options,revision:catalogRevision46_(options)};
  });
}
function catalogState46_(){
  // La inicialización se serializa con las demás escrituras.
  const lock=LockService.getScriptLock();lock.waitLock(15000);
  try{return catalogStateLocked46_()}finally{lock.releaseLock()}
}
function catalogForm46_(state,includeArchived=false){
  const map={};state.forEach(c=>map[c.key]=c.options.filter(x=>x.active||includeArchived).map(x=>x.value));
  return {fields:FIELDS.map(f=>map[f[0]]&&f[0]!=='area'?[f[0],f[1],map[f[0]],...f.slice(3)]:f),areas:map.area};
}
function formCatalogs(){
  const u=user_();requireView_(u,'Nueva alerta');
  return catalogForm46_(catalogState46_());
}
function listCatalogs(){
  const u=user_();if(u.role!=='Admin')throw Error('Solo administradores');
  const catalogs=catalogState46_();return {catalogs,...catalogForm46_(catalogs)};
}
function saveCatalogOption(key,action,oldValue,newValue,expected){
  const lock=LockService.getScriptLock();lock.waitLock(15000);
  let u,result,reference;
  try{
    u=user_();if(u.role!=='Admin')throw Error('Solo administradores');
    if(!Object.prototype.hasOwnProperty.call(CATALOG_NAMES46_,key)||!['add','rename','disable','enable'].includes(action))throw Error('Operación no válida');
    const catalogs=catalogStateLocked46_(),cat=catalogs.find(c=>c.key===key);
    if(!catalogExpected46_(expected,cat.options))throw Error('El catálogo cambió desde que lo abriste. Actualiza la lista y vuelve a guardar.');
    const opts=cat.options,old=opts.find(x=>x.value===oldValue);
    if(action!=='add'&&!old)throw Error('Opción no encontrada');
    if(old&&old.protected&&(action==='rename'||action==='disable'))throw Error('Esta opción está protegida por la lógica del formulario');
    if(action==='disable'&&(!old.active||opts.filter(x=>x.active).length<=1))throw Error('Debe mantenerse al menos una opción activa');
    if(action==='enable'&&old.active||action==='rename'&&!old.active)throw Error('Estado inválido');
    let value='';
    if(action==='add'||action==='rename'){
      if(typeof newValue!=='string')throw Error('Escribe un nombre');
      value=sentence47_(newValue.trim().replace(/\s+/g,' '));
      if(!value||value.length>150||/^[=+@'-]/.test(value)||/[\x00-\x1f\x7f]/.test(value))throw Error('Nombre inválido (máximo 150 caracteres; sin fórmulas)');
      if(action==='rename'&&value===old.value)throw Error('No hay cambios');
      if(opts.some(x=>x.active&&x!==old&&catalogNorm46_(x.value)===catalogNorm46_(value)))throw Error('Ya existe una opción activa con ese nombre');
      if(action==='add'&&opts.some(x=>x.value===value))throw Error('La opción ya existe; reactívala desde la lista');
      if(action==='rename')old.active=false;
      const existing=opts.find(x=>x.value===value);
      if(existing)existing.active=true;
      else opts.push({value,active:true,protected:catalogProtected46_(key,value)});
    }else{
      if(action==='enable'&&opts.some(x=>x.active&&catalogNorm46_(x.value)===catalogNorm46_(old.value)))throw Error('Ya existe una opción activa equivalente');
      old.active=action==='enable';
    }
    const sh=sheet_('CATALOGOS_OPCIONES');
    const rows=catalogs.flatMap(c=>c.options.map(x=>[c.key,x.value,x.active?'Activo':'Inactivo']));
    sh.getRange(2,1,rows.length,3).setNumberFormat('@').setValues(rows.map(r=>r.map(safe_)));
    SpreadsheetApp.flush();
    const savedCatalogs=catalogStateLocked46_();
    result={catalogs:savedCatalogs,...catalogForm46_(savedCatalogs)};
    reference=key+' · '+(oldValue||'')+(value?' → '+value:'');
  }finally{lock.releaseLock()}
  auditAction_(u,({add:'Alta de opción',rename:'Cambio de nombre de opción',disable:'Desactivación de opción',enable:'Reactivación de opción'})[action],reference);
  return result;
}
