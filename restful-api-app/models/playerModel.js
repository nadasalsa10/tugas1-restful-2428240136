const mongoose = require("mongoose");
require("./klubModel");
require("./posisiModel");

const alamatSchema = new mongoose.Schema(
  {
    jalan: { type: String, trim: true, default: "" },
    kota: { type: String, trim: true, default: "" }
  },
  { _id: false }
);

const playerSchema = new mongoose.Schema(
  {
    nama: { type: String, required: true, trim: true },
    klubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Klub",
      required: true
    },
    posisiId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Posisi",
      required: true
    },
    // Ringkasan nama tersinkronisasi dari relasi Klub & Posisi
    klub: { type: String, required: true, trim: true },
    posisi: { type: String, required: true, lowercase: true, trim: true },
    nomorPunggung: {
      type: Number,
      required: true,
      min: 1,
      max: 99
    },
    kewarganegaraan: { type: String, trim: true, default: "" },
    alamat: {
      type: alamatSchema,
      default: () => ({ jalan: "", kota: "" })
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        return ret;
      }
    },
    toObject: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        return ret;
      }
    }
  }
);

const Player = mongoose.models.Player || mongoose.model("Player", playerSchema);

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalisasiAlamat(alamat) {
  if (!alamat || typeof alamat !== "object") {
    return { jalan: "", kota: "" };
  }
  return {
    jalan: typeof alamat.jalan === "string" ? alamat.jalan.trim() : "",
    kota: typeof alamat.kota === "string" ? alamat.kota.trim() : ""
  };
}

function bangunFilter(filters = {}) {
  const { posisi, posisiId, klub, klubId, kota } =
    typeof filters === "string" ? { posisi: filters } : filters || {};

  const query = {};

  if (posisiId && mongoose.Types.ObjectId.isValid(posisiId)) {
    query.posisiId = posisiId;
  } else if (posisi) {
    const text = String(posisi).trim();
    if (mongoose.Types.ObjectId.isValid(text)) {
      query.posisiId = text;
    } else {
      query.posisi = text.toLowerCase();
    }
  }

  if (klubId && mongoose.Types.ObjectId.isValid(klubId)) {
    query.klubId = klubId;
  } else if (klub) {
    const text = String(klub).trim();
    if (mongoose.Types.ObjectId.isValid(text)) {
      query.klubId = text;
    } else {
      query.klub = new RegExp(escapeRegex(text), "i");
    }
  }

  if (kota) {
    query["alamat.kota"] = new RegExp(escapeRegex(String(kota).trim()), "i");
  }

  return query;
}

function bangunSort(sort) {
  if (!sort) return { _id: -1 };
  const desc = String(sort).startsWith("-");
  const field = desc ? String(sort).slice(1) : String(sort);
  const arah = desc ? -1 : 1;

  if (field === "id" || field === "_id" || field === "createdAt") {
    return { _id: arah };
  }
  if (["nama", "klub", "posisi", "nomorPunggung"].includes(field)) {
    return { [field]: arah, _id: -1 };
  }
  return { _id: -1 };
}

function populatePlayer(q) {
  return q
    .populate("klubId", "kode nama kota stadion")
    .populate("posisiId", "kode nama deskripsi");
}

async function getAllPlayers(filters = {}) {
  const query = bangunFilter(filters);
  const sortObj = bangunSort(filters?.sort);
  const docs = await populatePlayer(Player.find(query).sort(sortObj));
  return docs.map((d) => d.toJSON());
}

async function getPlayersPaginated(filters = {}, { page = 1, limit = 10 } = {}) {
  const query = bangunFilter(filters);
  const sortObj = bangunSort(filters?.sort);
  const limitAngka = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 50);
  const pageAngka = Math.max(parseInt(page, 10) || 1, 1);
  const skip = (pageAngka - 1) * limitAngka;

  const [docs, total] = await Promise.all([
    populatePlayer(Player.find(query).sort(sortObj).skip(skip).limit(limitAngka)),
    Player.countDocuments(query)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limitAngka));
  return {
    data: docs.map((d) => d.toJSON()),
    page: pageAngka,
    limit: limitAngka,
    total,
    totalPages
  };
}

async function getPlayerById(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  const doc = await populatePlayer(Player.findById(id));
  return doc ? doc.toJSON() : null;
}

async function addPlayer(data) {
  const created = await Player.create({
    nama: data.nama,
    klubId: data.klubId,
    posisiId: data.posisiId,
    klub: data.klub,
    posisi: data.posisi.toLowerCase(),
    nomorPunggung: data.nomorPunggung,
    kewarganegaraan: data.kewarganegaraan,
    alamat: normalisasiAlamat(data.alamat)
  });
  const doc = await populatePlayer(Player.findById(created._id));
  return doc.toJSON();
}

async function updatePlayer(id, data) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  const doc = await populatePlayer(
    Player.findByIdAndUpdate(
      id,
      {
        nama: data.nama,
        klubId: data.klubId,
        posisiId: data.posisiId,
        klub: data.klub,
        posisi: data.posisi.toLowerCase(),
        nomorPunggung: data.nomorPunggung,
        kewarganegaraan: data.kewarganegaraan,
        alamat: normalisasiAlamat(data.alamat)
      },
      { new: true, runValidators: true }
    )
  );
  return doc ? doc.toJSON() : null;
}

async function deletePlayer(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return false;
  const doc = await Player.findByIdAndDelete(id);
  return Boolean(doc);
}

async function countPlayersByKlubId(klubId) {
  if (!mongoose.Types.ObjectId.isValid(klubId)) return 0;
  return Player.countDocuments({ klubId });
}

async function countPlayersByPosisiId(posisiId) {
  if (!mongoose.Types.ObjectId.isValid(posisiId)) return 0;
  return Player.countDocuments({ posisiId });
}

async function syncKlubNamaOnPlayers(klubId, namaBaru) {
  await Player.updateMany({ klubId }, { $set: { klub: namaBaru } });
}

async function syncPosisiNamaOnPlayers(posisiId, namaBaru) {
  await Player.updateMany(
    { posisiId },
    { $set: { posisi: namaBaru.toLowerCase() } }
  );
}

module.exports = {
  Player,
  getAllPlayers,
  getPlayersPaginated,
  getPlayerById,
  addPlayer,
  updatePlayer,
  deletePlayer,
  countPlayersByKlubId,
  countPlayersByPosisiId,
  syncKlubNamaOnPlayers,
  syncPosisiNamaOnPlayers
};
