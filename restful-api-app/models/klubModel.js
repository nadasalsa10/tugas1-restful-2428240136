const mongoose = require("mongoose");

const klubSchema = new mongoose.Schema(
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
      trim: true
    },
    kota: {
      type: String,
      trim: true,
      default: ""
    },
    stadion: {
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

const Klub = mongoose.models.Klub || mongoose.model("Klub", klubSchema);

async function getAllKlub() {
  const docs = await Klub.find().sort({ nama: 1 });
  return docs.map((d) => d.toJSON());
}

async function getKlubById(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  const doc = await Klub.findById(id);
  return doc ? doc.toJSON() : null;
}

async function findKlubByNamaAtauKode(value) {
  const text = String(value || "").trim();
  if (!text) return null;
  if (mongoose.Types.ObjectId.isValid(text)) {
    const byId = await Klub.findById(text);
    if (byId) return byId.toJSON();
  }
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const doc = await Klub.findOne({
    $or: [
      { kode: text.toUpperCase() },
      { nama: new RegExp(`^${escaped}$`, "i") }
    ]
  });
  return doc ? doc.toJSON() : null;
}

async function createKlub(data) {
  const doc = await Klub.create({
    kode: data.kode.trim().toUpperCase(),
    nama: data.nama.trim(),
    kota: (data.kota || "").trim(),
    stadion: (data.stadion || "").trim()
  });
  return doc.toJSON();
}

async function updateKlub(id, data) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  const doc = await Klub.findByIdAndUpdate(
    id,
    {
      kode: data.kode.trim().toUpperCase(),
      nama: data.nama.trim(),
      kota: (data.kota || "").trim(),
      stadion: (data.stadion || "").trim()
    },
    { new: true, runValidators: true }
  );
  return doc ? doc.toJSON() : null;
}

async function deleteKlub(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return false;
  const doc = await Klub.findByIdAndDelete(id);
  return Boolean(doc);
}

module.exports = {
  Klub,
  getAllKlub,
  getKlubById,
  findKlubByNamaAtauKode,
  createKlub,
  updateKlub,
  deleteKlub
};
