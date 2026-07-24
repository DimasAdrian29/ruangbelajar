(function() {
  const MANUAL_API_BASE_URL = "";
  const DEV_BACKEND_PORT = "3000";
  const FRONTEND_DEV_PORTS = new Set(["5500", "5501", "8000", "8080", "5173"]);

  function trimTrailingSlash(value) {
    return String(value || "").trim().replace(/\/+$/, "");
  }

  function readMetaApiBaseUrl() {
    const meta = document.querySelector('meta[name="codebuddy-api-base-url"]');
    return meta?.content || "";
  }

  function readStoredApiBaseUrl() {
    try {
      return window.localStorage.getItem("codebuddy_api_base_url") || "";
    } catch {
      return "";
    }
  }

  function getExplicitApiBaseUrl() {
    return trimTrailingSlash(
      MANUAL_API_BASE_URL ||
      window.CodeBuddyConfig?.apiBaseUrl ||
      window.CODEBUDDY_API_BASE_URL ||
      readMetaApiBaseUrl() ||
      readStoredApiBaseUrl()
    );
  }

  function getDefaultApiBaseUrl() {
    const hostname = window.location.hostname || "localhost";
    const isLocalDevHost = hostname === "localhost" || hostname === "127.0.0.1";
    const isFrontendDevServer = isLocalDevHost && FRONTEND_DEV_PORTS.has(window.location.port);

    if (window.location.protocol === "file:" || isFrontendDevServer) {
      return `http://${hostname}:${DEV_BACKEND_PORT}`;
    }

    return window.location.origin;
  }

  function resolveApiBaseUrl() {
    return getExplicitApiBaseUrl() || getDefaultApiBaseUrl();
  }

  function getApiUrl(path) {
    const value = String(path || "");
    if (/^https?:\/\//i.test(value)) return value;

    const normalizedPath = value.startsWith("/") ? value : `/${value}`;
    return `${resolveApiBaseUrl()}${normalizedPath}`;
  }

  function setApiBaseUrl(value) {
    const nextValue = trimTrailingSlash(value);
    try {
      if (nextValue) {
        window.localStorage.setItem("codebuddy_api_base_url", nextValue);
      } else {
        window.localStorage.removeItem("codebuddy_api_base_url");
      }
    } catch {
      // Abaikan jika browser menolak localStorage.
    }

    window.CodeBuddyConfig.apiBaseUrl = nextValue;
    return nextValue;
  }

  window.CodeBuddyConfig = {
    ...(window.CodeBuddyConfig || {}),
    apiBaseUrl: getExplicitApiBaseUrl(),
    getApiUrl,
    resolveApiBaseUrl,
    setApiBaseUrl
  };
})();
