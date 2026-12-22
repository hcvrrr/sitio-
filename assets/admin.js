// Panel: el token de GitHub se guarda cifrado con tu contraseña, solo en este equipo
const app=document.getElementById("app"),msg=t=>{document.getElementById("msg").textContent=t;if(t)scrollTo(0,0)};
const LLAVE="panel:"+location.pathname.replace(/admin\.html$/,"");
let ses,d,sha;
const el=(tag,props={},...hijos)=>{const n=Object.assign(document.createElement(tag),props);n.append(...hijos);return n};
const b64=u=>{let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const de64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function clave(pass,sal){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(pass),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",salt:sal,iterations:600000,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
async function api(ruta,op={}){
 const r=await fetch(`https://api.github.com/repos/${ses.repo}/contents/${ruta}`,{...op,cache:"no-store",headers:{Authorization:"Bearer "+ses.token,Accept:"application/vnd.github+json"}});
 if(!r.ok)throw new Error(r.status===401?"El token no es válido o venció.":r.status===404?"No encuentro el repositorio o el token no tiene acceso.":r.status===403?"El token no tiene permiso de escritura (Contents: Read and write).":r.status===409?"La página cambió en otra parte. Recarga y vuelve a guardar.":"GitHub respondió con error "+r.status);
 return r.json()}
const campo=(rot,valor="",type="text")=>{const i=el(type==="area"?"textarea":"input");if(type==="area")i.rows=4;else i.type=type;i.value=valor;i.caja=el("label",{},rot,i);return i};
function pantallaEntrar(){
 const g=JSON.parse(localStorage.getItem(LLAVE)||"null");
 const usuario=campo("Usuario"),pass=campo(g?"Contraseña":"Crea una contraseña (10 o más caracteres)","","password");
 const partes=location.pathname.split("/").filter(x=>x&&!x.includes(".")),dueno=location.hostname.split(".")[0];
 const repo=campo("Repositorio (usuario/nombre)",location.hostname.endsWith("github.io")?dueno+"/"+(partes[0]||location.hostname):"");
 const token=campo("Token de GitHub","","password");
 const boton=el("button",{textContent:g?"Entrar":"Crear cuenta"});
 const f=el("form",{className:"caja"},el("h1",{textContent:g?"Entrar":"Crea tu cuenta"}),usuario.caja,pass.caja);
 if(!g)f.append(repo.caja,token.caja);
 f.append(boton);
 if(g){const olvidar=el("button",{type:"button",textContent:"Olvidé mi contraseña"});olvidar.onclick=()=>{localStorage.removeItem(LLAVE);msg("Crea la cuenta de nuevo con tu token.");pantallaEntrar()};f.append(" ",olvidar)}
 f.onsubmit=async ev=>{ev.preventDefault();msg("Comprobando...");boton.disabled=true;
  try{
   if(g){let x;try{x=await crypto.subtle.decrypt({name:"AES-GCM",iv:de64(g.iv)},await clave(usuario.value.trim()+"\n"+pass.value,de64(g.sal)),de64(g.dato))}catch{throw new Error("Usuario o contraseña incorrectos.")}
    ses=JSON.parse(new TextDecoder().decode(x));await cargar()}
   else{if(!usuario.value.trim()||pass.value.length<10)throw new Error("Escribe un usuario y una contraseña de 10 caracteres o más.");
    ses={repo:repo.value.trim(),token:token.value.trim()};await cargar();
    const sal=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
    const dato=await crypto.subtle.encrypt({name:"AES-GCM",iv},await clave(usuario.value.trim()+"\n"+pass.value,sal),new TextEncoder().encode(JSON.stringify(ses)));
    localStorage.setItem(LLAVE,JSON.stringify({sal:b64(sal),iv:b64(iv),dato:b64(new Uint8Array(dato))}))}
   msg("")}catch(err){msg(err.message);boton.disabled=false}};
 app.replaceChildren(f)}
async function cargar(){const a=await api("contenido.json");sha=a.sha;d=JSON.parse(new TextDecoder().decode(de64(a.content.replace(/\s/g,""))));editor()}
async function subir(archivo){
 const im=await createImageBitmap(archivo),k=Math.min(1,1400/Math.max(im.width,im.height));
 const c=el("canvas",{width:Math.round(im.width*k),height:Math.round(im.height*k)}),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
 const ruta="img/"+crypto.randomUUID()+".jpg";
 await api(ruta,{method:"PUT",body:JSON.stringify({message:"Nueva foto",content:c.toDataURL("image/jpeg",.85).split(",")[1]})});return ruta}
function editor(){
 const tareas=[],form=el("form");
 const grupo=t=>{const f=el("fieldset",{},el("legend",{textContent:t}));form.append(f);return f};
 const txt=(f,obj,k,rot,tipo)=>{const i=campo(rot,obj[k],tipo);f.append(i.caja);tareas.push(()=>obj[k]=i.value.trim())};
 const foto=(f,rot,actual,poner)=>{const i=el("input",{type:"file",accept:"image/jpeg,image/png,image/webp"}),l=el("label",{},rot);if(actual)l.append(el("img",{src:actual,alt:""}));l.append(i);f.append(l);tareas.push(async()=>{if(i.files[0])poner(await subir(i.files[0]))})};
 let f=grupo("Datos y contacto");txt(f,d,"nombre","Nombre del negocio");txt(f,d,"whatsapp","WhatsApp (con 56, solo números)");txt(f,d,"correo","Correo");txt(f,d,"envios","Texto de envíos");
 f=grupo("Colores");txt(f,d,"color_acento","Color destacado","color");txt(f,d,"color_oscuro","Cabecera y pie","color");txt(f,d,"color_fondo","Fondo","color");
 f=grupo("Portada");txt(f,d,"titulo1","Título, parte 1");txt(f,d,"titulo2","Parte 2 (destacada)");txt(f,d,"titulo3","Parte 3");txt(f,d,"titulo4","Parte 4 (destacada)");txt(f,d,"subtitulo","Texto bajo el título","area");txt(f,d,"boton","Texto del botón");txt(f,d,"cinta","Cinta que se mueve (una frase por línea)","area");
 [0,1,2].forEach(i=>foto(f,"Foto "+(i+1),d.portada[i],r=>d.portada[i]=r));
 const lista=(titulo,nombre,campos,nuevoRot,vacio)=>{const f=grupo(titulo),filas=[];
  if(nombre==="galeria"){txt(f,d,"h_clientes","Título");txt(f,d,"t_clientes","Texto")}else txt(f,d,"h_servicios","Título de la sección");
  d[nombre].forEach((it,i)=>{f.append(el("hr"));campos.forEach(([k,r,t])=>txt(f,it,k,r,t));foto(f,"Foto",it.foto,r=>it.foto=r);
   const pos=campo("Posición",i+1,"number"),borrar=el("input",{type:"checkbox"});f.append(pos.caja,el("label",{},borrar," Eliminar"));filas.push({it,pos,borrar})});
  const nom=campo(nuevoRot),arch=el("input",{type:"file",accept:"image/jpeg,image/png,image/webp"});
  f.append(el("hr"),el("h3",{textContent:"Agregar"}),nom.caja,el("label",{},"Foto",arch));
  tareas.push(async()=>{const quedan=filas.filter(x=>!x.borrar.checked).sort((a,b)=>a.pos.value-b.pos.value).map(x=>x.it);
   if(nombre==="galeria"?arch.files[0]:nom.value.trim())quedan.push({...vacio,titulo:nom.value.trim(),foto:arch.files[0]?await subir(arch.files[0]):""});
   d[nombre]=quedan})};
 lista("Servicios","servicios",[["titulo","Nombre"],["texto","Descripción","area"],["precio","Precio desde (vacío = a cotizar)"],["pago","Link de pago (https://...)"]],"Nombre del servicio nuevo",{texto:"",precio:"",pago:""});
 f=grupo("Quién está detrás");txt(f,d,"h_sobre","Título");txt(f,d,"sobre","Texto","area");foto(f,"Foto",d.foto_sobre,r=>d.foto_sobre=r);
 lista("Fotos de clientes","galeria",[["titulo","Descripción"]],"Descripción de la foto nueva",{});
 f=grupo("Otros títulos");txt(f,d,"h_pedido","Pedido");txt(f,d,"h_contacto","Contacto");
 const guardar=el("button",{textContent:"Guardar cambios"});form.append(el("div",{className:"fija"},guardar));
 form.onsubmit=async ev=>{ev.preventDefault();guardar.disabled=true;msg("Guardando, no cierres esta ventana...");
  try{for(const t of tareas)await t();d.servicios.forEach(s=>s.precio=String(s.precio).replace(/\D/g,""));
   const r=await api("contenido.json",{method:"PUT",body:JSON.stringify({message:"Cambios desde el panel",sha,content:b64(new TextEncoder().encode(JSON.stringify(d,null,1)))})});
   sha=r.content.sha;editor();msg("Cambios guardados. La página se actualiza en uno o dos minutos.")}
  catch(err){msg(err.message+" No se guardaron los cambios.");guardar.disabled=false}};
 const salir=el("button",{type:"button",textContent:"Cerrar sesión"});salir.onclick=()=>location.reload();
 app.replaceChildren(el("h1",{textContent:"Editar mi página"}),form,salir)}
pantallaEntrar();
