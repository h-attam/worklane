import { verifyToken } from '../services/authService.js';

export const protect = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Yetkilendirme eksik.' });
  }
  const token = header.replace('Bearer ', '').trim();
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ message: 'Token geçersiz.' });
  }
  req.user = payload;
  next();
};

export const requireRole = (role) => (req, res, next) => {
  if (req.user?.role !== role) {
    return res.status(403).json({ message: 'Bu işlem için izin yok.' });
  }
  next();
};
