const authService = require('../services/auth.service');
const { sendSuccess } = require('../utils/apiResponse');

async function register(req, res, next) {
  try {
    const result = await authService.registerUser(req.body);
    return sendSuccess(res, result, 201);
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.body);
    return sendSuccess(res, result, 200);
  } catch (err) {
    return next(err);
  }
}

async function google(req, res, next) {
  try {
    const idToken = req.body.idToken || req.body.credential;
    const result = await authService.googleLogin(idToken);
    return sendSuccess(res, result, 200);
  } catch (err) {
    return next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await authService.getMe(req.user._id);
    return sendSuccess(res, user, 200);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  google,
  me,
};
