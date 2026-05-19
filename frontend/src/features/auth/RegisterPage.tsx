import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GlassCard, Button, Input } from '../../components/ui/BaseComponents';
import axiosClient from '../../lib/axiosClient';
import { useAppStore } from '../../store/useAppStore';

const RegisterPage = () => {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const setUser = useAppStore((state) => state.setUser);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await axiosClient.post('/auth/register', { 
        email, username, name, password 
      });
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('refresh_token', data.refresh_token);
      setUser(data.user);
      navigate('/chat');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen px-4">
      <GlassCard className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-primary mb-2 text-center">Nebula</h1>
        <p className="text-white/60 mb-8 text-center text-sm">Join the constellation of minds.</p>
        
        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          <Input 
            label="Name" 
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required 
          />
          <Input 
            label="Username" 
            placeholder="stardust_pilot"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required 
          />
          <Input 
            label="Email" 
            type="email" 
            placeholder="pilot@nebula.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required 
          />
          <Input 
            label="Password" 
            type="password" 
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required 
          />
          
          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
          
          <Button type="submit" className="mt-2">Launch Initialized</Button>
        </form>
        
        <p className="mt-8 text-center text-sm text-white/50">
          Already a citizen? <Link to="/login" className="text-secondary hover:underline">Signal your return</Link>
        </p>
      </GlassCard>
    </div>
  );
};

export default RegisterPage;
