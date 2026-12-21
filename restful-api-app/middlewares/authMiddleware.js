const jwt = require("jsonwebtoken");

function buatError(status, message, detail) {
  const error = new Error(message);
  error.status = status;
  if (detail) error.detail = detail;
  return error;
}

function ekstrakBearerToken(req) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) return null;
  return authHeader.slice(7).trim();
}

// Wajib membawa Authorization: Bearer <token> yang valid
function verifyToken(req, res, next) {
  const token = ekstrakBearerToken(req);
  if (!token) {
    return next(buatError(401, "Token autentikasi tidak ditemukan"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return next(buatError(401, "Token tidak valid atau sudah kedaluwarsa"));
  }
}

// Mendukung JWT Bearer token (Tugas 4) atau x-api-key (kompatibilitas Tugas 3)
function verifyAuth(req, res, next) {
  const apiKey = req.headers["x-api-key"];
  if (apiKey !== undefined) {
    if (apiKey !== process.env.API_KEY) {
      return next(buatError(401, "API key tidak valid"));
    }
    req.user = { username: "api-key", role: "admin" };
    return next();
  }

  return verifyToken(req, res, next);
}

function hanyaRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        buatError(403, "Akses ditolak: Anda tidak memiliki izin untuk aksi ini")
      );
    }
    next();
  };
}

module.exports = {
  verifyToken,
  verifyAuth,
  hanyaRole
};
