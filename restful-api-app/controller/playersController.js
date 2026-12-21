const playerModel = require("../models/playerModel");
const klubModel = require("../models/klubModel");
const posisiModel = require("../models/posisiModel");

async function validasiInputPlayer(body) {
  const {
    nama,
    klubId,
    klub,
    posisiId,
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

  // Resolusi relasi Klub (prioritas klubId, fallback nama/kode klub untuk kompatibilitas)
  let klubDoc = null;
  if (klubId) {
    klubDoc = await klubModel.getKlubById(klubId);
    if (!klubDoc) detail.push("klubId tidak ditemukan pada collection klubs");
  } else if (klub && String(klub).trim()) {
    klubDoc = await klubModel.findKlubByNamaAtauKode(klub);
    if (!klubDoc) detail.push(`Klub "${klub}" tidak ditemukan pada collection klubs`);
  } else {
    detail.push("klub wajib dipilih");
  }

  // Resolusi relasi Posisi (prioritas posisiId, fallback nama/kode posisi untuk kompatibilitas)
  let posisiDoc = null;
  if (posisiId) {
    posisiDoc = await posisiModel.getPosisiById(posisiId);
    if (!posisiDoc) detail.push("posisiId tidak ditemukan pada collection posisis");
  } else if (posisi && String(posisi).trim()) {
    posisiDoc = await posisiModel.findPosisiByNamaAtauKode(posisi);
    if (!posisiDoc) detail.push(`Posisi "${posisi}" tidak ditemukan pada collection posisis`);
  } else {
    detail.push("posisi wajib dipilih");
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
      klubId: klubDoc.id,
      klub: klubDoc.nama,
      posisiId: posisiDoc.id,
      posisi: posisiDoc.nama,
      nomorPunggung,
      kewarganegaraan: kewarganegaraan ? String(kewarganegaraan).trim() : "",
      alamat
    }
  };
}

async function getPlayers(req, res, next) {
  try {
    const { posisi, posisiId, klub, klubId, kota, sort, page, limit } = req.query;
    const filters = { posisi, posisiId, klub, klubId, kota, sort };

    if (page !== undefined || limit !== undefined) {
      const hasil = await playerModel.getPlayersPaginated(filters, {
        page,
        limit
      });
      return res.status(200).json(hasil);
    }

    const players = await playerModel.getAllPlayers(filters);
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
    const { error, data } = await validasiInputPlayer(req.body);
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

    const { error, data } = await validasiInputPlayer(req.body);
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
