import { useState, useRef, useEffect } from 'react';
import { Film, Download, Play } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const VideoGenerator = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState(null);
  const [error, setError] = useState(null);
  
  const canvasRef = useRef(null);
  const { user, deductCredit } = useAuth();

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    if (user && user.credits < 3) {
      setError('You need at least 3 credits to generate a video.');
      return;
    }

    setIsGenerating(true);
    setProgress(10);
    setError(null);
    setVideoUrl(null);

    try {
      // 1. Generate 4 images sequentially (simulating frames)
      const frames = [];
      for (let i = 0; i < 4; i++) {
        setProgress(10 + (i * 20)); // 10, 30, 50, 70
        const framePrompt = `${prompt}, cinematic lighting, frame ${i + 1}`; // Slight variation
        
        const response = await fetch('http://localhost:5000/api/generate-image', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(user?.token ? { 'Authorization': `Bearer ${user.token}` } : {})
          },
          body: JSON.stringify({ prompt: framePrompt, style: 'realistic' }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to generate frame');
        
        frames.push(data.imageUrl);
        deductCredit();
      }

      setProgress(90);

      // 2. Stitch images into a video using Canvas and MediaRecorder
      await createVideoFromImages(frames);
      setProgress(100);

    } catch (err) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const createVideoFromImages = (imageUrls) => {
    return new Promise(async (resolve, reject) => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      // Load all images
      const images = await Promise.all(
        imageUrls.map((url) => {
          return new Promise((res) => {
            const img = new Image();
            img.crossOrigin = 'Anonymous';
            img.onload = () => res(img);
            img.src = url;
          });
        })
      );

      // Setup recorder
      const stream = canvas.captureStream(30); // 30 FPS
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      const chunks = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
        resolve();
      };

      recorder.start();

      // Play frames as a slideshow (each frame lasts 1 second)
      let currentFrame = 0;
      const totalFrames = images.length;
      const fps = 30;
      const durationPerImage = 1; // 1 second per image
      const totalFramesNeeded = totalFrames * durationPerImage * fps;
      
      let frameCount = 0;

      const drawFrame = () => {
        if (frameCount >= totalFramesNeeded) {
          recorder.stop();
          return;
        }

        const imageIndex = Math.floor(frameCount / (fps * durationPerImage));
        if (images[imageIndex]) {
          // Draw image to fill canvas (1024x1024)
          ctx.drawImage(images[imageIndex], 0, 0, canvas.width, canvas.height);
        }

        frameCount++;
        requestAnimationFrame(drawFrame);
      };

      drawFrame();
    });
  };

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Film size={24} className="text-accent" /> Text to Video Slideshow
      </h2>
      
      {error && <div className="error-msg">{error}</div>}

      <form onSubmit={handleGenerate} style={{ marginBottom: '2rem' }}>
        <div className="input-group">
          <label>Describe the scene for your video</label>
          <textarea
            className="text-area"
            placeholder="A time lapse of a futuristic city building itself over time..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            required
            style={{ minHeight: '80px' }}
          />
        </div>
        <button 
          type="submit" 
          className="btn btn-primary" 
          disabled={isGenerating || !prompt.trim() || (user && user.credits < 4)}
        >
          <Play size={20} />
          {isGenerating ? 'Rendering Video...' : 'Generate Video (4 Credits)'}
        </button>
      </form>

      {/* Hidden canvas used for video rendering */}
      <canvas ref={canvasRef} width={1024} height={1024} style={{ display: 'none' }}></canvas>

      <div className="preview-container">
        {isGenerating ? (
          <div className="loader-container" style={{ padding: '3rem 0' }}>
            <div className="spinner"></div>
            <div className="loading-text">Generating frames & compiling video... {progress}%</div>
            <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', marginTop: '1rem', overflow: 'hidden' }}>
              <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent)', transition: 'width 0.3s' }}></div>
            </div>
          </div>
        ) : videoUrl ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
            <video 
              src={videoUrl} 
              controls 
              autoPlay 
              loop
              style={{ maxWidth: '100%', borderRadius: '0.5rem', border: '1px solid var(--border-light)' }}
            />
            <a href={videoUrl} download={`ai-video-${Date.now()}.webm`} className="btn btn-action" style={{ textDecoration: 'none' }}>
              <Download size={18} />
              Download Video
            </a>
          </div>
        ) : (
          <div className="placeholder-text">
            Your generated video will appear here. It consists of multiple AI-generated images stitched together.
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoGenerator;
