import ImageOfChatbot from '../assets/chatbot.png';
import ImageOfUser from '../assets/user.png';
import './Chatmessage.css';
import { useState } from 'react';

// Format text to render bold markup, bullet points, and numbered lists like ChatGPT
function formatMessageText(text) {
  if (typeof text !== 'string') return text;

  const lines = text.split('\n');
  const elements = [];
  
  let currentList = null; // 'ul', 'ol', or null
  let listItems = [];

  const parseInlineBold = (str) => {
    const parts = str.split(/\*\*([^*]+)\*\*/g);
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return <strong key={index} style={{ fontWeight: '700', color: '#ffffff' }}>{part}</strong>;
      }
      return part;
    });
  };

  const flushList = (key) => {
    if (!currentList) return;
    if (currentList === 'ul') {
      elements.push(
        <ul key={key} style={{ margin: '8px 0 8px 24px', paddingLeft: '0', listStyleType: 'disc' }}>
          {listItems}
        </ul>
      );
    } else if (currentList === 'ol') {
      elements.push(
        <ol key={key} style={{ margin: '8px 0 8px 24px', paddingLeft: '0', listStyleType: 'decimal' }}>
          {listItems}
        </ol>
      );
    }
    currentList = null;
    listItems = [];
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    
    // Check for bullet list item: starts with "-" or "*"
    const bulletMatch = line.match(/^(\s*)[-*]\s+(.*)$/);
    // Check for numbered list item: starts with "1.", "2." etc.
    const numberMatch = line.match(/^(\s*)\d+\.\s+(.*)$/);

    if (bulletMatch) {
      if (currentList !== 'ul') {
        flushList(`list-flush-${index}`);
        currentList = 'ul';
      }
      const content = bulletMatch[2];
      listItems.push(
        <li key={`li-${index}`} style={{ marginBottom: '6px', lineHeight: '1.6' }}>
          {parseInlineBold(content)}
        </li>
      );
    } else if (numberMatch) {
      if (currentList !== 'ol') {
        flushList(`list-flush-${index}`);
        currentList = 'ol';
      }
      const content = numberMatch[2];
      listItems.push(
        <li key={`li-${index}`} style={{ marginBottom: '6px', lineHeight: '1.6' }}>
          {parseInlineBold(content)}
        </li>
      );
    } else {
      // Normal line or paragraph break
      flushList(`list-flush-${index}`);
      
      if (trimmed === '') {
        // Render spacing for empty line
        elements.push(<div key={`spacer-${index}`} style={{ height: '10px' }} />);
      } else {
        // Render text paragraph
        elements.push(
          <p key={`p-${index}`} style={{ margin: '8px 0', lineHeight: '1.6' }}>
            {parseInlineBold(line)}
          </p>
        );
      }
    }
  });

  // Flush any remaining list items at the end
  flushList('list-flush-end');

  return elements;
}

export function Chatmessage({ message, person, type, imageUrl }) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const tempUrl = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = tempUrl;
      
      // Filename format: pollinations-image-{timestamp}.png
      const timestamp = Date.now();
      a.download = `pollinations-image-${timestamp}.png`;
      
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      // Clean up the temporary URL
      URL.revokeObjectURL(tempUrl);
    } catch (err) {
      console.error("Download failed:", err);
      alert("Failed to download the image directly. This might be due to security policies of the browser on localhost.");
    } finally {
      setDownloading(false);
    }
  };

  const isImageMsg = type === "image";
  const isThinking = message === "__thinking__" && type !== "image";

  return (
    <div className={`chat-message-row ${person === 'user' ? 'msg-user' : 'msg-bot'}`}>
      <div className="msg-meta">
        <span className="msg-sender">{person === 'user' ? 'You' : 'Bruffeee'}</span>
      </div>
      
      <div className="msg-content-body">
        {/* Case 1: Standard text thinking/loading animation */}
        {isThinking && (
          <div className="typing">
            <span></span>
            <span></span>
            <span></span>
          </div>
        )}

        {/* Case 2: Image generation message */}
        {isImageMsg && (
          <div className="image-message-container">
            {/* Show typing animation while image is loading */}
            {!loaded && !error && (
              <div className="typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            )}
            
            {/* Friendly error message if loading fails */}
            {error && (
              <div className="error-text">
                Sorry, I encountered an error while generating the image. Please try again.
              </div>
            )}

            {/* Hidden image element to monitor load, shown when loaded */}
            {!error && (
              <div className="image-wrapper" style={{ display: loaded ? 'block' : 'none' }}>
                <img 
                  src={imageUrl} 
                  alt={message} 
                  className="generated-image" 
                  onLoad={() => setLoaded(true)}
                  onError={() => setError(true)}
                />
              </div>
            )}

            {/* Download button shown ONLY when image is successfully loaded */}
            {loaded && !error && (
              <button 
                onClick={handleDownload} 
                className="download-btn"
                disabled={downloading}
              >
                {downloading ? (
                  <>
                    <span className="spinner"></span>
                    Downloading...
                  </>
                ) : (
                  <>
                    <svg className="download-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Download Image
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {/* Case 3: Normal text response */}
        {!isThinking && !isImageMsg && (
          <div className="text-content">{formatMessageText(message)}</div>
        )}
      </div>
    </div>
  );  
}
