(function() {
  const STORAGE_KEYS = {
    materi: "materi_siswa_progress",
    tugas: "tugas_siswa_submissions_by_user",
    quiz: "quiz_siswa_results"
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

    if (window.CodeBuddyContentClient?.getApiUrl) {
      return window.CodeBuddyContentClient.getApiUrl(path);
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
        `Tidak bisa terhubung ke server progress (${apiUrl}). Progress tetap disimpan lokal.`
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
      const error = new Error(payload.message || "Permintaan progress ke server gagal.");
      error.status = response.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  }

  function assertType(type) {
    const normalizedType = String(type || "").trim().toLowerCase();
    if (!VALID_TYPES.has(normalizedType)) {
      throw new Error("Tipe progress tidak valid.");
    }
    return normalizedType;
  }

  function readCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem("currentUser") || localStorage.getItem("loggedInUser") || "null");
    } catch {
      return null;
    }
  }

  function getStudentKey(user = readCurrentUser()) {
    return String(user?.username || user?.email || user?.id || "siswa-lokal").trim().toLowerCase();
  }

  function readLocal(type) {
    const normalizedType = assertType(type);
    try {
      const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEYS[normalizedType]) || "{}");
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }

  function writeLocal(type, progressMap) {
    const normalizedType = assertType(type);
    const safeMap = progressMap && typeof progressMap === "object" && !Array.isArray(progressMap) ? progressMap : {};
    window.localStorage.setItem(STORAGE_KEYS[normalizedType], JSON.stringify(safeMap));
    window.dispatchEvent(new CustomEvent("codebuddy:progress-sync", {
      detail: {
        type: normalizedType,
        key: STORAGE_KEYS[normalizedType],
        progress: safeMap
      }
    }));
    window.dispatchEvent(new CustomEvent("codebuddy:student-progress", {
      detail: {
        type: normalizedType,
        key: STORAGE_KEYS[normalizedType]
      }
    }));
    return safeMap;
  }

  function mergeProgressMaps(localMap, serverMap) {
    const merged = {
      ...(localMap && typeof localMap === "object" && !Array.isArray(localMap) ? localMap : {})
    };

    Object.entries(serverMap || {}).forEach(([studentKey, itemMap]) => {
      if (!itemMap || typeof itemMap !== "object" || Array.isArray(itemMap)) return;
      merged[studentKey] = {
        ...(merged[studentKey] || {}),
        ...itemMap
      };
    });

    return merged;
  }

  async function fetchProgress(type, options = {}) {
    const normalizedType = assertType(type);
    const studentKey = options.studentKey || (options.studentOnly ? getStudentKey() : "");
    const query = studentKey ? `?studentKey=${encodeURIComponent(studentKey)}` : "";
    const payload = await request(`/api/progress/${normalizedType}${query}`);
    const serverProgress = payload.progress && typeof payload.progress === "object" ? payload.progress : {};
    return writeLocal(normalizedType, mergeProgressMaps(readLocal(normalizedType), serverProgress));
  }

  async function fetchAll(types = Object.keys(STORAGE_KEYS), options = {}) {
    const entries = await Promise.all(types.map(async (type) => {
      const normalizedType = assertType(type);
      try {
        return [normalizedType, await fetchProgress(normalizedType, options)];
      } catch {
        return [normalizedType, readLocal(normalizedType)];
      }
    }));

    return Object.fromEntries(entries);
  }

  async function syncLocalStudentProgress(type, options = {}) {
    const normalizedType = assertType(type);
    const user = readCurrentUser();
    const studentKey = options.studentKey || getStudentKey(user);
    const progressMap = readLocal(normalizedType);
    const studentProgress = progressMap[studentKey] || {};

    const entries = Object.entries(studentProgress).filter(([, progress]) => progress && typeof progress === "object");
    await Promise.all(entries.map(([itemId, progress]) => saveProgress(normalizedType, itemId, progress, { studentKey, user })));
    return entries.length;
  }

  async function saveProgress(type, itemId, progress, options = {}) {
    const normalizedType = assertType(type);
    const user = options.user || readCurrentUser();
    const studentKey = options.studentKey || getStudentKey(user);
    const safeItemId = String(itemId || progress?.id || progress?.materiId || progress?.tugasId || progress?.quizId || "").trim();

    if (!safeItemId) {
      throw new Error("ID item progress wajib diisi.");
    }

    const localMap = readLocal(normalizedType);
    const progressForServer = {
      ...(progress && typeof progress === "object" ? progress : {})
    };
    delete progressForServer._syncStatus;
    delete progressForServer._syncError;

    localMap[studentKey] = {
      ...(localMap[studentKey] || {}),
      [safeItemId]: {
        ...progressForServer,
        _syncStatus: "pending"
      }
    };
    writeLocal(normalizedType, localMap);

    let payload;
    try {
      payload = await request(`/api/progress/${normalizedType}/${encodeURIComponent(studentKey)}/${encodeURIComponent(safeItemId)}`, {
        method: "PUT",
        body: {
          progress: progressForServer,
          student: {
            id: user?.id || "",
            username: user?.username || "",
            name: user?.name || "",
            jurusan: user?.jurusan || "",
            kelas: user?.kelas || ""
          }
        }
      });
    } catch (error) {
      const latestLocalMap = readLocal(normalizedType);
      latestLocalMap[studentKey] = {
        ...(latestLocalMap[studentKey] || {}),
        [safeItemId]: {
          ...progressForServer,
          _syncStatus: "pending",
          _syncError: error?.message || "Belum berhasil tersimpan ke database."
        }
      };
      writeLocal(normalizedType, latestLocalMap);
      throw error;
    }

    localMap[studentKey] = {
      ...(localMap[studentKey] || {}),
      [safeItemId]: payload.progress || progressForServer
    };
    writeLocal(normalizedType, localMap);
    return payload.progress || progressForServer;
  }

  window.CodeBuddyProgressClient = {
    fetchAll,
    fetchProgress,
    getStudentKey,
    readLocal,
    request,
    saveProgress,
    syncLocalStudentProgress,
    writeLocal
  };
})();
