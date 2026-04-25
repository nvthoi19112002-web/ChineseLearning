/**
 * Unit test cho PrivateRoute component.
 * Mục tiêu: đảm bảo redirect về `/login` khi user chưa xác thực.
 */
import { Navigate } from 'react-router-dom';
import PrivateRoute from '../src/client/components/PrivateRoute';

const mockUseAuth = jest.fn();

jest.mock('../src/client/context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

describe('PrivateRoute', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it('redirects to /login when the user is not authenticated', () => {
    mockUseAuth.mockReturnValue({ loading: false, user: null });

    const child = <div>Secret Dashboard</div>;
    const element = PrivateRoute({ children: child });

    expect(element.type).toBe(Navigate);
    expect(element.props).toMatchObject({ to: '/login', replace: true });
  });

  it('renders children when the user is authenticated', () => {
    mockUseAuth.mockReturnValue({ loading: false, user: { uid: 'abc123' } });

    const child = <div>Secret Dashboard</div>;
    const element = PrivateRoute({ children: child });

    expect(element).toBe(child);
  });
});
