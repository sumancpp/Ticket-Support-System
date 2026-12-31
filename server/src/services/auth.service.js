const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/apiError');

const BCRYPT_COST = 10;
const JWT_EXPIRES_IN = '1d';

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID || undefined);

/**
 * Sign a short-lived JWT containing the user's ID and role.
 */
function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/**
 * Register a new customer account with email and password.
 */
async function registerUser({ name, email, password }) {
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });

  if (existing) {
    throw ApiError.conflict('Email is already registered', 'CONFLICT');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  const user = await User.create({
    name,
    email: normalizedEmail,
    passwordHash,
    role: 'customer',
  });

  const token = signToken(user);
  return { token, user: user.toJSON() };
}

/**
 * Authenticate a user by email and password.
 * Returns identical 401 errors for unknown emails, Google-only accounts, and wrong passwords.
 */
async function loginUser({ email, password }) {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user || !user.passwordHash) {
    throw ApiError.unauthorized('Invalid email or password', 'UNAUTHORIZED');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw ApiError.unauthorized('Invalid email or password', 'UNAUTHORIZED');
  }

  const token = signToken(user);
  return { token, user: user.toJSON() };
}

/**
 * Authenticate or register a customer using a Google ID token.
 * Does not auto-link to existing password accounts.
 */
async function googleLogin(credential) {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new ApiError(500, 'GOOGLE_AUTH_NOT_CONFIGURED', 'Google Sign-In is not configured');
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    throw ApiError.unauthorized('Invalid Google credential', 'UNAUTHORIZED');
  }

  if (!payload || !payload.sub || !payload.email) {
    throw ApiError.unauthorized('Invalid Google credential', 'UNAUTHORIZED');
  }

  const googleId = payload.sub;
  const email = payload.email.toLowerCase().trim();
  const name = (payload.name || email.split('@')[0]).trim();

  let user = await User.findOne({ googleId });
  if (user) {
    const token = signToken(user);
    return { token, user: user.toJSON() };
  }

  const existingByEmail = await User.findOne({ email });
  if (existingByEmail) {
    throw ApiError.conflict(
      'An account with this email already exists. Please sign in with email and password.',
      'CONFLICT'
    );
  }

  user = await User.create({
    name,
    email,
    googleId,
    role: 'customer',
  });

  const token = signToken(user);
  return { token, user: user.toJSON() };
}

/**
 * Fetch the current user profile by ID.
 */
async function getMe(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.unauthorized('User not found', 'UNAUTHORIZED');
  }
  return user.toJSON();
}

module.exports = {
  registerUser,
  loginUser,
  googleLogin,
  getMe,
};
