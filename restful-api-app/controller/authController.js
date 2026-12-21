const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

function normalisasiAlamat(alamat) {
  if (!alamat || typeof alamat !== "object") return undefined;
  const jalan = typeof alamat.jalan === "string" ? alamat.jalan.trim() : "";
  const kota = typeof alamat.kota === "string" ? alamat.kota.trim() : "";
  if (!jalan && !kota) return undefined;
  return { jalan, kota };
}

function register(req, res, next) {
  const { username, password, alamat } = req.body || {};
  const namaPengguna = typeof username === "string" ? username.trim() : "";
  const detail = [];

  if (namaPengguna.length < 3) {
    detail.push("Username minimal 3 karakter");
  } else if (/\s/.test(namaPengguna)) {
    detail.push("Username tidak boleh mengandung spasi");
  }

  if (typeof password !== "string" || password.length < 8) {
    detail.push("Password minimal 8 karakter");
  }

  if (detail.length > 0) {
    const error = new Error(detail.length === 1 ? detail[0] : "Data registrasi tidak valid");
    error.status = 400;
    error.detail = detail;
    return next(error);
  }

  if (userModel.findByUsername(namaPengguna)) {
    const error = new Error("Username sudah terdaftar");
    error.status = 409;
    return next(error);
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const alamatBersih = normalisasiAlamat(alamat);
  const userBaru = userModel.createUser({
    username: namaPengguna,
    passwordHash,
    role: "user",
    alamat: alamatBersih
  });

  res.status(201).json({
    id: userBaru.id,
    username: userBaru.username,
    role: userBaru.role,
    ...(userBaru.alamat ? { alamat: userBaru.alamat } : {})
  });
}

function login(req, res, next) {
  const { username, password } = req.body || {};
  const user = userModel.findByUsername(username);

  if (!user || typeof password !== "string" || !bcrypt.compareSync(password, user.passwordHash)) {
    const error = new Error("Username atau password salah");
    error.status = 401;
    return next(error);
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
  );

  res.status(200).json({ token });
}

function me(req, res, next) {
  const user = userModel.findById(req.user.id);
  if (!user) {
    const error = new Error("Pengguna tidak ditemukan");
    error.status = 401;
    return next(error);
  }

  res.status(200).json({
    id: user.id,
    username: user.username,
    role: user.role,
    berlakuSampai: req.user.exp
      ? new Date(req.user.exp * 1000).toISOString()
      : null,
    ...(user.alamat ? { alamat: user.alamat } : {})
  });
}

module.exports = {
  register,
  login,
  me
};
