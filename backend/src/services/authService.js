import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/appError.js';
import {
  findUserById,
  findUserByUsername,
  getStoreProfileByUsername,
} from '../models/userModel.js';

function formatAuthPayload(userRecord, storeRecord) {
  return {
    user: {
      id: userRecord.id,
      username: userRecord.username,
      ownerName: userRecord.owner_name,
      roleLabel: userRecord.role_label,
      initials: userRecord.initials,
    },
    store: {
      appName: storeRecord?.app_name || 'SembakoTrack',
      storeName: storeRecord?.store_name || 'Toko Bapak Affan',
    },
  };
}

export async function loginUser({ username, password, rememberMe = true }) {
  const userRecord = await findUserByUsername(username.trim());

  if (!userRecord) {
    throw new AppError('Nama pengguna atau kata sandi salah.', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, userRecord.password_hash);
  if (!isPasswordValid) {
    throw new AppError('Nama pengguna atau kata sandi salah.', 401);
  }

  const expiresIn = rememberMe ? env.jwt.expiresIn : '1d';
  const token = jwt.sign(
    {
      sub: userRecord.id,
      username: userRecord.username,
    },
    env.jwt.secret,
    { expiresIn }
  );

  const storeRecord = await getStoreProfileByUsername(userRecord.username);

  return {
    token,
    rememberMe: Boolean(rememberMe),
    ...formatAuthPayload(userRecord, storeRecord),
  };
}

export async function getCurrentSession(userId) {
  const userRecord = await findUserById(userId);
  if (!userRecord) {
    throw new AppError('Akun pengguna tidak ditemukan.', 401);
  }

  const storeRecord = await getStoreProfileByUsername(userRecord.username);
  return formatAuthPayload(userRecord, storeRecord);
}
