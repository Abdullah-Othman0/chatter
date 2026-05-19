import React from 'react';
import Sidebar from './Sidebar';

const ChatLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex h-screen w-screen bg-background overflow-hidden p-4 gap-4">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <main className="flex-1 glass-card overflow-hidden flex flex-col relative">
        {children}
      </main>
    </div>
  );
};

export default ChatLayout;
