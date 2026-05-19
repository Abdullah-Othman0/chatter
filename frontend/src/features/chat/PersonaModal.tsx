import { useState, useEffect } from 'react';
import { GlassCard, Button, Input } from '../../components/ui/BaseComponents';
import { X, Bot, Sparkles, Loader2 } from 'lucide-react';
import axios from 'axios';

interface PersonaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (persona: any) => void;
}

const PersonaModal = ({ isOpen, onClose, onSelect }: PersonaModalProps) => {
  const [activeTab, setActiveTab] = useState<'browse' | 'create'>('browse');
  const [personas, setPersonas] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && activeTab === 'browse') {
      const fetchPersonas = async () => {
        setIsLoading(true);
        try {
          const token = localStorage.getItem('token');
          const res = await axios.get('http://localhost:3000/personas', {
            headers: { Authorization: `Bearer ${token}` }
          });
          setPersonas(res.data);
        } catch (err) {
          console.error('Failed to fetch personas:', err);
        } finally {
          setIsLoading(false);
        }
      };
      fetchPersonas();
    }
  }, [isOpen, activeTab]);

  const handleCreate = async () => {
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:3000/personas', {
        name,
        systemPrompt: prompt,
        avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${name}`
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onSelect(res.data);
      onClose();
    } catch (err) {
      console.error('Failed to create persona:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <GlassCard className="w-full max-w-2xl h-[600px] flex flex-col p-0 overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/20 text-primary">
              <Bot size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold">AI Personas</h2>
              <p className="text-sm text-white/50">Summon specialized AI pilots to your cluster</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex px-6 pt-4 gap-6 border-b border-white/5">
          <button 
            onClick={() => setActiveTab('browse')}
            className={`pb-4 px-2 text-sm font-medium transition-all relative ${
              activeTab === 'browse' ? 'text-primary' : 'text-white/50 hover:text-white'
            }`}
          >
            Browse Models
            {activeTab === 'browse' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary shadow-[0_0_10px_rgba(168,85,247,0.5)]" />}
          </button>
          <button 
            onClick={() => setActiveTab('create')}
            className={`pb-4 px-2 text-sm font-medium transition-all relative ${
              activeTab === 'create' ? 'text-primary' : 'text-white/50 hover:text-white'
            }`}
          >
            Create New
            {activeTab === 'create' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary shadow-[0_0_10px_rgba(168,85,247,0.5)]" />}
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          {activeTab === 'browse' ? (
            isLoading ? (
              <div className="h-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {personas.map((p) => (
                  <button 
                    key={p.id}
                    onClick={() => onSelect(p)}
                    className="group p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-primary/50 hover:bg-white/10 transition-all text-left"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center overflow-hidden">
                        {p.avatarUrl ? <img src={p.avatarUrl} className="w-full h-full object-cover" /> : <Sparkles size={18} />}
                      </div>
                      <span className="text-[10px] uppercase tracking-wider text-primary/70 font-bold">ACTIVE</span>
                    </div>
                    <h3 className="font-bold mb-1 group-hover:text-primary transition-colors">{p.name}</h3>
                    <p className="text-xs text-white/50 leading-relaxed truncate">{p.description || p.systemPrompt}</p>
                  </button>
                ))}
                {personas.length === 0 && (
                  <p className="col-span-full text-center text-sm text-white/20 py-12">No pilots in the registry. Create one!</p>
                )}
              </div>
            )
          ) : (
            <div className="space-y-4 max-w-md mx-auto py-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-white/50">PILOT NAME</label>
                <Input 
                  placeholder="e.g. HAL-9000" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-white/50">BASE DIRECTIVE (SYSTEM PROMPT)</label>
                <textarea 
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 min-h-[120px]"
                  placeholder="Tell your pilot how to behave..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>
              <Button 
                className="w-full py-6 mt-4"
                disabled={!name || !prompt || isSubmitting}
                onClick={handleCreate}
              >
                {isSubmitting ? <Loader2 className="animate-spin" /> : 'Initialize Persona'}
              </Button>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
};

export default PersonaModal;
