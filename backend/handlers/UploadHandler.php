<?php
/**
 * UploadHandler — handles multipart/form-data file uploads
 */

class UploadHandler
{
    // Allowed MIME types → extension
    private const ALLOWED = [
        'application/pdf'       => 'pdf',
        'image/jpeg'            => 'jpg',
        'image/png'             => 'png',
        'image/gif'             => 'gif',
        'image/webp'            => 'webp',
        'text/plain'            => 'txt',
        'text/csv'              => 'csv',
        'application/msword'    => 'doc',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx',
        'application/vnd.ms-excel' => 'xls',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' => 'xlsx',
    ];

    private const MAX_SIZE = 52_428_800; // 50 MB

    public function handle(): array
    {
        if (empty($_FILES['file'])) {
            http_response_code(400);
            return ['error' => 'No file uploaded'];
        }

        $file = $_FILES['file'];

        // Basic error check
        if ($file['error'] !== UPLOAD_ERR_OK) {
            return ['error' => 'Upload error code: ' . $file['error']];
        }

        // Size check
        if ($file['size'] > self::MAX_SIZE) {
            http_response_code(413);
            return ['error' => 'File too large. Maximum is 50 MB.'];
        }

        // MIME validation (use finfo for security)
        $finfo    = new finfo(FILEINFO_MIME_TYPE);
        $mimeType = $finfo->file($file['tmp_name']);

        if (!array_key_exists($mimeType, self::ALLOWED)) {
            http_response_code(415);
            return ['error' => 'Unsupported file type: ' . $mimeType];
        }

        // Generate unique ID
        $id        = $this->generateId();
        $ext       = self::ALLOWED[$mimeType];
        $original  = $file['name'];
        $safeOrig  = preg_replace('/[^a-zA-Z0-9._\-]/', '_', $original);
        $filename  = $id . '_' . $safeOrig;
        $destPath  = DOCUMENTS_PATH . $filename;

        if (!move_uploaded_file($file['tmp_name'], $destPath)) {
            http_response_code(500);
            return ['error' => 'Failed to move uploaded file'];
        }

        // Build metadata
        $metadata = [
            'id'           => $id,
            'filename'     => $filename,
            'originalName' => $original,
            'mimeType'     => $mimeType,
            'size'         => $file['size'],
            'uploadedAt'   => date('c'),
            'person'       => $_POST['person'] ?? '',
            'subject'      => $_POST['subject'] ?? '',
            'label'        => $_POST['label'] ?? '',
            'remarks'      => $_POST['remarks'] ?? '',
            'archived'     => false,
            'updateLog'    => [],
        ];

        // Save metadata JSON
        file_put_contents(
            METADATA_PATH . $id . '.json',
            json_encode($metadata, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
        );

        // Rebuild master index
        $this->rebuildIndex();

        return ['success' => true, 'document' => $metadata];
    }

    private function generateId(): string
    {
        return bin2hex(random_bytes(8)); // 16-char hex
    }

    private function rebuildIndex(): void
    {
        $files = glob(METADATA_PATH . '*.json');
        $index = [];
        foreach ($files as $f) {
            if (basename($f) === '_index.json') continue;
            $data = json_decode(file_get_contents($f), true);
            if ($data) {
                $index[$data['id']] = [
                    'id'           => $data['id'],
                    'filename'     => $data['filename'],
                    'originalName' => $data['originalName'],
                    'uploadedAt'   => $data['uploadedAt'],
                    'person'       => $data['person'],
                    'subject'      => $data['subject'],
                    'label'        => $data['label'],
                    'archived'     => $data['archived'] ?? false,
                ];
            }
        }
        file_put_contents(INDEX_FILE, json_encode($index, JSON_PRETTY_PRINT));
    }
}
