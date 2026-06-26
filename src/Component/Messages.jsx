import {useRef,useEffect} from 'react' 
import {Chatmessage} from './Chatmessage.jsx'
import './Messages.css';
function Messages({Message})
      {
        const messageref=useRef(null);
        useEffect(()=>{
        const arrivingmessages=messageref.current;
        if(arrivingmessages)
        {
          arrivingmessages.scrollTop=arrivingmessages.scrollHeight;
        }
        },[Message]);

        return(
          <div className="chat-messages" ref={messageref}>
            {Message.map((mapping)=>{
              return(
                <Chatmessage
                  message={mapping.message}
                  person={mapping.person}
                  type={mapping.type}
                  imageUrl={mapping.imageUrl}
                  originalUrl={mapping.originalUrl}
                  key={mapping.id}
                >
                </Chatmessage>
              );
            })}
          </div>
        );

      }

      export default Messages;