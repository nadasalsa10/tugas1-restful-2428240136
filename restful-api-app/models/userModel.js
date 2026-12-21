const mongoose = require("mongoose");

const alamatSchema = new mongoose.Schema(
  {
    jalan: { type: String, trim: true, default: "" },
    kota: { type: String, trim: true, default: "" }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    usernameLower: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user"
    },
    alamat: {
      type: alamatSchema,
      default: undefined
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

const User = mongoose.models.User || mongoose.model("User", userSchema);

async function findByUsername(username) {
  const target = String(username || "").trim().toLowerCase();
  if (!target) return null;
  const doc = await User.findOne({ usernameLower: target });
  return doc ? doc.toJSON() : null;
}

async function findById(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  const doc = await User.findById(id);
  return doc ? doc.toJSON() : null;
}

async function createUser({ username, passwordHash, role = "user", alamat }) {
  const bersih = username.trim();
  const doc = await User.create({
    username: bersih,
    usernameLower: bersih.toLowerCase(),
    passwordHash,
    role,
    ...(alamat ? { alamat } : {})
  });
  return doc.toJSON();
}

module.exports = {
  User,
  findByUsername,
  findById,
  createUser
};
