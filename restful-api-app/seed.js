// seed.js
// Mengisi database MongoDB dengan akun uji (admin & user) dan data awal pemain.
// Aman dijalankan berulang: data lama dihapus dulu agar tidak duplikat.
const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');
const { Player } = require('./models/playerModel');
const { User } = require('./models/userModel');

const DATA_PEMAIN = [
  {
    nama: 'Fajar Ramadhan',
    klub: 'Garuda FC',
    posisi: 'gelandang',
    nomorPunggung: 8,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Sudirman No. 12', kota: 'Palembang' },
  },
  {
    nama: 'Rizky Pratama',
    klub: 'Sriwijaya United',
    posisi: 'penyerang',
    nomorPunggung: 9,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Jakabaring No. 5', kota: 'Palembang' },
  },
  {
    nama: 'Andi Saputra',
    klub: 'Palembang FC',
    posisi: 'bek',
    nomorPunggung: 4,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Veteran No. 21', kota: 'Bandung' },
  },
  {
    nama: 'Nadeo Argawinata',
    klub: 'Sriwijaya United',
    posisi: 'kiper',
    nomorPunggung: 1,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Demang Lebar Daun No. 18', kota: 'Palembang' },
  },
  {
    nama: 'Pratama Arhan',
    klub: 'Persib Bandung',
    posisi: 'bek',
    nomorPunggung: 12,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Asia Afrika No. 45', kota: 'Bandung' },
  },
  {
    nama: 'Rizky Ridho',
    klub: 'Persija Jakarta',
    posisi: 'bek',
    nomorPunggung: 5,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. MH Thamrin No. 10', kota: 'Jakarta' },
  },
  {
    nama: 'Witan Sulaeman',
    klub: 'Persija Jakarta',
    posisi: 'penyerang',
    nomorPunggung: 7,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Gatot Subroto No. 33', kota: 'Jakarta' },
  },
  {
    nama: 'Saddil Ramdani',
    klub: 'Garuda FC',
    posisi: 'penyerang',
    nomorPunggung: 11,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Basuki Rahmat No. 9', kota: 'Surabaya' },
  },
  {
    nama: 'Marselino Ferdinan',
    klub: 'Persib Bandung',
    posisi: 'gelandang',
    nomorPunggung: 10,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Dago No. 72', kota: 'Bandung' },
  },
  {
    nama: 'Kurnia Meiga',
    klub: 'Garuda FC',
    posisi: 'kiper',
    nomorPunggung: 20,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Ijen No. 14', kota: 'Malang' },
  },
  {
    nama: 'Irfan Bachdim',
    klub: 'Sriwijaya United',
    posisi: 'penyerang',
    nomorPunggung: 17,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Merdeka No. 28', kota: 'Palembang' },
  },
  {
    nama: 'Marc Klok',
    klub: 'Persib Bandung',
    posisi: 'gelandang',
    nomorPunggung: 23,
    kewarganegaraan: 'Indonesia',
    alamat: { jalan: 'Jl. Braga No. 88', kota: 'Bandung' },
  },
];

async function main() {
  await connectDB();
  console.log('Terhubung ke MongoDB...');

  await Promise.all([Player.deleteMany({}), User.deleteMany({})]);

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

  const players = await Player.insertMany(DATA_PEMAIN);

  console.log(
    `Seed selesai: ${users.length} user (admin & user) dan ${players.length} pemain tersimpan di MongoDB.`
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Gagal menjalankan seed:', err.message);
  process.exit(1);
});
