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
  } else if (
    typeof posisi !== "string" ||
    !POSISI_VALID.includes(posisi.toLowerCase())
  ) {
    detail.push("posisi harus kiper, bek, gelandang, atau penyerang");
  }

  if (
    nomorPunggung === undefined ||
    nomorPunggung === null ||
    nomorPunggung === ""
  ) {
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
    } else if (
      alamat.kota !== undefined &&
      String(alamat.kota).trim().length === 1
    ) {
      detail.push("alamat.kota minimal 2 karakter");
    }
  }

  if (detail.length > 0) {
    const error = new Error(
      detail.length === 1 ? detail[0] : "Data pemain tidak valid"
    );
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

async function getPlayers(req, res, next) {
  try {
    const { posisi, klub, kota, sort, page, limit } = req.query;

    if (page !== undefined || limit !== undefined) {
      const hasil = await playerModel.getPlayersPaginated(
        { posisi, klub, kota, sort },
        { page, limit }
      );
      return res.status(200).json(hasil);
    }

    const players = await playerModel.getAllPlayers({
      posisi,
      klub,
      kota,
      sort
    });
    res.status(200).json(players);
  } catch (err) {
    next(err);
  }
}

async function getPlayerById(req, res, next) {
  try {
    const { id } = req.params;
    const player = await playerModel.getPlayerById(id);

    if (!player) {
      const error = new Error(`Data dengan id ${id} tidak ditemukan`);
      error.status = 404;
      return next(error);
    }

    res.status(200).json(player);
  } catch (err) {
    next(err);
  }
}

async function createPlayer(req, res, next) {
  try {
    const { error, data } = validasiInputPlayer(req.body);
    if (error) return next(error);

    const playerBaru = await playerModel.addPlayer(data);

    res.status(201).json({
      status: "success",
      message: "Data pemain berhasil ditambahkan",
      data: playerBaru
    });
  } catch (err) {
    next(err);
  }
}

async function updatePlayer(req, res, next) {
  try {
    const { id } = req.params;
    const playerLama = await playerModel.getPlayerById(id);

    if (!playerLama) {
      const error = new Error(`Data dengan id ${id} tidak ditemukan`);
      error.status = 404;
      return next(error);
    }

    const { error, data } = validasiInputPlayer(req.body);
    if (error) return next(error);

    const playerDiubah = await playerModel.updatePlayer(id, data);

    res.status(200).json({
      status: "success",
      message: `Data pemain dengan id ${id} berhasil diubah`,
      data: playerDiubah
    });
  } catch (err) {
    next(err);
  }
}

async function deletePlayer(req, res, next) {
  try {
    const { id } = req.params;
    const deleted = await playerModel.deletePlayer(id);

    if (!deleted) {
      const error = new Error(`Data dengan id ${id} tidak ditemukan`);
      error.status = 404;
      return next(error);
    }

    res.status(200).json({
      status: "success",
      message: `Data pemain dengan id ${id} berhasil dihapus`,
      data: null
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getPlayers,
  getPlayerById,
  createPlayer,
  updatePlayer,
  deletePlayer
};
