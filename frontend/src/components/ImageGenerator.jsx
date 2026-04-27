import { useState, useRef } from 'react';
import { Wand2, Image as ImageIcon, Mic, MicOff, Upload, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ImageGenerator = ({ onGenerate, isGenerating }) => {
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [style, setStyle] = useState('none');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [baseImageUrl, setBaseImageUrl] = useState('');
  const { user } = useAuth();

  // Web Speech API for Voice-to-Text
  const recognitionRef = useRef(null);

  const toggleListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support Voice Recognition. Try Google Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setPrompt((prev) => prev ? `${prev} ${transcript}` : transcript);
    };
    
    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  const handleEnhance = async () => {
    if (!prompt) return;
    
    setIsEnhancing(true);
    try {
      const response = await fetch('http://localhost:5000/api/enhance-prompt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(user?.token ? { 'Authorization': `Bearer ${user.token}` } : {})
        },
        body: JSON.stringify({ prompt }),
      });
      
      const data = await response.json();
      if (data.success && data.enhancedPrompt) {
        setPrompt(data.enhancedPrompt);
      }
    } catch (error) {
      console.error('Failed to enhance prompt', error);
    } finally {
      setIsEnhancing(false);
    }
  };

  // Convert uploaded file to base64 or public URL placeholder
  // Note: For a real production app, this should upload to Cloudinary/S3 and get a URL.
  // We'll use a direct public URL input to ensure Pollinations AI can read it.
  const handleImageUrlChange = (e) => {
    setBaseImageUrl(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim()) {
      onGenerate(prompt, style, negativePrompt, baseImageUrl);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="input-group">
        <div className="enhancer-row">
          <label htmlFor="prompt">Describe your imagination</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              type="button" 
              className="enhance-btn" 
              onClick={toggleListen}
              style={{ color: isListening ? 'var(--danger)' : 'var(--text-muted)' }}
            >
              {isListening ? <MicOff size={14} /> : <Mic size={14} />}
              {isListening ? 'Listening...' : 'Voice Input'}
            </button>
            <button 
              type="button" 
              className="enhance-btn" 
              onClick={handleEnhance}
              disabled={isEnhancing || !prompt}
            >
              <Wand2 size={14} />
              {isEnhancing ? 'Enhancing...' : 'Enhance Prompt (AI)'}
            </button>
          </div>
        </div>
        <textarea
          id="prompt"
          className="text-area"
          placeholder="A cyberpunk city at night with neon lights..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          required
        />
      </div>

      <div className="input-group">
        <label htmlFor="negativePrompt">Negative Prompt (What to exclude)</label>
        <input 
          type="text"
          id="negativePrompt"
          className="select-input"
          placeholder="blurry, low quality, distorted, extra fingers..."
          value={negativePrompt}
          onChange={(e) => setNegativePrompt(e.target.value)}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group">
          <label htmlFor="style">Art Style</label>
          <select 
            id="style" 
            className="select-input" 
            value={style} 
            onChange={(e) => setStyle(e.target.value)}
          >
            <option value="none">No Specific Style</option>
            <option value="realistic">Photorealistic</option>
            <option value="anime">Anime / Manga</option>
            <option value="sketch">Pencil Sketch</option>
            <option value="3d">3D Render</option>
          </select>
        </div>

        <div className="input-group">
          <label htmlFor="baseImage">Image-to-Image (URL)</label>
          <div style={{ position: 'relative' }}>
            <input 
              type="url"
              id="baseImage"
              className="select-input"
              placeholder="https://example.com/image.jpg"
              value={baseImageUrl}
              onChange={handleImageUrlChange}
            />
            {baseImageUrl && (
              <button 
                type="button" 
                onClick={() => setBaseImageUrl('')} 
                style={{ position: 'absolute', right: '10px', top: '15px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      <button 
        type="submit" 
        className="btn btn-primary" 
        disabled={isGenerating || !prompt.trim() || (user && user.credits <= 0)}
      >
        <ImageIcon size={20} />
        {isGenerating ? 'Generating Art...' : (user && user.credits <= 0 ? 'Out of Credits' : 'Generate Image (1 Credit)')}
      </button>
    </form>
  );
};

export default ImageGenerator;
