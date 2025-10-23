'use client';

import React from 'react';

interface Tab {
  id: string;
  label: string;
  description: string;
}

const tabs: Tab[] = [
  { id: 'create', label: 'Create Collab', description: 'Mint NFT, create initial collaborators' },
  { id: 'fetch', label: 'Fetch Collab', description: 'Load datum for given Collab ID' },
  { id: 'update', label: 'Update Collab', description: 'Update collaborator allocations' },
  { id: 'pay', label: 'Pay Collab', description: 'Send ADA payment to Collab address' },
  { id: 'payout', label: 'Pay Collaborators', description: 'Multi-sig payout to collaborators' },
];

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab }) => {
  return (
    <nav className="collab-nav">
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`collab-nav-item ${
              activeTab === tab.id ? 'active' : 'inactive'
            }`}
            title={tab.description}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
};

export default Navigation;
