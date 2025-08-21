import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, ArrowLeft, Share2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Article } from '../types';

export default function ArticlePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchArticle(id);
    }
  }, [id]);

  const fetchArticle = async (articleId: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .eq('id', articleId)
        .single();

      if (error) throw error;
      setArticle(data);
    } catch (error) {
      console.error('Error fetching article:', error);
      setError('Articolul nu a putut fi găsit.');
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
    if (navigator.share && article) {
      try {
        await navigator.share({
          title: article.title,
          text: article.content.substring(0, 100) + '...',
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Link-ul a fost copiat în clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Se încarcă articolul...</p>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Articol negăsit</h1>
          <p className="text-gray-600 mb-6">{error || 'Articolul solicitat nu există.'}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Înapoi la pagina principală
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation */}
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

        {/* Article Content */}
        <article className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Article Image */}
          {article.image_url && (
            <div className="aspect-video overflow-hidden">
              <img
                src={article.image_url}
                alt={article.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-8">
            {/* Article Meta */}
            <div className="flex items-center space-x-4 text-sm text-gray-500 mb-6">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                article.category === 'stiri' ? 'bg-red-100 text-red-700' :
                article.category === 'sport' ? 'bg-green-100 text-green-700' :
                article.category === 'tech' ? 'bg-blue-100 text-blue-700' :
                'bg-purple-100 text-purple-700'
              }`}>
                {article.category.charAt(0).toUpperCase() + article.category.slice(1)}
              </span>
              
              <div className="flex items-center space-x-1">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(article.created_at)}</span>
              </div>
              
              <div className="flex items-center space-x-1">
                <Clock className="h-4 w-4" />
                <span>{formatTime(article.created_at)}</span>
              </div>
            </div>

            {/* Article Title */}
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8 leading-tight">
              {article.title}
            </h1>

            {/* Article Content */}
            <div className="prose prose-lg max-w-none">
              {article.content.split('\n').map((paragraph, index) => (
                <p key={index} className="mb-6 leading-relaxed text-gray-700 text-lg">
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Embed Code */}
            {article.embed_code && (
              <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                <div 
                  className="w-full"
                  dangerouslySetInnerHTML={{ __html: article.embed_code }}
                />
              </div>
            )}

            {/* Article Footer */}
            <div className="mt-12 pt-8 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  Publicat pe {formatDate(article.created_at)} la {formatTime(article.created_at)}
                </div>
                
                <button
                  onClick={handleShare}
                  className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Distribuie articolul</span>
                </button>
              </div>
            </div>
          </div>
        </article>

        {/* Related Articles Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Articole similare</h2>
          <RelatedArticles currentArticle={article} />
        </div>
      </main>
    </div>
  );
}

// Related Articles Component
function RelatedArticles({ currentArticle }: { currentArticle: Article }) {
  const [relatedArticles, setRelatedArticles] = useState<Article[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRelatedArticles();
  }, [currentArticle]);

  const fetchRelatedArticles = async () => {
    try {
      const { data } = await supabase
        .from('articles')
        .select('*')
        .eq('category', currentArticle.category)
        .neq('id', currentArticle.id)
        .order('created_at', { ascending: false })
        .limit(3);

      setRelatedArticles(data || []);
    } catch (error) {
      console.error('Error fetching related articles:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ro-RO', {
      day: 'numeric',
      month: 'short'
    });
  };

  if (relatedArticles.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {relatedArticles.map((article) => (
        <article
          key={article.id}
          className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 cursor-pointer group"
          onClick={() => navigate(`/articol/${article.id}`)}
        >
          {article.image_url && (
            <div className="aspect-video overflow-hidden rounded-t-lg">
              <img
                src={article.image_url}
                alt={article.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          )}
          
          <div className="p-4">
            <div className="text-xs text-gray-500 mb-2">
              {formatDate(article.created_at)}
            </div>
            
            <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">
              {article.title}
            </h3>
            
            <p className="text-gray-600 text-sm line-clamp-2">
              {article.content.substring(0, 100)}...
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}