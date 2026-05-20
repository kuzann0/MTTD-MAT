<?php
/**
 * DocumentFilter — applies query filters to flat JSON metadata files
 */

class DocumentFilter
{
    public function apply(array $params): array
    {
        $files     = glob(METADATA_PATH . '*.json');
        $documents = [];

        foreach ($files as $f) {
            if (basename($f) === '_index.json' || basename($f) === '_events.json') continue;

            $data = json_decode(file_get_contents($f), true);
            if (!$data) continue;

            if ($this->matches($data, $params)) {
                $documents[] = $data;
            }
        }

        // Sort by uploadedAt DESC
        usort($documents, fn($a, $b) =>
            strcmp($b['uploadedAt'] ?? '', $a['uploadedAt'] ?? '')
        );

        return [
            'documents' => $documents,
            'total'     => count($documents),
        ];
    }

    private function matches(array $doc, array $params): bool
    {
        $isArchived = (bool)($doc['archived'] ?? false);

        // FIX: Normalise the archived param — it can be the string 'only', 'true', 'false',
        // or a boolean true/false depending on the caller.
        $archivedParam = $params['archived'] ?? 'false';

        if ($archivedParam === 'only') {
            // Show only archived documents
            if (!$isArchived) return false;
        } elseif (filter_var($archivedParam, FILTER_VALIDATE_BOOLEAN)) {
            // archived=true → show all (archived + active); no filter needed
        } else {
            // archived=false (default) → hide archived
            if ($isArchived) return false;
        }

        // person filter
        if (!empty($params['person'])) {
            if (!$this->containsCI($doc['person'] ?? '', $params['person'])) return false;
        }

        // subject filter
        if (!empty($params['subject'])) {
            if (!$this->containsCI($doc['subject'] ?? '', $params['subject'])) return false;
        }

        // label filter
        if (!empty($params['label'])) {
            if (!$this->containsCI($doc['label'] ?? '', $params['label'])) return false;
        }

        // remarks filter
        if (!empty($params['remarks'])) {
            if (!$this->containsCI($doc['remarks'] ?? '', $params['remarks'])) return false;
        }

        // search (across all text fields)
        if (!empty($params['search'])) {
            $haystack = implode(' ', [
                $doc['originalName'] ?? '',
                $doc['person']       ?? '',
                $doc['subject']      ?? '',
                $doc['label']        ?? '',
                $doc['remarks']      ?? '',
            ]);
            if (!$this->containsCI($haystack, $params['search'])) return false;
        }

        // date range
        if (!empty($params['dateFrom'])) {
            $from     = strtotime($params['dateFrom']);
            $doc_time = strtotime($doc['uploadedAt'] ?? '');
            if ($from !== false && $doc_time !== false && $doc_time < $from) return false;
        }

        if (!empty($params['dateTo'])) {
            $to       = strtotime($params['dateTo'] . ' 23:59:59');
            $doc_time = strtotime($doc['uploadedAt'] ?? '');
            if ($to !== false && $doc_time !== false && $doc_time > $to) return false;
        }

        return true;
    }

    private function containsCI(string $haystack, string $needle): bool
    {
        return str_contains(mb_strtolower($haystack), mb_strtolower($needle));
    }
}