require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { User, hashPassword } = require('./models/User');

async function seed() {
  try {
    await connectDB();

    const usuariosIniciales = [
      {
        nombre: 'Admin Demo',
        email: 'admin@ejemplo.com',
        password: hashPassword('Admin1234!'),
        rol: 'admin',
      },
      {
        nombre: 'Luciana Scotto',
        email: 'luciana@ejemplo.com',
        password: hashPassword('Usuario1234!'),
        rol: 'usuario',
      },
    ];

    for (const data of usuariosIniciales) {
      await User.findOneAndUpdate(
        { email: data.email },
        { $setOnInsert: data },
        { upsert: true, new: true }
      );
    }

    console.log('Seed completado correctamente en MongoDB Atlas.');
  } catch (error) {
    console.error('Error ejecutando seed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();
