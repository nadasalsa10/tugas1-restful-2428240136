let players = [
  {
    id: 1,
    nama: "Fajar Ramadhan",
    klub: "Garuda FC",
    posisi: "gelandang",
    nomorPunggung: 8,
    kewarganegaraan: "Indonesia",
    alamat: { jalan: "Jl. Sudirman No. 12", kota: "Palembang" }
  },
  {
    id: 2,
    nama: "Rizky Pratama",
    klub: "Sriwijaya United",
    posisi: "penyerang",
    nomorPunggung: 9,
    kewarganegaraan: "Indonesia",
    alamat: { jalan: "Jl. Jakabaring No. 5", kota: "Palembang" }
  },
  {
    id: 3,
    nama: "Andi Saputra",
    klub: "Palembang FC",
    posisi: "bek",
    nomorPunggung: 4,
    kewarganegaraan: "Indonesia",
    alamat: { jalan: "Jl. Veteran No. 21", kota: "Bandung" }
  }
];

let nextId = 4;

function normalisasiAlamat(alamat) {
  if (!alamat || typeof alamat !== "object") {
    return { jalan: "", kota: "" };
  }
  return {
    jalan: typeof alamat.jalan === "string" ? alamat.jalan.trim() : "",
    kota: typeof alamat.kota === "string" ? alamat.kota.trim() : ""
  };
}

function getAllPlayers(filters = {}) {
  const { posisi, klub, kota, sort } =
    typeof filters === "string" ? { posisi: filters } : filters || {};

  let hasil = [...players];

  if (posisi) {
    const targetPosisi = String(posisi).trim().toLowerCase();
    hasil = hasil.filter(
      (player) => player.posisi.toLowerCase() === targetPosisi
    );
  }

  if (klub) {
    const targetKlub = String(klub).trim().toLowerCase();
    hasil = hasil.filter((player) =>
      player.klub.toLowerCase().includes(targetKlub)
    );
  }

  if (kota) {
    const targetKota = String(kota).trim().toLowerCase();
    hasil = hasil.filter((player) =>
      (player.alamat?.kota || "").toLowerCase().includes(targetKota)
    );
  }

  if (sort) {
    const desc = String(sort).startsWith("-");
    const field = desc ? String(sort).slice(1) : String(sort);
    const arah = desc ? -1 : 1;

    hasil.sort((a, b) => {
      if (field === "id" || field === "nomorPunggung") {
        return ((Number(a[field]) || 0) - (Number(b[field]) || 0)) * arah;
      }
      if (field === "nama" || field === "klub" || field === "posisi") {
        return String(a[field] || "").localeCompare(String(b[field] || ""), "id", {
          sensitivity: "base"
        }) * arah;
      }
      return 0;
    });
  }

  return hasil;
}

function getPlayerById(id) {
  return players.find((player) => player.id === id);
}

function addPlayer(data) {
  const playerBaru = {
    id: nextId++,
    nama: data.nama,
    klub: data.klub,
    posisi: data.posisi.toLowerCase(),
    nomorPunggung: data.nomorPunggung,
    kewarganegaraan: data.kewarganegaraan,
    alamat: normalisasiAlamat(data.alamat)
  };

  players.push(playerBaru);

  return playerBaru;
}

function updatePlayer(id, data) {
  const index = players.findIndex((player) => player.id === id);

  if (index === -1) {
    return null;
  }

  const playerDiubah = {
    id,
    nama: data.nama,
    klub: data.klub,
    posisi: data.posisi.toLowerCase(),
    nomorPunggung: data.nomorPunggung,
    kewarganegaraan: data.kewarganegaraan,
    alamat: normalisasiAlamat(data.alamat)
  };

  players[index] = playerDiubah;

  return playerDiubah;
}

function deletePlayer(id) {
  const index = players.findIndex((player) => player.id === id);

  if (index === -1) {
    return false;
  }

  players.splice(index, 1);

  return true;
}

module.exports = {
  getAllPlayers,
  getPlayerById,
  addPlayer,
  updatePlayer,
  deletePlayer
};
