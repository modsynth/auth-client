import { ApiClient } from '@modsynth/api-client';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export class AuthClient {
  private apiClient: ApiClient;

  constructor(apiClient: ApiClient) {
    this.apiClient = apiClient;
  }

  async login(email: string, password: string): Promise<AuthTokens> {
    const response = await this.apiClient.post<AuthTokens>('/auth/login', { email, password });
    this.apiClient.setAuthToken(response.accessToken);
    this.storeRefreshToken(response.refreshToken);
    return response;
  }

  async logout(): Promise<void> {
    this.apiClient.clearAuthToken();
    this.clearRefreshToken();
  }

  async refresh(): Promise<string> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    const response = await this.apiClient.post<{ accessToken: string }>('/auth/refresh', { refreshToken });
    this.apiClient.setAuthToken(response.accessToken);
    return response.accessToken;
  }

  private storeRefreshToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('refresh_token', token);
    }
  }

  private getRefreshToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('refresh_token');
    }
    return null;
  }

  private clearRefreshToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('refresh_token');
    }
  }
}

// Utilities
export {
  decodeJWT,
  isTokenExpired,
  getTokenExpiresIn,
  tokenStorage,
} from './utils';
export type { JWTPayload } from './utils';

export default AuthClient;
