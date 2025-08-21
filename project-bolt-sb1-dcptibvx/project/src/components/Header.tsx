import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Newspaper, Settings } from 'lucide-react';

const categories = [
  { name: 'Știri', path: '/stiri' },
  { name: 'Sport', path: '/sport' },
  { name: 'Tech', path: '/tech' },
  { name: 'Lifestyle', path: '/lifestyle' },
  { name: 'Program TV', path: '/program-tv' },
  { name: 'Emisiuni TV', path: '/emisiuni-tv' }
];

export default function Header() {
  const location = useLocation();

  return (
    <header className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-6">
          <Link to="/" className="flex items-center space-x-2 text-2xl font-bold text-blue-600 hover:text-blue-700 transition-colors">
            <Newspaper className="h-8 w-8" />
            <span>NewsHub</span>
          </Link>
          
          <nav className="hidden md:flex space-x-8">
            {categories.map((category) => (
              <Link
                key={category.path}
                to={category.path}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === category.path
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                }`}
              >
                {category.name}
              </Link>
            ))}
          </nav>

          <Link
            to="/adm"
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Settings className="h-4 w-4" />
            <span>Dashboard</span>
          </Link>
        </div>

        {/* Mobile Navigation */}
        <nav className="md:hidden pb-4">
          <div className="grid grid-cols-3 gap-2">
            {categories.map((category) => (
              <Link
                key={category.path}
                to={category.path}
                className={`px-3 py-2 rounded-md text-xs font-medium text-center transition-colors ${
                  location.pathname === category.path
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                }`}
              >
                {category.name}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}