import { useState, useEffect } from 'react';
import { GlassCard, Button, Input } from '../../components/ui/BaseComponents';
import { MessageSquare, Users, Settings, LogOut, UserPlus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import CreateGroupModal from './CreateGroupModal';
import axiosClient from '../../lib/axiosClient';

const Sidebar = () => {
  const { user, logout, conversations, setConversations, currentConversationId, setCurrentConversationId } = useAppStore();
  const [search, setSearch] = useState('');
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const res = await axiosClient.get('/conversations');
        setConversations(res.data);
        if (res.data.length > 0 && !currentConversationId) {
          setCurrentConversationId(res.data[0].id);
        }
      } catch (err) {
        console.error('Failed to fetch conversations:', err);
      }
    };
    if (user) fetchConversations();
  }, [user, setConversations, setCurrentConversationId, currentConversationId]);

  return (
    <aside className="w-80 flex flex-col gap-4 h-full">
      <CreateGroupModal 
        isOpen={isGroupModalOpen}
        onClose={() => setIsGroupModalOpen(false)}
        onCreate={async (name, members) => {
          try {
            const res = await axiosClient.post('/conversations', {
              type: 'GROUP',
              name,
              participantIds: members
            });
            setIsGroupModalOpen(false);
            setConversations([res.data, ...conversations]);
            setCurrentConversationId(res.data.id);
          } catch (err) {
            console.error('Failed to create group:', err);
          }
        }}
      />
      {/* Profile Card */}
      <GlassCard className="p-4 flex items-center gap-3 shrink-0">
        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 text-primary font-bold">
          {user?.username?.[0].toUpperCase()}
        </div>
        <div className="flex-1 overflow-hidden">
          <p className="font-semibold truncate text-sm">{user?.username}</p>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <p className="text-[10px] text-white/40 uppercase tracking-widest">Active</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setIsGroupModalOpen(true)} className="text-white/30 hover:text-secondary transition-colors">
            <UserPlus size={18} />
          </button>
          <button onClick={() => logout()} className="text-white/30 hover:text-red-400 transition-colors">
            <LogOut size={18} />
          </button>
        </div>
      </GlassCard>

      {/* Search & Navigation */}
      <GlassCard className="flex-1 p-0 overflow-hidden flex flex-col min-h-0">
        <div className="p-4 border-b border-white/5">
          <Input 
            placeholder="Search conversations..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="text-sm"
          />
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto space-y-1 p-2 custom-scrollbar">
          {conversations.map((c) => (
            <button 
              key={c.id}
              onClick={() => setCurrentConversationId(c.id)}
              className={`w-full p-3 rounded-xl flex items-center gap-3 hover:bg-white/5 transition-all text-left group ${currentConversationId === c.id ? 'bg-white/10 nebula-pulse border border-white/10' : ''}`}
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 border border-white/10 group-hover:border-primary/30 transition-all shrink-0">
                {c.avatarUrl ? <img src={c.avatarUrl} className="w-full h-full object-cover rounded-xl" /> : null}
              </div>
              <div className="flex-1 overflow-hidden">
                <div className="flex justify-between items-center mb-0.5">
                  <p className="font-medium text-sm truncate">{c.name || c.memberships?.find((m: any) => m.userId !== user?.id)?.user?.username || 'Cluster'}</p>
                  <span className="text-[10px] text-white/30">{new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <p className="text-xs text-white/50 truncate">
                  {c.messages?.[0]?.content || 'Signal established...'}
                </p>
              </div>
            </button>
          ))}
          {conversations.length === 0 && (
            <div className="p-8 text-center text-white/20">
              <MessageSquare size={32} className="mx-auto mb-2 opacity-20" />
              <p className="text-xs">No active clusters detected.</p>
            </div>
          )}
        </div>

        {/* Bottom Nav */}
        <div className="p-2 border-t border-white/5 flex gap-1">
          <Button variant="ghost" className="flex-1 active-glow"><MessageSquare size={18} /></Button>
          <Button variant="ghost" className="flex-1 opacity-50"><Users size={18} /></Button>
          <Button variant="ghost" className="flex-1 opacity-50"><Settings size={18} /></Button>
        </div>
      </GlassCard>
    </aside>
  );
};

export default Sidebar;
