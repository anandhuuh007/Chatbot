import { useState} from 'react'
import {Typebox} from './Component/Typebox.jsx'
import Messages from './Component/Messages.jsx'
import { DottedSurface } from './Component/DottedSurface.jsx'
import './App.css'     

function App() {
  const [Message, setMessage] = useState([
    {
      message: 'Hello! I am Bruffeee. I can help answer your questions, or generate images. Try asking me "Generate an image of a futuristic city"!',
      person: 'robot',
      id: 'id1'
    }
  ]);

  return (
    <>
      <DottedSurface />
      <div className="app-container">
        <div className="chatbot-header">
          <div className="chatbot-title">
            Bruffeee
          </div>
        </div>
        <Messages Message={Message}></Messages>
        <Typebox Message={Message} setMessage={setMessage}></Typebox> 
      </div>
    </>
  );
}

export default App
