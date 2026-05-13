<?php
// src/handlers/ArchivedHandler.php

class ArchivedHandler {
    private $dataFile;
    private $documents;
    
    public function __construct() {
        $this->dataFile = __DIR__ . '/../../data/documents.json';
        $this->loadDocuments();
    }
    
    private function loadDocuments() {
        if (file_exists($this->dataFile)) {
            $json = file_get_contents($this->dataFile);
            $this->documents = json_decode($json, true) ?? [];
        } else {
            $this->documents = [];
        }
    }
    
    public function getArchived() {
        // Filter only archived documents
        $archived = array_filter($this->documents, function($doc) {
            return isset($doc['is_archived']) && $doc['is_archived'] === true;
        });
        
        // Re-index array (remove gaps from array_filter)
        return array_values($archived);
    }
}
?>