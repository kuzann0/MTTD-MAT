<?php
// Generate fresh users.json with correct password hashes

$users = array(
    array(
        'id' => bin2hex(random_bytes(8)),
        'username' => 'admin',
        'password' => password_hash('password', PASSWORD_BCRYPT, ['cost' => 10]),
        'name' => 'Admin User',
        'role' => 'admin',
        'active' => true
    ),
    array(
        'id' => bin2hex(random_bytes(8)),
        'username' => 'demo',
        'password' => password_hash('password', PASSWORD_BCRYPT, ['cost' => 10]),
        'name' => 'Demo User',
        'role' => 'user',
        'active' => true
    )
);

$filePath = __DIR__ . '/storage/users.json';
file_put_contents($filePath, json_encode($users, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

echo "Updated users.json with correct password hashes\n";
echo "Credentials:\n";
echo "  Username: admin\n";
echo "  Password: password\n";
echo "\n";
echo "  Username: demo\n";  
echo "  Password: password\n";
