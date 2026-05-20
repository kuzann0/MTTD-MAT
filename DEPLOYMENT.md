# DocTrack — Deployment & Security Guide

## ✅ Production-Ready Features Implemented

### **Security Enhancements**
- ✓ **Rate Limiting** — Prevents brute force attacks (5 attempts, 15-minute lockout)
- ✓ **Secure Session Management** — HTTPOnly, Secure, SameSite cookies
- ✓ **CSRF Protection** — SameSite cookie attribute
- ✓ **Security Headers** — X-Content-Type-Options, X-Frame-Options, CSP, HSTS
- ✓ **Input Validation & Sanitization** — Username and password format checking
- ✓ **Logging** — Auth events logged to `storage/logs/auth.log`
- ✓ **Password Hashing** — bcrypt with cost factor 10
- ✓ **Sensitive File Protection** — `.htaccess` prevents access to storage, config, .git

### **User Experience**
- ✓ **Remember Me** — 30-day session option
- ✓ **Session Timeout Warning** — Users warned 5 minutes before expiration
- ✓ **Logout Endpoint** — Proper session cleanup
- ✓ **Better Error Messages** — Clear feedback for different failure scenarios
- ✓ **Activity Monitoring** — Session refreshes on user activity
- ✓ **Dark Mode** — Theme persistence with localStorage

### **Performance & Caching**
- ✓ **Asset Caching** — Long-lived cache headers for static files
- ✓ **Compression-Ready** — `.htaccess` configured for gzip
- ✓ **Directory Listing Disabled** — Security through obscurity

---

## 🚀 Deployment Instructions

### **Prerequisites**
- PHP 8.0+
- Apache with `mod_rewrite` enabled (or Nginx with proper config)
- HTTPS certificate (strongly recommended for production)

### **Step 1: Prepare Environment**

Copy the example env file and configure:
```bash
cp .env.example .env
# Edit .env with your production settings
```

**Key `.env` variables for production:**
```env
APP_ENV=production
SESSION_TIMEOUT=28800          # 8 hours
LOGIN_MAX_ATTEMPTS=5           # Brute force attempts
LOGIN_LOCKOUT_DURATION=900     # 15 minutes
PASSWORD_REQUIRE_SPECIAL=true  # Enforce special char
LOG_AUTH_ATTEMPTS=true         # Enable logging
HTTPS_ONLY=true                # Force HTTPS
```

### **Step 2: Set Directory Permissions**

```bash
# Make storage directories writable
chmod 755 storage/
chmod 755 storage/logs/
chmod 755 storage/cache/

# Restrict access to sensitive files
chmod 600 config.php
chmod 600 .env
chmod 600 .htaccess
```

### **Step 3: Apache Configuration**

Ensure `.htaccess` is enabled:
```apache
<Directory /var/www/doctrack>
    AllowOverride All
</Directory>
```

Enable required modules:
```bash
a2enmod rewrite
a2enmod headers
a2enmod expires
systemctl restart apache2
```

### **Step 4: HTTPS Setup**

**Using Let's Encrypt:**
```bash
certbot certonly --webroot -w /var/www/doctrack/frontend -d yourdomain.com
```

**Update `config.php`:**
```php
define('SESSION_COOKIE_SECURE', true); // Force HTTPS only
```

### **Step 5: Create Demo Users**

Edit `storage/users.json`:
```json
[
  {
    "username": "admin",
    "password": "$2y$10$...", // bcrypt hash
    "name": "Administrator",
    "role": "admin",
    "active": true,
    "email": "admin@example.com"
  }
]
```

Generate bcrypt hash:
```bash
php -r "echo password_hash('your_password', PASSWORD_BCRYPT, ['cost' => 10]);"
```

### **Step 6: Test Deployment**

```bash
# Check session check endpoint
curl https://yourdomain.com/backend/api/check_session.php

# Test login
curl -X POST https://yourdomain.com/backend/api/login.php \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"your_password"}'
```

---

## 🔒 Security Checklist

- [ ] `.htaccess` in place and preventing access to `/storage`, `/config.php`
- [ ] Directory permissions: storage readable/writable by web server only
- [ ] HTTPS enabled (all traffic redirects to HTTPS)
- [ ] `SESSION_COOKIE_SECURE=true` in config.php
- [ ] Logs directory outside web root or protected by `.htaccess`
- [ ] Regular backups of `storage/users.json` and logs
- [ ] Monitor `storage/logs/auth.log` for suspicious activity
- [ ] Update passwords regularly for demo accounts
- [ ] Disable PHP error display in production (in php.ini):
  ```ini
  display_errors = Off
  log_errors = On
  error_log = /var/log/php_errors.log
  ```

---

## 📊 Monitoring & Logs

### **Auth Log Location**
```
storage/logs/auth.log
```

### **Log Format**
```
[2026-05-20 14:30:45] [SUCCESS] LOGIN_SUCCESS - User: john.doe - IP: 192.168.1.100
[2026-05-20 14:31:12] [FAILED] LOGIN_WRONG_PASSWORD - User: john.doe - IP: 192.168.1.100
[2026-05-20 14:32:45] [FAILED] LOGIN_LOCKED_OUT - User: john.doe - IP: 192.168.1.100
```

### **Example Monitoring (Linux Cron)**
```bash
# Check logs daily for suspicious activity
0 9 * * * grep "\[FAILED\]" /var/www/doctrack/storage/logs/auth.log | wc -l >> /var/log/doctrack-monitor.log
```

---

## 🔄 API Reference

### **Login**
```
POST /backend/api/login.php
Content-Type: application/json

Request:
{
  "username": "admin",
  "password": "password",
  "rememberMe": false  // optional
}

Response (200):
{
  "ok": true,
  "user": {
    "username": "admin",
    "name": "Administrator",
    "role": "admin",
    "email": "admin@example.com"
  }
}

Response (401):
{
  "ok": false,
  "code": "WRONG_PASSWORD",
  "message": "Invalid username or password."
}
```

### **Check Session**
```
GET /backend/api/check_session.php

Response (200):
{
  "loggedIn": true,
  "user": { ... },
  "lastActivity": 1716230400
}
```

### **Logout**
```
POST /backend/api/logout.php

Response (200):
{
  "success": true,
  "message": "Logged out successfully."
}
```

---

## 🛠️ Troubleshooting

### **Issue: Login endpoint returns 404**
- Check `.htaccess` is in place and Apache `mod_rewrite` is enabled
- Verify file permissions: `chmod 644 .htaccess`

### **Issue: Session expires too quickly**
- Check `SESSION_TIMEOUT` in `config.php` (default: 8 hours)
- Verify `php.ini` `session.gc_maxlifetime` is not lower

### **Issue: Rate limiting not working**
- Ensure `storage/cache/` is writable: `chmod 755 storage/cache/`
- Check that login attempts file is being created

### **Issue: Logs not generating**
- Ensure `storage/logs/` exists and is writable
- Check `LOG_AUTH_ATTEMPTS=true` in `config.php`

---

## 📝 Configuration Reference

### **File Structure**
```
DocTrack/
├── config.php              # Central configuration (load in all endpoints)
├── .env.example            # Environment variables template
├── .htaccess               # Apache routing & security
├── backend/
│   ├── api/
│   │   ├── login.php       # Login endpoint
│   │   ├── check_session.php
│   │   └── logout.php
│   └── AuthHandler.php     # Auth logic with rate limiting
├── frontend/
│   ├── index.html          # Main dashboard (auto-checks session)
│   ├── login.html          # Login form with enhancements
│   └── session.js          # Session monitoring & timeout warnings
├── storage/
│   ├── users.json          # User database (flat-file)
│   ├── cache/              # Login attempt tracking
│   └── logs/
│       └── auth.log        # Authentication events
```

### **config.php Variables**
```php
SESSION_TIMEOUT          # 8 hours (28800 seconds)
SESSION_REFRESH         # 30 minutes (1800 seconds)
LOGIN_MAX_ATTEMPTS      # 5 failed attempts
LOGIN_LOCKOUT_DURATION  # 15 minutes (900 seconds)
PASSWORD_MIN_LENGTH     # Minimum 8 characters
PASSWORD_REQUIRE_UPPERCASE  # true
PASSWORD_REQUIRE_SPECIAL    # true
LOG_AUTH_ATTEMPTS       # true for production
```

---

## 🎯 Next Steps for Advanced Deployments

1. **Database Migration** — Replace `users.json` with SQLite/MySQL
2. **Two-Factor Authentication** — Add TOTP or email verification
3. **Audit Trail** — Log all user actions, not just auth
4. **Password Reset** — Implement self-service password recovery
5. **User Management Panel** — Admin interface for user creation/deletion
6. **Email Notifications** — Alert on suspicious login attempts
7. **OAuth Integration** — Google, Microsoft, GitHub single sign-on

---

## 📞 Support & Maintenance

**Regular Maintenance Tasks:**
- [ ] Weekly: Review auth logs for attacks
- [ ] Monthly: Rotate admin passwords
- [ ] Monthly: Backup `storage/users.json`
- [ ] Quarterly: Update PHP and server dependencies
- [ ] Quarterly: Review security headers

**Emergency Procedures:**
- **Locked Out:** Delete entry from `storage/cache/login_attempts.json`
- **Compromised Account:** Remove/modify user in `storage/users.json`
- **Session Hijacking:** Clear all `.htaccess` rules and restart Apache

---

Last Updated: May 20, 2026
DocTrack v2.1 — Production Ready
