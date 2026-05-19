import React, { useState } from 'react';
import { Send, Plus, Smile } from 'lucide-react';
import { Button } from '../../components/ui/BaseComponents';

const MessageInput = ({ onSend, onTyping }: { onSend: (content: string) => void; onTyping: (isTyping: boolean) => void }) => {
  const [content, setContent] = useState('');
  const typingTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onSend(content);
    setContent('');
    onTyping(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    
    // Typing Indicator Logic
    onTyping(true);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    
    typingTimeoutRef.current = setTimeout(() => {
      onTyping(false);
    }, 2000);
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border-t border-white/5 flex gap-2 items-end">
      <Button variant="ghost" type="button" className="p-2 h-10 w-10 shrink-0">
        <Plus size={20} />
      </Button>
      
      <div className="flex-1 relative">
        <textarea
          rows={1}
          placeholder="Type a message..."
          value={content}
          onChange={handleInputChange}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
          className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 pr-12 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none max-h-40 overflow-y-auto custom-scrollbar text-sm"
        />
        <button type="button" className="absolute right-3 bottom-2.5 text-white/30 hover:text-primary transition-colors">
          <Smile size={20} />
        </button>
      </div>

      <Button type="submit" className="p-2 h-10 w-10 flex items-center justify-center shrink-0">
        <Send size={18} />
      </Button>
    </form>
  );
};

export default MessageInput;
