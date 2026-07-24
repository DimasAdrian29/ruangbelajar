(function() {
  const STORAGE_KEYS = {
    materi: "codeai_guru_materi",
    tugas: "codeai_guru_tugas",
    quiz: "codeai_guru_quiz"
  };
  const AUTH_TOKEN_KEY = "codebuddy_auth_token";

  const VALID_TYPES = new Set(Object.keys(STORAGE_KEYS));

  function getBackendOrigin() {
    const hostname = window.location.hostname || "localhost";
    const isLocalDevHost = hostname === "localhost" || hostname === "127.0.0.1";
    const frontendDevPorts = new Set(["5500", "5501", "8000", "8080", "5173"]);

    if (window.location.protocol === "file:" || (isLocalDevHost && frontendDevPorts.has(window.location.port))) {
      return `http://${hostname}:3000`;
    }

    return window.location.origin;
  }

  function getApiUrl(path) {
    if (window.CodeBuddyConfig?.getApiUrl) {
      return window.CodeBuddyConfig.getApiUrl(path);
    }

    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return `${getBackendOrigin()}${normalizedPath}`;
  }

  function readAuthToken() {
    try {
      return window.localStorage.getItem(AUTH_TOKEN_KEY) || "";
    } catch {
      return "";
    }
  }

  function getAuthHeaders() {
    if (window.CodeBuddyAuthClient?.getAuthHeaders) {
      return window.CodeBuddyAuthClient.getAuthHeaders();
    }

    const token = readAuthToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async function request(path, options = {}) {
    const apiUrl = getApiUrl(path);
    let response;

    try {
      response = await fetch(apiUrl, {
        method: options.method || "GET",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
          ...(options.headers || {})
        },
        body: options.body ? JSON.stringify(options.body) : undefined
      });
    } catch (error) {
      const networkError = new Error(
        `Tidak bisa terhubung ke server konten (${apiUrl}). Data lokal tetap dipakai.`
      );
      networkError.cause = error;
      networkError.apiUrl = apiUrl;
      networkError.isNetworkError = true;
      throw networkError;
    }

    const rawText = await response.text();
    let payload = {};

    try {
      payload = rawText ? JSON.parse(rawText) : {};
    } catch {
      payload = {};
    }

    if (!response.ok) {
      const error = new Error(payload.message || "Permintaan konten ke server gagal.");
      error.status = response.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  }

  function assertType(type) {
    const normalizedType = String(type || "").trim().toLowerCase();
    if (!VALID_TYPES.has(normalizedType)) {
      throw new Error("Tipe konten tidak valid.");
    }
    return normalizedType;
  }

  function readLocal(type) {
    const normalizedType = assertType(type);
    try {
      const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEYS[normalizedType]) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeLocal(type, items) {
    const normalizedType = assertType(type);
    const safeItems = Array.isArray(items) ? items : [];
    window.localStorage.setItem(STORAGE_KEYS[normalizedType], JSON.stringify(safeItems));
    window.dispatchEvent(new CustomEvent("codebuddy:content-sync", {
      detail: {
        type: normalizedType,
        key: STORAGE_KEYS[normalizedType],
        items: safeItems
      }
    }));
    return safeItems;
  }

  async function fetchItems(type) {
    const normalizedType = assertType(type);
    const payload = await request(`/api/content/${normalizedType}`);
    let serverItems = Array.isArray(payload.items) ? payload.items : [];

    if (normalizedType === "materi" && !serverItems.length) {
      const localItems = readLocal(normalizedType);
      if (localItems.length) return localItems;
    }

    if (normalizedType === "materi" && typeof window.CodeBuddyMergeMateriDefaults === "function") {
      serverItems = window.CodeBuddyMergeMateriDefaults(serverItems);
    }

    return writeLocal(normalizedType, serverItems);
  }

  async function fetchAll(types = Object.keys(STORAGE_KEYS)) {
    const entries = await Promise.all(types.map(async (type) => {
      const normalizedType = assertType(type);
      try {
        return [normalizedType, await fetchItems(normalizedType)];
      } catch {
        return [normalizedType, readLocal(normalizedType)];
      }
    }));

    return Object.fromEntries(entries);
  }

  async function saveItem(type, item) {
    const normalizedType = assertType(type);
    const safeItem = item && typeof item === "object" ? item : {};
    const itemId = String(safeItem.id || `${normalizedType}-${Date.now()}`).trim();
    const payload = await request(`/api/content/${normalizedType}/${encodeURIComponent(itemId)}`, {
      method: "PUT",
      body: { item: { ...safeItem, id: itemId } }
    });

    return payload.item || { ...safeItem, id: itemId };
  }

  async function deleteItem(type, id) {
    const normalizedType = assertType(type);
    await request(`/api/content/${normalizedType}/${encodeURIComponent(id)}`, {
      method: "DELETE"
    });
  }

  window.CodeBuddyContentClient = {
    fetchAll,
    fetchItems,
    getApiUrl,
    readLocal,
    request,
    saveItem,
    deleteItem,
    writeLocal
  };
})();
