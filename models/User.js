const mongoose = require('mongoose');
const crypto = require('crypto');

const userSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      select: false, // Nunca se devuelve en consultas find() salvo petición explícita
    },
    rol: {
      type: String,
      enum: ['usuario', 'admin'],
      default: 'usuario',
    },
  },
  {
    timestamps: true, // Añade createdAt y updatedAt automáticamente
  }
);

/** Genera un hash seguro con sal aleatoria en formato salt:hash */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

/** Compara una contraseña en texto plano contra un hash salt:hash en tiempo constante */
function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(':');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  const storedKey = Buffer.from(keyHex, 'hex');

  if (derivedKey.length !== storedKey.length) {
    return false;
  }
  return crypto.timingSafeEqual(derivedKey, storedKey);
}

const User = mongoose.models.User || mongoose.model('User', userSchema);

module.exports = { User, hashPassword, verifyPassword };