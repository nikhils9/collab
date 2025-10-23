'use client';

import React, { useState } from 'react';
import { useWallet } from '@meshsdk/react';
import CollabIdInput from './CollabIdInput';
import { CollabService } from '../lib/collab';
import { ExternalLink } from 'lucide-react';
import { FetchResult } from '../types/collab';

const FetchCollab: React.FC = () => {
  const { connected } = useWallet();
  const [collabId, setCollabId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FetchResult | null>(null);

  const handleFetch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!connected) {
      setResult({
        success: false,
        error: 'Wallet not connected'
      });
      return;
    }

    if (!collabId.trim()) {
      setResult({
        success: false,
        error: 'Please enter a Collab ID'
      });
      return;
    }

    setLoading(true);
    try {
      const fetchResult = await CollabService.fetchCollabDatum(collabId.trim());
      setResult(fetchResult);
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setLoading(false);
    }
  };

  const getScriptAddress = (collabId: string) => {
    // Mock script address generation - in real implementation this would derive from policy ID
    return 'addr_test1wqhgz5q6k8k8kqk8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8';
  };

  return (
    <div className="space-y-6">
      <div className="collab-card">
        <h2 className="text-xl font-semibold mb-4">Fetch Collab</h2>
        <p className="tab-description mb-6">
          Load and view the current state of an existing Collab NFT contract.
          Enter the Collab ID to retrieve collaborator information and allocation status.
        </p>

        {!connected && (
          <div className="collab-error mb-6">
            Please connect your wallet to fetch Collab data.
          </div>
        )}

        <form onSubmit={handleFetch} className="space-y-4">
          <CollabIdInput
            value={collabId}
            onChange={setCollabId}
            placeholder="Enter Policy ID + Asset Name"
          />
          
          <button
            type="submit"
            disabled={!connected || loading || !collabId.trim()}
            className="collab-button"
          >
            {loading ? 'Fetching...' : 'Fetch Collab Data'}
          </button>
        </form>
      </div>

      {result && (
        <div className={`collab-card ${
          result.success ? 'border-green-200' : 'border-red-200'
        }`}>
          <h3 className="text-lg font-semibold mb-4">
            {result.success ? 'Collab Data' : 'Error'}
          </h3>
          
          {result.success && result.datum ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="collab-info">
                  <div className="font-medium">Status</div>
                  <div className={`text-sm ${
                    result.datum.allocation_finalized ? 'text-green-600' : 'text-yellow-600'
                  }`}>
                    {result.datum.allocation_finalized ? 'Finalized' : 'Draft'}
                  </div>
                </div>
                
                <div className="collab-info">
                  <div className="font-medium">Collaborators</div>
                  <div className="text-sm">
                    {result.datum.collaborators.length} members
                  </div>
                </div>
                
                <div className="collab-info">
                  <div className="font-medium">Script Address</div>
                  <div className="text-xs font-mono break-all">
                    {getScriptAddress(collabId)}
                    <a
                      href={`https://preprod.cardanoscan.io/address/${getScriptAddress(collabId)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 inline-flex items-center text-blue-600 hover:text-blue-800"
                    >
                      <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">Collaborators & Allocations</h4>
                <div className="overflow-x-auto">
                  <table className="collab-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Address</th>
                        <th>Allocation</th>
                        <th>Percentage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.datum.collaborators.map((collab, index) => (
                        <tr key={index}>
                          <td className="font-medium">{collab.name}</td>
                          <td className="font-mono text-xs">
                            {`${collab.address.slice(0, 12)}...${collab.address.slice(-8)}`}
                          </td>
                          <td className="font-mono">
                            {collab.allocation.toLocaleString()}
                          </td>
                          <td>
                            {((collab.allocation / 10000) * 100).toFixed(2)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="collab-info">
                <p className="font-medium mb-2">Available Actions:</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {!result.datum.allocation_finalized && (
                    <li>Use "Update Collab" to modify collaborator allocations</li>
                  )}
                  <li>Use "Pay Collab" to send ADA to the collaboration address</li>
                  {result.datum.allocation_finalized && (
                    <li>Use "Pay Collaborators" to distribute funds to all members</li>
                  )}
                </ul>
              </div>
            </div>
          ) : (
            <div className="collab-error">
              {result.error}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FetchCollab;
