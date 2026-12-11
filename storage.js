var CVStorage = (() => {
    const DB_NAME = 'cv_editor_db';
    const DB_VERSION = 1;
    const STORE_PROFILES = 'profiles';
    const STORE_META = 'meta';
    const SESSION_PROFILE_ID = '__session__';

    let dbPromise = null;

    function getIndexedDB() {
        return typeof indexedDB !== 'undefined' ? indexedDB : null;
    }

    function isAvailable() {
        return Boolean(getIndexedDB());
    }

    function resetConnection() {
        dbPromise = null;
    }

    function open() {
        const idb = getIndexedDB();
        if (!idb) return Promise.reject(new Error('IndexedDB indisponível neste navegador.'));
        if (dbPromise) return dbPromise;
        dbPromise = new Promise((resolve, reject) => {
            let request;
            try {
                request = idb.open(DB_NAME, DB_VERSION);
            } catch (error) {
                dbPromise = null;
                reject(error);
                return;
            }
            request.onupgradeneeded = event => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(STORE_PROFILES)) {
                    db.createObjectStore(STORE_PROFILES, { keyPath: 'id' });
                }
                if (!db.objectStoreNames.contains(STORE_META)) {
                    db.createObjectStore(STORE_META, { keyPath: 'key' });
                }
            };
            request.onsuccess = event => {
                const db = event.target.result;
                db.onversionchange = () => {
                    db.close();
                    dbPromise = null;
                };
                db.onclose = () => {
                    dbPromise = null;
                };
                resolve(db);
            };
            request.onerror = () => {
                dbPromise = null;
                reject(request.error || new Error('Não foi possível abrir o armazenamento local.'));
            };
            request.onblocked = () => {
                dbPromise = null;
                reject(new Error('O armazenamento local está bloqueado noutra aba.'));
            };
        });
        return dbPromise;
    }

    async function run(storeName, mode, operation) {
        const db = await open();
        return new Promise((resolve, reject) => {
            let tx;
            let result;
            try {
                tx = db.transaction(storeName, mode);
            } catch (error) {
                dbPromise = null;
                reject(error);
                return;
            }
            const store = tx.objectStore(storeName);
            const request = operation(store);
            request.onsuccess = () => { result = request.result; };
            request.onerror = () => reject(request.error || new Error('Falha na operação de armazenamento local.'));
            tx.oncomplete = () => resolve(result);
            tx.onerror = () => reject(tx.error || new Error('Falha na transação de armazenamento local.'));
            tx.onabort = () => reject(tx.error || new Error('Transação de armazenamento local cancelada.'));
        });
    }

    async function getMeta(key) {
        const record = await run(STORE_META, 'readonly', store => store.get(key));
        return record ? record.value : null;
    }

    async function setMeta(key, value) {
        await run(STORE_META, 'readwrite', store => store.put({ key, value }));
    }

    async function deleteMeta(key) {
        await run(STORE_META, 'readwrite', store => store.delete(key));
    }

    async function getProfile(id) {
        const record = await run(STORE_PROFILES, 'readonly', store => store.get(id));
        return record || null;
    }

    async function putProfile(profile) {
        if (!profile || typeof profile.id !== 'string' || !profile.id) {
            throw new Error('Identificador de perfil inválido.');
        }
        const record = {
            id: profile.id,
            name: String(profile.name || '').trim() || profile.id,
            updatedAt: Number(profile.updatedAt) || Date.now(),
            draft: profile.draft
        };
        await run(STORE_PROFILES, 'readwrite', store => store.put(record));
        return record;
    }

    async function deleteProfile(id) {
        await run(STORE_PROFILES, 'readwrite', store => store.delete(id));
    }

    async function listProfiles() {
        const records = await run(STORE_PROFILES, 'readonly', store => store.getAll());
        return (Array.isArray(records) ? records : [])
            .filter(item => item && item.id !== SESSION_PROFILE_ID)
            .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    }

    async function getSessionDraft() {
        const record = await getProfile(SESSION_PROFILE_ID);
        return record ? record.draft : null;
    }

    async function saveSessionDraft(draft) {
        await putProfile({
            id: SESSION_PROFILE_ID,
            name: SESSION_PROFILE_ID,
            updatedAt: Date.now(),
            draft
        });
    }

    async function deleteSessionDraft() {
        await deleteProfile(SESSION_PROFILE_ID);
    }

    async function clearAll() {
        const db = await open();
        await new Promise((resolve, reject) => {
            const tx = db.transaction([STORE_PROFILES, STORE_META], 'readwrite');
            tx.objectStore(STORE_PROFILES).clear();
            tx.objectStore(STORE_META).clear();
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error || new Error('Falha ao limpar o armazenamento local.'));
            tx.onabort = () => reject(tx.error || new Error('Limpeza cancelada.'));
        });
    }

    return {
        DB_NAME,
        DB_VERSION,
        SESSION_PROFILE_ID,
        isAvailable,
        resetConnection,
        open,
        getMeta,
        setMeta,
        deleteMeta,
        getProfile,
        putProfile,
        deleteProfile,
        listProfiles,
        getSessionDraft,
        saveSessionDraft,
        deleteSessionDraft,
        clearAll
    };
})();
