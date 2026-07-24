const crypto = require("crypto");

const DEFAULT_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;

function getSecret() {
  return process.env.AUTH_SECRET || "codebuddy-dev-secret-change-me";
}

function base64UrlEncode(value) {
  return Buffer
    .from(typeof value === "string" ? value : JSON.stringify(value))
    .toString("base64url");
}

function base64UrlDecode(value) {
  return Buffer.from(String(value || ""), "base64url").toString("utf8");
}

function signPayload(unsignedToken) {
  return crypto
    .createHmac("sha256", getSecret())
    .update(unsignedToken)
    .digest("base64url");
}

function signToken(payload, options = {}) {
  const now = Math.floor(Date.now() / 1000);
  const expiresIn = Number(options.expiresIn || process.env.AUTH_TOKEN_TTL_SECONDS || DEFAULT_TOKEN_TTL_SECONDS);
  const header = {
    alg: "HS256",
    typ: "JWT"
  };
  const body = {
    ...payload,
    iat: now,
    exp: now + expiresIn
  };
  const unsignedToken = `${base64UrlEncode(header)}.${base64UrlEncode(body)}`;
  return `${unsignedToken}.${signPayload(unsignedToken)}`;
}

function verifyToken(token) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) {
    throw new Error("Token tidak valid.");
  }

  const [encodedHeader, encodedPayload, signature] = parts;
  const unsignedToken = `${encodedHeader}.${encodedPayload}`;
  const expectedSignature = signPayload(unsignedToken);

  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    throw new Error("Token tidak valid.");
  }

  let payload;
  try {
    payload = JSON.parse(base64UrlDecode(encodedPayload));
  } catch {
    throw new Error("Token tidak valid.");
  }

  const expiresAt = Number(payload.exp || 0);
  if (!expiresAt || expiresAt <= Math.floor(Date.now() / 1000)) {
    throw new Error("Token sudah kedaluwarsa.");
  }

  return payload;
}

module.exports = {
  signToken,
  verifyToken
};
