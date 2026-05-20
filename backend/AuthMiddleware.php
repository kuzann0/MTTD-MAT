<?php
/**
 * AuthMiddleware — session validation and authorization checks
 * Used to protect routes and enforce role-based access
 */

class AuthMiddleware
{
    /**
     * Require user to be logged in
     * Returns user data if authenticated, exits with 401 if not
     */
    public static function require(): array
    {
        // Start session if not already started
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        // Check if user is logged in
        if (!isset($_SESSION['user'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Unauthorized', 'code' => 'NOT_LOGGED_IN']);
            exit;
        }

        // Check session timeout
        if (isset($_SESSION['last_activity'])) {
            $elapsed = time() - $_SESSION['last_activity'];
            if ($elapsed > SESSION_TIMEOUT) {
                session_destroy();
                http_response_code(401);
                echo json_encode(['error' => 'Session expired', 'code' => 'SESSION_EXPIRED']);
                exit;
            }
        }

        // Refresh session timeout
        $_SESSION['last_activity'] = time();

        return $_SESSION['user'];
    }

    /**
     * Require admin user
     * Returns user data if authenticated as admin, exits with 403 otherwise
     */
    public static function requireAdmin(): array
    {
        $user = self::require(); // First check if logged in

        if (($user['role'] ?? '') !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Forbidden', 'code' => 'INSUFFICIENT_PERMISSIONS']);
            exit;
        }

        return $user;
    }
}