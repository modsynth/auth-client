# Auth Client

> Authentication client for frontend (JWT + OAuth2.0)

Part of the [Modsynth](https://github.com/modsynth) ecosystem.

## Features

- JWT token management
- Login/logout functionality
- Token refresh
- React hooks for authentication state

## Installation

```bash
npm install @modsynth/auth-client @modsynth/api-client
```

## Quick Start

```tsx
import { AuthClient } from '@modsynth/auth-client';
import { ApiClient } from '@modsynth/api-client';
import { useAuth } from '@modsynth/auth-client/useAuth';

const apiClient = new ApiClient({ baseURL: 'https://api.example.com' });
const authClient = new AuthClient(apiClient);

function App() {
  const { isAuthenticated, isLoading, login, logout } = useAuth(authClient);

  if (isLoading) return <div>Loading...</div>;

  return isAuthenticated ? (
    <button onClick={logout}>Logout</button>
  ) : (
    <button onClick={() => login('user@example.com', 'password')}>Login</button>
  );
}
```

## Version

Current version: `v0.1.0`

## License

MIT
