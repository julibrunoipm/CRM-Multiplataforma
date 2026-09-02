// Estado y Datos del CRM
let currentUser = null;
let activeSync = null;

let clientsState = [];
let opportunitiesState = [];
let inventoryState = [];

// Elementos DOM
const loginView = document.querySelector('#login-view');
const appView = document.querySelector('#app-view');
const loginForm = document.querySelector('#login-form');
const serverUrlInput = document.querySelector('#server-url');
const userNameEl = document.querySelector('#user-name');
const userRoleEl = document.querySelector('#user-role');
const userAvatarEl = document.querySelector('#user-avatar-initial');
const connectionBadge = document.querySelector('#connection-badge');
const viewTitleEl = document.querySelector('#view-title');

// Modales
const clientModal = document.querySelector('#client-modal');
const opportunityModal = document.querySelector('#opportunity-modal');
const productModal = document.querySelector('#product-modal');

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  setupEventListeners();
  checkAuthSession();
  loadLocalState();
});

function apiUrl(path) {
  const serverUrl = localStorage.getItem('crmServerUrl') || '';
  return serverUrl ? `${serverUrl}${path}` : path;
}

// --------------------------------------------------------------------------
// Notificaciones Toast
// --------------------------------------------------------------------------
function showToast(message, type = 'info') {
  const container = document.querySelector('#toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// --------------------------------------------------------------------------
// Tema Oscuro / Claro
// --------------------------------------------------------------------------
function initTheme() {
  const savedTheme = localStorage.getItem('crm_theme') || 'dark';
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  }
}

document.querySelector('#btn-theme-toggle')?.addEventListener('click', () => {
  document.body.classList.toggle('light-theme');
  const isLight = document.body.classList.contains('light-theme');
  localStorage.setItem('crm_theme', isLight ? 'light' : 'dark');
});

// --------------------------------------------------------------------------
// Navegación Modular (Sidebar)
// --------------------------------------------------------------------------
function navigateToSection(targetSectionId) {
  document.querySelectorAll('.app-section').forEach(sec => sec.classList.add('hidden'));
  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));

  const targetSec = document.querySelector(`#${targetSectionId}`);
  if (targetSec) {
    targetSec.classList.remove('hidden');
  }

  const activeBtn = document.querySelector(`.nav-item[data-target="${targetSectionId}"]`);
  if (activeBtn) {
    activeBtn.classList.add('active');
    viewTitleEl.textContent = activeBtn.textContent.trim();
  }

  if (targetSectionId === 'dashboard-section') renderDashboard();
  if (targetSectionId === 'clients-section') renderClients();
  if (targetSectionId === 'pipeline-section') renderPipeline();
  if (targetSectionId === 'inventory-section') renderInventory();
  if (targetSectionId === 'metrics-section') renderMetrics();
}

// --------------------------------------------------------------------------
// Autenticación & Sesión
// --------------------------------------------------------------------------
function checkAuthSession() {
  const storedUser = localStorage.getItem('crmUser');
  if (storedUser) {
    loginSuccess(JSON.parse(storedUser));
  } else {
    showLogin();
  }
}

function showLogin() {
  currentUser = null;
  appView.classList.add('hidden');
  loginView.classList.remove('hidden');
  serverUrlInput.value = localStorage.getItem('crmServerUrl') || '';
}

function loginSuccess(user) {
  currentUser = user;
  userNameEl.textContent = user.name || user.email;
  userRoleEl.textContent = user.role || 'Usuario';
  userAvatarEl.textContent = (user.name || user.email || 'U').charAt(0).toUpperCase();

  loginView.classList.add('hidden');
  appView.classList.remove('hidden');
  
  loadInitialData();
  navigateToSection('dashboard-section');
}

// --------------------------------------------------------------------------
// Carga y Persistencia de Datos
// --------------------------------------------------------------------------
function loadLocalState() {
  const opps = localStorage.getItem('crm_opportunities');
  const inv = localStorage.getItem('crm_inventory');
  opportunitiesState = opps ? JSON.parse(opps) : [];
  inventoryState = inv ? JSON.parse(inv) : [];
}

function saveLocalState() {
  localStorage.setItem('crm_opportunities', JSON.stringify(opportunitiesState));
  localStorage.setItem('crm_inventory', JSON.stringify(inventoryState));
}

async function loadInitialData() {
  try {
    if (navigator.onLine) {
      const response = await fetch(apiUrl('/api/clients'));
      if (response.ok) {
        const remoteClients = await response.json();
        clientsState = remoteClients;
        await crmStore.replaceClients(remoteClients);
      }
    } else {
      clientsState = await crmStore.getClients();
    }
  } catch (err) {
    clientsState = await crmStore.getClients();
  }
  renderDashboard();
}

// --------------------------------------------------------------------------
// Módulo: Dashboard & KPIs
// --------------------------------------------------------------------------
function renderDashboard() {
  const wonOpps = opportunitiesState.filter(o => o.stage === 'won');
  const negOpps = opportunitiesState.filter(o => o.stage === 'negotiation');
  
  const totalRevenue = wonOpps.reduce((sum, o) => sum + (parseFloat(o.value) || 0), 0);
  const totalInPipeline = negOpps.reduce((sum, o) => sum + (parseFloat(o.value) || 0), 0);
  
  const closedCount = opportunitiesState.filter(o => o.stage === 'won' || o.stage === 'lost').length;
  const conversionRate = closedCount > 0 ? Math.round((wonOpps.length / closedCount) * 100) : 0;

  document.querySelector('#kpi-revenue').textContent = `$${totalRevenue.toLocaleString('es-AR')}`;
  document.querySelector('#kpi-clients').textContent = clientsState.length;
  document.querySelector('#kpi-pipeline').textContent = `$${totalInPipeline.toLocaleString('es-AR')}`;
  document.querySelector('#kpi-conversion').textContent = `${conversionRate}%`;

  // Resumen
  const summaryEl = document.querySelector('#dashboard-summary-content');
  if (opportunitiesState.length === 0) {
    summaryEl.innerHTML = `
      <div style="padding: 2rem; text-align: center; color: var(--text-muted);">
        <p>No hay datos registrados aún. Hacé clic en <strong>✨ Cargar Datos Demo</strong> para explorar el sistema.</p>
      </div>`;
  } else {
    summaryEl.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
        <div style="padding: 1rem; background: var(--bg-subtle); border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
          <strong style="color: var(--info);">📞 Contactos</strong>
          <p style="font-size: 1.25rem; font-weight: 700; margin-top: 0.25rem;">${opportunitiesState.filter(o => o.stage === 'contact').length} activos</p>
        </div>
        <div style="padding: 1rem; background: var(--bg-subtle); border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
          <strong style="color: var(--warning);">💬 Negociaciones</strong>
          <p style="font-size: 1.25rem; font-weight: 700; margin-top: 0.25rem;">${negOpps.length} en curso</p>
        </div>
        <div style="padding: 1rem; background: var(--bg-subtle); border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
          <strong style="color: var(--success);">🏆 Cierres Exitosos</strong>
          <p style="font-size: 1.25rem; font-weight: 700; margin-top: 0.25rem;">${wonOpps.length} ventas</p>
        </div>
      </div>
    `;
  }
}

// --------------------------------------------------------------------------
// Módulo: Clientes
// --------------------------------------------------------------------------
function renderClients(filterText = '') {
  const tbody = document.querySelector('#clients-table-body');
  tbody.innerHTML = '';

  const filtered = clientsState.filter(c => {
    const text = `${c.id} ${c.name} ${c.email || ''} ${c.phone || ''}`.toLowerCase();
    return text.includes(filterText.toLowerCase());
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 2rem; color: var(--text-muted);">No se encontraron clientes.</td></tr>`;
    return;
  }

  filtered.forEach(client => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span style="font-family: monospace; font-weight: 600; color: var(--primary-500);">${client.id}</span></td>
      <td><strong>${client.name}</strong><br><small style="color: var(--text-muted);">${client.needs || 'Sin notas'}</small></td>
      <td>${client.email || '—'}<br><small style="color: var(--text-muted);">${client.phone || ''}</small></td>
      <td><span class="user-role-badge">${client.assignedSellerId || 'General'}</span></td>
      <td>
        <button class="btn btn-danger btn-sm" onclick="deleteClient('${client.id}')">Eliminar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function deleteClient(id) {
  if (!confirm(`¿Estás seguro de eliminar el cliente ${id}?`)) return;

  try {
    if (navigator.onLine) {
      await fetch(apiUrl(`/api/clients/${encodeURIComponent(id)}`), { method: 'DELETE' });
    } else {
      await crmStore.enqueue({ method: 'DELETE', url: `/api/clients/${encodeURIComponent(id)}` });
    }
    await crmStore.removeClient(id);
    clientsState = clientsState.filter(c => c.id !== id);
    renderClients();
    renderDashboard();
    showToast('Cliente eliminado correctamente', 'success');
  } catch (err) {
    showToast('Error al eliminar cliente', 'error');
  }
}

// --------------------------------------------------------------------------
// Módulo: Pipeline Kanban
// --------------------------------------------------------------------------
function renderPipeline() {
  const stages = ['contact', 'negotiation', 'won', 'lost'];
  
  stages.forEach(stage => {
    const container = document.querySelector(`#kanban-${stage}`);
    const badge = document.querySelector(`#count-${stage}`);
    container.innerHTML = '';
    
    const oppsInStage = opportunitiesState.filter(o => o.stage === stage);
    badge.textContent = oppsInStage.length;

    if (oppsInStage.length === 0) {
      container.innerHTML = `<div style="text-align: center; color: var(--text-subtle); padding: 1.5rem; font-size: 0.85rem;">Vacío</div>`;
      return;
    }

    oppsInStage.forEach(opp => {
      const card = document.createElement('div');
      card.className = 'opportunity-card';
      card.innerHTML = `
        <div class="opportunity-title">${opp.title}</div>
        <div style="font-size: 0.8rem; color: var(--text-muted);">Cliente: <strong>${opp.clientName || opp.clientId}</strong></div>
        <div class="opportunity-meta">
          <span class="opportunity-value">$${parseFloat(opp.value || 0).toLocaleString('es-AR')}</span>
          <span>${opp.seller || 'Demo'}</span>
        </div>
        <div class="opportunity-actions">
          ${stage !== 'contact' ? `<button class="btn btn-secondary btn-sm" onclick="moveOpportunity('${opp.id}', -1)" title="Retroceder">◀</button>` : ''}
          ${stage !== 'lost' && stage !== 'won' ? `<button class="btn btn-primary btn-sm" onclick="moveOpportunity('${opp.id}', 1)" title="Avanzar">▶</button>` : ''}
          <button class="btn btn-danger btn-sm" onclick="deleteOpportunity('${opp.id}')" title="Eliminar">✕</button>
        </div>
      `;
      container.appendChild(card);
    });
  });
}

function moveOpportunity(oppId, direction) {
  const order = ['contact', 'negotiation', 'won', 'lost'];
  const opp = opportunitiesState.find(o => o.id === oppId);
  if (!opp) return;

  const currentIndex = order.indexOf(opp.stage);
  const nextIndex = currentIndex + direction;

  if (nextIndex >= 0 && nextIndex < order.length) {
    opp.stage = order[nextIndex];
    saveLocalState();
    renderPipeline();
    renderDashboard();
    showToast(`Oportunidad movida a ${opp.stage.toUpperCase()}`, 'info');
  }
}

function deleteOpportunity(oppId) {
  opportunitiesState = opportunitiesState.filter(o => o.id !== oppId);
  saveLocalState();
  renderPipeline();
  renderDashboard();
  showToast('Oportunidad eliminada', 'info');
}

// --------------------------------------------------------------------------
// Módulo: Inventario
// --------------------------------------------------------------------------
function renderInventory() {
  const tbody = document.querySelector('#inventory-table-body');
  tbody.innerHTML = '';

  if (inventoryState.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem; color: var(--text-muted);">No hay productos registrados en el inventario.</td></tr>`;
    return;
  }

  inventoryState.forEach(prod => {
    const isLowStock = prod.stock <= 5;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span style="font-family: monospace; font-weight: 600; color: var(--primary-500);">${prod.code}</span></td>
      <td><strong>${prod.name}</strong></td>
      <td>General</td>
      <td>$${parseFloat(prod.price).toLocaleString('es-AR')}</td>
      <td><strong>${prod.stock}</strong> u.</td>
      <td>
        <span class="user-role-badge" style="background: ${isLowStock ? 'var(--danger-bg)' : 'var(--success-bg)'}; color: ${isLowStock ? 'var(--danger)' : 'var(--success)'};">
          ${isLowStock ? '⚠️ Bajo Stock' : '✅ Disponible'}
        </span>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// --------------------------------------------------------------------------
// Módulo: Métricas
// --------------------------------------------------------------------------
function renderMetrics() {
  const container = document.querySelector('#metrics-content');
  const wonOpps = opportunitiesState.filter(o => o.stage === 'won');
  
  const sellerTotals = {};
  wonOpps.forEach(o => {
    const s = o.seller || 'General';
    sellerTotals[s] = (sellerTotals[s] || 0) + (parseFloat(o.value) || 0);
  });

  const sellers = Object.keys(sellerTotals);

  if (sellers.length === 0) {
    container.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 2rem;">No hay suficientes ventas cerradas para generar el ranking.</p>`;
    return;
  }

  let html = `<div style="display: flex; flex-direction: column; gap: 1rem;">`;
  sellers.forEach(seller => {
    const amount = sellerTotals[seller];
    html += `
      <div style="padding: 1rem; background: var(--bg-subtle); border-radius: var(--radius-md); border: 1px solid var(--border-color);">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <strong>👤 ${seller}</strong>
          <span style="font-weight: 700; color: var(--success);">$${amount.toLocaleString('es-AR')}</span>
        </div>
        <div style="height: 8px; background: var(--bg-card); border-radius: 4px; overflow: hidden;">
          <div style="height: 100%; width: 100%; background: linear-gradient(90deg, var(--primary-500), var(--success));"></div>
        </div>
      </div>
    `;
  });
  html += `</div>`;
  container.innerHTML = html;
}

// --------------------------------------------------------------------------
// Modales y Formularios
// --------------------------------------------------------------------------
function closeModals() {
  document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.add('hidden'));
}

// Configurar Event Listeners
function setupEventListeners() {
  // Navegación Sidebar
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      navigateToSection(btn.dataset.target);
    });
  });

  // Acceso Rápido Login
  document.querySelectorAll('.demo-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelector('#email').value = chip.dataset.email;
      document.querySelector('#password').value = chip.dataset.pass;
    });
  });

  // Submit Login
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.querySelector('#email').value.trim();
    const password = document.querySelector('#password').value;
    const serverUrl = serverUrlInput.value.trim().replace(/\/$/, '');
    localStorage.setItem('crmServerUrl', serverUrl);

    try {
      const response = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Credenciales inválidas');
      
      localStorage.setItem('crmUser', JSON.stringify(result.user));
      loginSuccess(result.user);
      showToast(`¡Bienvenido de nuevo, ${result.user.name}!`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Logout
  document.querySelector('#logout-button')?.addEventListener('click', () => {
    localStorage.removeItem('crmUser');
    showLogin();
    showToast('Sesión cerrada con éxito', 'info');
  });

  // Búsqueda en vivo de clientes
  document.querySelector('#client-search-input')?.addEventListener('input', (e) => {
    renderClients(e.target.value);
  });

  // Modal Nuevo Cliente
  document.querySelector('#btn-open-client-modal')?.addEventListener('click', () => {
    document.querySelector('#client-modal-form').reset();
    document.querySelector('#modal-client-id').value = `CLI-${Math.floor(100 + Math.random() * 900)}`;
    clientModal.classList.remove('hidden');
  });

  document.querySelector('#btn-autogen-id')?.addEventListener('click', () => {
    document.querySelector('#modal-client-id').value = `CLI-${Math.floor(100 + Math.random() * 900)}`;
  });

  document.querySelector('#client-modal-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const client = Object.fromEntries(new FormData(e.target));
    client.assignedSellerId = currentUser ? currentUser.id : 'vendedor-1';

    try {
      if (navigator.onLine) {
        const res = await fetch(apiUrl('/api/clients'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(client),
        });
        const saved = await res.json();
        if (!res.ok) throw new Error(saved.error || 'Error al guardar');
        await crmStore.saveClient(saved);
        clientsState.push(saved);
      } else {
        await crmStore.saveClient({ ...client, active: true });
        await crmStore.enqueue({ method: 'POST', url: '/api/clients', body: client });
        clientsState.push(client);
      }

      closeModals();
      renderClients();
      renderDashboard();
      showToast('Cliente creado exitosamente', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Modal Nueva Oportunidad
  document.querySelector('#btn-open-opportunity-modal')?.addEventListener('click', () => {
    const select = document.querySelector('#opp-client');
    select.innerHTML = '';
    if (clientsState.length === 0) {
      select.innerHTML = `<option value="">Primero debes registrar un cliente</option>`;
    } else {
      clientsState.forEach(c => {
        select.innerHTML += `<option value="${c.id}">${c.name} (${c.id})</option>`;
      });
    }
    opportunityModal.classList.remove('hidden');
  });

  document.querySelector('#opportunity-modal-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const clientId = fd.get('clientId');
    const client = clientsState.find(c => c.id === clientId);

    const newOpp = {
      id: `OPP-${Date.now()}`,
      title: fd.get('title'),
      clientId: clientId,
      clientName: client ? client.name : clientId,
      value: parseFloat(fd.get('value')) || 0,
      stage: fd.get('stage') || 'contact',
      seller: currentUser ? currentUser.name : 'Vendedor Demo',
    };

    opportunitiesState.push(newOpp);
    saveLocalState();
    closeModals();
    renderPipeline();
    renderDashboard();
    showToast('Oportunidad agregada al pipeline', 'success');
  });

  // Modal Nuevo Producto
  document.querySelector('#btn-open-product-modal')?.addEventListener('click', () => {
    productModal.classList.remove('hidden');
  });

  document.querySelector('#product-modal-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const newProd = {
      code: fd.get('code'),
      name: fd.get('name'),
      price: parseFloat(fd.get('price')) || 0,
      stock: parseInt(fd.get('stock')) || 0,
    };

    inventoryState.push(newProd);
    saveLocalState();
    closeModals();
    renderInventory();
    showToast('Producto guardado en inventario', 'success');
  });

  // Botón Cargar Datos Demo
  document.querySelector('#btn-load-demo-data')?.addEventListener('click', () => {
    loadDemoData();
  });
}

// --------------------------------------------------------------------------
// Carga de Datos Demo
// --------------------------------------------------------------------------
function loadDemoData() {
  const demoClients = [
    { id: 'CLI-101', name: 'Acme Corporation', email: 'compras@acme.com', phone: '+54 11 4567-8901', needs: 'Renovación de servidores y licencias cloud', assignedSellerId: 'vendedor-1' },
    { id: 'CLI-102', name: 'Globex Logistics', email: 'it@globex.com', phone: '+54 11 9876-5432', needs: 'Implementación de sistema de seguimiento', assignedSellerId: 'vendedor-1' },
    { id: 'CLI-103', name: 'Initech Software', email: 'admin@initech.io', phone: '+54 11 2233-4455', needs: 'Capacitación comercial para 15 puestos', assignedSellerId: 'manager-1' }
  ];

  const demoOpps = [
    { id: 'OPP-1', title: 'Consultoría ERP Cloud', clientId: 'CLI-101', clientName: 'Acme Corporation', value: 120000, stage: 'negotiation', seller: 'Vendedor Demo' },
    { id: 'OPP-2', title: 'Suscripción Anual CRM Enterprise', clientId: 'CLI-102', clientName: 'Globex Logistics', value: 85000, stage: 'won', seller: 'Vendedor Demo' },
    { id: 'OPP-3', title: 'Módulo de Facturación Automática', clientId: 'CLI-103', clientName: 'Initech Software', value: 45000, stage: 'contact', seller: 'Gerente Demo' }
  ];

  const demoInventory = [
    { code: 'PROD-01', name: 'Licencia Anual CRM Pro', price: 45000, stock: 99 },
    { code: 'PROD-02', name: 'Pack Capacitación 10hs', price: 15000, stock: 12 },
    { code: 'PROD-03', name: 'Servidor Local On-Premise', price: 180000, stock: 3 }
  ];

  clientsState = demoClients;
  opportunitiesState = demoOpps;
  inventoryState = demoInventory;

  demoClients.forEach(c => crmStore.saveClient(c));
  saveLocalState();

  renderDashboard();
  renderClients();
  renderPipeline();
  renderInventory();
  renderMetrics();

  showToast('¡Datos demo cargados con éxito!', 'success');
}
