# Auth Client

[![npm version](https://badge.fury.io/js/%40modsynth%2Fauth-client.svg)](https://www.npmjs.com/package/@modsynth/auth-client)
[![npm downloads](https://img.shields.io/npm/dm/@modsynth/auth-client.svg)](https://www.npmjs.com/package/@modsynth/auth-client)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> Authentication client for frontend (JWT + OAuth2.0)

Part of the [Modsynth](https://github.com/modsynth) ecosystem.

## Features

- JWT token management
- Login/logout functionality
- Token refresh
- React hooks for authentication state
- ✨ **JWT Utilities**: Token decode, expiration check (v0.2.0)
- ✨ **Token Storage**: Secure localStorage management (v0.2.0)

## What's New in v0.2.0

- **JWT Utilities**: `decodeToken()`, `isTokenExpired()` helper functions
- **Token Storage**: `tokenStorage` for secure token management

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

Current version: `v0.2.0`

## License

MIT
