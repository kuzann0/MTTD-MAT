<?php
/**
 * AuthHandler — login, logout, session check, user management
 * Production-ready with rate limiting and security
 */

require_once __DIR__ . '/../config.php';

class AuthHandler
{
    private $usersFile;
    private $attemptsCache;

    public function __construct()
    {
        $this->usersFile = STORAGE_PATH . '/users.json';
        $this->attemptsCache = CACHE_PATH . '/login_attempts.json';
    }

    /**
     * Check if account is locked due to brute force
     */
    private function isLockedOut($username, $ip)
    {
        if (!file_exists($this->attemptsCache)) {
            return false;
        }

        $attempts = json_decode(file_get_contents($this->attemptsCache), true) ?? [];
        $key = hash('sha256', strtolower($username) . $ip);

        if (!isset($attempts[$key])) {
            return false;
        }

        $record = $attempts[$key];
        $now = time();

        if ($now - $record['first_attempt'] > LOGIN_ATTEMPT_WINDOW) {
            unset($attempts[$key]);
            file_put_contents($this->attemptsCache, json_encode($attempts));
            return false;
        }

        if ($record['failed_count'] >= LOGIN_MAX_ATTEMPTS) {
            $lockoutTime = $record['first_attempt'] + LOGIN_LOCKOUT_DURATION;
            if ($now < $lockoutTime) {
                return true;
            } else {
                unset($attempts[$key]);
                file_put_contents($this->attemptsCache, json_encode($attempts));
                return false;
            }
        }

        return false;
    }

    /**
     * Record failed login attempt
     */
    private function recordFailedAttempt($username, $ip)
    {
        $attempts = [];
        if (file_exists($this->attemptsCache)) {
            $attempts = json_decode(file_get_contents($this->attemptsCache), true) ?? [];
        }

        $key = hash('sha256', strtolower($username) . $ip);
        $now = time();

        if (!isset($attempts[$key])) {
            $attempts[$key] = ['first_attempt' => $now, 'failed_count' => 0];
        }

        if ($now - $attempts[$key]['first_attempt'] > LOGIN_ATTEMPT_WINDOW) {
            $attempts[$key] = ['first_attempt' => $now, 'failed_count' => 0];
        }

        $attempts[$key]['failed_count']++;
        file_put_contents($this->attemptsCache, json_encode($attempts));
    }

    /**
     * Clear login attempts for successful login
     */
    private function clearAttempts($username, $ip)
    {
        if (!file_exists($this->attemptsCache)) {
            return;
        }

        $attempts = json_decode(file_get_contents($this->attemptsCache), true) ?? [];
        $key = hash('sha256', strtolower($username) . $ip);
        unset($attempts[$key]);
        file_put_contents($this->attemptsCache, json_encode($attempts));
    }

    /**
     * Authenticate user with flat-file JSON
     */
    public function authenticate($username, $password)
    {
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        $username = trim($username);

        if ($this->isLockedOut($username, $ip)) {
            logAuthEvent($username, 'LOGIN_LOCKED_OUT', false, $ip);
            return [
                'success' => false,
                'code' => 'ACCOUNT_LOCKED',
                'message' => 'Too many failed attempts. Please try again in ' . (LOGIN_LOCKOUT_DURATION / 60) . ' minutes.'
            ];
        }

        if (!file_exists($this->usersFile)) {
            logAuthEvent($username, 'LOGIN_FAILED', false, $ip);
            return ['success' => false, 'code' => 'USER_NOT_FOUND', 'message' => 'Invalid username or password.'];
        }

        $users = json_decode(file_get_contents($this->usersFile), true);

        if (!is_array($users)) {
            logAuthEvent($username, 'LOGIN_FAILED', false, $ip);
            return ['success' => false, 'code' => 'USER_NOT_FOUND', 'message' => 'Invalid username or password.'];
        }

        foreach ($users as $user) {
            if (strtolower($user['username']) === strtolower($username)) {
                if (password_verify($password, $user['password'])) {
                    if (isset($user['active']) && $user['active'] === false) {
                        logAuthEvent($username, 'LOGIN_DISABLED', false, $ip);
                        return ['success' => false, 'code' => 'ACCOUNT_DISABLED', 'message' => 'This account is disabled.'];
                    }

                    $this->clearAttempts($username, $ip);
                    logAuthEvent($username, 'LOGIN_SUCCESS', true, $ip);

                    return [
                        'success' => true,
                        'user' => [
                            'id' => $user['id'] ?? bin2hex(random_bytes(4)),
                            'username' => $user['username'],
                            'name' => $user['name'] ?? $user['username'],
                            'role' => $user['role'] ?? 'user',
                            'active' => $user['active'] ?? true
                        ]
                    ];
                } else {
                    $this->recordFailedAttempt($username, $ip);
                    logAuthEvent($username, 'LOGIN_WRONG_PASSWORD', false, $ip);
                    return ['success' => false, 'code' => 'WRONG_PASSWORD', 'message' => 'Invalid username or password.'];
                }
            }
        }

        $this->recordFailedAttempt($username, $ip);
        logAuthEvent($username, 'LOGIN_NOT_FOUND', false, $ip);
        return ['success' => false, 'code' => 'USER_NOT_FOUND', 'message' => 'Invalid username or password.'];
    }

    /**
     * Logout — clear session
     */
    public function logout()
    {
        $username = $_SESSION['user']['username'] ?? 'unknown';
        logAuthEvent($username, 'LOGOUT', true, $_SERVER['REMOTE_ADDR'] ?? 'unknown');

        $_SESSION = [];

        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                [
                    'expires' => time() - 42000,
                    'path' => $params['path'],
                    'domain' => $params['domain'],
                    'secure' => $params['secure'],
                    'httponly' => $params['httponly'],
                    'samesite' => $params['samesite'],
                ]
            );
        }

        session_destroy();
        return ['success' => true, 'message' => 'Logged out successfully.'];
    }

    /**
     * Check session status
     */
    public function checkSession()
    {
        if (!isset($_SESSION['user'])) {
            return ['loggedIn' => false];
        }

        if (isset($_SESSION['last_activity'])) {
            $elapsed = time() - $_SESSION['last_activity'];
            if ($elapsed > SESSION_TIMEOUT) {
                $this->logout();
                return ['loggedIn' => false];
            }
        }

        $_SESSION['last_activity'] = time();

        return [
            'loggedIn' => true,
            'user' => $_SESSION['user'],
            'lastActivity' => $_SESSION['last_activity']
        ];
    }

    /**
     * Login wrapper for routes.php
     */
    public function login(array $body): array
    {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        $username = trim($body['username'] ?? '');
        $password = $body['password'] ?? '';

        if (empty($username) || empty($password)) {
            http_response_code(400);
            return ['error' => 'Username and password are required.'];
        }

        $result = $this->authenticate($username, $password);

        if ($result['success']) {
            $_SESSION['user'] = $result['user'];
            $_SESSION['last_activity'] = time();

            applySecurityHeaders();

            return [
                'success' => true,
                'authenticated' => true,
                'username' => $result['user']['username'],
                'message' => 'Login successful.'
            ];
        } else {
            http_response_code(401);
            return [
                'success' => false,
                'authenticated' => false,
                'error' => $result['message'] ?? 'Login failed.'
            ];
        }
    }

    /**
     * Me wrapper for routes.php
     */
    public function me(): array
    {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        if (!isset($_SESSION['user'])) {
            http_response_code(401);
            return [
                'authenticated' => false,
                'error' => 'Not logged in.'
            ];
        }

        if (isset($_SESSION['last_activity'])) {
            $elapsed = time() - $_SESSION['last_activity'];
            if ($elapsed > SESSION_TIMEOUT) {
                $this->logout();
                http_response_code(401);
                return [
                    'authenticated' => false,
                    'error' => 'Session expired.'
                ];
            }
        }

        $_SESSION['last_activity'] = time();

        return [
            'authenticated' => true,
            'username' => $_SESSION['user']['username'] ?? '',
            'user' => $_SESSION['user'],
            'lastActivity' => $_SESSION['last_activity']
        ];
    }

    /**
     * List all users
     */
    public function listUsers(): array
    {
        if (!file_exists($this->usersFile)) {
            return ['users' => []];
        }

        $users = json_decode(file_get_contents($this->usersFile), true) ?? [];
        
        // Remove passwords from response
        foreach ($users as &$user) {
            unset($user['password']);
        }
        
        return [
            'success' => true,
            'users' => $users
        ];
    }

    /**
     * Create a new user
     */
    public function createUser(array $body): array
    {
        $username = trim($body['username'] ?? '');
        $password = trim($body['password'] ?? '');
        $name = trim($body['name'] ?? '');
        $role = in_array($body['role'] ?? '', ['admin', 'user']) ? $body['role'] : 'user';

        if (!$username || !$password) {
            http_response_code(400);
            return ['error' => 'Username and password are required.'];
        }

        if (strlen($password) < 8) {
            http_response_code(400);
            return ['error' => 'Password must be at least 8 characters.'];
        }

        $users = [];
        if (file_exists($this->usersFile)) {
            $users = json_decode(file_get_contents($this->usersFile), true) ?? [];
        }

        foreach ($users as $user) {
            if (strtolower($user['username']) === strtolower($username)) {
                http_response_code(409);
                return ['error' => 'User already exists.'];
            }
        }

        $newUser = [
            'id' => bin2hex(random_bytes(8)),
            'username' => $username,
            'password' => password_hash($password, PASSWORD_BCRYPT, ['cost' => 10]),
            'name' => $name,
            'role' => $role,
            'active' => true,
            'created_at' => date('Y-m-d H:i:s')
        ];

        $users[] = $newUser;
        file_put_contents($this->usersFile, json_encode($users, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

        return [
            'success' => true,
            'user' => array_diff_key($newUser, ['password' => '']),
            'message' => 'User created successfully.'
        ];
    }

    /**
     * Disable user
     */
    public function disableUser(string $id): array
    {
        if (!file_exists($this->usersFile)) {
            http_response_code(404);
            return ['error' => 'User not found.'];
        }

        $users = json_decode(file_get_contents($this->usersFile), true) ?? [];

        foreach ($users as &$user) {
            if ($user['id'] === $id) {
                $user['active'] = false;
                file_put_contents($this->usersFile, json_encode($users, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
                return [
                    'success' => true,
                    'message' => 'User disabled successfully.'
                ];
            }
        }

        http_response_code(404);
        return ['error' => 'User not found.'];
    }
}
