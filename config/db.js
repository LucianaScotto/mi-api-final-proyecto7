const mongoose = require('mongoose');

let cached = global.__mongooseCache;
if (!cached) {
  cached = global.__mongooseCache = { conn: null, promise: null };
}

async function connectDB() {
  // Si ya hay una conexión activa, la reutilizamos
  if (cached.conn) {
    return cached.conn;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('La variable de entorno MONGODB_URI no está definida.');
  }

  // Iniciamos la promesa de conexión una sola vez
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, { bufferCommands: false })
      .then((mongooseInstance) => mongooseInstance);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Si falla, limpiamos la promesa para permitir reintentos
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

module.exports = connectDB;
