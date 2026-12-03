import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useGamification } from './hooks/useGamification';
import ProfileLogin from './components/ProfileLogin';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Chatbot from './pages/Chatbot';
import OpenEndedQuiz from './pages/OpenEndedQuiz';
import FAQ from './pages/FAQ';
import Skills from './pages/Skills';
import Stories from './pages/Stories';
import BasicQuiz from './pages/BasicQuiz';
import AdvancedQuiz from './pages/AdvancedQuiz';
import { Menu } from 'lucide-react';
import './index.css';

function AppContent({ profile, setProfile }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const gamification = useGamification(profile, setProfile);

  useEffect(() => {
    if (profile) {
      gamification.initGamification();
    }
  }, [profile?.passwordKey]); // Run when a user logs in

  if (!profile) {
    return <ProfileLogin onLogin={setProfile} />;
  }

  return (
    <div className="app-container">
      <div className="top-app-bar" style={{ display: 'none' /* handled by CSS media query */ }}>
        <button className="menu-btn" onClick={() => setIsDrawerOpen(true)}>
          <Menu size={28} />
        </button>
        <div style={{ fontWeight: 'bold', color: 'var(--primary)', fontSize: '1.2rem' }}>
          SocialSteps
        </div>
        <div style={{ width: 28 }} /> {/* spacer */}
      </div>

      <Sidebar 
        profile={profile} 
        onSignOut={() => setProfile(null)} 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
      />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home profile={profile} gamification={gamification} />} />
          <Route path="/chatbot" element={<Chatbot profile={profile} setProfile={setProfile} gamification={gamification} />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/stories" element={<Stories />} />
          <Route path="/quiz/basic" element={<BasicQuiz profile={profile} gamification={gamification} />} />
          <Route path="/quiz/advanced" element={<AdvancedQuiz profile={profile} gamification={gamification} />} />
          <Route path="/quiz/open-ended" element={<OpenEndedQuiz profile={profile} gamification={gamification} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  const [profile, setProfile] = useState(null);

  return (
    <BrowserRouter>
      <AppContent profile={profile} setProfile={setProfile} />
    </BrowserRouter>
  );
}

export default App;
