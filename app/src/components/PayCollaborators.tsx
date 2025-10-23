'use client';

import React, { useState } from 'react';
import { useWallet } from '@meshsdk/react';
import CollabIdInput from './CollabIdInput';
import { CollabService } from '../lib/collab';
import { Users, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { CollabDatum, TransactionResult, Collaborator } from '../types/collab';

interface SignatureState {
  [key: number]: boolean;
}

const PayCollaborators: React.FC = () => {
  const { connected, wallet } = useWallet();
  const [collabId, setCollabId] = useState('');
  const [collabData, setCollabData] = useState<CollabDatum | null>(null);
  const [totalBalance, setTotalBalance] = useState('');
  const [signatures, setSignatures] = useState<SignatureState>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TransactionResult | null>(null);

  const handleFetchCollab = async (e: React.FormEvent) => {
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
        setCollabData(fetchResult.datum);
        // Mock contract balance - in real implementation this would query the UTXO
        setTotalBalance('50000000'); // 50 ADA in lovelaces
        
        // Initialize signature tracking
        const initialSignatures: SignatureState = {};
        fetchResult.datum.collaborators.forEach((collab, index) => {
          initialSignatures[index] = false;
        });
        setSignatures(initialSignatures);
        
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

  const handleSign = async (collaboratorIndex: number) => {
    // Mock signing - in real implementation this would collect actual signatures
    setSignatures(prev => ({
      ...prev,
      [collaboratorIndex]: true
    }));
  };

  const handlePayout = async () => {
    if (!connected || !wallet) {
      setResult({
        success: false,
        error: 'Wallet not connected'
      });
      return;
    }

    const allSigned = Object.values(signatures).every(signed => signed);
    if (!allSigned) {
      setResult({
        success: false,
        error: 'All collaborators must sign before payout can be executed'
      });
      return;
    }

    if (!collabData?.allocation_finalized) {
      setResult({
        success: false,
        error: 'Allocations must be finalized before payout'
      });
      return;
    }

    setLoading(true);
    try {
      const payoutResult = await CollabService.buildPayoutTx(
        wallet,
        collabId.trim(),
        collabData.collaborators,
        parseInt(totalBalance)
      );

      if (payoutResult.success) {
        setResult({
          success: true,
          message: 'Payout transaction successful! All collaborators have been paid.',
          txHash: 'mock_payout_tx_hash_' + Date.now(),
          payouts: payoutResult.payouts
        });
      } else {
        setResult(payoutResult);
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

  const getSignedCount = (): number => {
    return Object.values(signatures).filter(Boolean).length;
  };

  const getTotalSignatures = (): number => {
    return Object.keys(signatures).length;
  };

  const canExecutePayout = (): boolean => {
    return !!collabData && 
           collabData.allocation_finalized && 
           Object.values(signatures).every(signed => signed) &&
           connected;
  };

  return (
    <div className="space-y-6">
      <div className="collab-card">
        <h2 className="text-xl font-semibold mb-4">Pay Collaborators</h2>
        <p className="tab-description mb-6">
          Execute multi-signature payout to distribute ADA from the Collab contract to all
          collaborators according to their finalized allocations. All collaborators must sign
          before the payout can be executed.
        </p>

        {!connected && (
          <div className="collab-error mb-6">
            Please connect your wallet to execute collaborator payouts.
          </div>
        )}

        <form onSubmit={handleFetchCollab} className="space-y-4">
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
            {loading && !collabData ? 'Loading...' : 'Load Collab Contract'}
          </button>
        </form>
      </div>

      {collabData && (
        <div className="space-y-6">
          <div className="collab-card">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Users size={20} className="text-blue-600" />
              Contract Overview
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="collab-info">
                <div className="font-medium">Status</div>
                <div className={`text-sm flex items-center gap-2 ${
                  collabData.allocation_finalized ? 'text-green-600' : 'text-red-600'
                }`}>
                  {collabData.allocation_finalized ? (
                    <>
                      <CheckCircle size={16} />
                      Finalized
                    </>
                  ) : (
                    <>
                      <AlertCircle size={16} />
                      Not Finalized
                    </>
                  )}
                </div>
              </div>
              
              <div className="collab-info">
                <div className="font-medium">Contract Balance</div>
                <div className="text-sm font-mono">
                  {CollabService.formatAda(totalBalance)}
                </div>
              </div>
              
              <div className="collab-info">
                <div className="font-medium">Signatures</div>
                <div className="text-sm">
                  {getSignedCount()} / {getTotalSignatures()} required
                </div>
              </div>
            </div>

            {!collabData.allocation_finalized && (
              <div className="collab-error">
                <strong>Cannot Execute Payout:</strong> Allocations must be finalized before funds can be distributed.
                Use "Update Collab" to finalize the allocations first.
              </div>
            )}
          </div>

          <div className="collab-card">
            <h3 className="text-lg font-semibold mb-4">Multi-Signature Collection</h3>
            
            <div className="space-y-3">
              {collabData.collaborators.map((collab, index) => {
                const payout = Math.floor((collab.allocation / 10000) * parseInt(totalBalance));
                const percentage = (collab.allocation / 10000) * 100;
                
                return (
                  <div key={index} className="flex items-center justify-between p-4 border border-border rounded-md">
                    <div className="flex-1">
                      <div className="font-medium">{collab.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {percentage.toFixed(2)}% • {CollabService.formatAda(payout.toString())}
                      </div>
                      <div className="text-xs font-mono text-muted-foreground">
                        {`${collab.address.slice(0, 12)}...${collab.address.slice(-8)}`}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className={`flex items-center gap-2 text-sm ${
                        signatures[index] ? 'text-green-600' : 'text-gray-500'
                      }`}>
                        {signatures[index] ? (
                          <>
                            <CheckCircle size={16} />
                            Signed
                          </>
                        ) : (
                          <>
                            <Clock size={16} />
                            Pending
                          </>
                        )}
                      </div>
                      
                      {!signatures[index] && (
                        <button
                          onClick={() => handleSign(index)}
                          className="collab-button-secondary text-xs px-3 py-1"
                          disabled={!collabData.allocation_finalized}
                        >
                          Sign
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 pt-6 border-t">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">
                    Total Payout: {CollabService.formatAda(totalBalance)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {getSignedCount()} of {getTotalSignatures()} signatures collected
                  </div>
                </div>
                
                <button
                  onClick={handlePayout}
                  disabled={!canExecutePayout() || loading}
                  className="collab-button"
                >
                  {loading && collabData ? 'Executing Payout...' : 'Execute Payout'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {result && (
        <div className={`collab-card ${
          result.success ? 'border-green-200' : 'border-red-200'
        }`}>
          <h3 className="text-lg font-semibold mb-4">
            {result.success ? 'Payout Successful' : 'Payout Error'}
          </h3>
          
          {result.success ? (
            <div className="space-y-4">
              <div className="collab-success">
                {result.message}
              </div>
              
              <div className="collab-info mb-4">
                <div className="font-medium">Transaction Hash</div>
                <div className="font-mono text-xs break-all">
                  {result.txHash}
                </div>
              </div>

              {result.payouts && (
                <div>
                  <h4 className="font-medium mb-3">Payout Distribution</h4>
                  <div className="overflow-x-auto">
                    <table className="collab-table">
                      <thead>
                        <tr>
                          <th>Collaborator</th>
                          <th>Address</th>
                          <th>Amount Paid</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.payouts.map((payout, index) => (
                          <tr key={index}>
                            <td className="font-medium">{collabData?.collaborators[index]?.name}</td>
                            <td className="font-mono text-xs">
                              {`${payout.address.slice(0, 12)}...${payout.address.slice(-8)}`}
                            </td>
                            <td className="font-mono">
                              {CollabService.formatAda(payout.amount.toString())}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="collab-info">
                <p className="font-medium mb-2">Payout Complete:</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>All collaborators have been paid according to their allocations</li>
                  <li>The Collab contract balance has been distributed</li>
                  <li>You can verify payments on CardanoScan using the transaction hash</li>
                  <li>The collaboration can continue with new payments if needed</li>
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

export default PayCollaborators;
