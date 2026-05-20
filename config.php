<?php
/**
 * DocTrack Configuration
 * Production-ready security and session settings
 */

define('APP_NAME', 'DocTrack');
define('APP_ENV', getenv('APP_ENV') ?: 'development');
define('APP_DEBUG', APP_ENV === 'development');

// ─── Session Configuration ───────────────────────────────────
define('SESSION_TIMEOUT', 8 * 3600);           // 8 hours
define('SESSION_REFRESH', 30 * 60);            // Refresh every 30 minutes
define('SESSION_COOKIE_HTTPONLY', true);       // Prevent JS access
define('SESSION_COOKIE_SECURE', isset($_SERVER['HTTPS'])); // HTTPS only
define('SESSION_COOKIE_SAMESITE', 'Lax');      // CSRF protection

// ─── Password Requirements ───────────────────────────────────
define('PASSWORD_MIN_LENGTH', 8);
define('PASSWORD_MAX_LENGTH', 128);
define('PASSWORD_REQUIRE_UPPERCASE', true);
define('PASSWORD_REQUIRE_LOWERCASE', true);
define('PASSWORD_REQUIRE_NUMBERS', false);
define('PASSWORD_REQUIRE_SPECIAL', true);

// ─── Rate Limiting & Brute Force Protection ───────────────────
define('LOGIN_MAX_ATTEMPTS', 5);               // Max failed attempts
define('LOGIN_LOCKOUT_DURATION', 15 * 60);     // 15 minutes in seconds
define('LOGIN_ATTEMPT_WINDOW', 15 * 60);       // Track attempts in 15-min window

// ─── File Paths ──────────────────────────────────────────────
define('ROOT_PATH', __DIR__);
define('BACKEND_PATH', ROOT_PATH . '/backend');
define('STORAGE_PATH', ROOT_PATH . '/storage');
define('LOGS_PATH', STORAGE_PATH . '/logs');
define('CACHE_PATH', STORAGE_PATH . '/cache');

// Create necessary directories
foreach ([STORAGE_PATH, LOGS_PATH, CACHE_PATH] as $dir) {
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }
}

// ─── Security ────────────────────────────────────────────────
define('SECURITY_HEADERS', [
    'X-Content-Type-Options' => 'nosniff',
    'X-Frame-Options' => 'SAMEORIGIN',
    'X-XSS-Protection' => '1; mode=block',
    'Strict-Transport-Security' => 'max-age=31536000; includeSubDomains',
    'Content-Security-Policy' => "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com",
]);

// ─── Logging ─────────────────────────────────────────────────
define('LOG_AUTH_ATTEMPTS', true);
define('LOG_FILE', LOGS_PATH . '/auth.log');

/**
 * Apply security headers
 */
function applySecurityHeaders()
{
    foreach (SECURITY_HEADERS as $header => $value) {
        header("$header: $value");
    }
}

/**
 * Configure PHP session settings
 */
function configureSession()
{
    ini_set('session.gc_maxlifetime', SESSION_TIMEOUT);
    ini_set('session.cookie_httponly', SESSION_COOKIE_HTTPONLY ? '1' : '0');
    ini_set('session.cookie_secure', SESSION_COOKIE_SECURE ? '1' : '0');
    ini_set('session.cookie_samesite', SESSION_COOKIE_SAMESITE);
    ini_set('session.cookie_lifetime', SESSION_TIMEOUT);
    ini_set('session.sid_length', '48');
    ini_set('session.sid_bits_per_character', '6');
}

/**
 * Log authentication event
 */
function logAuthEvent($username, $event, $success, $ip = null)
{
    if (!LOG_AUTH_ATTEMPTS) return;

    $ip = $ip ?? $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $timestamp = date('Y-m-d H:i:s');
    $status = $success ? 'SUCCESS' : 'FAILED';
    $message = "[$timestamp] [$status] $event - User: $username - IP: $ip\n";

    error_log($message, 3, LOG_FILE);
}

/**
 * Sanitize input
 */
function sanitizeInput($input)
{
    if (is_array($input)) {
        return array_map('sanitizeInput', $input);
    }
    return trim(htmlspecialchars($input, ENT_QUOTES, 'UTF-8'));
}

/**
 * Validate username
 */
function validateUsername($username)
{
    $username = trim($username);
    if (strlen($username) < 2) {
        return ['valid' => false, 'error' => 'Username must be at least 2 characters.'];
    }
    if (strlen($username) > 50) {
        return ['valid' => false, 'error' => 'Username is too long (max 50 characters).'];
    }
    if (!preg_match('/^[a-zA-Z0-9._-]+$/', $username)) {
        return ['valid' => false, 'error' => 'Username can only contain letters, numbers, dots, hyphens, and underscores.'];
    }
    return ['valid' => true];
}

/**
 * Validate password requirements
 */
function validatePasswordRequirements($password)
{
    $errors = [];

    if (strlen($password) < PASSWORD_MIN_LENGTH) {
        $errors[] = "Password must be at least " . PASSWORD_MIN_LENGTH . " characters.";
    }

    if (strlen($password) > PASSWORD_MAX_LENGTH) {
        $errors[] = "Password is too long (max " . PASSWORD_MAX_LENGTH . " characters).";
    }

    if (PASSWORD_REQUIRE_UPPERCASE && !preg_match('/[A-Z]/', $password)) {
        $errors[] = "Password must contain at least one uppercase letter (A–Z).";
    }

    if (PASSWORD_REQUIRE_LOWERCASE && !preg_match('/[a-z]/', $password)) {
        $errors[] = "Password must contain at least one lowercase letter (a–z).";
    }

    if (PASSWORD_REQUIRE_NUMBERS && !preg_match('/[0-9]/', $password)) {
        $errors[] = "Password must contain at least one number (0–9).";
    }

    if (PASSWORD_REQUIRE_SPECIAL && !preg_match('/[!@#$%^&*()_+\-=\[\]{};:\'"\\|,.<>\/?]/', $password)) {
        $errors[] = "Password must contain at least one special character (!@#$%^&*…).";
    }

    return ['valid' => empty($errors), 'errors' => $errors];
}
