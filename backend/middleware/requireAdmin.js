import UserModel from '../models/userModel.js';

// Runs after userAuth. The role is read from the database on every request,
// so removing it takes effect immediately.
const requireAdmin = async (req, res, next) => {
  const isAdmin = await UserModel.exists({ _id: req.userId, role: 'admin' });
  if (!isAdmin) {
    return res.status(403).json({ success: false, message: 'Only an admin can manage products' });
  }
  return next();
};

export default requireAdmin;
