const klubModel = require("../models/klubModel");
const playerModel = require("../models/playerModel");

function validasiKlub(body) {
  const { kode, nama, kota, stadion } = body || {};
  const detail = [];

  if (!kode || !String(kode).trim()) {
    detail.push("kode klub wajib diisi");
  } else if (String(kode).trim().length < 2 || String(kode).trim().length > 10) {
    detail.push("kode klub harus 2–10 karakter");
  }

  if (!nama || !String(nama).trim()) {
    detail.push("nama klub wajib diisi");
  } else if (String(nama).trim().length < 2) {
    detail.push("nama klub minimal 2 karakter");
  }

  if (detail.length > 0) {
    const err = new Error(detail.length === 1 ? detail[0] : "Data klub tidak valid");
    err.status = 400;
    err.detail = detail;
    return { error: err };
  }

  return {
    data: {
      kode: String(kode).trim().toUpperCase(),
      nama: String(nama).trim(),
      kota: kota ? String(kota).trim() : "",
      stadion: stadion ? String(stadion).trim() : ""
    }
  };
}

async function getKlub(req, res, next) {
  try {
    const [list, allPlayers] = await Promise.all([
      klubModel.getAllKlub(),
      playerModel.getAllPlayers()
    ]);

    const hitungPerKlub = {};
    for (const p of allPlayers) {
      const kId =
        p.klubId && typeof p.klubId === "object"
          ? String(p.klubId.id || p.klubId._id)
          : String(p.klubId || "");
      if (kId) hitungPerKlub[kId] = (hitungPerKlub[kId] || 0) + 1;
    }

    const hasil = list.map((k) => ({
      ...k,
      jumlahPemain: hitungPerKlub[String(k.id)] || 0
    }));

    res.status(200).json(hasil);
  } catch (err) {
    next(err);
  }
}

async function getKlubById(req, res, next) {
  try {
    const item = await klubModel.getKlubById(req.params.id);
    if (!item) {
      const err = new Error(`Klub dengan id ${req.params.id} tidak ditemukan`);
      err.status = 404;
      return next(err);
    }

    const players = await playerModel.getAllPlayers({ klubId: item.id });
    res.status(200).json({
      ...item,
      jumlahPemain: players.length,
      players
    });
  } catch (err) {
    next(err);
  }
}

async function createKlub(req, res, next) {
  try {
    const { error, data } = validasiKlub(req.body);
    if (error) return next(error);

    const created = await klubModel.createKlub(data);
    res.status(201).json({
      status: "success",
      message: "Data klub berhasil ditambahkan",
      data: created
    });
  } catch (err) {
    next(err);
  }
}

async function updateKlub(req, res, next) {
  try {
    const { id } = req.params;
    const lama = await klubModel.getKlubById(id);
    if (!lama) {
      const err = new Error(`Klub dengan id ${id} tidak ditemukan`);
      err.status = 404;
      return next(err);
    }

    const { error, data } = validasiKlub(req.body);
    if (error) return next(error);

    const updated = await klubModel.updateKlub(id, data);
    if (lama.nama !== updated.nama) {
      await playerModel.syncKlubNamaOnPlayers(id, updated.nama);
    }

    res.status(200).json({
      status: "success",
      message: `Data klub dengan id ${id} berhasil diubah`,
      data: updated
    });
  } catch (err) {
    next(err);
  }
}

async function deleteKlub(req, res, next) {
  try {
    const { id } = req.params;
    const lama = await klubModel.getKlubById(id);
    if (!lama) {
      const err = new Error(`Klub dengan id ${id} tidak ditemukan`);
      err.status = 404;
      return next(err);
    }

    const dipakai = await playerModel.countPlayersByKlubId(id);
    if (dipakai > 0) {
      const err = new Error(
        `Klub ${lama.nama} masih dipakai oleh ${dipakai} pemain dan tidak dapat dihapus`
      );
      err.status = 409;
      return next(err);
    }

    await klubModel.deleteKlub(id);
    res.status(200).json({
      status: "success",
      message: `Data klub dengan id ${id} berhasil dihapus`,
      data: null
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getKlub,
  getKlubById,
  createKlub,
  updateKlub,
  deleteKlub
};
