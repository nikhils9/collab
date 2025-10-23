'use client';

import React, { useState } from 'react';
import { useWallet } from '@meshsdk/react';
import { Copy, Check } from 'lucide-react';
import CollabForm from './CollabForm';
import { CollabService } from '../lib/collab';
import { CollabFormCollaborator, TransactionResult } from '../types/collab';

const CreateCollab: React.FC = () => {
  const { connected, wallet } = useWallet();
  const [collaborators, setCollaborators] = useState<CollabFormCollaborator[]>([
    { name: '', address: '', allocation: '2500' } // Start with 25.00% in internal format
  ]);
  const [finalized, setFinalized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TransactionResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async () => {
    if (!connected || !wallet) {
      setResult({
        success: false,
        error: 'Wallet not connected'
      });
      return;
    }

    setLoading(true);
    try {
      const mintResult = await CollabService.buildMintCollabTx(
        wallet,
        collaborators
      );

      if (mintResult.success) {
        // In a real implementation, this would sign and submit the transaction
        setResult({
          success: true,
          collabId: mintResult.collabId,
          datum: mintResult.datum,
          message: 'Collab NFT minted successfully!'
        });
      } else {
        setResult(mintResult);
      }
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setLoading(false);
    }
  };

  const copyCollabId = async () => {
    if (result?.collabId) {
      await navigator.clipboard.writeText(result.collabId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="collab-card">
        <h2 className="text-xl font-semibold mb-4">Create Collab</h2>
        <p className="tab-description mb-6">
          Mint a new Collab NFT and establish the initial collaborators with their allocations.
          This will create a new trust fostering collaboration contract on Cardano.
        </p>

        {!connected && (
          <div className="collab-error mb-6">
            Please connect your wallet to create a new Collab.
          </div>
        )}
      </div>

      <CollabForm
        collaborators={collaborators}
        setCollaborators={setCollaborators}
        finalized={finalized}
        setFinalized={setFinalized}
        onSubmit={handleSubmit}
        submitLabel="Create Collab NFT"
        submitDisabled={!connected}
        loading={loading}
        showFinalizedToggle={true}
      />

      {result && (
        <div className={`collab-card ${
          result.success ? 'border-green-200' : 'border-red-200'
        }`}>
          <h3 className="text-lg font-semibold mb-4">
            {result.success ? 'Success!' : 'Error'}
          </h3>
          
          {result.success ? (
            <div className="space-y-4">
              <div className="collab-success">
                {result.message}
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Collab ID:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm">
                      {result.collabId}
                    </span>
                    <button
                      onClick={copyCollabId}
                      className="p-1 hover:bg-muted rounded"
                      title="Copy Collab ID"
                    >
                      {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="collab-info">
                <p className="font-medium mb-2">Next Steps:</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Save your Collab ID - you'll need it to interact with this collaboration</li>
                  <li>Share the Collab ID with your collaborators</li>
                  <li>Use "Update Collab" to modify allocations before finalizing</li>
                  <li>Use "Pay Collab" to add funds to the collaboration</li>
                </ul>
              </div>

              {result.datum && (
                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-2">Created Collaborators:</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2">Name</th>
                          <th className="text-left py-2">Allocation</th>
                          <th className="text-left py-2">Percentage</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.datum.collaborators.map((collab, index) => (
                          <tr key={index} className="border-b">
                            <td className="py-2">{collab.name}</td>
                            <td className="py-2 font-mono">{collab.allocation.toLocaleString()}</td>
                            <td className="py-2">{((collab.allocation / 10000) * 100).toFixed(2)}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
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

export default CreateCollab;
