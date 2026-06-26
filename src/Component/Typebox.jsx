import { useState } from 'react';
import { getGeminiResponse } from "../gemini";
import './Typebox.css';

// Detect if user prompt is asking to generate an image
function isImageRequest(text) {
  const clean = text.toLowerCase().trim();
  
  // 1. Explicit request with keywords
  if (/\b(image|picture|photo|painting|wallpaper|drawing|illustration|sketch|render)\b/.test(clean)) {
    if (/^(generate|create|make|draw|paint|render|show)\b/i.test(clean)) {
      return true;
    }
  }
  
  // 2. Starts with "draw a", "draw an", "draw "
  if (/^draw\b/i.test(clean)) {
    return true;
  }
  
  // 3. Starts with "generate an image of", "create an image of", "make a wallpaper of", etc.
  if (/^(generate|create|make|draw|paint)\s+(an?\s+)?(image|picture|photo|painting|wallpaper|illustration|drawing)\b/i.test(clean)) {
    return true;
  }
  
  return false;
}

// Clean prefixes from the prompt to get a high-quality description
function extractPromptText(text) {
  let prompt = text.trim();
  
  const prefixes = [
    /^(generate|create|make|draw|paint|render|show)\s+(an?\s+)?(image|picture|photo|painting|wallpaper|illustration|drawing)\s+of\s+/i,
    /^(generate|create|make|draw|paint|render|show)\s+(an?\s+)?(image|picture|photo|painting|wallpaper|illustration|drawing)\s+for\s+/i,
    /^(generate|create|make|draw|paint|render|show)\s+(an?\s+)?(image|picture|photo|painting|wallpaper|illustration|drawing)\s+/i,
    /^(draw|paint|render|make|generate|create)\s+(an?\s+)?/i,
  ];
  
  for (const regex of prefixes) {
    if (regex.test(prompt)) {
      prompt = prompt.replace(regex, '');
      break;
    }
  }
  
  return prompt.trim();
}

export function Typebox({ Message, setMessage }) {
  const [inputtext, setinputtext] = useState('');

  function whenchange(event) {
    setinputtext(event.target.value);
  }

  async function printing() {
    if (!inputtext.trim()) return;

    const userMessage = inputtext;
    const isImg = isImageRequest(userMessage);

    // Append user message
    const newChatMessages = [
      ...Message,
      {
        message: userMessage,
        person: "user",
        id: crypto.randomUUID(),
      },
    ];

    const loadingId = crypto.randomUUID();

    if (isImg) {
      const extractedPrompt = extractPromptText(userMessage) || userMessage;
      const encodedPrompt = encodeURIComponent(extractedPrompt);
      const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}`;

      // Append image message immediately in its loading state
      setMessage([
        ...newChatMessages,
        {
          id: loadingId,
          person: "robot",
          type: "image",
          message: extractedPrompt,
          imageUrl: imageUrl,
        }
      ]);
      setinputtext("");
    } else {
      // Show text message + thinking animation
      setMessage([
        ...newChatMessages,
        {
          message: "__thinking__",
          person: "robot",
          id: loadingId,
          type: "text",
        },
      ]);
      setinputtext("");

      // Normal Gemini text response path
      try {
        const response = await getGeminiResponse(userMessage);
        setMessage((prev) =>
          prev.map((msg) =>
            msg.id === loadingId
              ? {
                  ...msg,
                  type: "text",
                  message: response,
                }
              : msg
          )
        );
      } catch (error) {
        console.error("Gemini Error:", error);
        setMessage((prev) =>
          prev.map((msg) =>
            msg.id === loadingId
              ? {
                  ...msg,
                  type: "error",
                  message: "Sorry, something went wrong with the text response.",
                }
              : msg
          )
        );
      }
    }
  }

  return (
    <div className="input-container">
      <input
        className="input-bar"
        placeholder="Ask anything or prompt 'Generate an image of...'"
        onChange={whenchange}
        value={inputtext}
        onKeyDown={(e) => e.key === 'Enter' && printing()}
      />
      <button className="send-btn" onClick={printing}>
        Send
      </button>
    </div>
  );
} 