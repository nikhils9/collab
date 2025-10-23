'use client';

import React, { useState } from 'react';
import { useWallet } from '@meshsdk/react';
import CollabIdInput from './CollabIdInput';
import { CollabService } from '../lib/collab';
import { ExternalLink, DollarSign } from 'lucide-react';
import { CollabDatum, TransactionResult } from '../types/collab';

const PayCollab: React.FC = () => {
  const { connected, wallet } = useWallet();
  const [collabId, setCollabId] = useState('');
  const [amount, setAmount] = useState('');
  const [collabData, setCollabData] = useState<CollabDatum | null>(null);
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

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!connected || !wallet) {
      setResult({
        success: false,
        error: 'Wallet not connected'
      });
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      setResult({
        success: false,
        error: 'Please enter a valid payment amount'
      });
      return;
    }

    setLoading(true);
    try {
      const paymentResult = await CollabService.buildPayCollabTx(
        wallet,
        collabId.trim(),
        amount
      );

      if (paymentResult.success) {
        setResult({
          success: true,
          message: `Successfully sent ${amount} ADA to the Collab contract!`,
          txHash: 'mock_tx_hash_' + Date.now(),
          amount: paymentResult.amount
        });
      } else {
        setResult(paymentResult);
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

  const getScriptAddress = (collabId: string): string => {
    // Mock script address generation
    return 'addr_test1wqhgz5q6k8k8kqk8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8k8';
  };

  return (
    <div className="space-y-6">
      <div className="collab-card">
        <h2 className="text-xl font-semibold mb-4">Pay Collab</h2>
        <p className="tab-description mb-6">
          Send ADA payment to a Collab contract address. Funds will be held in the contract
          until collaborators decide to distribute them according to their allocations.
        </p>

        {!connected && (
          <div className="collab-error mb-6">
            Please connect your wallet to make payments to Collab contracts.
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
        <div className="collab-card">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <DollarSign size={20} className="text-green-600" />
            Collab Contract Details
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="collab-info">
              <div className="font-medium">Status</div>
              <div className={`text-sm ${
                collabData.allocation_finalized ? 'text-green-600' : 'text-yellow-600'
              }`}>
                {collabData.allocation_finalized ? 'Allocations Finalized' : 'Allocations Draft'}
              </div>
            </div>
            
            <div className="collab-info">
              <div className="font-medium">Collaborators</div>
              <div className="text-sm">
                {collabData.collaborators.length} members
              </div>
            </div>
          </div>

          <div className="mb-6">
            <div className="font-medium mb-2">Contract Address:</div>
            <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
              <span className="font-mono text-sm break-all">
                {getScriptAddress(collabId)}
              </span>
              <a
                href={`https://preprod.cardanoscan.io/address/${getScriptAddress(collabId)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 text-blue-600 hover:text-blue-800"
              >
                <ExternalLink size={16} />
              </a>
            </div>
          </div>

          <form onSubmit={handlePayment} className="space-y-4">
            <div className="collab-form-group">
              <label className="block text-sm font-medium mb-2">
                Payment Amount (ADA) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="10.0"
                step="0.1"
                min="0.1"
                className="collab-input"
                required
              />
              <div className="text-xs text-muted-foreground mt-1">
                Minimum: 1 ADA (to cover transaction fees and minimum UTXO requirements)
              </div>
            </div>

            <button
              type="submit"
              disabled={!connected || loading || !amount || parseFloat(amount) <= 0}
              className="collab-button w-full"
            >
              {loading && collabData ? 'Processing Payment...' : `Pay ${amount || '0'} ADA to Collab`}
            </button>
          </form>

          <div className="mt-4 collab-info">
            <p className="font-medium mb-2">Payment Distribution Preview:</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Collaborator</th>
                    <th className="text-left py-2">Allocation %</th>
                    <th className="text-left py-2">Projected Payout</th>
                  </tr>
                </thead>
                <tbody>
                  {collabData.collaborators.map((collab, index) => {
                    const percentage = (collab.allocation / 10000) * 100;
                    const projectedPayout = amount ? (parseFloat(amount) * percentage / 100).toFixed(2) : '0.00';
                    
                    return (
                      <tr key={index} className="border-b">
                        <td className="py-2">{collab.name}</td>
                        <td className="py-2">{percentage.toFixed(2)}%</td>
                        <td className="py-2 font-mono">{projectedPayout} ADA</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="text-xs text-muted-foreground mt-2">
              *Actual payouts depend on total contract balance at time of distribution
            </div>
          </div>
        </div>
      )}

      {result && (
        <div className={`collab-card ${
          result.success ? 'border-green-200' : 'border-red-200'
        }`}>
          <h3 className="text-lg font-semibold mb-4">
            {result.success ? 'Payment Successful' : 'Payment Error'}
          </h3>
          
          {result.success ? (
            <div className="space-y-4">
              <div className="collab-success">
                {result.message}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="collab-info">
                  <div className="font-medium">Transaction Hash</div>
                  <div className="font-mono text-xs break-all">
                    {result.txHash}
                  </div>
                </div>
                
                {result.amount && (
                  <div className="collab-info">
                    <div className="font-medium">Amount Sent</div>
                    <div className="font-mono">
                      {CollabService.formatAda(result.amount)}
                    </div>
                  </div>
                )}
              </div>

              <div className="collab-info">
                <p className="font-medium mb-2">Next Steps:</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Your payment has been added to the Collab contract balance</li>
                  {collabData?.allocation_finalized ? (
                    <li>Since allocations are finalized, collaborators can now use "Pay Collaborators" to distribute funds</li>
                  ) : (
                    <li>Collaborators must finalize allocations before funds can be distributed</li>
                  )}
                  <li>Check the transaction on CardanoScan using the transaction hash above</li>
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

export default PayCollab;
