const loginForm = document.querySelector('#login-form');
const loginMessage = document.querySelector('#login-message');

loginForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const button = loginForm.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = 'Ingresando…';
  loginMessage.hidden = true;
  const form = new FormData(loginForm);
  try {
    const result = await apiFetch('/login', {
      method: 'POST', auth: false,
      body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
    });
    localStorage.setItem(TOKEN_KEY, result.token);
    window.location.assign('/admin.html');
  } catch (error) {
    showNotice(loginMessage, error.message || 'No se pudo iniciar sesión.');
  } finally {
    button.disabled = false;
    button.textContent = 'Entrar';
  }
});
