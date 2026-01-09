
import React from 'react';
import { ServiceProvider } from '../types';

interface Props {
  provider: ServiceProvider;
  onClick: () => void;
  onBookNow?: (e: React.MouseEvent) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (e: React.MouseEvent) => void;
  distance?: number;
}

const ServiceCard: React.FC<Props> = ({ provider, onClick, onBookNow, isFavorite, onToggleFavorite, distance }) => {
  return (
    <div 
      onClick={onClick}
      className="bg-white border border-slate-100 rounded-3xl p-4 flex gap-4 hover:border-blue-200 transition-all cursor-pointer shadow-sm active:bg-slate-50 relative group"
    >
      <img 
        src={provider.imageUrl} 
        alt={provider.name} 
        className="w-24 h-24 rounded-2xl object-cover shadow-sm"
      />
      <div className="flex-1 flex flex-col justify-between py-0.5">
        <div>
          <div className="flex justify-between items-start">
            <h3 className="font-bold text-slate-800 pr-6 text-sm sm:text-base">{provider.name}</h3>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-tight">{provider.category}</span>
            <span className="w-1 h-1 rounded-full bg-slate-200"></span>
            <div className="flex items-center gap-1 text-[10px] font-bold text-yellow-600">
              <i className="fa-solid fa-star"></i>
              {provider.rating}
            </div>
          </div>
          
          <div className="flex flex-wrap gap-1 mt-2">
            {provider.offeredServices.slice(0, 2).map((s, i) => (
              <span key={i} className="text-[9px] bg-slate-50 px-1.5 py-0.5 rounded text-slate-400">
                {s}
              </span>
            ))}
            {provider.offeredServices.length > 2 && (
              <span className="text-[9px] text-slate-300">+{provider.offeredServices.length - 2} more</span>
            )}
          </div>
        </div>
        
        <div className="flex items-center justify-between mt-3">
          <p className="text-sm font-bold text-slate-800">
            {provider.pricePerHour.toLocaleString()} <span className="text-[10px] text-slate-400 font-normal uppercase">Ks/hr</span>
          </p>
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end">
              {distance !== undefined && (
                <p className="text-[10px] font-bold text-blue-500">
                  {distance.toFixed(1)} km
                </p>
              )}
              <p className="text-[9px] text-slate-400">
                {provider.location.split(',')[0]}
              </p>
            </div>
            {onBookNow && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onBookNow(e);
                }}
                className="bg-blue-600 text-white text-[10px] font-bold px-3 py-2 rounded-xl shadow-md shadow-blue-100 active:scale-90 transition-transform whitespace-nowrap"
              >
                BOOK NOW
              </button>
            )}
          </div>
        </div>
      </div>

      {onToggleFavorite && (
        <button 
          onClick={onToggleFavorite}
          className={`absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            isFavorite ? 'text-red-500 bg-red-50' : 'text-slate-200 bg-slate-50'
          }`}
        >
          <i className={`${isFavorite ? 'fa-solid' : 'fa-regular'} fa-heart`}></i>
        </button>
      )}
    </div>
  );
};

export default ServiceCard;
