<?php
/**
 * events.php — Server-Sent Events endpoint for real-time updates
 * Frontend connects via EventSource('/api/events')
 */

define('BASE_PATH', __DIR__);
define('METADATA_PATH', BASE_PATH . '/metadata/');

header('Content-Type: text/event-stream');
header('Cache-Control: no-cache');
header('X-Accel-Buffering: no');
header('Access-Control-Allow-Origin: *');

// Flush output buffer
if (ob_get_level()) ob_end_clean();

$eventFile    = METADATA_PATH . '_events.json';
$lastEventId  = isset($_SERVER['HTTP_LAST_EVENT_ID']) ? (float)$_SERVER['HTTP_LAST_EVENT_ID'] : 0;
$pollInterval = 1; // seconds

// Keep alive up to 30 seconds per connection (client reconnects automatically)
$endTime = time() + 30;

while (time() < $endTime) {
    if (file_exists($eventFile)) {
        $events = json_decode(file_get_contents($eventFile), true) ?? [];

        foreach ($events as $evt) {
            if (($evt['timestamp'] ?? 0) > $lastEventId) {
                $lastEventId = $evt['timestamp'];
                echo "id: {$lastEventId}\n";
                echo "event: {$evt['event']}\n";
                echo "data: " . json_encode($evt['data']) . "\n\n";
            }
        }
    }

    // Heartbeat to keep connection alive
    echo ": heartbeat\n\n";

    if (ob_get_level()) ob_flush();
    flush();

    if (connection_aborted()) break;

    sleep($pollInterval);
}
