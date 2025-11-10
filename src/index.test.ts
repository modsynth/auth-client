import { AuthClient } from './index';

// Mock ApiClient
class MockApiClient {
  public setAuthToken = jest.fn();
  public clearAuthToken = jest.fn();
  public post = jest.fn();
}

describe('AuthClient', () => {
  let authClient: AuthClient;
  let mockApiClient: MockApiClient;
  let localStorageMock: any;

  beforeEach(() => {
    // Mock localStorage
    localStorageMock = {
      getItem: jest.fn(),
      setItem: jest.fn(),
      removeItem: jest.fn(),
      clear: jest.fn(),
    };
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
      configurable: true,
    });

    mockApiClient = new MockApiClient();
    authClient = new AuthClient(mockApiClient as any);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('successfully logs in and stores tokens', async () => {
      const mockResponse = {
        accessToken: 'access-token-123',
        refreshToken: 'refresh-token-456',
      };
      mockApiClient.post.mockResolvedValue(mockResponse);

      const result = await authClient.login('test@example.com', 'password123');

      expect(mockApiClient.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'password123',
      });
      expect(mockApiClient.setAuthToken).toHaveBeenCalledWith('access-token-123');
      expect(localStorageMock.setItem).toHaveBeenCalledWith('refresh_token', 'refresh-token-456');
      expect(result).toEqual(mockResponse);
    });

    it('handles login with different credentials', async () => {
      const mockResponse = {
        accessToken: 'different-access-token',
        refreshToken: 'different-refresh-token',
      };
      mockApiClient.post.mockResolvedValue(mockResponse);

      await authClient.login('another@example.com', 'different-password');

      expect(mockApiClient.post).toHaveBeenCalledWith('/auth/login', {
        email: 'another@example.com',
        password: 'different-password',
      });
    });

    it('throws error when login fails', async () => {
      const error = new Error('Invalid credentials');
      mockApiClient.post.mockRejectedValue(error);

      await expect(
        authClient.login('bad@example.com', 'wrong-password')
      ).rejects.toThrow('Invalid credentials');
    });
  });

  describe('logout', () => {
    it('clears all tokens', async () => {
      await authClient.logout();

      expect(mockApiClient.clearAuthToken).toHaveBeenCalled();
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('refresh_token');
    });

    it('can be called multiple times', async () => {
      await authClient.logout();
      await authClient.logout();

      expect(mockApiClient.clearAuthToken).toHaveBeenCalledTimes(2);
      expect(localStorageMock.removeItem).toHaveBeenCalledTimes(2);
    });
  });

  describe('refresh', () => {
    it('successfully refreshes access token', async () => {
      localStorageMock.getItem.mockReturnValue('refresh-token-456');
      const mockResponse = { accessToken: 'new-access-token-789' };
      mockApiClient.post.mockResolvedValue(mockResponse);

      const result = await authClient.refresh();

      expect(localStorageMock.getItem).toHaveBeenCalledWith('refresh_token');
      expect(mockApiClient.post).toHaveBeenCalledWith('/auth/refresh', {
        refreshToken: 'refresh-token-456',
      });
      expect(mockApiClient.setAuthToken).toHaveBeenCalledWith('new-access-token-789');
      expect(result).toBe('new-access-token-789');
    });

    it('throws error when no refresh token is available', async () => {
      localStorageMock.getItem.mockReturnValue(null);

      await expect(authClient.refresh()).rejects.toThrow('No refresh token available');
    });

    it('throws error when refresh fails', async () => {
      localStorageMock.getItem.mockReturnValue('refresh-token-456');
      const error = new Error('Refresh token expired');
      mockApiClient.post.mockRejectedValue(error);

      await expect(authClient.refresh()).rejects.toThrow('Refresh token expired');
    });
  });

  describe('private methods behavior', () => {
    it('stores refresh token in localStorage', async () => {
      const mockResponse = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };
      mockApiClient.post.mockResolvedValue(mockResponse);

      await authClient.login('test@example.com', 'password');

      expect(localStorageMock.setItem).toHaveBeenCalledWith('refresh_token', 'refresh-token');
    });

    it('retrieves refresh token from localStorage', async () => {
      localStorageMock.getItem.mockReturnValue('stored-refresh-token');
      mockApiClient.post.mockResolvedValue({ accessToken: 'new-token' });

      await authClient.refresh();

      expect(localStorageMock.getItem).toHaveBeenCalledWith('refresh_token');
    });

    it('clears refresh token from localStorage on logout', async () => {
      await authClient.logout();

      expect(localStorageMock.removeItem).toHaveBeenCalledWith('refresh_token');
    });
  });

  describe('server-side rendering (window undefined)', () => {
    let originalWindow: any;
    let ssrAuthClient: AuthClient;

    beforeEach(() => {
      // Save original window
      originalWindow = global.window;

      // Temporarily remove window to simulate SSR
      delete (global as any).window;

      // Create a new client instance in SSR environment
      ssrAuthClient = new AuthClient(mockApiClient as any);
    });

    afterEach(() => {
      // Restore window
      global.window = originalWindow;
    });

    it('handles refresh when window is undefined', async () => {
      // Should throw error because getRefreshToken returns null
      await expect(ssrAuthClient.refresh()).rejects.toThrow('No refresh token available');
    });

    it('handles login when window is undefined', async () => {
      const mockResponse = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };
      mockApiClient.post.mockResolvedValue(mockResponse);

      // Login should succeed but not store refresh token
      const result = await ssrAuthClient.login('test@example.com', 'password');

      expect(result).toEqual(mockResponse);
      expect(mockApiClient.setAuthToken).toHaveBeenCalledWith('access-token');
      // localStorage methods should not be called since window is undefined
    });

    it('handles logout when window is undefined', async () => {
      // Logout should succeed without errors
      await ssrAuthClient.logout();

      expect(mockApiClient.clearAuthToken).toHaveBeenCalled();
      // localStorage removeItem should not be called since window is undefined
    });
  });
});
