<?php
namespace App\Handlers;

use App\Config\Config;

class DocumentFilter {
    
    public function filter($query) {
        $index = json_decode(file_get_contents(Config::$INDEX_PATH), true);
        $documents = $index['documents'] ?? [];
        
        // Filter by date range
        if (!empty($query['dateFrom'])) {
            $dateFrom = strtotime($query['dateFrom']);
            $documents = array_filter($documents, function($doc) use ($dateFrom) {
                return strtotime($doc['date']) >= $dateFrom;
            });
        }
        
        if (!empty($query['dateTo'])) {
            $dateTo = strtotime($query['dateTo'] . ' 23:59:59');
            $documents = array_filter($documents, function($doc) use ($dateTo) {
                return strtotime($doc['date']) <= $dateTo;
            });
        }
        
        // Filter by person
        if (!empty($query['person'])) {
            $documents = array_filter($documents, function($doc) use ($query) {
                return stripos($doc['person'], $query['person']) !== false;
            });
        }
        
        // Filter by subject
        if (!empty($query['subject'])) {
            $documents = array_filter($documents, function($doc) use ($query) {
                return stripos($doc['subject'], $query['subject']) !== false;
            });
        }
        
        // Sort by date (newest first)
        usort($documents, function($a, $b) {
            return strtotime($b['uploadedDate']) <=> strtotime($a['uploadedDate']);
        });
        
        return array_values($documents);
    }
}
?>
