import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { detectEmbedCode, removeEmbedFromText } from '../utils/embedDetector';
import type { Article, TVProgram, TVShow } from '../types';

type ContentType = 'articles' | 'tv_programs' | 'tv_shows';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<ContentType>('articles');
  const [articles, setArticles] = useState<Article[]>([]);
  const [tvPrograms, setTVPrograms] = useState<TVProgram[]>([]);
  const [tvShows, setTVShows] = useState<TVShow[]>([]);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'articles':
          const { data: articlesData } = await supabase
            .from('articles')
            .select('*')
            .order('created_at', { ascending: false });
          setArticles(articlesData || []);
          break;
        case 'tv_programs':
          const { data: programsData } = await supabase
            .from('tv_programs')
            .select('*')
            .order('created_at', { ascending: false });
          setTVPrograms(programsData || []);
          break;
        case 'tv_shows':
          const { data: showsData } = await supabase
            .from('tv_shows')
            .select('*')
            .order('created_at', { ascending: false });
          setTVShows(showsData || []);
          break;
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (formData: FormData) => {
    try {
      let data: any = {};
      
      if (activeTab === 'articles') {
        const content = formData.get('content') as string;
        const embedCode = detectEmbedCode(content);
        const cleanContent = embedCode ? removeEmbedFromText(content, embedCode) : content;
        
        data = {
          title: formData.get('title'),
          content: cleanContent,
          category: formData.get('category'),
          embed_code: embedCode,
          image_url: formData.get('image_url') || null
        };
      } else {
        data = {
          title: formData.get('title'),
          description: formData.get('description'),
          embed_code: formData.get('embed_code') || null
        };
        
        if (activeTab === 'tv_programs') {
          data.schedule_time = formData.get('schedule_time') || null;
        }
      }

      if (editingItem) {
        await supabase
          .from(activeTab)
          .update(data)
          .eq('id', editingItem.id);
      } else {
        await supabase
          .from(activeTab)
          .insert([data]);
      }

      setEditingItem(null);
      setShowForm(false);
      fetchData();
    } catch (error) {
      console.error('Error saving:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Ești sigur că vrei să ștergi acest element?')) {
      try {
        await supabase
          .from(activeTab)
          .delete()
          .eq('id', id);
        fetchData();
      } catch (error) {
        console.error('Error deleting:', error);
      }
    }
  };

  const renderForm = () => {
    if (activeTab === 'articles') {
      return (
        <ArticleForm
          article={editingItem}
          onSave={handleSave}
          onCancel={() => {
            setEditingItem(null);
            setShowForm(false);
          }}
        />
      );
    } else if (activeTab === 'tv_programs') {
      return (
        <TVProgramForm
          program={editingItem}
          onSave={handleSave}
          onCancel={() => {
            setEditingItem(null);
            setShowForm(false);
          }}
        />
      );
    } else {
      return (
        <TVShowForm
          show={editingItem}
          onSave={handleSave}
          onCancel={() => {
            setEditingItem(null);
            setShowForm(false);
          }}
        />
      );
    }
  };

  const getCurrentData = () => {
    switch (activeTab) {
      case 'articles': return articles;
      case 'tv_programs': return tvPrograms;
      case 'tv_shows': return tvShows;
      default: return [];
    }
  };

  const getTabLabel = (tab: ContentType) => {
    switch (tab) {
      case 'articles': return 'Articole';
      case 'tv_programs': return 'Programe TV';
      case 'tv_shows': return 'Emisiuni TV';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Administrativ</h1>
          <p className="text-gray-600">Gestionează conținutul site-ului</p>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {(['articles', 'tv_programs', 'tv_shows'] as ContentType[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {getTabLabel(tab)}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Add Button */}
        <div className="mb-6">
          <button
            onClick={() => {
              setEditingItem(null);
              setShowForm(true);
            }}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Adaugă {getTabLabel(activeTab).slice(0, -1)}</span>
          </button>
        </div>

        {/* Content Table */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="bg-white shadow-md rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Titlu
                  </th>
                  {activeTab === 'articles' && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Categorie
                    </th>
                  )}
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data Creării
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acțiuni
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {getCurrentData().map((item: any) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{item.title}</div>
                    </td>
                    {activeTab === 'articles' && (
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          item.category === 'stiri' ? 'bg-red-100 text-red-800' :
                          item.category === 'sport' ? 'bg-green-100 text-green-800' :
                          item.category === 'tech' ? 'bg-blue-100 text-blue-800' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {item.category}
                        </span>
                      </td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(item.created_at).toLocaleDateString('ro-RO')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => {
                          setEditingItem(item);
                          setShowForm(true);
                        }}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
              <div className="p-6 overflow-y-auto max-h-[90vh]">
                {renderForm()}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Article Form Component
function ArticleForm({ 
  article, 
  onSave, 
  onCancel 
}: { 
  article?: Article; 
  onSave: (data: FormData) => void; 
  onCancel: () => void; 
}) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">
          {article ? 'Editează Articol' : 'Articol Nou'}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="p-2 hover:bg-gray-100 rounded-full"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Titlu</label>
        <input
          type="text"
          name="title"
          defaultValue={article?.title}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Categorie</label>
        <select
          name="category"
          defaultValue={article?.category}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="stiri">Știri</option>
          <option value="sport">Sport</option>
          <option value="tech">Tech</option>
          <option value="lifestyle">Lifestyle</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">URL Imagine (opțional)</label>
        <input
          type="url"
          name="image_url"
          defaultValue={article?.image_url}
          placeholder="https://example.com/image.jpg"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Conținut (text + eventual embed code)
        </label>
        <textarea
          name="content"
          defaultValue={article ? `${article.content}${article.embed_code ? '\n\n' + article.embed_code : ''}` : ''}
          required
          rows={12}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          placeholder="Scrie articolul aici. Dacă incluzi cod embed (iframe, video), va fi detectat automat..."
        />
      </div>

      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
        >
          Anulează
        </button>
        <button
          type="submit"
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          <Save className="h-4 w-4" />
          <span>Salvează</span>
        </button>
      </div>
    </form>
  );
}

// TV Program Form Component
function TVProgramForm({ 
  program, 
  onSave, 
  onCancel 
}: { 
  program?: TVProgram; 
  onSave: (data: FormData) => void; 
  onCancel: () => void; 
}) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">
          {program ? 'Editează Program TV' : 'Program TV Nou'}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="p-2 hover:bg-gray-100 rounded-full"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Titlu Program</label>
        <input
          type="text"
          name="title"
          defaultValue={program?.title}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Ora Program (opțional)</label>
        <input
          type="datetime-local"
          name="schedule_time"
          defaultValue={program?.schedule_time ? new Date(program.schedule_time).toISOString().slice(0, 16) : ''}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Descriere</label>
        <textarea
          name="description"
          defaultValue={program?.description}
          required
          rows={6}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Embed Code (opțional)</label>
        <textarea
          name="embed_code"
          defaultValue={program?.embed_code}
          rows={4}
          placeholder="<iframe src='...'></iframe>"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
        >
          Anulează
        </button>
        <button
          type="submit"
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          <Save className="h-4 w-4" />
          <span>Salvează</span>
        </button>
      </div>
    </form>
  );
}

// TV Show Form Component
function TVShowForm({ 
  show, 
  onSave, 
  onCancel 
}: { 
  show?: TVShow; 
  onSave: (data: FormData) => void; 
  onCancel: () => void; 
}) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">
          {show ? 'Editează Emisiune TV' : 'Emisiune TV Nouă'}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="p-2 hover:bg-gray-100 rounded-full"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Titlu Emisiune</label>
        <input
          type="text"
          name="title"
          defaultValue={show?.title}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Descriere</label>
        <textarea
          name="description"
          defaultValue={show?.description}
          required
          rows={6}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Embed Code (opțional)</label>
        <textarea
          name="embed_code"
          defaultValue={show?.embed_code}
          rows={4}
          placeholder="<iframe src='...'></iframe>"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
        >
          Anulează
        </button>
        <button
          type="submit"
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          <Save className="h-4 w-4" />
          <span>Salvează</span>
        </button>
      </div>
    </form>
  );
}