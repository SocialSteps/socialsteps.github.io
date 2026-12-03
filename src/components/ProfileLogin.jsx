import React, { useState, useEffect, useRef } from 'react';
import { Cat, Dog, Rabbit, Bird, Turtle, Snail, Fish, Bug, UserCircle2 } from 'lucide-react';
import { getLocalProfiles, saveLocalProfile } from '../utils/db';

const animals = [
  { id: 'cat', icon: Cat, label: 'Cat' },
  { id: 'dog', icon: Dog, label: 'Dog' },
  { id: 'rabbit', icon: Rabbit, label: 'Rabbit' },
  { id: 'bird', icon: Bird, label: 'Bird' },
  { id: 'turtle', icon: Turtle, label: 'Turtle' },
  { id: 'snail', icon: Snail, label: 'Snail' },
  { id: 'fish', icon: Fish, label: 'Fish' },
  { id: 'bug', icon: Bug, label: 'Bug' },
];

const colors = [
  { id: 'red', color: '#ff595e' },
  { id: 'orange', color: '#ffca3a' },
  { id: 'green', color: '#8ac926' },
  { id: 'blue', color: '#1982c4' },
  { id: 'purple', color: '#6a4c93' },
  { id: 'pink', color: '#ffb5a7' },
];

const commonLikes = ['Playing video games', 'Reading books', 'Drawing', 'Listening to music', 'Playing sports', 'Watching movies', 'Building with legos', 'Playing with animals'];
const commonStrengths = ['Being a good friend', 'Following rules', 'Listening to others', 'Being creative', 'Solving puzzles', 'Being honest', 'Sharing', 'Being kind'];
const commonWeaknesses = ['Talking too loud', 'Getting frustrated easily', 'Waiting for my turn', 'Making eye contact', 'Trying new things', 'Focusing for a long time', 'Sitting still'];

export default function ProfileLogin({ onLogin }) {
  const [authMode, setAuthMode] = useState(null);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [likes, setLikes] = useState('');
  const [strengths, setStrengths] = useState('');
  const [weaknesses, setWeaknesses] = useState('');
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);
  const [activeInput, setActiveInput] = useState(null);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const migrateProfiles = async () => {
      const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';
      const profiles = await getLocalProfiles();
      
      if (Object.keys(profiles).length > 0) {
        try {
          for (const key in profiles) {
            const p = profiles[key];
            const passwordKey = p.passwordKey || `${p.name.toLowerCase().trim()}-${p.animal}-${p.color}`;
            
            // Try to sync with backend
            try {
              await fetch(`${API_BASE}/profiles/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...p, passwordKey })
              });
              
              await fetch(`${API_BASE}/profiles/${passwordKey}/gamification`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                  streak: p.streak, 
                  xp: p.xp, 
                  lastActiveDate: p.lastActiveDate,
                  badges: p.badges,
                  stats: p.stats
                })
              });
              
              if (p.notes) {
                await fetch(`${API_BASE}/profiles/${passwordKey}`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ notes: p.notes })
                });
              }
            } catch(e) {
              // Ignore individual sync errors (probably offline)
            }
          }
          console.log("Migration/Sync complete");
        } catch (e) {
          console.error("Failed to migrate profiles", e);
        }
      }
    };
    migrateProfiles();

    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setActiveInput(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getFilteredOptions = (options, value) => {
    const parts = value.split(',').map(s => s.trim()).filter(Boolean);
    const currentTyping = value.split(',').pop().trim();
    
    return options.filter(opt => {
      if (parts.includes(opt) && opt !== currentTyping) return false;
      if (currentTyping) return opt.toLowerCase().includes(currentTyping.toLowerCase());
      return true;
    });
  };

  const handleAppend = (setter, currentValue, option) => {
    const parts = currentValue.split(',');
    parts.pop(); // remove what they are currently typing at the end
    const newParts = parts.map(s => s.trim()).filter(Boolean);
    if (!newParts.includes(option)) {
      newParts.push(option);
    }
    setter(newParts.join(', ') + ', ');
    
    // Keep focus on the input if possible
    setTimeout(() => {
      const activeEl = document.activeElement;
      if (activeEl && activeEl.tagName === 'INPUT') {
        activeEl.focus();
      }
    }, 0);
  };

  const nextStep = () => {
    setError('');
    if (step === 1 && !name.trim()) {
      setError('Please enter your name!');
      return;
    }
    
    if (authMode === 'login' && step === 2 && !selectedAnimal) {
      setError('Please select your animal!');
      return;
    }
    
    if (authMode === 'register' && step === 3 && !selectedAnimal) {
      setError('Please select an animal!');
      return;
    }
    
    setStep(step + 1);
  };

  const prevStep = () => {
    setError('');
    setStep(step - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const finalStep = authMode === 'register' ? 4 : 3;
    if (step < finalStep) {
      nextStep();
      return;
    }

    setError('');

    if (!name.trim()) {
      setError('Please enter your name!');
      return;
    }

    if (!selectedAnimal || !selectedColor) {
      setError('Please select both a secret animal and a secret color!');
      return;
    }

    const passwordKey = `${name.toLowerCase().trim()}-${selectedAnimal}-${selectedColor}`;
    const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';
    
    try {
      if (authMode === 'register') {
        const newProfile = {
          passwordKey,
          name,
          age,
          likes,
          strengths,
          weaknesses,
          animal: selectedAnimal,
          color: selectedColor,
          xp: 0,
          streak: 0
        };
        
        try {
          const res = await fetch(`${API_BASE}/profiles/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newProfile)
          });
          if (res.ok) {
            const serverProfile = await res.json();
            await saveLocalProfile(serverProfile);
            onLogin(serverProfile);
            return;
          }
        } catch (e) {
          // Fallback to offline registration
          console.log("Offline registration fallback");
        }
        
        await saveLocalProfile(newProfile);
        onLogin(newProfile);

      } else {
        try {
          const res = await fetch(`${API_BASE}/profiles/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ passwordKey })
          });
          
          if (res.ok) {
            const profile = await res.json();
            await saveLocalProfile(profile);
            onLogin(profile);
            return;
          } else if (res.status === 404) {
            setError("We couldn't find a profile with that animal and color. Try again or create a new profile.");
            return;
          }
        } catch (e) {
          // Fallback to offline login
          console.log("Offline login fallback");
        }
        
        const localProfiles = await getLocalProfiles();
        if (localProfiles[passwordKey]) {
          onLogin(localProfiles[passwordKey]);
        } else {
          setError("We couldn't find a profile offline. You may need an internet connection to sync.");
        }
      }
    } catch (err) {
      setError("Error: " + err.message);
    }
  };

  if (authMode === null) {
    return (
      <div className="glass-panel profile-login-container">
        <h1 style={{ fontSize: '2.5rem', marginBottom: '20px' }}>Welcome to SocialSteps!</h1>
        <p style={{ fontSize: '1.2rem', marginBottom: '50px', color: 'var(--text-main)' }}>We're so glad you're here! Are you new, or have you been here before?</p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
          <button 
            className="btn btn-primary" 
            style={{ fontSize: '1.4rem', padding: '20px 40px', width: '100%', maxWidth: '400px' }}
            onClick={() => { setAuthMode('register'); setStep(1); }}
          >
            I'm New Here! ✨
          </button>
          
          <button 
            className="btn btn-secondary" 
            style={{ fontSize: '1.4rem', padding: '20px 40px', width: '100%', maxWidth: '400px' }}
            onClick={() => { setAuthMode('login'); setStep(1); }}
          >
            I've Been Here Before! 👋
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel profile-login-container" style={{ padding: '40px' }}>
      <h1>{authMode === 'register' ? 'Create a Profile' : 'Welcome Back!'}</h1>
      <p style={{ marginBottom: '30px' }}>
        {authMode === 'register' 
          ? "Let's set up your secret animal and color. You will use these to log in!" 
          : "Choose your secret animal and color to log in."}
      </p>

      {error && <div style={{ color: 'var(--secondary)', marginBottom: '20px', fontWeight: 'bold' }}>{error}</div>}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', marginBottom: '10px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
        <span>Step {step} of {authMode === 'register' ? 4 : 3}</span>
      </div>

      <form onSubmit={handleSubmit}>
        {step === 1 && (
          <div style={{ marginBottom: '30px', animation: 'fadeIn 0.3s ease' }}>
            <h3 style={{ color: 'var(--primary)' }}>What is your name?</h3>
            <input 
              type="text" 
              className="input-glass"
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ width: '100%', maxWidth: '400px', textAlign: 'center', display: 'block', margin: '0 auto', marginBottom: '20px' }}
            />
            {authMode === 'register' && (
              <>
                <h3 style={{ color: 'var(--primary)', marginTop: '20px' }}>Your Age</h3>
                <input 
                  type="text" 
                  className="input-glass"
                  placeholder="How old are you?"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  style={{ width: '100%', maxWidth: '400px', textAlign: 'center', display: 'block', margin: '0 auto' }}
                />
              </>
            )}
          </div>
        )}

        {step === 2 && authMode === 'register' && (
          <div ref={wrapperRef} style={{ marginBottom: '30px', display: 'flex', flexDirection: 'column', gap: '15px', alignItems: 'center', animation: 'fadeIn 0.3s ease' }}>
            <h3 style={{ color: 'var(--primary)' }}>Tell us more about yourself!</h3>
            <div style={{ width: '100%', maxWidth: '400px', position: 'relative' }}>
              <input 
                type="text" 
                className="input-glass"
                placeholder="What do you like to do? (Likes)"
                value={likes}
                onChange={(e) => setLikes(e.target.value)}
                onFocus={() => setActiveInput('likes')}
                style={{ width: '100%', textAlign: 'center', marginBottom: activeInput === 'likes' ? '15px' : '0' }}
              />
              {activeInput === 'likes' && (
                <div className="suggestions-container animate-fade-in">
                  {getFilteredOptions(commonLikes, likes).map((item, idx) => (
                    <button key={idx} type="button" className="suggestion-pill" onMouseDown={(e) => { e.preventDefault(); handleAppend(setLikes, likes, item); }}>{item}</button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ width: '100%', maxWidth: '400px', position: 'relative' }}>
              <input 
                type="text" 
                className="input-glass"
                placeholder="Your Strengths"
                value={strengths}
                onChange={(e) => setStrengths(e.target.value)}
                onFocus={() => setActiveInput('strengths')}
                style={{ width: '100%', textAlign: 'center', marginBottom: activeInput === 'strengths' ? '15px' : '0' }}
              />
              {activeInput === 'strengths' && (
                <div className="suggestions-container animate-fade-in">
                  {getFilteredOptions(commonStrengths, strengths).map((item, idx) => (
                    <button key={idx} type="button" className="suggestion-pill" onMouseDown={(e) => { e.preventDefault(); handleAppend(setStrengths, strengths, item); }}>{item}</button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ width: '100%', maxWidth: '400px', position: 'relative' }}>
              <input 
                type="text" 
                className="input-glass"
                placeholder="Things to improve on (Weaknesses)"
                value={weaknesses}
                onChange={(e) => setWeaknesses(e.target.value)}
                onFocus={() => setActiveInput('weaknesses')}
                style={{ width: '100%', textAlign: 'center', marginBottom: activeInput === 'weaknesses' ? '15px' : '0' }}
              />
              {activeInput === 'weaknesses' && (
                <div className="suggestions-container animate-fade-in">
                  {getFilteredOptions(commonWeaknesses, weaknesses).map((item, idx) => (
                    <button key={idx} type="button" className="suggestion-pill" onMouseDown={(e) => { e.preventDefault(); handleAppend(setWeaknesses, weaknesses, item); }}>{item}</button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {((step === 3 && authMode === 'register') || (step === 2 && authMode === 'login')) && (
          <div style={{ marginBottom: '30px', animation: 'fadeIn 0.3s ease' }}>
            <h3 style={{ color: 'var(--primary)' }}>Pick an Animal</h3>
            <div className="selection-grid">
              {animals.map((animal) => {
                const Icon = animal.icon;
                const isSelected = selectedAnimal === animal.id;
                return (
                  <div 
                    key={animal.id}
                    className={`selection-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedAnimal(animal.id)}
                    style={{ color: isSelected ? 'var(--primary)' : 'var(--text-main)' }}
                  >
                    <Icon size={48} strokeWidth={isSelected ? 2.5 : 1.5} />
                    <span>{animal.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {((step === 4 && authMode === 'register') || (step === 3 && authMode === 'login')) && (
          <div style={{ marginBottom: '40px', animation: 'fadeIn 0.3s ease' }}>
            <h3 style={{ color: 'var(--primary)' }}>Pick a Color</h3>
            <div className="color-selection-strip">
              {colors.map((color) => {
                const isSelected = selectedColor === color.id;
                return (
                  <div 
                    key={color.id}
                    onClick={() => setSelectedColor(color.id)}
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '50%',
                      backgroundColor: color.color,
                      cursor: 'pointer',
                      border: isSelected ? '4px solid white' : '4px solid transparent',
                      boxShadow: isSelected ? `0 0 0 4px ${color.color}, 0 8px 16px rgba(0,0,0,0.2)` : '0 4px 8px rgba(0,0,0,0.1)',
                      transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                      transition: 'all 0.2s ease',
                      flexShrink: 0
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
          {step > 1 && (
            <button type="button" className="btn btn-secondary" onClick={prevStep} style={{ fontSize: '1.2rem', padding: '16px 30px' }}>
              Back
            </button>
          )}
          
          {((step === 4 && authMode === 'register') || (step === 3 && authMode === 'login')) ? (
            <button type="submit" className="btn btn-primary" style={{ fontSize: '1.2rem', padding: '16px 40px' }}>
              {authMode === 'register' ? 'Create Profile & Login' : 'Login'}
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={nextStep} style={{ fontSize: '1.2rem', padding: '16px 40px' }}>
              Next
            </button>
          )}
        </div>
      </form>

      <div style={{ marginTop: '30px' }}>
        <button 
          type="button" 
          className="btn btn-secondary" 
          onClick={() => { setAuthMode(authMode === 'register' ? 'login' : 'register'); setStep(1); setError(''); }}
        >
          {authMode === 'register' ? 'I already have a profile' : 'I need to create a new profile'}
        </button>
      </div>
    </div>
  );
}
