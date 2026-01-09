
import React from 'react';
import { CATEGORIES } from '../constants';
import { ServiceCategory } from '../types';

interface Props {
  onSelect: (category: ServiceCategory) => void;
}

const CategoryGrid: React.FC<Props> = ({ onSelect }) => {
  return (
    <div className="grid grid-cols-4 gap-4 px-4 py-6">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat.id)}
          className="flex flex-col items-center gap-2 group transition-all"
        >
          <div className={`${cat.color} w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-sm group-active:scale-95 transition-transform`}>
            {cat.icon}
          </div>
          <span className="text-xs font-semibold text-slate-700">{cat.name}</span>
        </button>
      ))}
    </div>
  );
};

export default CategoryGrid;
