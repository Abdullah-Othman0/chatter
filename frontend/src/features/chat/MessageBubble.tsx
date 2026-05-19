import { Trash2, Reply } from 'lucide-react';
import { format } from 'date-fns';

interface Message {
  id: string;
  content: string;
  sender?: { username: string; avatarUrl?: string };
  persona?: { name: string; avatarUrl?: string };
  createdAt: string;
  isMe?: boolean;
}

const MessageBubble = ({ message, onDelete }: { message: Message; onDelete?: (id: string) => void }) => {
  const isAi = !!message.persona;
  const username = isAi ? message.persona?.name : message.sender?.username;

  return (
    <div className={`flex flex-col ${message.isMe ? 'items-end' : 'items-start'} max-w-[80%]`}>
      <div className="flex items-center gap-2 mb-1 px-2">
        {!message.isMe && (
          <span className={`text-[10px] font-medium ${isAi ? 'text-primary' : 'text-primary/70'}`}>
            {isAi && <span className="mr-1 inline-block w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />}
            {username}
          </span>
        )}
        <span className="text-[9px] text-white/30">{format(new Date(message.createdAt), 'HH:mm')}</span>
      </div>
      
      <div className="group relative">
        <div className={`p-3 rounded-2xl text-sm transition-all ${
          message.isMe 
            ? 'bg-primary/20 border border-primary/30 rounded-tr-none text-white' 
            : isAi
              ? 'bg-black/40 border border-primary/40 rounded-tl-none text-white shadow-[0_0_15px_rgba(168,85,247,0.1)]'
              : 'bg-white/5 border border-white/10 rounded-tl-none text-white/90'
        }`}>
          {message.content}
        </div>

        {/* Action Menu (Visible on Hover) */}
        <div className={`absolute top-0 ${message.isMe ? '-left-8' : '-right-8'} opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1`}>
          <button className="p-1 hover:text-primary transition-colors"><Reply size={14} /></button>
          {message.isMe && (
            <button 
              onClick={() => onDelete?.(message.id)}
              className="p-1 hover:text-red-400 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
