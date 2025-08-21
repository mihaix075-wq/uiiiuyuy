import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import ArticleCard from '../components/ArticleCard';
import TVCard from '../components/TVCard';
import type { Article, TVProgram, TVShow } from '../types';

export default function HomePage() {
  const { category } = useParams();
  const [articles, setArticles] = useState<Article[]>([]);
  const [tvPrograms, setTVPrograms] = useState<TVProgram[]>([]);
  const [tvShows, setTVShows] = useState<TVShow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [category]);

  const fetchData = async () => {
    setLoading(true);
    
    try {
      if (!category || ['stiri', 'sport', 'tech', 'lifestyle'].includes(category)) {
        const query = supabase
          .from('articles')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (category) {
          query.eq('category', category);
        }
        
        const { data } = await query;
        setArticles(data || []);
      } else if (category === 'program-tv') {
        const { data } = await supabase
          .from('tv_programs')
          .select('*')
          .order('created_at', { ascending: false });
        setTVPrograms(data || []);
      } else if (category === 'emisiuni-tv') {
        const { data } = await supabase
          .from('tv_shows')
          .select('*')
          .order('created_at', { ascending: false });
        setTVShows(data || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryTitle = () => {
    switch (category) {
      case 'stiri': return 'Știri';
      case 'sport': return 'Sport';
      case 'tech': return 'Tehnologie';
      case 'lifestyle': return 'Lifestyle';
      case 'program-tv': return 'Program TV';
      case 'emisiuni-tv': return 'Emisiuni TV';
      default: return 'Toate Știrile';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Se încarcă conținutul...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{getCategoryTitle()}</h1>
          <p className="text-gray-600">Cele mai recente articole și conținut</p>
        </div>

        {/* Articles Grid */}
        {(!category || ['stiri', 'sport', 'tech', 'lifestyle'].includes(category!)) && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
              />
            ))}
          </div>
        )}

        {/* TV Programs Grid */}
        {category === 'program-tv' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {tvPrograms.map((program) => (
              <TVCard
                key={program.id}
                item={program}
                type="program"
              />
            ))}
          </div>
        )}

        {/* TV Shows Grid */}
        {category === 'emisiuni-tv' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {tvShows.map((show) => (
              <TVCard
                key={show.id}
                item={show}
                type="show"
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {((articles.length === 0 && (!category || ['stiri', 'sport', 'tech', 'lifestyle'].includes(category!))) ||
          (tvPrograms.length === 0 && category === 'program-tv') ||
          (tvShows.length === 0 && category === 'emisiuni-tv')) && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Nu există conținut disponibil momentan.</p>
            <button
              onClick={() => window.location.href = '/adm'}
              className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Adaugă Conținut
            </button>
          </div>
        )}
      </main>
    </div>
  );
}