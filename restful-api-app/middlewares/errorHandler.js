function notFound(req, res) {
  res.status(404).json({
    status: "error",
    message: "Endpoint tidak ditemukan",
    data: null
  });
}

function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      status: "error",
      message: "Format JSON tidak valid",
      data: null
    });
  }

  // Error validasi Mongoose
  if (err.name === "ValidationError") {
    const detail = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      status: "error",
      message: "Data tidak valid",
      detail,
      data: null
    });
  }

  // Format ObjectId tidak valid
  if (err.name === "CastError") {
    return res.status(400).json({
      status: "error",
      message: "Format ID tidak valid",
      data: null
    });
  }

  // Duplikat unique index MongoDB (mis. username)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "data";
    return res.status(409).json({
      status: "error",
      message: `Nilai ${field} sudah dipakai`,
      data: null
    });
  }

  const status = err.status || 500;

  if (status === 500) {
    console.error(err.stack);

    return res.status(500).json({
      status: "error",
      message: err.message || "Terjadi kesalahan pada server",
      data: null
    });
  }

  res.status(status).json({
    status: "error",
    message: err.message,
    ...(Array.isArray(err.detail) && err.detail.length > 0
      ? { detail: err.detail }
      : {}),
    data: null
  });
}

module.exports = {
  notFound,
  errorHandler
};
