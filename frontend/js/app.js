const loginForm = document.querySelector('#login-form');
const loginView = document.querySelector('#login-view');
const dashboardView = document.querySelector('#dashboard-view');
const statusMessage = document.querySelector('#status-message');
const connectionStatus = document.querySelector('#connection-status');
const userName = document.querySelector('#user-name');
const userRole = document.querySelector('#user-role');
const logoutButton = document.querySelector('#logout-button');

function showDashboard(user) {
  userName.textContent = user.name;
  userRole.textContent = user.role;
  loginView.classList.add('hidden');
  dashboardView.classList.remove('hidden');
}

function showLogin() {
  dashboardView.classList.add('hidden');
  loginView.classList.remove('hidden');
  loginForm.reset();
}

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

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = new FormData(loginForm);
  const email = formData.get('email').trim();
  const password = formData.get('password');
  statusMessage.textContent = 'Validando credenciales...';
  statusMessage.className = 'status-message';

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'No se pudo iniciar sesión');
    }

    sessionStorage.setItem('crmUser', JSON.stringify(result.user));
    statusMessage.textContent = '';
    showDashboard(result.user);
  } catch (error) {
    statusMessage.textContent = error.message;
    statusMessage.className = 'status-message status-message--error';
  }
});

logoutButton.addEventListener('click', () => {
  sessionStorage.removeItem('crmUser');
  showLogin();
});

const storedUser = sessionStorage.getItem('crmUser');
if (storedUser) {
  showDashboard(JSON.parse(storedUser));
}
