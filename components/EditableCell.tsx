import React, { useState, useEffect } from 'react';

interface EditableCellProps {
  value: string | number;
  onSave: (value: any) => void;
  type?: 'text' | 'number' | 'date';
}

const EditableCell: React.FC<EditableCellProps> = ({ value, onSave, type = 'text' }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentValue, setCurrentValue] = useState(value);

  useEffect(() => {
      setCurrentValue(value);
  }, [value]);

  const handleSave = () => {
    onSave(currentValue);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setCurrentValue(value);
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <td className="px-4 py-3">
        <input
          type={type}
          value={currentValue}
          onChange={(e) => setCurrentValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          autoFocus
          className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-1 px-2 text-white focus:outline-none focus:ring-green-500 focus:border-green-500"
        />
      </td>
    );
  }

  return (
    <td onDoubleClick={() => setIsEditing(true)} className="px-4 py-3 whitespace-nowrap text-sm text-gray-300 cursor-pointer">
      {value}
    </td>
  );
};

export default EditableCell;
