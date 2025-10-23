'use client';

import React, { useState, useEffect } from 'react';
import { useWallet } from '@meshsdk/react';
import { CardanoWallet } from '@meshsdk/react';
import { Copy, Check } from 'lucide-react';

const WalletConnect: React.FC = () => {
  const { connected, wallet } = useWallet();
  const [address, setAddress] = useState<string>('');
  const [balance, setBalance] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    async function getWalletInfo() {
      if (connected && wallet) {
        try {
          const addresses = await wallet.getUsedAddresses();
          if (addresses && addresses.length > 0) {
            setAddress(addresses[0]);
          }
          
          const balanceValue = await wallet.getBalance();
          // getBalance() always returns Asset[]
          let adaBalance = '0.00';
          if (Array.isArray(balanceValue)) {
            const adaAsset = balanceValue.find(
              (asset: any) => asset.unit === 'lovelace'
            );
            if (adaAsset && adaAsset.quantity) {
              adaBalance = (parseInt(adaAsset.quantity) / 1000000).toFixed(2);
            }
          }
          setBalance(adaBalance);
        } catch (error) {
          console.error('Error getting wallet info:', error);
        }
      }
    }
    
    getWalletInfo();
  }, [connected, wallet]);

  const copyAddress = async () => {
    if (address) {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="wallet-container">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Wallet Connection</h3>
        <CardanoWallet />
      </div>
      
      {connected && (
        <div className="wallet-info">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Address:</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-mono">
                {address ? `${address.slice(0, 12)}...${address.slice(-8)}` : 'Loading...'}
              </span>
              <button
                onClick={copyAddress}
                className="p-1 hover:bg-muted rounded"
                title="Copy address"
              >
                {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Balance:</span>
            <span className="text-sm font-mono">{balance} ADA</span>
          </div>
          <div className="mt-2 text-xs text-muted-foreground">
            Connected to Cardano Preproduction Testnet
          </div>
        </div>
      )}
      
      {!connected && (
        <div className="wallet-description">
          Connect your Cardano wallet (Nami, Eternl, or Lace) to interact with Collab contracts.
          Make sure your wallet is set to <strong>Preproduction Testnet</strong>.
        </div>
      )}
    </div>
  );
};

export default WalletConnect;
