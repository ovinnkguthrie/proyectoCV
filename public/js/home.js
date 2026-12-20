const profileGrid = document.querySelector('#profiles');
const homeError = document.querySelector('#home-error');

function renderProfileCard(profile) {
  const card = makeElement('article', 'team-card');
  const avatar = makeElement('div', 'team-card-media');
  if (profile.foto_url) {
    const photo = makeElement('img');
    photo.src = profile.foto_url;
    photo.alt = `Fotografía de ${profile.nombre_completo}`;
    photo.addEventListener('error', () => photo.remove());
    avatar.append(photo);
  } else {
    avatar.append(makeElement('span', 'team-card-initials', profile.nombre_completo.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase()));
  }
  const body = makeElement('div', 'team-card-footer');
  const info = makeElement('div', 'team-card-info');
  const link = makeElement('a', 'team-card-name', profile.nombre_completo);
  link.href = `/perfil.html?id=${encodeURIComponent(profile.id)}`;
  info.append(link, makeElement('p', 'team-card-role', profile.titulo || 'Integrante del equipo'));
  body.append(info, makeElement('span', 'team-card-linkedin', 'in'));
  card.append(avatar, body);
  return card;
}

if (profileGrid) {
  apiFetch('/perfiles', { auth: false }).then(profiles => {
    profileGrid.replaceChildren();
    if (!profiles.length) {
      profileGrid.append(makeElement('p', 'status', 'Aún no hay perfiles publicados.'));
      return;
    }
    profiles.forEach(profile => profileGrid.append(renderProfileCard(profile)));
  }).catch(error => {
    profileGrid.replaceChildren();
    showNotice(homeError, `No se pudieron cargar los perfiles: ${error.message}`);
  });
}
