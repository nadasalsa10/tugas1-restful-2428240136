// seed.js
// Mengisi database MongoDB dengan 4 collection: users, klubs, posisis, dan players (relasi ObjectId).
// Aman dijalankan berulang: data lama dihapus terlebih dahulu agar tidak duplikat.
const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');
const { Klub } = require('./models/klubModel');
const { Posisi } = require('./models/posisiModel');
const { Player } = require('./models/playerModel');
const { User } = require('./models/userModel');

const DATA_KLUB = [
  {
    kode: 'SFC',
    nama: 'Sriwijaya United',
    kota: 'Palembang',
    stadion: 'Gelora Sriwijaya Jakabaring',
  },
  {
    kode: 'GRD',
    nama: 'Garuda FC',
    kota: 'Palembang',
    stadion: 'Stadion Bumi Sriwijaya',
  },
  {
    kode: 'PFC',
    nama: 'Palembang FC',
    kota: 'Palembang',
    stadion: 'Stadion Kamboja',
  },
  {
    kode: 'PSB',
    nama: 'Persib Bandung',
    kota: 'Bandung',
    stadion: 'Gelora Bandung Lautan Api',
  },
  {
    kode: 'PSJ',
    nama: 'Persija Jakarta',
    kota: 'Jakarta',
    stadion: 'Jakarta International Stadium',
  },
];

const DATA_POSISI = [
  {
    kode: 'GK',
    nama: 'kiper',
    deskripsi: 'Penjaga gawang dan pengatur koordinasi pertahanan belakang',
  },
  {
    kode: 'DF',
    nama: 'bek',
    deskripsi: 'Pemain bertahan penjaga area pertahanan dan kotak penalti',
  },
  {
    kode: 'MF',
    nama: 'gelandang',
    deskripsi: 'Pengatur tempo permainan dan penghubung lini belakang ke depan',
  },
  {
    kode: 'FW',
    nama: 'penyerang',
    deskripsi: 'Ujung tombak penyerangan dan pencetak gol utama tim',
  },
];

const DATA_PEMAIN = [
  {
    nama: 'Fajar Ramadhan',
    klubKode: 'GRD',
    posisiNama: 'gelandang',
    nomorPunggung: 8,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Sudirman No. 12', kota: 'Palembang' },
  },
  {
    nama: 'Rizky Pratama',
    klubKode: 'SFC',
    posisiNama: 'penyerang',
    nomorPunggung: 9,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Jakabaring No. 5', kota: 'Palembang' },
  },
  {
    nama: 'Andi Saputra',
    klubKode: 'PFC',
    posisiNama: 'bek',
    nomorPunggung: 4,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Veteran No. 21', kota: 'Palembang' },
  },
  {
    nama: 'Nadeo Argawinata',
    klubKode: 'SFC',
    posisiNama: 'kiper',
    nomorPunggung: 1,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Demang Lebar Daun No. 18', kota: 'Palembang' },
  },
  {
    nama: 'Pratama Arhan',
    klubKode: 'PSB',
    posisiNama: 'bek',
    nomorPunggung: 12,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Asia Afrika No. 45', kota: 'Bandung' },
  },
  {
    nama: 'Rizky Ridho',
    klubKode: 'PSJ',
    posisiNama: 'bek',
    nomorPunggung: 5,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. MH Thamrin No. 10', kota: 'Jakarta' },
  },
  {
    nama: 'Witan Sulaeman',
    klubKode: 'PSJ',
    posisiNama: 'penyerang',
    nomorPunggung: 7,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Gatot Subroto No. 33', kota: 'Jakarta' },
  },
  {
    nama: 'Saddil Ramdani',
    klubKode: 'GRD',
    posisiNama: 'penyerang',
    nomorPunggung: 11,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Basuki Rahmat No. 9', kota: 'Surabaya' },
  },
  {
    nama: 'Marselino Ferdinan',
    klubKode: 'PSB',
    posisiNama: 'gelandang',
    nomorPunggung: 10,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Dago No. 72', kota: 'Bandung' },
  },
  {
    nama: 'Kurnia Meiga',
    klubKode: 'GRD',
    posisiNama: 'kiper',
    nomorPunggung: 20,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Ijen No. 14', kota: 'Malang' },
  },
  {
    nama: 'Irfan Bachdim',
    klubKode: 'SFC',
    posisiNama: 'penyerang',
    nomorPunggung: 17,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Merdeka No. 28', kota: 'Palembang' },
  },
  {
    nama: 'Marc Klok',
    klubKode: 'PSB',
    posisiNama: 'gelandang',
    nomorPunggung: 23,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Braga No. 88', kota: 'Bandung' },
  },
];

async function main() {
  await connectDB();
  console.log('Terhubung ke MongoDB...');

  await Promise.all([
    Player.deleteMany({}),
    Klub.deleteMany({}),
    Posisi.deleteMany({}),
    User.deleteMany({}),
  ]);

  const [adminHash, userHash] = await Promise.all([
    bcrypt.hash('admin123', 10),
    bcrypt.hash('user1234', 10),
  ]);

  const users = await User.insertMany([
    {
      username: 'admin',
      usernameLower: 'admin',
      passwordHash: adminHash,
      role: 'admin',
      alamat: { jalan: 'Jl. Jenderal Sudirman No. 1', kota: 'Palembang' },
    },
    {
      username: 'user',
      usernameLower: 'user',
      passwordHash: userHash,
      role: 'user',
      alamat: { jalan: 'Jl. Merdeka No. 10', kota: 'Palembang' },
    },
  ]);

  const klubs = await Klub.insertMany(DATA_KLUB);
  const posisis = await Posisi.insertMany(DATA_POSISI);

  const klubByKode = Object.fromEntries(klubs.map((k) => [k.kode, k]));
  const posisiByNama = Object.fromEntries(posisis.map((p) => [p.nama, p]));

  const playersPayload = DATA_PEMAIN.map((p) => {
    const klubDoc = klubByKode[p.klubKode];
    const posisiDoc = posisiByNama[p.posisiNama];
    return {
      nama: p.nama,
      klubId: klubDoc._id,
      posisiId: posisiDoc._id,
      klub: klubDoc.nama,
      posisi: posisiDoc.nama,
      nomorPunggung: p.nomorPunggung,
      kewarganegaraan: p.kewarganegaraan,
      alamat: p.alamat,
    };
  });

  const players = await Player.insertMany(playersPayload);

  console.log(
    `Seed selesai: ${users.length} users, ${klubs.length} klubs, ${posisis.length} posisis, dan ${players.length} players tersimpan di MongoDB.`
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Gagal menjalankan seed:', err.message);
  process.exit(1);
});
