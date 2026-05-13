import { useState, useEffect } from 'react';
import Input from '../shared/Input';
import Button from '../shared/Button';
import { FilterIcon } from '../icons/Icons';
import { useDebounce } from '../../hooks/useDebounce';
import './Filters.css';

export default function Filters({ onFilterChange }) {
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    person: '',
    subject: '',
  });

  const debouncedFilters = useDebounce(filters, 300);

  // Only call onFilterChange when debounced filters change
  useEffect(() => {
    onFilterChange(debouncedFilters);
  }, [debouncedFilters, onFilterChange]);

  const handleFilterChange = (field, value) => {
    const updated = { ...filters, [field]: value };
    setFilters(updated);
  };

  const resetFilters = () => {
    const empty = {
      dateFrom: '',
      dateTo: '',
      person: '',
      subject: '',
    };
    setFilters(empty);
    onFilterChange(empty);
  };

  return (
    <aside className="filters-sidebar">
      <div className="filters-header">
        <FilterIcon size={20} />
        <h2>Search & Filter</h2>
      </div>

      <div className="filter-section">
        <h3>Date Range</h3>
        <Input
          label="From"
          type="date"
          value={filters.dateFrom}
          onChange={(value) => handleFilterChange('dateFrom', value)}
        />
        <Input
          label="To"
          type="date"
          value={filters.dateTo}
          onChange={(value) => handleFilterChange('dateTo', value)}
        />
      </div>

      <div className="filter-section">
        <h3>Person</h3>
        <Input
          placeholder="Search by person name"
          value={filters.person}
          onChange={(value) => handleFilterChange('person', value)}
        />
      </div>

      <div className="filter-section">
        <h3>Subject</h3>
        <Input
          placeholder="Search by subject"
          value={filters.subject}
          onChange={(value) => handleFilterChange('subject', value)}
        />
      </div>

      <Button 
        variant="secondary" 
        onClick={resetFilters}
        className="reset-btn"
      >
        Clear All
      </Button>

      <div className="filter-stats">
        <p>Active filters: {Object.values(filters).filter(Boolean).length}</p>
      </div>
    </aside>
  );
}
