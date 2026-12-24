import jwt from 'jsonwebtoken';

const userAuth = (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Please log in to continue' });
  }

  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).userId;
  } catch {
    return res.status(401).json({ success: false, message: 'Your session has expired. Please log in again.' });
  }
  return next();
};

export default userAuth;
