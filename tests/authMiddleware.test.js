const authMiddleware = require('../src/middleware/authMiddleware');
const firebaseService = require('../src/services/firebaseService');

jest.mock('../src/services/firebaseService', () => ({
  admin: {
    auth: jest.fn()
  }
}));

describe('authMiddleware', () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = { headers: {} };
    res = {
      status: jest.fn(() => res),
      json: jest.fn(() => res)
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  /**
   * Chức năng: Kiểm tra middleware trả về lỗi khi không có authorization header
   * Input: req.headers thiếu hoặc không hợp lệ
   * Output: res.status(401).json
   */
  test('should return 401 if authorization header is missing', async () => {
    await authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Missing or invalid authorization header' });
    expect(next).not.toHaveBeenCalled();
  });

  /**
   * Chức năng: Kiểm tra middleware trả về lỗi khi token không hợp lệ
   * Input: req.headers.authorization với token không hợp lệ
   * Output: res.status(401).json
   */
  test('should return 401 when token verification fails', async () => {
    req.headers.authorization = 'Bearer invalid-token';
    const verifyIdToken = jest.fn().mockRejectedValue(new Error('Invalid token'));
    firebaseService.admin.auth.mockReturnValue({ verifyIdToken });

    await authMiddleware(req, res, next);

    expect(firebaseService.admin.auth).toHaveBeenCalled();
    expect(verifyIdToken).toHaveBeenCalledWith('invalid-token');
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Invalid or expired auth token' });
    expect(next).not.toHaveBeenCalled();
  });

  /**
   * Chức năng: Kiểm tra middleware cho phép xử lý tiếp khi token hợp lệ
   * Input: req.headers.authorization với token hợp lệ
   * Output: req.user được set và next() được gọi
   */
  test('should set req.user and call next on valid token', async () => {
    req.headers.authorization = 'Bearer valid-token';
    const decodedToken = { uid: 'user1', email: 'user@test.com' };
    const verifyIdToken = jest.fn().mockResolvedValue(decodedToken);
    firebaseService.admin.auth.mockReturnValue({ verifyIdToken });

    await authMiddleware(req, res, next);

    expect(firebaseService.admin.auth).toHaveBeenCalled();
    expect(verifyIdToken).toHaveBeenCalledWith('valid-token');
    expect(req.user).toEqual({ uid: 'user1', email: 'user@test.com' });
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });
});
