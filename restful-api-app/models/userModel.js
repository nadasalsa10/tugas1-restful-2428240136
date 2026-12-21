const bcrypt = require("bcryptjs");

// Data user awal (in-memory, selaras dengan playerModel.js)
const users = [
  {
    id: 1,
    username: "admin",
    passwordHash: bcrypt.hashSync("admin123", 10),
    role: "admin",
    alamat: { jalan: "Jl. Jenderal Sudirman No. 1", kota: "Palembang" }
  },
  {
    id: 2,
    username: "user",
    passwordHash: bcrypt.hashSync("user1234", 10),
    role: "user",
    alamat: { jalan: "Jl. Merdeka No. 10", kota: "Palembang" }
  }
];

let nextUserId = 3;

function findByUsername(username) {
  const target = String(username || "").trim().toLowerCase();
  return users.find((u) => u.username.toLowerCase() === target);
}

function findById(id) {
  return users.find((u) => u.id === id);
}

function createUser({ username, passwordHash, role = "user", alamat }) {
  const userBaru = {
    id: nextUserId++,
    username: username.trim(),
    passwordHash,
    role,
    ...(alamat ? { alamat } : {})
  };

  users.push(userBaru);
  return userBaru;
}

module.exports = {
  findByUsername,
  findById,
  createUser
};
