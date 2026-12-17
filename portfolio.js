(() => {
  const root = document.documentElement;
  const langButton = document.querySelector('.lang');
  const navToggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('#menu');
  const nodes = [...document.querySelectorAll('[data-es]')].map(node => ({node,en:node.textContent.trim(),es:node.dataset.es}));
  let language = 'en';
  try { if (localStorage.getItem('jr-language') === 'es') language = 'es'; } catch {}
  const titles = {en:'Johnny Romo — Full-Stack Developer',es:'Johnny Romo — Desarrollador Full-Stack'};
  const copy = {en:{copied:'Email copied',fallback:'Select and copy the email address above.',compose:'Your email app should open. Review and send the draft; nothing has been sent yet.'},es:{copied:'Correo copiado',fallback:'Selecciona y copia el correo de arriba.',compose:'Tu aplicación de correo debería abrirse. Revisa y envía el borrador; todavía no se ha enviado nada.'}};
  const setLanguage = value => {
    language = value;
    root.lang = value;
    document.title = titles[value];
    nodes.forEach(({node,en,es}) => { node.textContent = value === 'es' ? es : en; });
    langButton.textContent = value === 'es' ? 'EN' : 'ES';
    langButton.setAttribute('aria-label',value === 'es' ? 'Switch to English' : 'Cambiar a español');
    navToggle.setAttribute('aria-label',value === 'es' ? 'Abrir menú' : 'Open menu');
    document.querySelector('#form-status').textContent = '';
    try { localStorage.setItem('jr-language',value); } catch {}
  };
  setLanguage(language);
  langButton.addEventListener('click',() => setLanguage(language === 'en' ? 'es' : 'en'));
  const closeMenu = () => { menu.classList.remove('open'); navToggle.setAttribute('aria-expanded','false'); };
  navToggle.addEventListener('click',() => { const open = menu.classList.toggle('open'); navToggle.setAttribute('aria-expanded',String(open)); });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click',closeMenu));
  document.addEventListener('keydown',e => { if(e.key==='Escape') closeMenu(); });
  const filters = [...document.querySelectorAll('.filter')];
  const projects = [...document.querySelectorAll('.project')];
  filters.forEach(filter => filter.addEventListener('click',() => {
    const category = filter.dataset.filter;
    filters.forEach(button => { const active = button === filter; button.classList.toggle('active',active); button.setAttribute('aria-pressed',String(active)); });
    projects.forEach(card => { card.hidden = category !== 'all' && !card.dataset.category.split(' ').includes(category); });
  }));
  document.querySelectorAll('[data-service]').forEach(a => a.addEventListener('click',() => { document.querySelector('#service-select').value = a.dataset.service; }));
  const email = 'jromobonilla@gmail.com';
  const emailButton = document.querySelector('#copy-email');
  emailButton.addEventListener('click',async() => {
    try { await navigator.clipboard.writeText(email); emailButton.textContent = copy[language].copied; }
    catch { emailButton.textContent = copy[language].fallback; }
  });
  document.querySelector('#contact-form').addEventListener('submit',event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const select = form.elements.service;
    const service = select.value ? select.selectedOptions[0].textContent : (language === 'es' ? 'Sin seleccionar' : 'Not selected');
    const fields = language === 'es' ? ['Nombre','Correo','Servicio','Proyecto'] : ['Name','Email','Service','Project'];
    const subject = (language === 'es' ? 'Consulta de proyecto: ' : 'Project inquiry: ') + service;
    const body = fields[0]+': '+data.get('name')+'\n'+fields[1]+': '+data.get('email')+'\n'+fields[2]+': '+service+'\n\n'+fields[3]+':\n'+data.get('message');
    document.querySelector('#form-status').textContent = copy[language].compose;
    window.location.href = 'mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  });
  document.querySelector('#year').textContent = String(new Date().getFullYear());
})();
