import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';

interface AILayoutProps {
  isAdmin: boolean;
}

const AILayout: React.FC<AILayoutProps> = ({ isAdmin }) => {
  const baseUserNav = [
    { to: isAdmin ? '/admin/ai' : '/ai', label: 'Chatbot', icon: '💬' },
    { to: isAdmin ? '/admin/ai/image-playground' : '/ai/image-playground', label: 'Image Playground', icon: '🖼️' },
    { to: isAdmin ? '/admin/ai/video-generation' : '/ai/video-generation', label: 'Video Generation', icon: '🎬' },
    { to: isAdmin ? '/admin/ai/live-conversation' : '/ai/live-conversation', label: 'Live Conversation', icon: '🎤' },
  ];

  const adminOnlyNav = [
    { to: '/admin/ai/component-finder', label: 'Component Finder', icon: '🗺️' },
    { to: '/admin/ai/audio-transcription', label: 'Audio Transcription', icon: '🎧' },
    { to: '/admin/ai/content-analyzer', label: 'Content Analyzer', icon: '🧠' },
    { to: '/admin/ai/tts', label: 'Text-to-Speech', icon: '🗣️' },
  ];

  const navItems = isAdmin ? [...baseUserNav, ...adminOnlyNav] : baseUserNav;

  const location = useLocation();

  const getNavLinkClass = (to: string) => {
    const isActive = location.pathname === to || (to.endsWith('/ai') && location.pathname.endsWith('/ai'));
    return `flex items-center px-4 py-2 my-1 rounded-lg transition-colors duration-200 ${
      isActive
        ? 'bg-primary-100 text-primary-800 dark:bg-primary-700 dark:text-white'
        : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
    }`;
  };

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-64 flex-shrink-0">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">✨ AI Features</h2>
            <nav>
              {navItems.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to.endsWith('/ai')}
                  className={getNavLinkClass(item.to)}
                >
                  <span className="mr-3 text-lg">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AILayout;
