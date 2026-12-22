// Arma la página con lo que dice contenido.json
(async()=>{
const d=await (await fetch("contenido.json?v="+Date.now(),{cache:"no-store"})).json();
const e=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const tel=String(d.whatsapp).replace(/\D/g,""),color=(c,x)=>/^#[0-9a-f]{6}$/i.test(c)?c:x;
const r=document.documentElement.style;
r.setProperty("--acc",color(d.color_acento,"#f2c100"));r.setProperty("--bg",color(d.color_fondo,"#eef0f2"));r.setProperty("--osc",color(d.color_oscuro,"#262b31"));
document.title=d.nombre;document.body.dataset.tel=tel;document.body.dataset.nombre=d.nombre;
const gal=d.galeria.length;
document.body.innerHTML=`<style>header,footer,body::before{background:var(--osc)}</style><div id="bar"></div>
<header><div class="w"><div class="logo">${e(d.nombre)}</div><nav><a href="#servicios">Servicios</a>${gal?'<a href="#clientes">Clientes</a>':''}<a href="#pedido">Mi pedido</a><a href="#contacto">Contacto</a></nav></div></header>
<main><div class="band"><section class="w hero"><div><h1>${e(d.titulo1)} <em>${e(d.titulo2)}</em> ${e(d.titulo3)} <em>${e(d.titulo4)}</em></h1><p>${e(d.subtitulo)}</p>
<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${tel}?text=${encodeURIComponent("Hola "+d.nombre+", quiero cotizar un trabajo.")}">${e(d.boton)}</a></div>
<div class="fan">${d.portada.filter(Boolean).map(f=>`<img src="${e(f)}" alt="">`).join("")}</div></section></div>
<div class="cinta" aria-hidden="true"><div>${d.cinta.trim().split(/\n/).map(t=>`<span>${e(t)} ★</span>`).join("").repeat(4)}</div></div>
<div class="w"><section id="servicios"><h2>${e(d.h_servicios)}</h2><div class="grid">${d.servicios.map((s,i)=>`<article class="card" data-id="s${i}">${s.foto?`<div class="ph"><img src="${e(s.foto)}" alt="${e(s.titulo)}"></div>`:''}<div class="tx"><h3>${e(s.titulo)}</h3><p>${e(s.texto)}</p>
<p class="price">${s.precio?"Desde $"+Number(s.precio).toLocaleString("es-CL"):"Precio a cotizar"}</p><div class="row"><button class="btn add" type="button">Agregar al pedido</button>${/^https?:\/\//i.test(s.pago)?`<a class="btn ghost" target="_blank" rel="noopener" href="${e(s.pago)}">Pagar en línea</a>`:''}</div></div></article>`).join("")}</div></section>
<section id="nosotros"><h2>${e(d.h_sobre)}</h2><div class="split"><div>${d.sobre.trim().split(/\n\s*\n/).map(p=>`<p>${e(p)}</p>`).join("")}</div>${d.foto_sobre?`<img src="${e(d.foto_sobre)}" alt="">`:''}</div></section>
${gal?`<section id="clientes"><h2>${e(d.h_clientes)}</h2><p>${e(d.t_clientes)}</p><div class="giro"><div class="gal" id="gal" tabindex="0">${d.galeria.map(g=>`<figure><button class="zoom" type="button" aria-label="Ampliar"><img src="${e(g.foto)}" alt="${e(g.titulo)}"></button><figcaption>${e(g.titulo)}</figcaption></figure>`).join("")}</div></div>
<div class="nav"><button class="btn" type="button" id="prev" aria-label="Fotos anteriores">←</button><button class="btn ghost" type="button" id="pos"></button><button class="btn" type="button" id="next" aria-label="Fotos siguientes">→</button></div></section>`:''}
<section id="pedido"><h2>${e(d.h_pedido)}</h2><div class="box"><div id="items"></div><label for="det">Detalles (textos, medidas, colores, ciudad de envío)</label><textarea id="det" rows="4"></textarea><div><a class="btn" id="send" target="_blank" rel="noopener">Enviar pedido por WhatsApp</a></div></div></section></div></main>
<dialog id="big"><img alt=""></dialog>
<footer id="contacto"><div class="w"><h2 style="margin:0">${e(d.h_contacto)}</h2><div>WhatsApp: <span>+${tel}</span></div><div>Correo: <span>${e(d.correo)}</span></div><div>${e(d.envios)}</div></div></footer>`;
const s=document.createElement("script");s.src="assets/sitio.js";document.body.append(s);
})();
