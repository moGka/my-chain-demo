import React, { useEffect, useRef } from 'react';
import { Wallet } from '../types';
import { DirectSecp256k1HdWallet } from '@cosmjs/proto-signing'

interface WalletManagerProps {
  wallets: Wallet[];
  onCreateWallet: () => void;
  onRequestTokens: () => void;
  onQueryBalance: (walletId: string) => void;
  onRequestTokensForWallet: (walletId: string) => void;
}

const WalletManager: React.FC<WalletManagerProps> = ({
  wallets,
  onCreateWallet,
  onRequestTokens,
  onQueryBalance,
  onRequestTokensForWallet
}) => {
  const getAccounts = () => {
    
  }

  useEffect(() => {
    
  })

  return (
    <div className="card">
      <div className="card-header">
        <span className="icon">💰</span>
        钱包管理
      </div>
      
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <button 
          className="btn btn-primary"
          onClick={onCreateWallet}
        >
          创建新钱包
        </button>
      </div>

      {wallets.map((wallet) => (
        <div key={wallet.id} className="wallet-item">
          <div className="wallet-header">
            钱包 {wallet.id}
          </div>
          <div className="wallet-address">
            {wallet.address}
          </div>
          
          <div className="wallet-balance">
            <div className="balance-item">
              {wallet.stake.toLocaleString()} stake
            </div>
            <div className="balance-item">
              {wallet.tokens} token
            </div>
          </div>
          
          <div className="wallet-actions">
            <button 
              className="btn btn-primary"
              onClick={() => onQueryBalance(wallet.id)}
            >
              查询余额
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => onRequestTokensForWallet(wallet.address)}
            >
              申请代币
            </button>
          </div>
        </div>
      ))}

      {wallets.length === 0 && (
        <div style={{ 
          textAlign: 'center', 
          padding: '40px', 
          color: '#6b7280' 
        }}>
          暂无钱包，请创建新钱包
        </div>
      )}
    </div>
  );
};

export default WalletManager;