import { useState, useEffect } from 'react';
import { GlassCard, Button, Input } from '../../components/ui/BaseComponents';
import { X, Users, Check, Search } from 'lucide-react';
import axios from 'axios';

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, members: string[]) => void;
}

const CreateGroupModal = ({ isOpen, onClose, onCreate }: CreateGroupModalProps) => {
  const [groupName, setGroupName] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const searchUsers = async () => {
      if (!searchQuery.trim()) {
        setSearchResults([]);
        return;
      }
      setIsLoading(true);
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`http://localhost:3000/users/search?q=${searchQuery}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSearchResults(res.data);
      } catch (err) {
        console.error('Search failed:', err);
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(searchUsers, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  if (!isOpen) return null;

  const toggleUser = (id: string) => {
    setSelectedUsers(prev => 
      prev.includes(id) ? prev.filter(u => u !== id) : [...prev, id]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <GlassCard className="w-full max-w-lg flex flex-col p-6 gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-secondary/20 text-secondary">
              <Users size={24} />
            </div>
            <h2 className="text-xl font-bold">New Cluster</h2>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-white/50 underline">CLUSTER NAME</label>
            <Input 
              placeholder="e.g. Normandy Crew" 
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-white/50 underline">ADD PILOTS</label>
            <div className="relative">
              <Input 
                placeholder="Search usernames..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            </div>
            
            <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-2 mt-2">
              {searchResults.map(u => (
                <button
                  key={u.id}
                  onClick={() => toggleUser(u.id)}
                  className={`w-full p-3 rounded-xl flex items-center justify-between transition-all ${
                    selectedUsers.includes(u.id) ? 'bg-secondary/20 border-secondary/40' : 'bg-white/5 border-transparent'
                  } border`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs">
                      {u.username[0].toUpperCase()}
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium">{u.name}</p>
                      <p className="text-[10px] text-white/40">@{u.username}</p>
                    </div>
                  </div>
                  {selectedUsers.includes(u.id) && <Check size={16} className="text-secondary" />}
                </button>
              ))}
              {searchQuery && searchResults.length === 0 && !isLoading && (
                <p className="text-center text-xs text-white/20 py-4">No explorers found.</p>
              )}
            </div>
          </div>
        </div>

        <Button 
          className="w-full py-6"
          disabled={!groupName || selectedUsers.length === 0}
          onClick={() => onCreate(groupName, selectedUsers)}
        >
          Form Cluster
        </Button>
      </GlassCard>
    </div>
  );
};

export default CreateGroupModal;
