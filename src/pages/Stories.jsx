import React, { useState, useEffect } from 'react';
import { socialStories } from '../utils/data';
import { getSocialStoryVisualPath } from '../utils/socialStoriesVisuals';
import { getSocialStoryPageVisualPath } from '../utils/socialStoriesPageVisuals';

const categoryEmojis = {
  "Basic Living Skills": "🌱",
  "Home Skills": "🏠",
  "Community Participation Skills": "🛒",
  "School Skills": "🏫",
  "Vocational Skills": "💼",
  "Independent Living Skills": "🔑"
};

export default function Stories() {
  const [selectedStory, setSelectedStory] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const categories = Array.from(new Set(socialStories.map(s => s.category).filter(Boolean)));
  
  useEffect(() => {
    if (categories.length > 0 && !selectedCategory) {
      const randomCat = categories[Math.floor(Math.random() * categories.length)];
      setSelectedCategory(randomCat);
    }
  }, [categories]);

  if (selectedStory) {
    const visualPath =
      getSocialStoryPageVisualPath(selectedStory.title, currentPage) ||
      getSocialStoryVisualPath(selectedStory.title);
    return (
      <div className="glass-panel animate-fade-in story-reader-container" style={{ height: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        <button className="btn btn-secondary" onClick={() => setSelectedStory(null)} style={{ alignSelf: 'flex-start', marginBottom: '16px' }}>
          ← Back to Stories
        </button>
        <h2 className="story-reader-title" style={{ textAlign: 'center', marginBottom: '24px', color: 'var(--primary)' }}>{selectedStory.title}</h2>
        
        <div className="glass-panel story-reader-card">
          {visualPath && (
            <img
              key={visualPath}
              src={visualPath}
              alt={`${selectedStory.title} — Page ${currentPage + 1} of ${selectedStory.pages.length}`}
              className="story-reader-illustration animate-fade-in"
            />
          )}
          <p className="story-reader-text">
            {selectedStory.pages[currentPage]}
          </p>
        </div>

        <div className="story-reader-nav">
          <button 
            className="btn btn-primary story-nav-btn" 
            disabled={currentPage === 0} 
            onClick={() => setCurrentPage(p => p - 1)}
          >
            Previous
          </button>
          <span className="story-page-indicator">Page {currentPage + 1} of {selectedStory.pages.length}</span>
          <button 
            className="btn btn-primary story-nav-btn" 
            disabled={currentPage === selectedStory.pages.length - 1} 
            onClick={() => setCurrentPage(p => p + 1)}
          >
            Next
          </button>
        </div>
      </div>
    );
  }

  const filteredStories = socialStories.filter(s => s.category === selectedCategory);

  return (
    <div className="glass-panel animate-fade-in story-list-container" style={{ height: '100%', overflowY: 'auto' }}>
      <h2 style={{ marginBottom: '20px', textAlign: 'center', fontSize: '2.5rem' }}>📚 Social Stories</h2>
      
      <div className="mobile-nav" style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '32px' }}>
        {categories.map(cat => (
          <button 
            key={cat} 
            className={`btn ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSelectedCategory(cat)}
            style={{ fontSize: '1.05rem', borderRadius: '20px', padding: '10px 20px' }}
          >
            {categoryEmojis[cat] || '📖'} {cat}
          </button>
        ))}
      </div>

      <div className="stories-grid">
        {filteredStories.map((story, idx) => {
          const visualPath = getSocialStoryVisualPath(story.title);
          return (
            <div 
              key={story.title || idx} 
              className="glass-panel story-card"
              onClick={() => {
                setSelectedStory(story);
                setCurrentPage(0);
              }}
            >
              {visualPath ? (
                <img
                  src={visualPath}
                  alt={story.title}
                  loading="lazy"
                  className="story-card-illustration"
                />
              ) : (
                <span style={{ fontSize: '2.5rem', marginBottom: '10px' }}>{categoryEmojis[story.category] || '📖'}</span>
              )}
              <h3 className="story-card-title">{story.title}</h3>
            </div>
          );
        })}
      </div>
    </div>
  );
}
