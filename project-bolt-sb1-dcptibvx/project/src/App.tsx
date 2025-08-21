import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import ArticlePage from './pages/ArticlePage';
import TVProgramPage from './pages/TVProgramPage';
import TVShowPage from './pages/TVShowPage';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <Routes>
          <Route path="/" element={<Navigate to="/stiri" replace />} />
          <Route path="/:category" element={<HomePage />} />
          <Route path="/articol/:id" element={<ArticlePage />} />
          <Route path="/program/:id" element={<TVProgramPage />} />
          <Route path="/emisiune/:id" element={<TVShowPage />} />
          <Route path="/adm" element={<Dashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;