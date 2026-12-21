const mongoose = require("mongoose");

const posisiSchema = new mongoose.Schema(
  {
    kode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    nama: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    deskripsi: {
      type: String,
      trim: true,
      default: ""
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

const Posisi = mongoose.models.Posisi || mongoose.model("Posisi", posisiSchema);

async function getAllPosisi() {
  const docs = await Posisi.find().sort({ kode: 1 });
  return docs.map((d) => d.toJSON());
}

async function getPosisiById(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  const doc = await Posisi.findById(id);
  return doc ? doc.toJSON() : null;
}

async function findPosisiByNamaAtauKode(value) {
  const text = String(value || "").trim();
  if (!text) return null;
  if (mongoose.Types.ObjectId.isValid(text)) {
    const byId = await Posisi.findById(text);
    if (byId) return byId.toJSON();
  }
  const doc = await Posisi.findOne({
    $or: [
      { kode: text.toUpperCase() },
      { nama: text.toLowerCase() }
    ]
  });
  return doc ? doc.toJSON() : null;
}

async function createPosisi(data) {
  const doc = await Posisi.create({
    kode: data.kode.trim().toUpperCase(),
    nama: data.nama.trim().toLowerCase(),
    deskripsi: (data.deskripsi || "").trim()
  });
  return doc.toJSON();
}

async function updatePosisi(id, data) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  const doc = await Posisi.findByIdAndUpdate(
    id,
    {
      kode: data.kode.trim().toUpperCase(),
      nama: data.nama.trim().toLowerCase(),
      deskripsi: (data.deskripsi || "").trim()
    },
    { new: true, runValidators: true }
  );
  return doc ? doc.toJSON() : null;
}

async function deletePosisi(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return false;
  const doc = await Posisi.findByIdAndDelete(id);
  return Boolean(doc);
}

module.exports = {
  Posisi,
  getAllPosisi,
  getPosisiById,
  findPosisiByNamaAtauKode,
  createPosisi,
  updatePosisi,
  deletePosisi
};
