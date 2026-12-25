import UserModel from '../models/userModel.js';

export const getUserProfile = async (req, res) => {
  const user = await UserModel.findById(req.userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  return res.json({
    success: true,
    userData: {
      id: user.id,
      username: user.username,
      email: user.email,
      isAdmin: user.role === 'admin',
      isAccountVerified: user.isAccountVerified,
      createdAt: user.createdAt,
    },
  });
};
