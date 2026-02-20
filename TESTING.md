# Testing Requirements

This document outlines the tests that should be written once a testing framework is set up.

## Required Test Coverage

### Route Protection Tests

#### Middleware Tests (`frontend/middleware.ts`)
- **Test**: Unauthenticated user accessing protected route redirects to signin
  - Should redirect `/dashboard` → `/signin?redirect=/dashboard`
  - Should redirect `/profile` → `/signin?redirect=/profile`
  
- **Test**: Authenticated user accessing auth pages redirects to dashboard
  - Should redirect `/signin` → `/dashboard` (when token exists)
  - Should redirect `/signup` → `/dashboard` (when token exists)
  - Should redirect `/forgot-password` → `/dashboard` (when token exists)

- **Test**: Public routes remain accessible
  - Should allow access to `/`, `/terms`, `/privacy` without token

#### RouteGuard Component Tests (`frontend/components/auth/RouteGuard.tsx`)
- **Test**: requireAuth prop redirects unauthenticated users
  - Should redirect to signin when user is not authenticated
  - Should preserve redirect URL in query params
  
- **Test**: requireGuest prop redirects authenticated users
  - Should redirect to dashboard when user is authenticated
  
- **Test**: Component renders children when auth state matches requirement
  - Should render children when authenticated and requireAuth=true
  - Should render children when not authenticated and requireGuest=true

### Authentication Hook Tests (`frontend/lib/hooks/useAuth.ts`)
- **Test**: setTokens stores tokens in localStorage and cookies
  - Should store accessToken in localStorage
  - Should store refreshToken in localStorage
  - Should set accessToken cookie
  - Should set refreshToken cookie
  
- **Test**: logout clears tokens from localStorage and cookies
  - Should remove tokens from localStorage
  - Should clear cookies
  - Should redirect to signin
  
- **Test**: isAuthenticated checks token existence
  - Should return true when token exists
  - Should return false when token doesn't exist

### Sign In Page Tests (`frontend/app/signin/page.tsx`)
- **Test**: Successful login stores tokens and redirects
  - Should call login mutation with credentials
  - Should store tokens on success
  - Should redirect to dashboard (or redirect URL)
  - Should show success toast
  
- **Test**: Failed login shows error message
  - Should display error toast on failure
  - Should not redirect on failure
  
- **Test**: Authenticated user is redirected away
  - Should redirect to dashboard if already authenticated

### Sign Up Page Tests (`frontend/app/signup/page.tsx`)
- **Test**: Create Account button disabled until terms accepted
  - Should be disabled when terms=false
  - Should be enabled when terms=true
  
- **Test**: Successful signup redirects to verify-email
  - Should call signup mutation
  - Should redirect to verify-email page on success
  
- **Test**: Authenticated user is redirected away
  - Should redirect to dashboard if already authenticated

### Forgot Password Page Tests (`frontend/app/forgot-password/page.tsx`)
- **Test**: Successful password reset request shows success message
  - Should call forgotPassword mutation
  - Should show success toast
  - Should reset form
  
- **Test**: Authenticated user is redirected away
  - Should redirect to dashboard if already authenticated

### Reset Password Page Tests (`frontend/app/reset-password/page.tsx`)
- **Test**: Missing token redirects to forgot-password
  - Should redirect if no token in URL
  
- **Test**: Successful password reset redirects to signin
  - Should call resetPassword mutation with token and password
  - Should show success message
  - Should redirect to signin after 3 seconds
  
- **Test**: Password confirmation validation
  - Should show error if passwords don't match
  - Should validate password strength

### Navbar Component Tests (`frontend/components/Navbar.tsx`)
- **Test**: Authenticated user sees dropdown menu
  - Should render Avatar instead of Login/Signup buttons
  - Should render DropdownMenuContent when clicked
  - Should display user name/email in dropdown
  - Should have Dashboard, Settings, and Log out options
  
- **Test**: Unauthenticated user sees login/signup buttons
  - Should render "Log In" and "Play Now" buttons
  - Should not render Avatar
  
- **Test**: Logout functionality
  - Should call logout() from useAuth hook
  - Should redirect to /signin (handled by logout function)

### API Slice Tests (`frontend/lib/redux/api/apiSlice.ts`)
- **Test**: transformResponse unwraps ApiResponse correctly
  - Should return data from { status: true, message: "...", data: {...} }
  - Should throw error if status is false
  
- **Test**: Base query includes Authorization header
  - Should add Bearer token to headers when token exists
  - Should not add header when token doesn't exist

## Testing Framework Recommendation

For Next.js projects, we recommend:
- **Jest** + **React Testing Library** for component and hook tests
- **@testing-library/react** for React component testing
- **@testing-library/jest-dom** for DOM matchers
- **@testing-library/user-event** for user interaction simulation

## Setup Required

To enable testing, add to `package.json`:
```json
{
  "devDependencies": {
    "@testing-library/react": "^14.0.0",
    "@testing-library/jest-dom": "^6.1.0",
    "@testing-library/user-event": "^14.5.0",
    "jest": "^29.7.0",
    "jest-environment-jsdom": "^29.7.0"
  },
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch"
  }
}
```

## Note

Tests cannot be written until a testing framework is configured. The above tests should be implemented once Jest/React Testing Library is set up.
