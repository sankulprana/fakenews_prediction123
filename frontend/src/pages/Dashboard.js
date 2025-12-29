import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { articleAPI, feedbackAPI } from '../services/api';

const Dashboard = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // 'all', 'fake', 'real'
  const navigate = useNavigate();

  useEffect(() => {
    loadArticles();
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadArticles, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadArticles = async () => {
    try {
      const response = await articleAPI.getArticles();
      setArticles(response.data.articles);
      setError('');
    } catch (err) {
      setError('Failed to load articles');
    } finally {
      setLoading(false);
    }
  };

  const filteredArticles = articles.filter(article => {
    if (!article.prediction) return filter === 'all';
    const isFake = article.prediction.fake_probability > 0.5;
    if (filter === 'fake') return isFake;
    if (filter === 'real') return !isFake;
    return true;
  });

  const stats = {
    total: articles.length,
    fake: articles.filter(a => a.prediction && a.prediction.fake_probability > 0.5).length,
    real: articles.filter(a => a.prediction && a.prediction.fake_probability <= 0.5).length
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <div>
      <div className="navbar">
        <div className="navbar-content">
          <h1>Fake News Detection Platform</h1>
          <div className="navbar-actions">
            <span>Welcome, {user.username}</span>
            <button className="btn btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
          <h2 style={{ margin: 0 }}>Articles</h2>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/submit-article')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <span>+</span> Submit New Article
          </button>
        </div>

        {/* Statistics Cards */}
        {!loading && articles.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
              <div className="stat-number">{stats.total}</div>
              <div className="stat-label">Total Articles</div>
            </div>
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)' }}>
              <div className="stat-number">{stats.real}</div>
              <div className="stat-label">Real News</div>
            </div>
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' }}>
              <div className="stat-number">{stats.fake}</div>
              <div className="stat-label">Fake News</div>
            </div>
          </div>
        )}

        {/* Filter Buttons */}
        {!loading && articles.length > 0 && (
          <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
            <button
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({stats.total})
            </button>
            <button
              className={`filter-btn ${filter === 'real' ? 'active' : ''}`}
              onClick={() => setFilter('real')}
            >
              Real ({stats.real})
            </button>
            <button
              className={`filter-btn ${filter === 'fake' ? 'active' : ''}`}
              onClick={() => setFilter('fake')}
            >
              Fake ({stats.fake})
            </button>
          </div>
        )}

        {loading && (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading articles...</p>
          </div>
        )}
        {error && <div className="error">{error}</div>}

        {!loading && filteredArticles.length === 0 && (
          <div className="card">
            <p style={{ textAlign: 'center', color: '#666' }}>
              {articles.length === 0 
                ? 'No articles yet. Submit your first article to get started!'
                : `No ${filter === 'all' ? '' : filter} articles found.`
              }
            </p>
          </div>
        )}

        {filteredArticles.map((article, index) => (
          <div 
            key={article.article_id} 
            className="card"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <h3>{article.title}</h3>
            <p style={{ color: '#666', marginBottom: '10px' }}>
              By {article.user?.username} • {new Date(article.published_date).toLocaleDateString()}
            </p>
            <p>{article.content.substring(0, 200)}...</p>
            
            {article.prediction && (() => {
              const isFake = article.prediction.fake_probability > 0.5;
              const displayProbability = isFake 
                ? article.prediction.fake_probability 
                : (1 - article.prediction.fake_probability);
              const probabilityPercent = Math.round(displayProbability * 100);
              
              return (
                <div className={`prediction-result ${isFake ? 'fake' : 'real'}`}>
                  <h3>
                    {isFake ? '⚠️ Likely Fake News' : '✓ Likely Real News'}
                  </h3>
                  <div className="probability-bar">
                    <div
                      className={`probability-fill ${isFake ? 'fake' : 'real'}`}
                      style={{ width: `${probabilityPercent}%` }}
                    >
                      {probabilityPercent}%
                    </div>
                  </div>
                  <p style={{ marginTop: '10px', fontSize: '14px', fontWeight: '500' }}>
                    Confidence: {Math.round(article.prediction.confidence_score * 100)}%
                  </p>
                </div>
              );
            })()}

            <button
              className="btn btn-secondary"
              style={{ marginTop: '10px' }}
              onClick={() => navigate(`/article/${article.article_id}`)}
            >
              View Details
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;

