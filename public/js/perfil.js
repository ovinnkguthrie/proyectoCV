const detailRoot = document.querySelector('#profile-detail');
const detailError = document.querySelector('#profile-error');

function addSection(parent, title, description, items, renderItem) {
  const section = makeElement('section', 'cv-section');
  section.append(makeElement('p', 'eyebrow', description), makeElement('h2', '', title));
  if (!items?.length) {
    section.append(makeElement('p', 'muted', 'Información por completar.'));
  } else {
    const list = makeElement('div', 'cv-list');
    items.forEach(item => list.append(renderItem(item)));
    section.append(list);
  }
  parent.append(section);
}

function renderProfile(profile) {
  const hero = makeElement('section', 'profile-hero');
  const avatar = makeElement('div', 'avatar avatar-hero');
  if (profile.foto_url) {
    const image = makeElement('img');
    image.src = profile.foto_url;
    image.alt = `Fotografía de ${profile.nombre_completo}`;
    image.addEventListener('error', () => image.remove());
    avatar.append(image);
  } else {
    avatar.textContent = profile.nombre_completo.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase();
  }
  const intro = makeElement('div');
  intro.append(makeElement('p', 'eyebrow', 'PERFIL PROFESIONAL'), makeElement('h1', '', profile.nombre_completo));
  intro.append(makeElement('p', 'profile-title', profile.titulo || 'Integrante del equipo'));
  intro.append(makeElement('p', 'profile-bio', profile.biografia || 'Presentación profesional por completar.'));
  hero.append(avatar, intro);
  detailRoot.replaceChildren(hero);
  const columns = makeElement('div', 'cv-columns');
  const left = makeElement('div');
  const right = makeElement('div');
  addSection(left, 'Formación académica', 'TRAYECTORIA', profile.formacion ? [profile.formacion] : [], value => makeElement('p', 'cv-item', value));
  addSection(left, 'Cursos aprobados', 'APRENDIZAJE', profile.cursos, item => {
    const card = makeElement('article', 'cv-item');
    card.append(makeElement('h3', '', item.nombre));
    if (item.institucion) card.append(makeElement('p', 'muted', item.institucion));
    if (item.fecha_aprobacion) card.append(makeElement('p', 'muted', item.fecha_aprobacion));
    if (item.descripcion) card.append(makeElement('p', '', item.descripcion));
    return card;
  });
  addSection(right, 'Habilidades técnicas', 'COMPETENCIAS', profile.habilidades, item => {
    const tag = makeElement('span', 'skill-chip', item.nombre);
    if (item.nivel) tag.setAttribute('aria-label', `${item.nombre}: ${item.nivel}`);
    return tag;
  });
  addSection(right, 'Experiencia laboral', 'EXPERIENCIA', profile.experiencias, item => {
    const card = makeElement('article', 'cv-item');
    card.append(makeElement('h3', '', item.cargo), makeElement('p', 'muted', item.empresa));
    const dates = [item.fecha_inicio, item.fecha_fin].filter(Boolean).join(' — ');
    if (dates) card.append(makeElement('p', 'muted', dates));
    if (item.descripcion) card.append(makeElement('p', '', item.descripcion));
    return card;
  });
  addSection(right, 'Proyectos', 'TRABAJO SELECCIONADO', profile.proyectos, item => {
    const card = makeElement('article', 'cv-item');
    card.append(makeElement('h3', '', item.nombre));
    if (item.descripcion) card.append(makeElement('p', '', item.descripcion));
    if (item.url) {
      const link = makeElement('a', 'text-link', 'Ver proyecto →');
      link.href = item.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; card.append(link);
    }
    return card;
  });
  columns.append(left, right);
  detailRoot.append(columns);
}

const profileId = new URLSearchParams(window.location.search).get('id');
if (!profileId || !/^\d+$/.test(profileId)) {
  showNotice(detailError, 'No se indicó un perfil válido.');
} else {
  apiFetch(`/perfiles/${encodeURIComponent(profileId)}`, { auth: false })
    .then(renderProfile)
    .catch(error => showNotice(detailError, error.status === 404 ? 'No se encontró ese perfil.' : error.message));
}
