'use client';

import React, { useState } from 'react';
import { useWallet } from '@meshsdk/react';
import CollabIdInput from './CollabIdInput';
import CollabForm from './CollabForm';
import { CollabService } from '../lib/collab';
import { CollabFormCollaborator, CollabDatum, TransactionResult } from '../types/collab';

const UpdateCollab: React.FC = () => {
  const { connected, wallet } = useWallet();
  const [collabId, setCollabId] = useState('');
  const [collaborators, setCollaborators] = useState<CollabFormCollaborator[]>([]);
  const [finalized, setFinalized] = useState(false);
  const [originalData, setOriginalData] = useState<CollabDatum | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TransactionResult | null>(null);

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
      
      if (fetchResult.success && fetchResult.datum) {
        setOriginalData(fetchResult.datum);
        setCollaborators(fetchResult.datum.collaborators.map(c => ({
          name: c.name,
          address: c.address,
          allocation: c.allocation.toString()
        })));
        setFinalized(fetchResult.datum.allocation_finalized);
        setResult(null);
      } else {
        setResult(fetchResult);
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

  const handleUpdate = async () => {
    if (!connected || !wallet) {
      setResult({
        success: false,
        error: 'Wallet not connected'
      });
      return;
    }

    setLoading(true);
    try {
      const updateResult = await CollabService.buildUpdateCollabTx(
        wallet,
        collabId.trim(),
        collaborators,
        finalized
      );

      if (updateResult.success && updateResult.datum) {
        setResult({
          success: true,
          message: 'Collab updated successfully!',
          datum: updateResult.datum
        });
        
        // Update the original data to reflect changes
        setOriginalData(updateResult.datum);
      } else {
        setResult(updateResult);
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

  const hasChanges = (): boolean => {
    if (!originalData) return false;
    
    const currentData: CollabDatum = {
      collaborators: collaborators.map(c => ({
        name: c.name,
        address: c.address,
        allocation: parseInt(c.allocation)
      })),
      allocation_finalized: finalized
    };

    return JSON.stringify(originalData) !== JSON.stringify(currentData);
  };

  return (
    <div className="space-y-6">
      <div className="collab-card">
        <h2 className="text-xl font-semibold mb-4">Update Collab</h2>
        <p className="tab-description mb-6">
          Update collaborator allocations and finalization status for an existing Collab NFT.
          Once finalized, updates require signatures from all collaborators.
        </p>

        {!connected && (
          <div className="collab-error mb-6">
            Please connect your wallet to update Collab data.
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
            {loading && !originalData ? 'Loading...' : 'Load Collab Data'}
          </button>
        </form>
      </div>

      {originalData && (
        <div>
          {originalData.allocation_finalized && (
            <div className="collab-info mb-4">
              <strong>Warning:</strong> This Collab has been finalized. Updates are not allowed on-chain.
              You can still modify the form below to see potential changes, but they cannot be submitted.
            </div>
          )}

          <CollabForm
            collaborators={collaborators}
            setCollaborators={setCollaborators}
            finalized={finalized}
            setFinalized={setFinalized}
            onSubmit={handleUpdate}
            submitLabel="Update Collab"
            submitDisabled={!connected || !hasChanges() || originalData.allocation_finalized}
            loading={loading && !!originalData}
            showFinalizedToggle={true}
          />

          {hasChanges() && !originalData.allocation_finalized && (
            <div className="collab-card mt-6">
              <h4 className="font-medium mb-3 text-orange-700">Pending Changes</h4>
              <div className="collab-info">
                <p className="text-sm">
                  You have unsaved changes. Review your modifications and click "Update Collab" to submit them to the blockchain.
                </p>
                {finalized !== originalData.allocation_finalized && (
                  <p className="text-sm mt-2 font-medium">
                    Finalization status will change to: <strong>{finalized ? 'Finalized' : 'Draft'}</strong>
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {result && (
        <div className={`collab-card ${
          result.success ? 'border-green-200' : 'border-red-200'
        }`}>
          <h3 className="text-lg font-semibold mb-4">
            {result.success ? 'Update Successful' : 'Error'}
          </h3>
          
          {result.success && result.datum ? (
            <div className="space-y-4">
              <div className="collab-success">
                {result.message}
              </div>
              
              <div className="collab-info">
                <p className="font-medium mb-2">Updated Successfully:</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Collaborator allocations have been updated on-chain</li>
                  <li>Finalization status: <strong>
                    {result.datum.allocation_finalized ? 'Finalized' : 'Draft'}
                  </strong></li>
                  {result.datum.allocation_finalized && (
                    <li className="text-orange-700">
                      <strong>Note:</strong> Allocation is now finalized - no further updates allowed
                    </li>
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

export default UpdateCollab;
