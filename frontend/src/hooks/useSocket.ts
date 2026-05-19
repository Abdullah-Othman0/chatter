import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAppStore } from '../store/useAppStore';

const SOCKET_URL = 'http://localhost:3000';

export const useSocket = (conversationId?: string) => {
  const socketRef = useRef<Socket | null>(null);
  const { user, setIsSocketConnected } = useAppStore();
  const [messages, setMessages] = useState<any[]>([]);

  const [typingUsers, setTypingUsers] = useState<string[]>([]);

  useEffect(() => {
    if (!user) return;

    const token = localStorage.getItem('token');
    const socket = io(SOCKET_URL, {
      transports: ['websocket'],
      auth: { token },
    });

    socket.on('connect', () => {
      setIsSocketConnected(true);
      if (conversationId) {
        socket.emit('room:join', conversationId);
      }
    });

    socket.on('disconnect', () => {
      setIsSocketConnected(false);
    });

    socket.on('message:new', (message: any) => {
      setMessages((prev) => {
        const filtered = prev.filter(m => !m.id.startsWith('ai-'));
        return [...filtered, message];
      });
    });

    socket.on('ai:stream:chunk', (chunk: { tempId: string, token: string, personaId: string }) => {
      setMessages((prev) => {
        const existingIndex = prev.findIndex(m => m.id === chunk.tempId);
        if (existingIndex !== -1) {
          const newMessages = [...prev];
          newMessages[existingIndex] = {
            ...newMessages[existingIndex],
            content: newMessages[existingIndex].content + chunk.token
          };
          return newMessages;
        } else {
          return [...prev, {
            id: chunk.tempId,
            content: chunk.token,
            personaId: chunk.personaId,
            sender: { username: 'AI' },
            createdAt: new Date().toISOString()
          }];
        }
      });
    });

    socket.on('typing:status', ({ username, isTyping }: { username: string, isTyping: boolean }) => {
      setTypingUsers(prev => {
        if (isTyping) {
          return prev.includes(username) ? prev : [...prev, username];
        } else {
          return prev.filter(u => u !== username);
        }
      });
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, [user, conversationId, setIsSocketConnected]);

  const sendMessage = (content: string) => {
    if (socketRef.current && conversationId && user?.id) {
      socketRef.current.emit('message:send', {
        conversationId,
        senderId: user.id,
        content,
      });
    } else {
      console.warn('Cannot send message: socket, conversationId, or user.id missing', {
        hasSocket: !!socketRef.current,
        conversationId,
        userId: user?.id
      });
    }
  };

  const sendTypingStatus = (isTyping: boolean) => {
    if (socketRef.current && conversationId && user) {
      socketRef.current.emit(isTyping ? 'typing:start' : 'typing:stop', {
        conversationId,
        username: user.username
      });
    }
  };

  return { sendMessage, messages, setMessages, typingUsers, sendTypingStatus };
};
