const startButton = document.querySelector('#start-button');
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

startButton.addEventListener('click', () => {
  statusMessage.textContent = 'Próximo paso: crear la pantalla de inicio de sesión.';
});
