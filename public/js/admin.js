const adminMessage = document.querySelector('#admin-message');
const profileForm = document.querySelector('#profile-form');
const photoForm = document.querySelector('#photo-form');
const photoInput = photoForm.elements.foto;
const photoPreview = document.querySelector('#photo-preview');
const panelsRoot = document.querySelector('#resource-panels');
let currentProfile = null;
let localPhotoPreviewUrl = null;

function showPhotoPreview(url) {
  photoPreview.hidden = !url;
  if (url) photoPreview.src = url;
  else photoPreview.removeAttribute('src');
}

photoPreview.addEventListener('error', () => { photoPreview.hidden = true; });
photoInput.addEventListener('change', () => {
  if (localPhotoPreviewUrl) URL.revokeObjectURL(localPhotoPreviewUrl);
  const file = photoInput.files[0];
  if (file) {
    localPhotoPreviewUrl = URL.createObjectURL(file);
    showPhotoPreview(localPhotoPreviewUrl);
  } else {
    localPhotoPreviewUrl = null;
    showPhotoPreview(currentProfile?.foto_url);
  }
});

const resources = [
  { path: 'cursos', title: 'Cursos', fields: [['nombre', 'Curso', 'text', true], ['institucion', 'Institución', 'text'], ['fecha_aprobacion', 'Fecha de aprobación', 'date'], ['descripcion', 'Descripción', 'textarea']] },
  { path: 'habilidades', title: 'Habilidades', fields: [['nombre', 'Habilidad', 'text', true], ['nivel', 'Nivel', 'text']] },
  { path: 'experiencias', title: 'Experiencia laboral', fields: [['cargo', 'Cargo', 'text', true], ['empresa', 'Empresa', 'text', true], ['fecha_inicio', 'Fecha de inicio', 'date'], ['fecha_fin', 'Fecha de término', 'date'], ['descripcion', 'Descripción', 'textarea']] },
  { path: 'proyectos', title: 'Proyectos', fields: [['nombre', 'Proyecto', 'text', true], ['descripcion', 'Descripción', 'textarea'], ['url', 'Enlace', 'url']] },
];

function fieldControl(name, label, type, required = false) {
  const wrapper = makeElement('label', type === 'textarea' ? 'wide' : '');
  wrapper.append(document.createTextNode(label));
  const control = type === 'textarea' ? makeElement('textarea') : makeElement('input');
  control.name = name;
  if (type !== 'textarea') control.type = type;
  control.required = required;
  if (type === 'textarea') control.rows = 2;
  wrapper.append(control);
  return wrapper;
}

function clearForm(form) {
  form.reset();
  form.elements.record_id.value = '';
  form.querySelector('[type="submit"]').textContent = 'Agregar';
}

function buildResourcePanel(resource) {
  const panel = makeElement('section', 'admin-panel resource-panel');
  const heading = makeElement('div', 'section-heading');
  const titleGroup = makeElement('div');
  titleGroup.append(makeElement('p', 'eyebrow', 'GESTIÓN DE CV'), makeElement('h2', '', resource.title));
  heading.append(titleGroup);
  const form = makeElement('form', 'admin-form resource-form');
  form.dataset.path = resource.path;
  const recordId = makeElement('input'); recordId.type = 'hidden'; recordId.name = 'record_id'; form.append(recordId);
  resource.fields.forEach(([name, label, type, required]) => form.append(fieldControl(name, label, type, required)));
  const submit = makeElement('button', 'button', 'Agregar'); submit.type = 'submit'; form.append(submit);
  const cancel = makeElement('button', 'button button-quiet', 'Cancelar edición'); cancel.type = 'button'; cancel.hidden = true;
  cancel.addEventListener('click', () => { clearForm(form); cancel.hidden = true; });
  form.append(cancel);
  const list = makeElement('div', 'record-list');
  panel.append(heading, form, list);
  panelsRoot.append(panel);
  form.addEventListener('submit', event => saveResource(event, resource, form, list, cancel));
  return { resource, form, list, cancel };
}

const resourceUIs = resources.map(buildResourcePanel);

function renderRecords(ui, records) {
  ui.list.replaceChildren();
  if (!records.length) {
    ui.list.append(makeElement('p', 'muted', 'Todavía no hay registros.'));
    return;
  }
  records.forEach(record => {
    const row = makeElement('article', 'record-row');
    const summary = makeElement('div');
    const mainField = ui.resource.fields[0][0];
    summary.append(makeElement('h3', '', record[mainField] || 'Registro'));
    const detail = ui.resource.fields.slice(1).map(([key]) => record[key]).filter(Boolean).join(' · ');
    if (detail) summary.append(makeElement('p', 'muted', detail));
    const actions = makeElement('div', 'record-actions');
    const edit = makeElement('button', 'button button-small button-quiet', 'Editar'); edit.type = 'button';
    edit.addEventListener('click', () => {
      ui.form.elements.record_id.value = record.id;
      ui.resource.fields.forEach(([key]) => { ui.form.elements[key].value = record[key] || ''; });
      ui.form.querySelector('[type="submit"]').textContent = 'Guardar cambios';
      ui.cancel.hidden = false;
      ui.form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    const remove = makeElement('button', 'button button-small button-danger', 'Eliminar'); remove.type = 'button';
    remove.addEventListener('click', async () => {
      if (!window.confirm(`¿Eliminar “${record[mainField]}”?`)) return;
      try {
        await apiFetch(`/${ui.resource.path}/${record.id}`, { method: 'DELETE' });
        showNotice(adminMessage, 'Registro eliminado.', 'success');
        await loadResources();
      } catch (error) { showNotice(adminMessage, error.message); }
    });
    actions.append(edit, remove);
    row.append(summary, actions);
    ui.list.append(row);
  });
}

async function loadResources() {
  const profile = await apiFetch(`/perfiles/${currentProfile.id}`);
  resourceUIs.forEach(ui => renderRecords(ui, profile[ui.resource.path] || []));
}

async function saveResource(event, resource, form, list, cancel) {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const id = data.record_id;
  delete data.record_id;
  try {
    await apiFetch(id ? `/${resource.path}/${id}` : `/${resource.path}`, {
      method: id ? 'PUT' : 'POST', body: JSON.stringify(data),
    });
    clearForm(form); cancel.hidden = true;
    showNotice(adminMessage, id ? 'Cambios guardados.' : 'Registro agregado.', 'success');
    await loadResources();
  } catch (error) {
    const firstValidationError = error.errors && Object.values(error.errors)[0]?.[0];
    showNotice(adminMessage, firstValidationError || error.message);
  }
}

profileForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(profileForm).entries());
  try {
    currentProfile = await apiFetch(`/perfiles/${currentProfile.id}`, { method: 'PUT', body: JSON.stringify(payload) });
    showNotice(adminMessage, 'Perfil actualizado.', 'success');
  } catch (error) { showNotice(adminMessage, error.message); }
});

photoForm.addEventListener('submit', async event => {
  event.preventDefault();
  const submit = photoForm.querySelector('[type="submit"]');
  submit.disabled = true;
  try {
    const updatedProfile = await apiFetch(`/perfiles/${currentProfile.id}/foto`, {
      method: 'POST',
      body: new FormData(photoForm),
    });
    currentProfile = updatedProfile;
    photoForm.reset();
    if (localPhotoPreviewUrl) URL.revokeObjectURL(localPhotoPreviewUrl);
    localPhotoPreviewUrl = null;
    showPhotoPreview(currentProfile.foto_url);
    showNotice(adminMessage, 'Fotografía actualizada.', 'success');
  } catch (error) {
    const firstValidationError = error.errors && Object.values(error.errors)[0]?.[0];
    showNotice(adminMessage, firstValidationError || error.message);
  } finally {
    submit.disabled = false;
  }
});

document.querySelector('#logout-button')?.addEventListener('click', async () => {
  try { await apiFetch('/logout', { method: 'POST' }); } catch { /* Borrar el token local incluso si ya expiró. */ }
  localStorage.removeItem(TOKEN_KEY);
  window.location.assign('/login.html');
});

async function startAdmin() {
  if (!localStorage.getItem(TOKEN_KEY)) { window.location.replace('/login.html'); return; }
  try {
    const user = await apiFetch('/me');
    currentProfile = user.perfil;
    if (!currentProfile) throw new Error('La cuenta no tiene un perfil asociado.');
    document.querySelector('#admin-name').textContent = currentProfile.nombre_completo || user.name;
    ['nombre_completo', 'titulo', 'biografia', 'formacion'].forEach(key => {
      profileForm.elements[key].value = currentProfile[key] || '';
    });
    showPhotoPreview(currentProfile.foto_url);
    photoForm.querySelector('[type="submit"]').disabled = false;
    await loadResources();
  } catch (error) {
    localStorage.removeItem(TOKEN_KEY);
    showNotice(adminMessage, error.message || 'Tu sesión terminó. Inicia sesión nuevamente.');
    window.setTimeout(() => window.location.replace('/login.html'), 1200);
  }
}

startAdmin();
