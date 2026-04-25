const { admin } = require('../services/firebaseService');

/**
 * Chức năng: Xác thực JWT Firebase từ header Authorization
 * Input: req.headers.authorization - Bearer <idToken>
 * Output: Tiếp tục thực thi hoặc trả về 401 khi không hợp lệ
 */
async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid authorization header' });
  }

  const idToken = authHeader.split(' ')[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
    };
    next();
  } catch (error) {
    console.error('authMiddleware verifyIdToken error:', error);
    res.status(401).json({ error: 'Invalid or expired auth token' });
  }
}

module.exports = authMiddleware;
