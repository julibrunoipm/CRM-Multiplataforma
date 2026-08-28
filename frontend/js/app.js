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
const serverUrlInput = document.querySelector('#server-url');
let currentUser = null;
let activeSync = null;

function apiUrl(path) {
  const serverUrl = localStorage.getItem('crmServerUrl') || '';
  return serverUrl ? `${serverUrl}${path}` : path;
}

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
  serverUrlInput.value = localStorage.getItem('crmServerUrl') || '';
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
    if (navigator.onLine) {
      await syncPendingChanges();
      const response = await fetch(apiUrl('/api/clients'));
      if (!response.ok) {
        throw new Error('No se pudo cargar la lista de clientes');
      }
      await crmStore.replaceClients(await response.json());
    }

    renderClients(await crmStore.getClients());
  } catch (error) {
    const message = document.createElement('p');
    message.className = 'empty-state';
    message.textContent = error.message;
    clientList.replaceChildren(message);
  }
}

async function performSync() {
  const changes = await crmStore.getPendingChanges();
  for (const change of changes) {
    try {
      const response = await fetch(apiUrl(change.url), {
        method: change.method,
        headers: { 'Content-Type': 'application/json' },
        body: change.body ? JSON.stringify(change.body) : undefined,
      });
      const duplicateCreate = change.method === 'POST' && response.status === 409;
      const missingDelete = change.method === 'DELETE' && response.status === 404;

      if (!response.ok && !duplicateCreate && !missingDelete) {
        break;
      }
      await crmStore.removePendingChange(change.queueId);
    } catch {
      break;
    }
  }
}

function syncPendingChanges() {
  if (!navigator.onLine) {
    return Promise.resolve();
  }

  if (!activeSync) {
    activeSync = performSync().finally(() => {
      activeSync = null;
    });
  }
  return activeSync;
}

function updateConnectionStatus() {
  const isOnline = navigator.onLine;

  connectionStatus.textContent = isOnline ? 'Con conexión' : 'Modo sin conexión';
  connectionStatus.classList.toggle('connection-status--online', isOnline);
  connectionStatus.classList.toggle('connection-status--offline', !isOnline);

  if (isOnline) {
    syncPendingChanges();
  }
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
  const serverUrl = formData.get('serverUrl').trim().replace(/\/$/, '');
  localStorage.setItem('crmServerUrl', serverUrl);
  statusMessage.textContent = 'Validando credenciales...';
  statusMessage.className = 'status-message';

  try {
    const response = await fetch(apiUrl('/api/auth/login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'No se pudo iniciar sesión');
    }

    localStorage.setItem('crmUser', JSON.stringify(result.user));
    statusMessage.textContent = '';
    showDashboard(result.user);
  } catch (error) {
    statusMessage.textContent = error.message;
    statusMessage.className = 'status-message status-message--error';
  }
});

logoutButton.addEventListener('click', () => {
  localStorage.removeItem('crmUser');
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
    if (navigator.onLine) {
      const response = await fetch(apiUrl('/api/clients'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(client),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'No se pudo guardar el cliente');
      }
      await crmStore.saveClient(result);
    } else {
      await crmStore.saveClient({ ...client, active: true });
      await crmStore.enqueue({ method: 'POST', url: '/api/clients', body: client });
    }

    clientForm.reset();
    clientSeller.value = currentUser.id;
    clientMessage.textContent = navigator.onLine
      ? 'Cliente guardado correctamente.'
      : 'Cliente guardado localmente. Se sincronizará al recuperar conexión.';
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

  const id = button.dataset.clientId;
  try {
    if (navigator.onLine) {
      const response = await fetch(apiUrl(`/api/clients/${encodeURIComponent(id)}`), {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('No se pudo eliminar el cliente.');
      }
    } else {
      await crmStore.enqueue({
        method: 'DELETE',
        url: `/api/clients/${encodeURIComponent(id)}`,
      });
    }

    await crmStore.removeClient(id);
    renderClients(await crmStore.getClients());
  } catch (error) {
    clientMessage.textContent = error.message;
    clientMessage.className = 'status-message status-message--error';
  }
});

const storedUser = localStorage.getItem('crmUser');
serverUrlInput.value = localStorage.getItem('crmServerUrl') || '';
if (storedUser) {
  showDashboard(JSON.parse(storedUser));
}
