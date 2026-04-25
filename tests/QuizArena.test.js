/**
 * Unit test cho QuizArena component.
 * Mục tiêu: đảm bảo logic handleAnswer và reward hoạt động đúng.
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import QuizArena from '../src/client/components/QuizArena';

// Mock useAuth
const mockAuthFetch = jest.fn();
const mockUser = { uid: 'test-user' };

jest.mock('../src/client/context/AuthContext', () => ({
  useAuth: () => ({
    authFetch: mockAuthFetch,
    user: mockUser
  })
}));

describe('QuizArena', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock successful quiz load
    mockAuthFetch.mockResolvedValueOnce({
      json: () => Promise.resolve({
        questions: [
          {
            id: 'q1',
            type: 'vocab',
            prompt: 'Từ vựng: 你好 (nǐ hǎo)',
            pinyin: 'nǐ hǎo',
            choices: ['hello', 'goodbye', 'thank you', 'sorry'],
            answer: 'hello'
          },
          {
            id: 'q2',
            type: 'hanzi',
            prompt: 'Hán tự: 好',
            choices: ['good', 'bad', 'big', 'small'],
            answer: 'good'
          }
        ]
      })
    });
  });

  /**
   * Chức năng: Test render component ban đầu
   * Input: Không có
   * Output: Hiển thị loading state
   */
  test('renders loading state initially', () => {
    render(<QuizArena />);
    expect(screen.getByText('Đang tải Đấu Trường Vượt Ải...')).toBeInTheDocument();
  });

  /**
   * Chức năng: Test load quiz thành công
   * Input: Mock API trả về questions
   * Output: Hiển thị câu hỏi đầu tiên
   */
  test('loads and displays first question', async () => {
    render(<QuizArena />);

    await waitFor(() => {
      expect(screen.getByText('ĐẤU TRƯỜNG VƯỢT ẢI')).toBeInTheDocument();
      expect(screen.getByText('Từ vựng: 你好 (nǐ hǎo)')).toBeInTheDocument();
    });
  });

  /**
   * Chức năng: Test trả lời đúng và nhận reward
   * Input: Click vào choice đúng
   * Output: Hiển thị feedback correct và gọi reward API
   */
  test('handles correct answer and rewards user', async () => {
    // Mock reward API
    mockAuthFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        reward: { xp: 10, coins: 8 }
      })
    });

    render(<QuizArena />);

    await waitFor(() => {
      expect(screen.getByText('hello')).toBeInTheDocument();
    });

    // Click correct answer
    fireEvent.click(screen.getByText('hello'));

    await waitFor(() => {
      expect(screen.getByText('Chính xác! Phần thưởng đã được thêm vào tài khoản.')).toBeInTheDocument();
      expect(mockAuthFetch).toHaveBeenCalledWith('/api/users/test-user/reward', {
        method: 'POST',
        body: JSON.stringify({ type: 'vocab' })
      });
    });
  });

  /**
   * Chức năng: Test trả lời sai
   * Input: Click vào choice sai
   * Output: Hiển thị feedback wrong và không gọi reward
   */
  test('handles incorrect answer', async () => {
    render(<QuizArena />);

    await waitFor(() => {
      expect(screen.getByText('goodbye')).toBeInTheDocument();
    });

    // Click incorrect answer
    fireEvent.click(screen.getByText('goodbye'));

    await waitFor(() => {
      expect(screen.getByText('Sai rồi! Hãy học thêm và thử lại.')).toBeInTheDocument();
      // Should not call reward API for wrong answer
      expect(mockAuthFetch).toHaveBeenCalledTimes(1); // Only the initial quiz load
    });
  });

  /**
   * Chức năng: Test chuyển sang câu hỏi tiếp theo
   * Input: Trả lời đúng câu đầu
   * Output: Hiển thị câu hỏi thứ hai
   */
  test('moves to next question after answering', async () => {
    // Mock reward API
    mockAuthFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        reward: { xp: 10, coins: 8 }
      })
    });

    render(<QuizArena />);

    await waitFor(() => {
      expect(screen.getByText('Từ vựng: 你好 (nǐ hǎo)')).toBeInTheDocument();
    });

    // Answer first question correctly
    fireEvent.click(screen.getByText('hello'));

    await waitFor(() => {
      expect(screen.getByText('Hán tự: 好')).toBeInTheDocument();
    });
  });

  /**
   * Chức năng: Test hoàn thành quiz
   * Input: Trả lời hết tất cả câu hỏi
   * Output: Hiển thị màn hình kết thúc
   */
  test('shows completion screen after all questions', async () => {
    // Mock reward API for both questions
    mockAuthFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        reward: { xp: 10, coins: 8 }
      })
    });

    render(<QuizArena />);

    await waitFor(() => {
      expect(screen.getByText('Từ vựng: 你好 (nǐ hǎo)')).toBeInTheDocument();
    });

    // Answer first question
    fireEvent.click(screen.getByText('hello'));

    await waitFor(() => {
      expect(screen.getByText('Hán tự: 好')).toBeInTheDocument();
    });

    // Answer second question
    fireEvent.click(screen.getByText('good'));

    await waitFor(() => {
      expect(screen.getByText('Hoàn thành Đấu Trường!')).toBeInTheDocument();
      expect(screen.getByText(/Bạn đã vượt qua 2 câu hỏi/)).toBeInTheDocument();
    });
  });

  /**
   * Chức năng: Test xử lý lỗi khi load quiz
   * Input: Mock API reject
   * Output: Hiển thị error message
   */
  test('handles quiz loading error', async () => {
    mockAuthFetch.mockRejectedValueOnce(new Error('Network error'));

    render(<QuizArena />);

    await waitFor(() => {
      expect(screen.getByText('Không tải được quiz arena.')).toBeInTheDocument();
    });
  });
});