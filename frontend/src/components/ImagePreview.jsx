import { Download } from 'lucide-react';

const ImagePreview = ({ imageUrl, isGenerating, error, prompt }) => {
  const handleDownload = () => {
    if (!imageUrl) return;
    
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = `generated-image-${Date.now()}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="preview-container">
      {error && (
        <div className="error-msg">
          <strong>Error:</strong> {error}
        </div>
      )}

      <div className="image-wrapper">
        {isGenerating ? (
          <div className="loader-container">
            <div className="spinner"></div>
            <div className="loading-text">Manifesting your imagination...</div>
          </div>
        ) : imageUrl ? (
          <img src={imageUrl} alt={prompt || 'Generated art'} className="generated-image" />
        ) : (
          <div className="placeholder-text">
            Your generated masterpiece will appear here
          </div>
        )}
      </div>

      {imageUrl && !isGenerating && (
        <div className="actions-row">
          <button className="btn btn-action" onClick={handleDownload}>
            <Download size={18} />
            Download
          </button>
        </div>
      )}
    </div>
  );
};

export default ImagePreview;
