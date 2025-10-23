'use client';

import React, { useState } from 'react';
import Navigation from '../components/Navigation';
import WalletConnect from '../components/WalletConnect';
import CreateCollab from '../components/CreateCollab';
import FetchCollab from '../components/FetchCollab';
import UpdateCollab from '../components/UpdateCollab';
import PayCollab from '../components/PayCollab';
import PayCollaborators from '../components/PayCollaborators';

const Home: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('create');

  const renderContent = (): React.ReactElement => {
    switch (activeTab) {
      case 'create':
        return <CreateCollab />;
      case 'fetch':
        return <FetchCollab />;
      case 'update':
        return <UpdateCollab />;
      case 'pay':
        return <PayCollab />;
      case 'payout':
        return <PayCollaborators />;
      default:
        return <CreateCollab />;
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto max-w-6xl">
        <header className="py-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 mr-4 flex items-center justify-center">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-lg">
                <defs>
                  <linearGradient id="dolphinGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="50%" stopColor="#1D4ED8" />
                    <stop offset="100%" stopColor="#1E40AF" />
                  </linearGradient>
                  <linearGradient id="dolphinGradient2" x1="100%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#0EA5E9" />
                    <stop offset="50%" stopColor="#0284C7" />
                    <stop offset="100%" stopColor="#0369A1" />
                  </linearGradient>
                </defs>
                
                {/* First dolphin - top half of circle */}
                <g transform="translate(24,24)">
                  {/* Dolphin 1 body */}
                  <ellipse cx="8" cy="-6" rx="10" ry="4" fill="url(#dolphinGradient1)" transform="rotate(15)"/>
                  {/* Dolphin 1 head */}
                  <circle cx="4" cy="-8" r="4.5" fill="url(#dolphinGradient1)" transform="rotate(15)"/>
                  {/* Dolphin 1 snout */}
                  <ellipse cx="0" cy="-9" rx="3" ry="1.5" fill="url(#dolphinGradient1)" transform="rotate(15)"/>
                  {/* Dolphin 1 eye */}
                  <circle cx="2" cy="-9.5" r="1" fill="white" transform="rotate(15)"/>
                  <circle cx="2.3" cy="-9.8" r="0.5" fill="#1E40AF" transform="rotate(15)"/>
                  {/* Dolphin 1 dorsal fin */}
                  <path d="M6 -10 L9 -13 L10 -9 L8 -7 Z" fill="url(#dolphinGradient1)" transform="rotate(15)"/>
                  {/* Dolphin 1 tail */}
                  <path d="M14 -4 L18 -7 L19 -3 L18 1 L16 -1 Z" fill="url(#dolphinGradient1)" transform="rotate(15)"/>
                  {/* Dolphin 1 pectoral fin */}
                  <path d="M4 -4 L6 -1 L7 -4 Z" fill="url(#dolphinGradient1)" transform="rotate(15)"/>
                </g>
                
                {/* Second dolphin - bottom half of circle */}
                <g transform="translate(24,24)">
                  {/* Dolphin 2 body */}
                  <ellipse cx="-8" cy="6" rx="10" ry="4" fill="url(#dolphinGradient2)" transform="rotate(195)"/>
                  {/* Dolphin 2 head */}
                  <circle cx="-4" cy="8" r="4.5" fill="url(#dolphinGradient2)" transform="rotate(195)"/>
                  {/* Dolphin 2 snout */}
                  <ellipse cx="0" cy="9" rx="3" ry="1.5" fill="url(#dolphinGradient2)" transform="rotate(195)"/>
                  {/* Dolphin 2 eye */}
                  <circle cx="-2" cy="9.5" r="1" fill="white" transform="rotate(195)"/>
                  <circle cx="-2.3" cy="9.8" r="0.5" fill="#0369A1" transform="rotate(195)"/>
                  {/* Dolphin 2 dorsal fin */}
                  <path d="M-6 10 L-9 13 L-10 9 L-8 7 Z" fill="url(#dolphinGradient2)" transform="rotate(195)"/>
                  {/* Dolphin 2 tail */}
                  <path d="M-14 4 L-18 7 L-19 3 L-18 -1 L-16 1 Z" fill="url(#dolphinGradient2)" transform="rotate(195)"/>
                  {/* Dolphin 2 pectoral fin */}
                  <path d="M-4 4 L-6 1 L-7 4 Z" fill="url(#dolphinGradient2)" transform="rotate(195)"/>
                </g>
                
                {/* Collaboration circles/bubbles */}
                <circle cx="24" cy="12" r="1" fill="#3B82F6" opacity="0.6"/>
                <circle cx="36" cy="24" r="1.5" fill="#0EA5E9" opacity="0.4"/>
                <circle cx="24" cy="36" r="1" fill="#0284C7" opacity="0.6"/>
                <circle cx="12" cy="24" r="1.2" fill="#1D4ED8" opacity="0.5"/>
              </svg>
            </div>
            <h1 className="text-4xl font-bold collab-title">Collab</h1>
          </div>
          <p className="text-center text-slate-600 mb-8 text-lg">
            Trust fostering collaborations on Cardano
          </p>
          <WalletConnect />
        </header>

        <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
        
        <main className="py-8">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default Home;
