const playerModel = require("../models/playerModel");

const POSISI_VALID = ["kiper", "bek", "gelandang", "penyerang"];

function validasiInputPlayer(body) {
  const {
    nama,
    klub,
    posisi,
    nomorPunggung,
    kewarganegaraan,
    alamat
  } = body || {};

  const detail = [];

  if (!nama || !String(nama).trim()) {
    detail.push("nama wajib diisi");
  } else if (String(nama).trim().length < 2) {
    detail.push("nama minimal 2 karakter");
  }

  if (!klub || !String(klub).trim()) {
    detail.push("klub wajib diisi");
  }

  if (!posisi || !String(posisi).trim()) {
    detail.push("posisi wajib diisi");
  } else if (typeof posisi !== "string" || !POSISI_VALID.includes(posisi.toLowerCase())) {
    detail.push("posisi harus kiper, bek, gelandang, atau penyerang");
  }

  if (nomorPunggung === undefined || nomorPunggung === null || nomorPunggung === "") {
    detail.push("nomorPunggung wajib diisi");
  } else if (
    typeof nomorPunggung !== "number" ||
    Number.isNaN(nomorPunggung) ||
    !Number.isInteger(nomorPunggung) ||
    nomorPunggung < 1 ||
    nomorPunggung > 99
  ) {
    detail.push("nomorPunggung harus berupa bilangan bulat antara 1 sampai 99");
  }

  if (alamat !== undefined && alamat !== null) {
    if (typeof alamat !== "object" || Array.isArray(alamat)) {
      detail.push("alamat harus berupa objek { jalan, kota }");
    } else if (alamat.kota !== undefined && String(alamat.kota).trim().length === 1) {
      detail.push("alamat.kota minimal 2 karakter");
    }
  }

  if (detail.length > 0) {
    const error = new Error(detail.length === 1 ? detail[0] : "Data pemain tidak valid");
    error.status = 400;
    error.detail = detail;
    return { error };
  }

  return {
    data: {
      nama: String(nama).trim(),
      klub: String(klub).trim(),
      posisi,
      nomorPunggung,
      kewarganegaraan: kewarganegaraan ? String(kewarganegaraan).trim() : "",
      alamat
    }
  };
}

function getPlayers(req, res) {
  const { posisi, klub, kota, sort, page, limit } = req.query;

  const players = playerModel.getAllPlayers({ posisi, klub, kota, sort });

  // Bila parameter pagination dikirim (seperti pola GitBook Pertemuan 3),
  // kembalikan objek { data, page, limit, total, totalPages }.
  // Bila tidak, tetap kembalikan array agar kompatibel dengan Tugas 1-3.
  if (page !== undefined || limit !== undefined) {
    const limitAngka = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 50);
    const total = players.length;
    const totalPages = Math.max(1, Math.ceil(total / limitAngka));
    const pageAngka = Math.max(parseInt(page, 10) || 1, 1);
    const start = (pageAngka - 1) * limitAngka;
    const data = players.slice(start, start + limitAngka);

    return res.status(200).json({
      data,
      page: pageAngka,
      limit: limitAngka,
      total,
      totalPages
    });
  }

  res.status(200).json(players);
}

function getPlayerById(req, res, next) {
  const id = parseInt(req.params.id);

  const player = playerModel.getPlayerById(id);

  if (!player) {
    const error = new Error(`Data dengan id ${id} tidak ditemukan`);
    error.status = 404;
    return next(error);
  }

  res.status(200).json(player);
}

function createPlayer(req, res, next) {
  const { error, data } = validasiInputPlayer(req.body);
  if (error) return next(error);

  const playerBaru = playerModel.addPlayer(data);

  res.status(201).json({
    status: "success",
    message: "Data pemain berhasil ditambahkan",
    data: playerBaru
  });
}

function updatePlayer(req, res, next) {
  const id = parseInt(req.params.id);

  const playerLama = playerModel.getPlayerById(id);

  if (!playerLama) {
    const error = new Error(
      `Data dengan id ${id} tidak ditemukan`
    );
    error.status = 404;
    return next(error);
  }

  const { error, data } = validasiInputPlayer(req.body);
  if (error) return next(error);

  const playerDiubah = playerModel.updatePlayer(id, data);

  res.status(200).json({
    status: "success",
    message: `Data pemain dengan id ${id} berhasil diubah`,
    data: playerDiubah
  });
}

function deletePlayer(req, res, next) {
  const id = parseInt(req.params.id);

  const player = playerModel.getPlayerById(id);

  if (!player) {
    const error = new Error(
      `Data dengan id ${id} tidak ditemukan`
    );
    error.status = 404;
    return next(error);
  }

  playerModel.deletePlayer(id);

  res.status(200).json({
    status: "success",
    message: `Data pemain dengan id ${id} berhasil dihapus`,
    data: null
  });
}

module.exports = {
  getPlayers,
  getPlayerById,
  createPlayer,
  updatePlayer,
  deletePlayer
};
