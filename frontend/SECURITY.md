# Security Configuration and Best Practices

## Frontend Security

### 1. Content Security Policy (CSP)
Recommended CSP headers to be configured on the server:

```http
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  font-src 'self' data:;
  connect-src 'self' http://localhost:3001 https://api.yourdomain.com;
  media-src 'self';
  object-src 'none';
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
```

### 2. HTTP Security Headers

Configure these headers on your backend server:

```http
# Prevent clickjacking
X-Frame-Options: DENY

# Prevent MIME type sniffing
X-Content-Type-Options: nosniff

# Enable XSS filter
X-XSS-Protection: 1; mode=block

# Restrict referrer information
Referrer-Policy: strict-origin-when-cross-origin

# Force HTTPS (in production)
Strict-Transport-Security: max-age=31536000; includeSubDomains

# HSTS (not applicable for HTTP)
# Strict-Transport-Security: max-age=31536000
```

### 3. Environment Variables

**Never commit sensitive data to git:**

✅ **Safe to commit:**
- API URLs
- Feature flags
- Non-sensitive configuration

❌ **Never commit:**
- API keys
- Database passwords
- JWT secrets
- Private keys

**Example `.env` file:**
```env
VITE_API_URL=http://localhost:3001/api
VITE_APP_NAME=人生任务规划
```

### 4. Authentication & Token Management

**Current Implementation:**
- ✅ Access Token stored in memory (Zustand)
- ✅ Refresh Token stored in HttpOnly Cookie
- ✅ Automatic token refresh on 401 errors
- ✅ Token expiration handling

**Security Measures:**
- Access Token expires in 15 minutes
- Refresh Token expires in 7 days
- Tokens are validated on every request
- Clear tokens on logout

### 5. API Security

**Client-side:**
```typescript
// ✅ DO: Use interceptors for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
    }
    return Promise.reject(error);
  }
);

// ❌ DON'T: Store sensitive data in localStorage
localStorage.setItem('token', token); // NEVER DO THIS

// ✅ DO: Use HttpOnly cookies for refresh tokens
// This is handled by the backend
```

### 6. Input Validation

**Frontend Validation (User Experience):**
```typescript
// Validate user input before sending to API
const validateEmail = (email: string) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// ✅ Always validate on backend as well
// Frontend validation is for UX only
```

### 7. XSS Prevention

**Current Protections:**
- React automatically escapes JSX content
- Avoid `dangerouslySetInnerHTML` unless absolutely necessary
- Sanitize user input before rendering

```typescript
// ❌ AVOID: dangerouslySetInnerHTML
<div dangerouslySetInnerHTML={{ __html: userContent }} />

// ✅ USE: React's built-in escaping
<div>{userContent}</div>

// ✅ OR: Use a sanitization library (DOMPurify)
import DOMPurify from 'dompurify';
const clean = DOMPurify.sanitize(userContent);
```

### 8. Error Handling

**Don't expose sensitive information:**

```typescript
// ❌ DON'T: Expose internal errors
catch (error) {
  alert(`Database error: ${error.message}`); // BAD
}

// ✅ DO: Show generic error messages
catch (error) {
  console.error('Error:', error); // Log for developers
  message.error('操作失败，请稍后重试'); // User-friendly message
}
```

### 9. Password Requirements

**Current Implementation:**
- Minimum 8 characters
- Must contain uppercase and lowercase letters
- Must contain at least one number

```typescript
rules: [
  { required: true, message: '请输入新密码' },
  { min: 8, message: '密码至少8个字符' },
  {
    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    message: '密码必须包含大小写字母和数字',
  },
]
```

### 10. CORS Configuration

**Backend CORS Settings:**
```typescript
// In Express backend
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true, // Allow cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
```

## Deployment Checklist

### Pre-Deployment:

- [ ] Remove all `console.log()` from production code
- [ ] Set environment variables for production
- [ ] Enable HTTPS only
- [ ] Configure security headers
- [ ] Enable rate limiting
- [ ] Set up monitoring and logging
- [ ] Test authentication flow
- [ ] Verify CORS settings
- [ ] Check for exposed API keys
- [ ] Review error messages for sensitive info

### Post-Deployment:

- [ ] Test all authentication flows
- [ ] Verify token refresh works
- [ ] Check mobile responsiveness
- [ ] Test on multiple browsers
- [ ] Monitor API response times
- [ ] Review error logs
- [ ] Test forgot password flow
- [ ] Verify data encryption

## Security Tools

### Recommended Tools:

1. **npm audit** - Check for vulnerable dependencies
   ```bash
   npm audit
   npm audit fix
   ```

2. **ESLint** - Code quality and security
   ```bash
   npm run lint
   ```

3. **TypeScript** - Type safety
   ```bash
   npm run build
   ```

4. **OWASP ZAP** - Security testing (optional)

## Monitoring

**Key Metrics to Monitor:**
- Failed login attempts
- Unusual API usage patterns
- Error rates
- Response times
- Token refresh failures

**Alert On:**
- More than 5 failed logins per IP per minute
- API error rate > 5%
- Response time > 2 seconds
- Any 500 errors

## Regular Security Tasks

- [ ] Weekly: Review error logs
- [ ] Monthly: Update dependencies
- [ ] Monthly: Review access logs
- [ ] Quarterly: Security audit
- [ ] Annually: Penetration testing
