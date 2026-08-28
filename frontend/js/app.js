const loginForm = document.querySelector('#login-form');
const loginView = document.querySelector('#login-view');
const dashboardView = document.querySelector('#dashboard-view');
const statusMessage = document.querySelector('#status-message');
const connectionStatus = document.querySelector('#connection-status');
const userName = document.querySelector('#user-name');
const userRole = document.querySelector('#user-role');
const logoutButton = document.querySelector('#logout-button');
const dashboardGrid = document.querySelector('.dashboard__grid');
const clientsSection = document.querySelector('#clients-section');
const openClientsButton = document.querySelector('#open-clients-button');
const closeClientsButton = document.querySelector('#close-clients-button');
const refreshClientsButton = document.querySelector('#refresh-clients-button');
const clientForm = document.querySelector('#client-form');
const clientMessage = document.querySelector('#client-message');
const clientList = document.querySelector('#client-list');
const clientSeller = document.querySelector('#client-seller');
let currentUser = null;

function showDashboard(user) {
  currentUser = user;
  userName.textContent = user.name;
  userRole.textContent = user.role;
  loginView.classList.add('hidden');
  dashboardView.classList.remove('hidden');
}

function showLogin() {
  currentUser = null;
  dashboardView.classList.add('hidden');
  loginView.classList.remove('hidden');
  loginForm.reset();
}

function renderClients(clients) {
  clientList.replaceChildren();

  if (clients.length === 0) {
    const emptyState = document.createElement('p');
    emptyState.className = 'empty-state';
    emptyState.textContent = 'No hay clientes registrados.';
    clientList.append(emptyState);
    return;
  }

  clients.forEach((client) => {
    const row = document.createElement('article');
    row.className = 'client-row';

    const name = document.createElement('p');
    name.className = 'client-row__name';
    name.textContent = client.name;

    const email = document.createElement('p');
    email.textContent = client.email || 'Sin correo';

    const phone = document.createElement('p');
    phone.textContent = client.phone || 'Sin teléfono';

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.dataset.clientId = client.id;
    removeButton.textContent = 'Eliminar';

    row.append(name, email, phone, removeButton);
    clientList.append(row);
  });
}

async function loadClients() {
  clientList.innerHTML = '<p class="empty-state">Cargando clientes...</p>';
  try {
    const response = await fetch('/api/clients');
    if (!response.ok) {
      throw new Error('No se pudo cargar la lista de clientes');
    }
    renderClients(await response.json());
  } catch (error) {
    clientList.innerHTML = `<p class="empty-state">${error.message}</p>`;
  }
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

openClientsButton.addEventListener('click', () => {
  dashboardGrid.classList.add('hidden');
  clientsSection.classList.remove('hidden');
  clientSeller.value = currentUser.id;
  loadClients();
});

closeClientsButton.addEventListener('click', () => {
  clientsSection.classList.add('hidden');
  dashboardGrid.classList.remove('hidden');
});

refreshClientsButton.addEventListener('click', loadClients);

clientForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const client = Object.fromEntries(new FormData(clientForm));

  try {
    const response = await fetch('/api/clients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(client),
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || 'No se pudo guardar el cliente');
    }

    clientForm.reset();
    clientSeller.value = currentUser.id;
    clientMessage.textContent = 'Cliente guardado correctamente.';
    clientMessage.className = 'status-message status-message--success';
    await loadClients();
  } catch (error) {
    clientMessage.textContent = error.message;
    clientMessage.className = 'status-message status-message--error';
  }
});

clientList.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-client-id]');
  if (!button) {
    return;
  }

  if (!window.confirm('¿Querés eliminar este cliente?')) {
    return;
  }

  const response = await fetch(`/api/clients/${encodeURIComponent(button.dataset.clientId)}`, {
    method: 'DELETE',
  });
  if (response.ok) {
    await loadClients();
  } else {
    clientMessage.textContent = 'No se pudo eliminar el cliente.';
    clientMessage.className = 'status-message status-message--error';
  }
});

const storedUser = sessionStorage.getItem('crmUser');
if (storedUser) {
  showDashboard(JSON.parse(storedUser));
}
