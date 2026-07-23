const asyncHandler = require('../utils/asyncHandler');
const AuthService = require('../services/auth.service');

const register = asyncHandler(async (req, res) => {
  const { user, token } = await AuthService.registerUser(req.body);
  res.status(201).json({
    success: true,
    data: { user, token }
  });
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await AuthService.loginUser(req.body);
  res.status(200).json({
    success: true,
    data: { user, token }
  });
});

const getProfile = asyncHandler(async (req, res) => {
  const user = await AuthService.getUserProfile(req.user._id);
  res.status(200).json({
    success: true,
    data: { user }
  });
});

module.exports = {
  register,
  login,
  getProfile
};
