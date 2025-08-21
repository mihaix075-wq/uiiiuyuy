import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Play } from 'lucide-react';
import type { TVProgram, TVShow } from '../types';

interface TVCardProps {
  item: TVProgram | TVShow;
  type: 'program' | 'show';
}

export default function TVCard({ item, type }: TVCardProps) {
  const navigate = useNavigate();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ro-RO', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('ro-RO', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <article 
      className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 cursor-pointer group"
      onClick={() => {
        if (type === 'program') {
          navigate(`/program/${item.id}`);
        } else {
          navigate(`/emisiune/${item.id}`);
        }
      }}
    >
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            type === 'program' ? 'bg-orange-100 text-orange-700' : 'bg-indigo-100 text-indigo-700'
          }`}>
            {type === 'program' ? 'Program TV' : 'Emisiune TV'}
          </span>
          
          {item.embed_code && (
            <Play className="h-5 w-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
          )}
        </div>
        
        <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
          {item.title}
        </h3>
        
        <p className="text-gray-600 mb-4 leading-relaxed">
          {item.description.substring(0, 120)}...
        </p>
        
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          {'schedule_time' in item && item.schedule_time && (
            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>{formatTime(item.schedule_time)}</span>
            </div>
          )}
          
          <div className="flex items-center space-x-1">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(item.created_at)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}