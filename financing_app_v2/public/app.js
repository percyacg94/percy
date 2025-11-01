document.getElementById('year').textContent = new Date().getFullYear();

const form = document.getElementById('appForm');
const statusEl = document.getElementById('status');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  statusEl.textContent = 'Enviando…';

  const formData = new FormData(form);

  try {
    const res = await fetch('/apply', { method: 'POST', body: formData });
    const data = await res.json();
    if (data.ok) {
      statusEl.textContent = '¡Listo! Su solicitud fue enviada correctamente.';
      form.reset();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      statusEl.textContent = 'Hubo un problema enviando el formulario. Intente nuevamente.';
    }
  } catch (err) {
    statusEl.textContent = 'Error de red. Revise su conexión e intente de nuevo.';
  }
});
