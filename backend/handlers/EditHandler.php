<?php
/**
 * EditHandler — update metadata fields, archive/restore
 */

class EditHandler
{
    private const EDITABLE = ['person', 'subject', 'label', 'remarks', 'archived'];

    public function handle(string $id, array $body): array
    {
        $id   = $this->sanitizeId($id);
        $path = METADATA_PATH . $id . '.json';

        if (!file_exists($path)) {
            http_response_code(404);
            return ['error' => 'Document not found'];
        }

        $meta      = json_decode(file_get_contents($path), true);
        $timestamp = date('c');
        $log       = [];

        foreach (self::EDITABLE as $field) {
            if (!array_key_exists($field, $body)) continue;

            $oldVal = $meta[$field] ?? null;
            $newVal = $body[$field];

            if ($oldVal === $newVal) continue;

            $log[] = [
                'timestamp' => $timestamp,
                'field'     => $field,
                'old'       => $oldVal,
                'new'       => $newVal,
            ];

            $meta[$field] = $newVal;
        }

        if (!empty($log)) {
            $meta['updateLog'] = array_merge($meta['updateLog'] ?? [], $log);
            $meta['updatedAt'] = $timestamp;

            file_put_contents(
                $path,
                json_encode($meta, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
            );

            // Broadcast via SSE event file (polling fallback)
            $this->broadcastEvent('metadata:updated', ['id' => $id]);
        }

        return ['success' => true, 'document' => $meta];
    }

    public function archive(string $id): array
    {
        return $this->handle($id, ['archived' => true]);
    }

    public function restore(string $id): array
    {
        return $this->handle($id, ['archived' => false]);
    }

    private function broadcastEvent(string $event, array $data): void
    {
        // Write to a simple event log that SSE endpoint reads
        $eventFile = METADATA_PATH . '_events.json';
        $events    = [];

        if (file_exists($eventFile)) {
            $events = json_decode(file_get_contents($eventFile), true) ?? [];
        }

        // Keep only last 50 events
        $events[] = [
            'id'        => uniqid('', true),
            'event'     => $event,
            'data'      => $data,
            'timestamp' => microtime(true),
        ];

        if (count($events) > 50) {
            $events = array_slice($events, -50);
        }

        file_put_contents($eventFile, json_encode($events));
    }

    private function sanitizeId(string $id): string
    {
        return preg_replace('/[^a-f0-9]/i', '', $id);
    }
}
