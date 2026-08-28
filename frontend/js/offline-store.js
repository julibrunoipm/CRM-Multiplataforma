const DATABASE_NAME = 'crm-offline';
const DATABASE_VERSION = 1;
const CLIENT_STORE = 'clients';
const SYNC_STORE = 'syncQueue';

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.addEventListener('upgradeneeded', () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(CLIENT_STORE)) {
        database.createObjectStore(CLIENT_STORE, { keyPath: 'id' });
      }
      if (!database.objectStoreNames.contains(SYNC_STORE)) {
        database.createObjectStore(SYNC_STORE, {
          keyPath: 'queueId',
          autoIncrement: true,
        });
      }
    });

    request.addEventListener('success', () => resolve(request.result));
    request.addEventListener('error', () => reject(request.error));
  });
}

async function runTransaction(storeName, mode, operation) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, mode);
    const request = operation(transaction.objectStore(storeName));

    request.addEventListener('success', () => resolve(request.result));
    request.addEventListener('error', () => reject(request.error));
    transaction.addEventListener('complete', () => database.close());
  });
}

const crmStore = {
  getClients() {
    return runTransaction(CLIENT_STORE, 'readonly', (store) => store.getAll());
  },

  saveClient(client) {
    return runTransaction(CLIENT_STORE, 'readwrite', (store) => store.put(client));
  },

  async replaceClients(clients) {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(CLIENT_STORE, 'readwrite');
      const store = transaction.objectStore(CLIENT_STORE);
      store.clear();
      clients.forEach((client) => store.put(client));
      transaction.addEventListener('complete', () => {
        database.close();
        resolve();
      });
      transaction.addEventListener('error', () => reject(transaction.error));
    });
  },

  removeClient(id) {
    return runTransaction(CLIENT_STORE, 'readwrite', (store) => store.delete(id));
  },

  enqueue(change) {
    return runTransaction(SYNC_STORE, 'readwrite', (store) => store.add(change));
  },

  getPendingChanges() {
    return runTransaction(SYNC_STORE, 'readonly', (store) => store.getAll());
  },

  removePendingChange(queueId) {
    return runTransaction(SYNC_STORE, 'readwrite', (store) => store.delete(queueId));
  },
};
