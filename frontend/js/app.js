const loginForm = document.querySelector('#login-form');
const statusMessage = document.querySelector('#status-message');
const connectionStatus = document.querySelector('#connection-status');

function updateConnectionStatus() {
  const isOnline = navigator.onLine;

  connectionStatus.textContent = isOnline ? 'Con conexión' : 'Modo sin conexión';
  connectionStatus.classList.toggle('connection-status--online', isOnline);
  connectionStatus.classList.toggle('connection-status--offline', !isOnline);
}

window.addEventListener('online', updateConnectionStatus);
window.addEventListener('offline', updateConnectionStatus);
updateConnectionStatus();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('./service-worker.js');
    } catch (error) {
      console.error('No se pudo activar el modo offline:', error);
    }
  });
}

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const formData = new FormData(loginForm);
  const email = formData.get('email').trim();

  statusMessage.textContent = `Datos de ${email} listos para validar.`;
  statusMessage.classList.add('status-message--success');
});
