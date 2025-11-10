import { renderHook, act } from '@testing-library/react';
import { waitFor } from '@testing-library/dom';
import { useAuth } from './useAuth';
import { AuthClient } from './index';

describe('useAuth', () => {
  let mockAuthClient: jest.Mocked<AuthClient>;

  beforeEach(() => {
    mockAuthClient = {
      login: jest.fn(),
      logout: jest.fn(),
      refresh: jest.fn(),
    } as any;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('initializes with loading state', () => {
    mockAuthClient.refresh.mockRejectedValue(new Error('Not authenticated'));

    const { result } = renderHook(() => useAuth(mockAuthClient));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('sets authenticated when refresh succeeds', async () => {
    mockAuthClient.refresh.mockResolvedValue('new-token');

    const { result } = renderHook(() => useAuth(mockAuthClient));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(mockAuthClient.refresh).toHaveBeenCalled();
  });

  it('sets not authenticated when refresh fails', async () => {
    mockAuthClient.refresh.mockRejectedValue(new Error('No token'));

    const { result } = renderHook(() => useAuth(mockAuthClient));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAuthenticated).toBe(false);
  });

  it('successfully logs in', async () => {
    mockAuthClient.refresh.mockRejectedValue(new Error('Not authenticated'));
    mockAuthClient.login.mockResolvedValue({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });

    const { result } = renderHook(() => useAuth(mockAuthClient));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.login('test@example.com', 'password');
    });

    expect(mockAuthClient.login).toHaveBeenCalledWith('test@example.com', 'password');
    expect(result.current.isAuthenticated).toBe(true);
  });

  it('successfully logs out', async () => {
    mockAuthClient.refresh.mockResolvedValue('token');
    mockAuthClient.logout.mockResolvedValue();

    const { result } = renderHook(() => useAuth(mockAuthClient));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAuthenticated).toBe(true);

    await act(async () => {
      await result.current.logout();
    });

    expect(mockAuthClient.logout).toHaveBeenCalled();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('handles login errors', async () => {
    mockAuthClient.refresh.mockRejectedValue(new Error('Not authenticated'));
    mockAuthClient.login.mockRejectedValue(new Error('Login failed'));

    const { result } = renderHook(() => useAuth(mockAuthClient));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await expect(
      act(async () => {
        await result.current.login('test@example.com', 'wrong-password');
      })
    ).rejects.toThrow('Login failed');

    expect(result.current.isAuthenticated).toBe(false);
  });

  it('handles logout errors', async () => {
    mockAuthClient.refresh.mockResolvedValue('token');
    mockAuthClient.logout.mockRejectedValue(new Error('Logout failed'));

    const { result } = renderHook(() => useAuth(mockAuthClient));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await expect(
      act(async () => {
        await result.current.logout();
      })
    ).rejects.toThrow('Logout failed');
  });
});
