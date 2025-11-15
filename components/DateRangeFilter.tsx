import React from 'react';

interface DateRangeFilterProps {
  dateRange: { start: string; end: string };
  onDateChange: (newRange: { start: string; end: string }) => void;
}

const DateRangeFilter: React.FC<DateRangeFilterProps> = ({ dateRange, onDateChange }) => {

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onDateChange({
      ...dateRange,
      [e.target.name]: e.target.value
    });
  };

  return (
    <>
        <div className="flex items-center gap-2">
            <label htmlFor="start" className="text-sm font-medium text-gray-300">Start:</label>
            <input
                type="date"
                id="start"
                name="start"
                value={dateRange.start}
                onChange={handleDateChange}
                className="bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500"
            />
        </div>
        <div className="flex items-center gap-2">
            <label htmlFor="end" className="text-sm font-medium text-gray-300">End:</label>
            <input
                type="date"
                id="end"
                name="end"
                value={dateRange.end}
                onChange={handleDateChange}
                className="bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-green-500 focus:border-green-500"
            />
        </div>
    </>
  );
};

export default DateRangeFilter;