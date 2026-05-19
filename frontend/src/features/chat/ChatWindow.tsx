import { useState, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import PersonaModal from './PersonaModal';
import { Phone, Video, Info, Bot } from 'lucide-react';
import { useSocket } from '../../hooks/useSocket';
import { useAppStore } from '../../store/useAppStore';
import axiosClient from '../../lib/axiosClient';

const ChatWindow = () => {
  const [isPersonaModalOpen, setIsPersonaModalOpen] = useState(false);
  const { currentConversationId, conversations, user } = useAppStore();
  const { sendMessage, messages, setMessages, typingUsers, sendTypingStatus } = useSocket(currentConversationId || undefined);

  useEffect(() => {
    const fetchMessages = async () => {
      if (!currentConversationId) return;
      try {
        const res = await axiosClient.get(`/messages/${currentConversationId}`);
        setMessages(res.data);
      } catch (err) {
        console.error('Failed to fetch messages:', err);
      }
    };
    fetchMessages();
  }, [currentConversationId, setMessages]);

  const currentRepo = conversations.find(c => c.id === currentConversationId);
  const chatTitle = currentRepo?.name || currentRepo?.memberships?.find((m: any) => m.userId !== user?.id)?.user?.username || 'Cluster';

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <PersonaModal 
        isOpen={isPersonaModalOpen} 
        onClose={() => setIsPersonaModalOpen(false)} 
        onSelect={async (p) => {
          try {
            await axiosClient.post('/conversations', {
              type: 'AI_DIRECT',
              participantIds: [p.id]
            });
            setIsPersonaModalOpen(false);
            // Sidebar will refresh via effect or we could trigger it
          } catch (err) {
            console.error('Failed to start AI chat:', err);
          }
        }}
      />
      {/* Chat Header */}
      <header className="p-4 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center overflow-hidden">
            {currentRepo?.avatarUrl ? <img src={currentRepo.avatarUrl} className="w-full h-full object-cover" /> : <Bot className="text-primary" size={20} />}
          </div>
          <div>
            <h2 className="font-semibold text-sm">{chatTitle}</h2>
            <p className="text-[10px] text-green-400">Live Connection Active</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setIsPersonaModalOpen(true)}
            className="p-2 text-primary hover:text-white transition-colors"
            title="Summon AI"
          >
            <Bot size={18} />
          </button>
          <button className="p-2 text-white/50 hover:text-white transition-colors"><Phone size={18} /></button>
          <button className="p-2 text-white/50 hover:text-white transition-colors"><Video size={18} /></button>
          <button className="p-2 text-white/50 hover:text-white transition-colors"><Info size={18} /></button>
        </div>
      </header>

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar">
        {messages.map((m: any) => (
          <MessageBubble key={m.id} message={m} />
        ))}
        {messages.length === 0 && (
          <div className="flex-1 flex items-center justify-center opacity-20">
            <p className="text-xs uppercase tracking-widest">No transmissions recorded</p>
          </div>
        )}
        
        {/* Typing Indicators */}
        {typingUsers.length > 0 && (
          <div className="flex items-center gap-2 px-2 py-1">
            <div className="flex gap-1">
              <div className="w-1 h-1 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1 h-1 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1 h-1 bg-primary rounded-full animate-bounce" />
            </div>
            <p className="text-[10px] text-white/40 italic">
              {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} transmitting...
            </p>
          </div>
        )}
      </div>

      {/* Input Area */}
      <MessageInput onSend={sendMessage} onTyping={sendTypingStatus} />
    </div>
  );
};

export default ChatWindow;
