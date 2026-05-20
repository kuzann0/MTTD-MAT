<?php
/**
 * FilterHandler — returns filtered document list
 */

class FilterHandler
{
    public function handle(array $params): array
    {
        $filter = new DocumentFilter();
        return $filter->apply($params);
    }
}
