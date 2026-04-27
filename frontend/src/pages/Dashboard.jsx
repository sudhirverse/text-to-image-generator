import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Coins, LogOut } from 'lucide-react';
import ImageGenerator from '../components/ImageGenerator';
import ImagePreview from '../components/ImagePreview';
import History from '../components/History';
import VideoGenerator from '../components/VideoGenerator';

const Dashboard = () => {
  const { user, logout, deductCredit } = useAuth();
  const [generatedImage, setGeneratedImage] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('imageHistory');
    return saved ? JSON.parse(saved) : [];
  });
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('image'); // 'image' or 'video'

  const handleGenerate = async (prompt, style, negativePrompt, baseImageUrl) => {
    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);
    setCurrentPrompt(prompt);

    try {
      const response = await fetch('http://localhost:5000/api/generate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(user?.token ? { 'Authorization': `Bearer ${user.token}` } : {})
        },
        body: JSON.stringify({ prompt, style, negativePrompt, baseImageUrl }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate image');
      }

      setGeneratedImage(data.imageUrl);
      deductCredit(); // Update UI credits

      // Save to history locally for immediate display
      const newItem = {
        id: Date.now(),
        prompt: data.finalPrompt,
        imageUrl: data.imageUrl,
        style,
        timestamp: new Date().toISOString()
      };
      
      const updatedHistory = [newItem, ...history].slice(0, 20);
      setHistory(updatedHistory);
      localStorage.setItem('imageHistory', JSON.stringify(updatedHistory));

    } catch (err) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="app-container">
      <header className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="title" style={{ fontSize: '2rem', marginBottom: 0 }}>AI Creative Studio</h1>
          {user && <p className="subtitle">Welcome back, {user.name}!</p>}
        </div>
        
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div className="credit-badge" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-panel)', padding: '0.5rem 1rem', borderRadius: '2rem', border: '1px solid var(--accent)' }}>
              <Coins size={18} color="var(--accent)" />
              <span style={{ fontWeight: 'bold' }}>{user.credits} Credits</span>
            </div>
            <button onClick={logout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
              <LogOut size={18} /> Logout
            </button>
          </div>
        ) : (
          <div className="credit-badge" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', padding: '0.5rem 1rem', borderRadius: '2rem', border: '1px solid var(--danger)' }}>
            <span style={{ color: 'var(--danger)', fontSize: '0.9rem' }}>Not logged in. Progress won't be saved.</span>
          </div>
        )}
      </header>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          className={`btn ${activeTab === 'image' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('image')}
        >
          Image Generation
        </button>
        <button 
          className={`btn ${activeTab === 'video' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('video')}
        >
          Text-to-Video
        </button>
      </div>

      {activeTab === 'image' ? (
        <main className="main-content">
          <div className="glass-panel">
            <ImageGenerator onGenerate={handleGenerate} isGenerating={isGenerating} />
          </div>
          
          <div className="glass-panel">
            <ImagePreview 
              imageUrl={generatedImage} 
              isGenerating={isGenerating} 
              error={error} 
              prompt={currentPrompt}
            />
          </div>
        </main>
      ) : (
        <div className="glass-panel">
          <VideoGenerator />
        </div>
      )}

      {history.length > 0 && activeTab === 'image' && (
        <div className="glass-panel history-section">
          <h2 className="history-title">Recent Creations</h2>
          <History items={history} onSelect={(item) => {
            setGeneratedImage(item.imageUrl);
            setCurrentPrompt(item.prompt);
            setError(null);
          }} />
        </div>
      )}
    </div>
  );
};

export default Dashboard;
