'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const projects = [
  {id:'cr', name:'CR Company', title:['Field operations & invoicing','Operaciones y facturación'], tech:['Next.js','Supabase','PostgreSQL','TypeScript'], video:true, demo:'timesheets',
   contra:'EoPAoeZ7-bilingual-business-management-and-invoicing-platform',
   intro:['A bilingual app for a Vancouver cleaning and renovation business. Crews log shifts on their phones and the office turns approved hours into invoices.','Una aplicación bilingüe para una empresa de limpieza y renovación de Vancouver. El equipo registra turnos en el teléfono y la oficina convierte las horas aprobadas en facturas.'],
   need:['A shift starts in the field, but the same information has to reach billing and payroll. Workers and office staff also need to use different languages.','Un turno comienza en la obra, pero los mismos datos deben llegar a facturación y nómina. El personal de campo y el de oficina trabajan en idiomas distintos.'],
   build:['I connected site records, worker timesheets and client rates in PostgreSQL. Workers can enter their hours in Spanish. Administrators review entries by job, prepare PDF invoices in English and email them from the app. Role-based permissions separate those two views.','Conecté las obras, los registros de horas y las tarifas de cada cliente en PostgreSQL. Los trabajadores registran horas en español. Administración revisa cada obra, prepara facturas PDF en inglés y las envía por correo desde la aplicación. Los permisos por rol separan ambas vistas.']},
  {id:'cleared',name:'CLEARED',title:['Payment verification prototype','Prototipo de verificación de pagos'],tech:['Next.js','Prisma','PostgreSQL','Vitest'],video:true,demo:'receipts',
   contra:'eOcorkRF-receipt-matching-and-duplicate-detection',
   intro:['A prototype that compares receipts with statement entries and flags potential duplicates for review.','Un prototipo que compara comprobantes con movimientos de cuenta y señala posibles duplicados para revisión.'],
   need:['Two receipts can show the same amount. A repeated reference or a mismatch needs a closer look before the team marks a payment as received.','Dos comprobantes pueden mostrar el mismo importe. Una referencia repetida o una discrepancia requiere revisión antes de confirmar el pago.'],
   build:['I built matching rules for reference numbers and amounts and separated the results into matches, possible duplicates and cases for manual review. The prototype uses simulated records and PDF statements. It has no live bank connection.','Creé reglas para comparar referencias e importes y separar coincidencias, posibles duplicados y casos para revisión manual. El prototipo usa registros simulados y estados de cuenta en PDF. No se conecta a bancos en tiempo real.']},
  {id:'studio',name:'AI Video Studio',title:['Bilingual AI storyboarding','Guiones gráficos bilingües con IA'],tech:['Python','OpenAI','Gemini','FFmpeg'],video:true,
   contra:'3YEcsP2B-bilingual-ai-video-planning-studio',
   intro:['A scene-by-scene planning tool for short videos in English and Spanish.','Una herramienta para planificar videos cortos en inglés y español, escena por escena.'],
   need:['A change to a single line can put narration, subtitles and illustrations out of sync. I wanted to review each scene before preparing both versions.','Cambiar una frase puede descoordinar la narración, los subtítulos y las ilustraciones. Quería revisar cada escena antes de preparar ambas versiones.'],
   build:['I separated script generation, visual planning and verification. Each scene pairs an image with the corresponding lines in both languages. OpenAI supports generation, with an optional Gemini review step. The video walks through the product concept.','Separé la generación del guion, la planificación visual y la verificación. Cada escena asocia una imagen con el texto en ambos idiomas. Uso OpenAI para generar contenido y Gemini como revisión opcional. El video muestra el concepto del producto.']},
  {id:'radar',name:'RadarCrash',title:['Real-time data infrastructure','Datos en tiempo real'],tech:['Node.js','Cloudflare Workers','WebSockets','D1'],
   intro:['A live analytics dashboard built around a separate event collector and a real-time processing layer.','Un panel de analítica en vivo con un recolector independiente y una capa de procesamiento en tiempo real.'],
   need:['A live dashboard needs to update as events arrive while keeping views and access levels separate.','Un panel en vivo debe actualizarse a medida que llegan eventos y separar las vistas según los niveles de acceso.'],
   build:['I separated collection from processing, used Cloudflare Durable Objects to coordinate state and WebSockets to push updates to the dashboard. The illustration represents the event stream with sample data.','Separé la recolección del procesamiento, usé Durable Objects de Cloudflare para coordinar el estado y WebSockets para enviar actualizaciones al panel. La ilustración representa el flujo de eventos con datos de ejemplo.']},
  {id:'nebula',name:'NebulaCraft Store',title:['Digital storefront','Tienda de productos digitales'],tech:['JavaScript','Tebex API','Playwright'],url:'https://tienda-nebula2.pages.dev/',
   intro:['A custom digital storefront for a gaming community, with a responsive catalog and Tebex checkout.','Una tienda digital para una comunidad de videojuegos con catálogo adaptable y pago mediante Tebex.'],
   need:['Players need to browse packages on a phone and understand what each package includes before checking out.','Los jugadores necesitan explorar paquetes desde el teléfono y entender qué incluye cada uno antes de comprar.'],
   build:['I connected the storefront to the Tebex catalog, designed layouts for desktop and mobile and handed off checkout to Tebex.','Conecté la tienda con el catálogo de Tebex, diseñé las vistas para escritorio y móvil y delegué el procesamiento del pago en Tebex.']},
  {id:'krypton',name:'Krypton Plugins',title:['Modular Java development','Desarrollo modular en Java'],tech:['Java 21','Gradle','Paper API'],
   intro:['Two modular extensions for game servers, Infinity Tower and Dungeons.','Dos extensiones modulares para servidores de videojuegos, Infinity Tower y Dungeons.'],
   need:['Server administrators need to install and configure each module independently and support players on Java and Bedrock.','Los administradores necesitan instalar y configurar cada módulo por separado y admitir jugadores de Java y Bedrock.'],
   build:['I built the modules in Java, packaged them as JAR files with Gradle and prepared licensing and installation guides in English and Spanish. The block graphic is a conceptual illustration.','Desarrollé los módulos en Java, preparé los archivos JAR con Gradle e incluí licencias y guías de instalación en inglés y español. El gráfico de bloques es una ilustración conceptual.']}
];
const services = [
 [['Fix an existing app','Reparar una aplicación'],['I reproduce the bug, trace it through the interface, API and database, then test the fix. Common requests include broken logins, Supabase permissions and failed integrations.','Reproduzco el error, investigo la interfaz, la API y la base de datos y pruebo la solución. Puedo revisar problemas de acceso, permisos de Supabase e integraciones que fallan.']],
 [['Build a web app','Desarrollar una aplicación web'],['From a first working prototype to a customer portal or internal dashboard, I build the interface, data model, user roles and deployment.','Desarrollo prototipos, portales de clientes y paneles internos. Me encargo de la interfaz, el modelo de datos, los roles y el despliegue.']],
 [['Connect AI and automate tasks','Integrar IA y automatizar tareas'],['I connect existing services and APIs to handle repetitive work such as document checks, invoices and bilingual content, with review steps for exceptions.','Conecto servicios y API para automatizar tareas como la revisión documental, la facturación y la creación de contenido bilingüe, con revisión de excepciones.']],
 [['Prepare for launch','Preparar el lanzamiento'],['I review access controls, test the main user journeys and document deployment and maintenance so your team can take over.','Reviso los permisos, pruebo los recorridos principales y documento el despliegue y el mantenimiento para que tu equipo pueda continuar.']]
];
let es=false;
try{es=localStorage.getItem('jr-language')==='es'}catch{}
const tr=pair=>pair[+es];
const active=projects.find(p=>p.id===new URLSearchParams(location.search).get('project'));
const translations=all('[data-es]').map(n=>[n,[n.textContent,n.dataset.es]]);
const videos=projects.filter(p=>p.video);
const player=$('#player'),video=$('video');
const poster=p=>'media/'+(p.id==='cleared'?'verify':p.id)+'.webp';
const videoElement=p=>'<video controls playsinline preload="none" aria-label="'+p.name+'" poster="'+poster(p)+'" src="media/'+p.id+'.mp4"></video>';
function cover(p){
 let content='';
 if(p.video)content='<div class="screen"><img alt="" src="'+poster(p)+'"></div><span class="viddot">'+icon('play')+'0:55</span>';
 if(p.id==='nebula')content='<img loading="lazy" src="media/nebula.webp" alt="NebulaCraft">';
 if(p.id==='radar')content='<div class="signal">'+Array.from({length:65},(_,i)=>'<i style="height:'+(6+Math.abs(Math.cos(i*.58)*Math.sin(i*.17)*Math.cos(i*.06))*94)+'%"></i>').join('')+'</div>';
 if(p.id==='krypton')content='<div class="blocks">'+'<i></i>'.repeat(25)+'</div>';
 return '<div class="cover '+p.id+'" aria-hidden="true">'+content+'</div>';
}
function render(){
 document.documentElement.lang=es?'es':'en';
 document.title=(active?active.name+' — ':'')+'Johnny Romo — '+tr(['Full-Stack Developer','Desarrollador Full-Stack']);
 translations.forEach(([n,pair])=>n.textContent=tr(pair));
 $('#lang span').textContent=es?'ES':'EN';
 $('#lang').setAttribute('aria-label',tr(['Cambiar a español','Switch to English']));
 $('#toggle').setAttribute('aria-label',tr(['Menu','Menú']));
 $('#gridview').setAttribute('aria-label',tr(['Grid view','Ver cuadrícula']));
 $('#listview').setAttribute('aria-label',tr(['List view','Ver lista']));
 $('#close').setAttribute('aria-label',tr(['Close','Cerrar']));
 const chosen=$('#service').value;
 $('#service').innerHTML='<option value="">'+tr(['General inquiry','Consulta general'])+'</option>'+services.map((s,i)=>'<option value="'+i+'">'+tr(s[0])+'</option>').join('');
 $('#service').value=chosen;
 if(active){
  $('#home').hidden=true;
  $('#detail').hidden=false;
  const p=active,next=projects[(projects.indexOf(p)+1)%projects.length];
  const media=$('#detail video');
  $('#detail').innerHTML='<a class="text-link" href="./#work">← '+tr(['All work','Todos los proyectos'])+'</a><h1>'+p.name+'</h1><p>'+tr(p.intro)+'</p><div class="tags">'+p.tech.map(t=>'<span>'+t+'</span>').join('')+'</div><div class="media">'+(p.video?videoElement(p):cover(p))+'</div><h2>'+tr(['The challenge','El reto'])+'</h2><p>'+tr(p.need)+'</p><h2>'+tr(['What I built','Mi solución'])+'</h2><p>'+tr(p.build)+'</p><div class="links">'+(p.demo?'<a class="btn primary" href="demo.html#'+p.demo+'">'+tr(['Try the demo','Probar la demo'])+' ↗</a>':'')+(p.contra?'<a href="https://contra.com/p/'+p.contra+'">'+tr(['View on Contra','Ver en Contra'])+' ↗</a>':'')+(p.url?'<a href="'+p.url+'">'+tr(['Visit store','Visitar tienda'])+' ↗</a>':'')+'<a href="#contact">'+tr(['Discuss a similar project','Consultar un proyecto similar'])+' ↓</a></div><div class="archive"><span>'+tr(['Next project','Siguiente proyecto'])+'</span><a href="?project='+next.id+'">'+next.name+' →</a></div>';
  if(media)$('#detail .media').replaceChildren(media);
 }else{
  $('#cards').innerHTML=projects.map(p=>'<a class="tile" href="?project='+p.id+'">'+cover(p)+'<div class="row"><h3>'+p.name+'</h3>'+icon('ne')+'</div><p>'+tr(p.title)+'</p></a>').join('');
  const shown=all('details').map(d=>d.open);
  $('#offers').innerHTML=services.map(([title,body],i)=>'<details '+((shown[i]??(i===0))?'open':'')+'><summary>'+tr(title)+'</summary><p>'+tr(body)+'</p><a class="text-link" data-service="'+i+'" href="#contact">'+tr(['Discuss this service','Consultar este servicio'])+' ↗</a></details>').join('');
 }
}
render();
$('#lang').onclick=()=>{es=!es;try{localStorage.setItem('jr-language',es?'es':'en')}catch{}render()};
$('#year').textContent=new Date().getFullYear();
function menu(open){$('#menu').classList.toggle('open',open);$('#toggle').setAttribute('aria-expanded',String(open))}
$('#toggle').onclick=()=>menu(!$('#menu').classList.contains('open'));
document.addEventListener('click',e=>{
 if(!e.target.closest('#toggle'))menu(false);
 const link=e.target.closest('[data-service]');if(link)$('#service').value=link.dataset.service;
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
for(const b of all('.layout button'))b.onclick=()=>{all('.layout button').forEach(c=>c.setAttribute('aria-pressed',String(b===c)));$('#cards').classList.toggle('list',b.id==='listview')};
function play(p){
 $('#video-title').textContent=p.name;
 video.poster=poster(p);video.src='media/'+p.id+'.mp4';
 all('#choices button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===p.name)));
 video.play().catch(()=>{});
}
videos.forEach(p=>{const b=document.createElement('button');b.textContent=p.name;b.onclick=()=>play(p);$('#choices').append(b)});
$('#watch').onclick=()=>{player.showModal();play(videos[0])};
$('#close').onclick=()=>player.close();
player.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.load()});
const email='jromobonilla@gmail.com';
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(email);$('#copy').textContent=tr(['Email copied','Correo copiado'])}catch{const range=document.createRange();range.selectNodeContents($('.email'));range.setEnd($('.email').firstChild,email.length);getSelection().removeAllRanges();getSelection().addRange(range);$('#copy').textContent=tr(['Copy the selected text','Copia el texto seleccionado'])}};
$('#inquiry').onsubmit=e=>{
 e.preventDefault();
 const form=new FormData(e.target);
 const subject=(active?active.name+' / ':'')+$('#service').selectedOptions[0].textContent;
 const message=form.get('details')+'\n\n'+form.get('client')+'\n'+form.get('email');
 location.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message);
};
if(!active){
 let seed=944;const random=()=>((seed=seed*16807%2147483647)/2147483647);
 $('.stars').innerHTML=Array.from({length:265},()=>'<i style="top:'+random()*100+'%;left:'+random()*100+'%;opacity:'+random()*.85+';width:'+(random()*1.7+.45)+'px;aspect-ratio:1"></i>').join('');
}
