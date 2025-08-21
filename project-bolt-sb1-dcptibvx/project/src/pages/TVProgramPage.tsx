import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, ArrowLeft, Share2, Play } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { TVProgram } from '../types';

export default function TVProgramPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [program, setProgram] = useState<TVProgram | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchProgram(id);
    }
  }, [id]);

  const fetchProgram = async (programId: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('tv_programs')
        .select('*')
        .eq('id', programId)
        .single();

      if (error) throw error;
      setProgram(data);
    } catch (error) {
      console.error('Error fetching program:', error);
      setError('Programul nu a putut fi găsit.');
    } finally {
      setLoading(false);
    }
  };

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

  const handleShare = async () => {
    if (navigator.share && program) {
      try {
        await navigator.share({
          title: program.title,
          text: program.description.substring(0, 100) + '...',
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link-ul a fost copiat în clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Se încarcă programul...</p>
        </div>
      </div>
    );
  }

  if (error || !program) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Program negăsit</h1>
          <p className="text-gray-600 mb-6">{error || 'Programul solicitat nu există.'}</p>
          <button
            onClick={() => navigate('/program-tv')}
            className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Înapoi la Programe TV
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Înapoi</span>
          </button>
          
          <button
            onClick={handleShare}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            <Share2 className="h-4 w-4" />
            <span>Distribuie</span>
          </button>
        </div>

        <article className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-8">
            <div className="flex items-center justify-between mb-6">
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                Program TV
              </span>
              
              {program.embed_code && (
                <Play className="h-6 w-6 text-blue-600" />
              )}
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8 leading-tight">
              {program.title}
            </h1>

            <div className="flex items-center space-x-4 text-sm text-gray-500 mb-8">
              {program.schedule_time && (
                <div className="flex items-center space-x-1">
                  <Clock className="h-4 w-4" />
                  <span>Programat: {formatTime(program.schedule_time)}</span>
                </div>
              )}
              
              <div className="flex items-center space-x-1">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(program.created_at)}</span>
              </div>
            </div>

            <div className="prose prose-lg max-w-none">
              {program.description.split('\n').map((paragraph, index) => (
                <p key={index} className="mb-6 leading-relaxed text-gray-700 text-lg">
                  {paragraph}
                </p>
              ))}
            </div>

            {program.embed_code && (
              <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                <div 
                  className="w-full"
                  dangerouslySetInnerHTML={{ __html: program.embed_code }}
                />
              </div>
            )}

            <div className="mt-12 pt-8 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  Publicat pe {formatDate(program.created_at)}
                </div>
                
                <button
                  onClick={handleShare}
                  className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Distribuie programul</span>
                </button>
              </div>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}