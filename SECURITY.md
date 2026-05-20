# DocTrack — Security Policy & Guidelines

## 🛡️ Security Overview

DocTrack implements multiple layers of security to protect user data and prevent common web vulnerabilities:

- **Authentication** — Username/password with bcrypt hashing
- **Session Management** — Secure HTTPOnly cookies with timeout
- **Rate Limiting** — Brute force protection with automatic lockout
- **Input Validation** — Whitelist validation for all user inputs
- **CSRF Protection** — SameSite cookie attributes
- **Security Headers** — Content Security Policy, X-Frame-Options, HSTS
- **Logging** — All authentication events logged for audit trails
- **Access Control** — File-based permissions via `.htaccess`

---

## 🔐 Threat Model & Protections

### **Threat: Brute Force Attacks**
**Protection:** Rate limiting
- Max 5 failed attempts per 15-minute window
- Account lockout for 15 minutes after threshold exceeded
- IP-based tracking to prevent distributed attacks

**Configuration:**
```php
LOGIN_MAX_ATTEMPTS = 5
LOGIN_LOCKOUT_DURATION = 900 seconds (15 minutes)
LOGIN_ATTEMPT_WINDOW = 900 seconds
```

**Monitoring:** Check `storage/logs/auth.log` for repeated failed attempts

---

### **Threat: Session Hijacking**
**Protection:** Secure session cookies
```php
SESSION_COOKIE_HTTPONLY = true       // Prevent JS access
SESSION_COOKIE_SECURE = true         // HTTPS only
SESSION_COOKIE_SAMESITE = 'Lax'      // CSRF protection
```

**Monitoring:** Sessions are tied to IP and User-Agent
- Suspicious session changes trigger automatic logout
- Session timeout after 8 hours of inactivity
- Activity monitoring resets timeout

---

### **Threat: Password Compromise**
**Protection:** Bcrypt password hashing
- `password_hash()` with `PASSWORD_BCRYPT` algorithm
- Cost factor of 10 (secure against GPU attacks)
- Passwords never stored in plain text

**Password Requirements:**
- Minimum 8 characters
- At least one uppercase letter (A–Z)
- At least one special character (!@#$%^&*)

**Best Practices:**
- Enforce password changes every 90 days (manual policy)
- Implement password history (prevent reuse)
- Send verification email on password change

---

### **Threat: Cross-Site Request Forgery (CSRF)**
**Protection:** SameSite cookies + Token validation (future)

**Current Implementation:**
```php
Header set Content-Security-Policy "default-src 'self';"
setcookie('session', value, ['samesite' => 'Lax'])
```

**Future Enhancement:** Add CSRF tokens to all POST forms

---

### **Threat: Cross-Site Scripting (XSS)**
**Protection:** Output encoding + Content Security Policy

**Input Sanitization:**
```php
sanitizeInput($input) // htmlspecialchars with ENT_QUOTES
```

**Output Encoding:**
- All form values sanitized before display
- JSON encoding for API responses

**CSP Headers:**
```
script-src 'self' 'unsafe-inline'
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com
```

---

### **Threat: SQL Injection**
**Protection:** Flat-file JSON (no SQL)

**If migrating to SQL:**
- Use prepared statements
- Parameterized queries
- No string concatenation in SQL

---

### **Threat: Unauthorized File Access**
**Protection:** `.htaccess` rules + Directory permissions

**Protected Directories:**
```
storage/        — User data, logs, cache
config.php      — Configuration (sensitive)
.env            — Environment variables
.git/           — Version control
```

**.htaccess Rules:**
```apache
RewriteRule ^storage/ - [F,L]
RewriteRule ^config\.php$ - [F,L]
<Directory "storage">
    php_flag engine off
</Directory>
```

---

### **Threat: Information Disclosure**
**Protection:** Error suppression + Logging

**Production Configuration:**
```php
// php.ini
display_errors = Off
log_errors = On
error_log = /var/log/php_errors.log
```

**API Error Responses:** Generic messages (no system details)
```json
{
  "ok": false,
  "code": "WRONG_PASSWORD",
  "message": "Invalid username or password."  // No "user not found"
}
```

---

## 🔑 Password Policy

### **Requirements**
- ✓ Minimum 8 characters
- ✓ At least 1 uppercase letter (A–Z)
- ✓ At least 1 special character (!@#$%^&*)
- ✗ Numbers not required (reduces password fatigue)

### **Configuration**
```php
PASSWORD_MIN_LENGTH = 8
PASSWORD_MAX_LENGTH = 128
PASSWORD_REQUIRE_UPPERCASE = true
PASSWORD_REQUIRE_LOWERCASE = true
PASSWORD_REQUIRE_NUMBERS = false
PASSWORD_REQUIRE_SPECIAL = true
```

### **Recommended Practices**
1. Use passphrase instead of single words
2. Avoid common patterns (123456, QWERTY)
3. Don't reuse passwords across services
4. Change password if suspected compromise

---

## 🔄 Session Management

### **Session Lifecycle**

```
1. User logs in
   ↓
2. PHP session created, HTTP cookie set
   ├─ HTTPOnly flag (no JS access)
   ├─ Secure flag (HTTPS only)
   ├─ SameSite=Lax (CSRF protection)
   └─ 8-hour expiration
   ↓
3. Session activity tracked
   ├─ Last activity timestamp updated
   ├─ Timeout warning at 7 hours 55 minutes
   └─ Automatic logout at 8 hours
   ↓
4. User logs out
   ├─ Session destroyed
   ├─ Cookie cleared
   └─ Logged to auth.log
```

### **Timeout & Warnings**

**Configurable Values:**
```php
SESSION_TIMEOUT = 8 * 3600        // 8 hours
SESSION_REFRESH = 30 * 60         // Refresh every 30 min
SESSION_TIMEOUT_WARN = 5 * 60     // Warn 5 min before
```

**User Experience:**
1. Modal appears 5 minutes before timeout
2. User can click "Stay Signed In"
3. Or click "Sign Out" to logout immediately
4. Session automatically destroyed if no action

---

## 📊 Monitoring & Audit

### **Authentication Log**
Location: `storage/logs/auth.log`

**Events Logged:**
```
LOGIN_SUCCESS       — Successful authentication
LOGIN_FAILED        — General failure
LOGIN_WRONG_PASSWORD — Incorrect password
LOGIN_NOT_FOUND     — User not found
LOGIN_LOCKED_OUT    — Account locked due to attempts
LOGIN_DISABLED      — Account disabled
LOGIN_INVALID_INPUT — Invalid input format
LOGOUT              — User logout
```

**Log Format:**
```
[TIMESTAMP] [STATUS] EVENT - User: USERNAME - IP: IP_ADDRESS
```

**Example:**
```
[2026-05-20 14:30:45] [SUCCESS] LOGIN_SUCCESS - User: john.doe - IP: 192.168.1.100
[2026-05-20 14:32:45] [FAILED] LOGIN_WRONG_PASSWORD - User: john.doe - IP: 192.168.1.100
[2026-05-20 14:35:12] [FAILED] LOGIN_LOCKED_OUT - User: john.doe - IP: 192.168.1.100
```

### **Audit Trails**
Enable comprehensive logging:
```php
LOG_AUTH_ATTEMPTS = true
```

**What to Monitor:**
1. **Failed Login Patterns**
   - Same user, multiple IPs (distributed attack)
   - Multiple users, same IP (credential stuffing)
   - Rapid-fire attempts (automated attack)

2. **Account Anomalies**
   - Unusual login times
   - Unusual locations/IPs
   - Successful login after many failures

3. **System Changes**
   - New user creation
   - Permission changes
   - Role/group changes

---

## 🚨 Incident Response

### **Suspected Breach**

**Immediate Actions:**
1. Disable affected user account
   ```json
   // In storage/users.json
   { "username": "compromised", "active": false }
   ```

2. Force logout all sessions
   ```bash
   rm -f storage/cache/login_attempts.json
   ```

3. Review logs for unauthorized access
   ```bash
   grep "compromised" storage/logs/auth.log
   ```

4. Notify affected users

5. Reset passwords

### **Brute Force Attack**

**Detection:**
```bash
# Find all lockouts
grep "LOGIN_LOCKED_OUT" storage/logs/auth.log | wc -l

# Show IPs with most attempts
grep "FAILED" storage/logs/auth.log | grep -oP 'IP: \K[^-]+' | sort | uniq -c
```

**Response:**
1. Temporarily block attacker IP in firewall
2. Reset login attempt counter for legitimate users
3. Implement rate limiting at firewall level (future)

### **Session Hijacking Suspected**

**Signs:**
- Session used from different IPs
- Session used from different user agents
- Unusual document access patterns

**Response:**
1. Invalidate all sessions
2. Force password reset
3. Enable 2FA (future feature)

---

## 🔗 Security Headers

All production deployments should include:

```apache
X-Content-Type-Options: nosniff                    # Prevent MIME sniffing
X-Frame-Options: SAMEORIGIN                        # Prevent clickjacking
X-XSS-Protection: 1; mode=block                    # Enable XSS filter
Strict-Transport-Security: max-age=31536000        # Force HTTPS for 1 year
Content-Security-Policy: default-src 'self'        # Restrict resource loading
Referrer-Policy: strict-origin-when-cross-origin   # Control referrer info
Permissions-Policy: geolocation=(), microphone=()  # Restrict APIs
```

**Verify Headers:**
```bash
curl -I https://yourdomain.com/frontend/login.html | grep -i "X-"
```

---

## 🧪 Security Testing Checklist

- [ ] SQL injection tests (NA — flat-file)
- [ ] XSS payload testing in login fields
- [ ] CSRF token validation
- [ ] Session timeout behavior
- [ ] Rate limiting triggers
- [ ] Password validation rules
- [ ] Error message information leakage
- [ ] HTTPS redirect
- [ ] Secure cookie flags
- [ ] CORS misconfiguration
- [ ] File upload validation (if enabled)
- [ ] Authorization checks (future)

---

## 📚 Security References

- [OWASP Top 10](https://owasp.org/Top10/)
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [PHP Security Guide](https://www.php.net/manual/en/security.php)
- [Mozilla Web Security](https://infosec.mozilla.org/)

---

## 🔐 Best Practices Summary

1. **Always use HTTPS** in production
2. **Keep PHP updated** to latest security patches
3. **Monitor logs regularly** for suspicious activity
4. **Implement principle of least privilege** for file permissions
5. **Use strong passwords** and enforce policies
6. **Never store sensitive data** in version control
7. **Regular security audits** and penetration testing
8. **Backup data regularly** (including `users.json`)
9. **Document all changes** for audit trails
10. **Educate users** about phishing and social engineering

---

Last Updated: May 20, 2026
DocTrack Security v2.1
