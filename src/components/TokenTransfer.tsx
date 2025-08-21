import React, { useState } from 'react';
import { Wallet, TransferForm, TransferResult } from '../types';
import { SigningStargateClient, GasPrice, DeliverTxResponse } from '@cosmjs/stargate'
import { OfflineSigner, DirectSecp256k1HdWallet } from '@cosmjs/proto-signing';

interface TokenTransferProps {
  wallets: Wallet[];
  onTransferSuccess: (result: DeliverTxResponse) => void
}

const TokenTransfer: React.FC<TokenTransferProps> = ({ wallets, onTransferSuccess }) => {
  const [transferForm, setTransferForm] = useState<TransferForm>({
    fromWallet: '',
    toWallet: '',
    amount: 0
  });

  const transferTokens = async (fromWallet: string, toAddress: string, amount: number) => {
    const mnemonic = localStorage.getItem(`wallet_${fromWallet}`);
    if (mnemonic) {
      try {
        const wallet = await DirectSecp256k1HdWallet.fromMnemonic(mnemonic);
        const gasPrice = GasPrice.fromString("0.001stake");
        // 连接签名客户端
        const client = await SigningStargateClient.connectWithSigner(
          "http://localhost:26657",
          wallet,
          { gasPrice }
        );
        // 获取发送方地址
        const [fromAccount] = await wallet.getAccounts();
        
        // 执行转账
        const result = await client.sendTokens(
          fromAccount.address,
          toAddress,
          [{ denom: "stake", amount: `${amount}` }],
          'auto', // 自动计算手续费
          "转账备注" // 可选备注
        );
        
        onTransferSuccess({
          ...result
        })
        return result;
      } catch (error) {
        console.error("转账失败:", error);
        throw error;
      }
    } else {
      console.log('钱包加载失败')
    }
};

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (transferForm.fromWallet && transferForm.toWallet && transferForm.amount > 0) {
      transferTokens(transferForm.fromWallet, transferForm.toWallet, transferForm.amount)
    }
  };

  const handleInputChange = (field: keyof TransferForm, value: string | number) => {
    console.log(field,value)
    setTransferForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getAvailableTokens = (walletId: string) => {
    const wallet = wallets.find(w => w.id === walletId);
    return wallet ? wallet.tokens : 0;
  };

  return (
    <div className="card">
      <div className="card-header">
        <span className="icon">💸</span>
        代币转账
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">发送方:</label>
          <select 
            className="form-select"
            value={transferForm.fromWallet}
            onChange={(e) => handleInputChange('fromWallet', e.target.value)}
          >
            <option value="">请选择发送方钱包</option>
            {wallets.map((wallet) => (
              <option key={wallet.id} value={wallet.id}>
                钱包 {wallet.id} ({wallet.address.slice(0, 20)}...)
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">接收方:</label>
          <select 
            className="form-select"
            value={transferForm.toWallet}
            onChange={(e) => handleInputChange('toWallet', e.target.value)}
          >
            <option value="">请选择接收方钱包</option>
            {wallets.map((wallet) => (
              <option key={wallet.id} value={wallet.id}>
                钱包 {wallet.id} ({wallet.address.slice(0, 20)}...)
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">转账数量 (ustake):</label>
          <input 
            type="number"
            className="form-input"
            value={transferForm.amount}
            onChange={(e) => handleInputChange('amount', Number(e.target.value))}
            placeholder="请输入转账数量"
            min="1"
          />
          {transferForm.fromWallet && (
            <div style={{ 
              fontSize: '12px', 
              color: '#6b7280', 
              marginTop: '4px' 
            }}>
              可用余额: {getAvailableTokens(transferForm.fromWallet)} ustake
            </div>
          )}
        </div>

        <button 
          type="submit"
          className="btn btn-orange"
          disabled={!transferForm.fromWallet || !transferForm.toWallet || transferForm.amount <= 0}
          style={{ 
            width: '100%',
            opacity: (!transferForm.fromWallet || !transferForm.toWallet || transferForm.amount <= 0) ? 0.5 : 1
          }}
        >
          发起转账
        </button>
      </form>
    </div>
  );
};

export default TokenTransfer;