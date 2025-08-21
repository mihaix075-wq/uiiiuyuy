export interface Article {
  id: string;
  title: string;
  content: string;
  category: 'stiri' | 'sport' | 'tech' | 'lifestyle';
  embed_code?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export interface TVProgram {
  id: string;
  title: string;
  description: string;
  embed_code?: string;
  schedule_time?: string;
  created_at: string;
  updated_at: string;
}

export interface TVShow {
  id: string;
  title: string;
  description: string;
  embed_code?: string;
  created_at: string;
  updated_at: string;
}