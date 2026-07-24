(function() {
  const CLASS_GROUPS = {
    X: ["X.A", "X.B", "X.C"],
    XI: ["XI.A", "XI.B", "XI.C"],
    XII: ["XII.A", "XII.B", "XII.C"]
  };
  const GURU_CLASS_LIST = Object.values(CLASS_GROUPS).flat();
  const GURU_ALL_CLASSES = GURU_CLASS_LIST.join(", ");
  const AUTH_TOKEN_KEY = "codebuddy_auth_token";

  function normalizeRole(role) {
    return String(role || "").trim().toLowerCase();
  }

  function normalizeUsername(username) {
    return String(username || "").trim().toLowerCase();
  }

  function parseKelasHandled(kelas) {
    const values = String(kelas || "")
      .split(",")
      .map(item => item.trim().toUpperCase())
      .filter(Boolean)
      .flatMap(item => CLASS_GROUPS[item] || [item]);

    return Array.from(new Set(values));
  }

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
      return localStorage.getItem(AUTH_TOKEN_KEY) || "";
    } catch {
      return "";
    }
  }

  function storeAuthToken(token) {
    try {
      const safeToken = String(token || "").trim();
      if (safeToken) {
        localStorage.setItem(AUTH_TOKEN_KEY, safeToken);
      } else {
        localStorage.removeItem(AUTH_TOKEN_KEY);
      }
    } catch {
      // Abaikan jika browser menolak localStorage.
    }
  }

  function getAuthHeaders() {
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
        `Tidak bisa terhubung ke server (${apiUrl}). Pastikan backend aktif dan alamat API/CORS sudah sesuai konfigurasi hosting.`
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
      const error = new Error(payload.message || "Permintaan ke server gagal.");
      error.status = response.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  }

  function readLocalUsers() {
    try {
      const users = JSON.parse(localStorage.getItem("users") || "[]");
      return Array.isArray(users) ? users : [];
    } catch {
      return [];
    }
  }

  function writeLocalUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
  }

  function mergeUserToLocalUsers(user) {
    const nextUser = { ...user };
    const users = readLocalUsers();
    const userIndex = users.findIndex((item) => {
      return (
        (item.username && nextUser.username && item.username === nextUser.username) ||
        (item.email && nextUser.email && item.email === nextUser.email)
      );
    });

    if (userIndex >= 0) {
      users[userIndex] = {
        ...users[userIndex],
        ...nextUser
      };
    } else {
      users.push(nextUser);
    }

    writeLocalUsers(users);
    return nextUser;
  }

  function mergeUsersToLocalUsers(nextUsers) {
    const users = readLocalUsers();
    const mergedUsers = [...users];

    (Array.isArray(nextUsers) ? nextUsers : []).forEach((user) => {
      const nextUser = { ...user };
      const userIndex = mergedUsers.findIndex((item) => {
        return (
          (item.username && nextUser.username && item.username === nextUser.username) ||
          (item.email && nextUser.email && item.email === nextUser.email)
        );
      });

      if (userIndex >= 0) {
        mergedUsers[userIndex] = {
          ...mergedUsers[userIndex],
          ...nextUser
        };
      } else {
        mergedUsers.push(nextUser);
      }
    });

    writeLocalUsers(mergedUsers);
    return mergedUsers;
  }

  async function fetchUsers() {
    const payload = await request("/api/auth/users");
    return mergeUsersToLocalUsers(payload.users || []);
  }

  async function fetchSession() {
    const payload = await request("/api/auth/me");
    if (payload.user) {
      mergeUserToLocalUsers(payload.user);
    }
    return payload.user || null;
  }

  function storeSession(user, token = "") {
    storeAuthToken(token || user?.token || "");
    localStorage.setItem("loggedInUser", JSON.stringify(user));
    localStorage.setItem("currentUser", JSON.stringify(user));
  }

  function clearSession() {
    storeAuthToken("");
    localStorage.removeItem("loggedInUser");
    localStorage.removeItem("currentUser");
  }

  function buildLocalUser({ name, username, password, jurusan, kelas, role }) {
    const normalizedRole = normalizeRole(role);
    const normalizedKelas = normalizedRole === "guru"
      ? GURU_ALL_CLASSES
      : String(kelas || "").trim().toUpperCase();

    return {
      id: `local-${Date.now()}`,
      name: String(name || "").trim(),
      username: normalizeUsername(username),
      email: "",
      password,
      role: normalizedRole,
      jurusan: String(jurusan || "").trim().toUpperCase(),
      kelas: normalizedKelas,
      kelasHandled: normalizedRole === "guru" ? parseKelasHandled(normalizedKelas) : [],
      isDemo: false,
      isLocalOnly: true
    };
  }

  function fallbackLocalRegister({ name, username, password, jurusan, kelas, role }) {
    const normalizedUsername = normalizeUsername(username);
    const normalizedRole = normalizeRole(role);
    const users = readLocalUsers();

    const hasConflict = users.some(item =>
      String(item.username || "").trim().toLowerCase() === normalizedUsername
    );

    if (hasConflict) {
      const conflictError = new Error("Username sudah terdaftar. Silakan gunakan username lain.");
      conflictError.status = 409;
      throw conflictError;
    }

    const nextUser = buildLocalUser({ name, username, password, jurusan, kelas, role: normalizedRole });
    users.push(nextUser);
    writeLocalUsers(users);
    return nextUser;
  }

  function fallbackLocalLogin({ username, password, role }) {
    const normalizedUsername = normalizeUsername(username);
    const users = readLocalUsers();

    return users.find((item) => {
      return (
        String(item.username || "").trim().toLowerCase() === normalizedUsername &&
        item.password === password &&
        item.role === role
      );
    }) || null;
  }

  function normalizeText(value) {
    return String(value || "").trim().replace(/\s+/g, " ").toLowerCase();
  }

  function fallbackLocalResetPassword({ username, role, name, jurusan, kelas, newPassword }) {
    const normalizedUsername = normalizeUsername(username);
    const normalizedRole = normalizeRole(role);
    const normalizedName = normalizeText(name);
    const normalizedJurusan = String(jurusan || "").trim().toUpperCase();
    const normalizedKelas = String(kelas || "").trim().toUpperCase();
    const users = readLocalUsers();

    const userIndex = users.findIndex((item) => {
      const isBaseMatch = (
        String(item.username || "").trim().toLowerCase() === normalizedUsername &&
        item.role === normalizedRole &&
        normalizeText(item.name) === normalizedName &&
        String(item.jurusan || "").trim().toUpperCase() === normalizedJurusan
      );

      if (!isBaseMatch) return false;
      return normalizedRole === "guru" || String(item.kelas || "").trim().toUpperCase() === normalizedKelas;
    });

    if (userIndex < 0 || !users[userIndex]?.password) {
      const error = new Error("Data akun tidak cocok atau akun ini tidak punya password lokal di browser ini.");
      error.status = 404;
      throw error;
    }

    users[userIndex] = {
      ...users[userIndex],
      password: newPassword
    };
    writeLocalUsers(users);
    return users[userIndex];
  }

  window.CodeBuddyAuthClient = {
    getApiUrl,
    getAuthHeaders,
    readAuthToken,
    storeAuthToken,
    fetchSession,
    fetchUsers,
    request,
    mergeUserToLocalUsers,
    mergeUsersToLocalUsers,
    storeSession,
    clearSession,
    fallbackLocalLogin,
    fallbackLocalResetPassword,
    fallbackLocalRegister
  };
})();
