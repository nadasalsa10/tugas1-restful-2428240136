const posisiModel = require("../models/posisiModel");
const playerModel = require("../models/playerModel");

function validasiPosisi(body) {
  const { kode, nama, deskripsi } = body || {};
  const detail = [];

  if (!kode || !String(kode).trim()) {
    detail.push("kode posisi wajib diisi");
  } else if (String(kode).trim().length < 2 || String(kode).trim().length > 10) {
    detail.push("kode posisi harus 2–10 karakter");
  }

  if (!nama || !String(nama).trim()) {
    detail.push("nama posisi wajib diisi");
  } else if (String(nama).trim().length < 2) {
    detail.push("nama posisi minimal 2 karakter");
  }

  if (detail.length > 0) {
    const err = new Error(
      detail.length === 1 ? detail[0] : "Data posisi tidak valid"
    );
    err.status = 400;
    err.detail = detail;
    return { error: err };
  }

  return {
    data: {
      kode: String(kode).trim().toUpperCase(),
      nama: String(nama).trim().toLowerCase(),
      deskripsi: deskripsi ? String(deskripsi).trim() : ""
    }
  };
}

async function getPosisi(req, res, next) {
  try {
    const list = await posisiModel.getAllPosisi();
    res.status(200).json(list);
  } catch (err) {
    next(err);
  }
}

async function getPosisiById(req, res, next) {
  try {
    const item = await posisiModel.getPosisiById(req.params.id);
    if (!item) {
      const err = new Error(`Posisi dengan id ${req.params.id} tidak ditemukan`);
      err.status = 404;
      return next(err);
    }
    res.status(200).json(item);
  } catch (err) {
    next(err);
  }
}

async function createPosisi(req, res, next) {
  try {
    const { error, data } = validasiPosisi(req.body);
    if (error) return next(error);

    const created = await posisiModel.createPosisi(data);
    res.status(201).json({
      status: "success",
      message: "Data posisi berhasil ditambahkan",
      data: created
    });
  } catch (err) {
    next(err);
  }
}

async function updatePosisi(req, res, next) {
  try {
    const { id } = req.params;
    const lama = await posisiModel.getPosisiById(id);
    if (!lama) {
      const err = new Error(`Posisi dengan id ${id} tidak ditemukan`);
      err.status = 404;
      return next(err);
    }

    const { error, data } = validasiPosisi(req.body);
    if (error) return next(error);

    const updated = await posisiModel.updatePosisi(id, data);
    if (lama.nama !== updated.nama) {
      await playerModel.syncPosisiNamaOnPlayers(id, updated.nama);
    }

    res.status(200).json({
      status: "success",
      message: `Data posisi dengan id ${id} berhasil diubah`,
      data: updated
    });
  } catch (err) {
    next(err);
  }
}

async function deletePosisi(req, res, next) {
  try {
    const { id } = req.params;
    const lama = await posisiModel.getPosisiById(id);
    if (!lama) {
      const err = new Error(`Posisi dengan id ${id} tidak ditemukan`);
      err.status = 404;
      return next(err);
    }

    const dipakai = await playerModel.countPlayersByPosisiId(id);
    if (dipakai > 0) {
      const err = new Error(
        `Posisi ${lama.nama} masih dipakai oleh ${dipakai} pemain dan tidak dapat dihapus`
      );
      err.status = 409;
      return next(err);
    }

    await posisiModel.deletePosisi(id);
    res.status(200).json({
      status: "success",
      message: `Data posisi dengan id ${id} berhasil dihapus`,
      data: null
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getPosisi,
  getPosisiById,
  createPosisi,
  updatePosisi,
  deletePosisi
};
