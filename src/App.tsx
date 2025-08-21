import React, { useState, useCallback, useEffect } from 'react';
import NetworkConfig from './components/NetworkConfig';
import WalletManager from './components/WalletManager';
import TokenTransfer from './components/TokenTransfer';
import MnemonicModal from './components/MnemonicModal'
import { NetworkConfig as NetworkConfigType, Wallet, TransferForm, MnemonicModalConfig, Account, AccountsResponse, TransferResult } from './types';
import { DirectSecp256k1HdWallet } from '@cosmjs/proto-signing'
import { StargateClient, DeliverTxResponse } from '@cosmjs/stargate'

const App: React.FC = () => {
  const [networkConfig, setNetworkConfig] = useState<NetworkConfigType>({
    rpcUrl: 'http://localhost:26657',
    apiUrl: 'http://localhost:1317',
    faucetUrl: 'http://localhost:4500',
    chainId: 'unknown',
    isConnected: false,
    currentHeight: 0,
    connectionTime: ''
  });

  const [client, setClient] = useState<StargateClient | null>(null)

  const [wallets, setWallets] = useState<Wallet[]>([]);

  const [displayWallets, setDisplayWallets] = useState<Wallet[]>([])

  const [mnemonicModalConfig, setMnemonicModalConfig] = useState<MnemonicModalConfig>({
    display: false,
    mnemonic: ''
  })

  const [generatedWallet, setGeneratedWallet] = useState<DirectSecp256k1HdWallet | null>(null)

  useEffect(() => {
    console.log("wallets 更新了", wallets);
    updateAllWalletsBalance()
  }, [wallets]);

  const fetchAccount = async () => {
    const response = await fetch('http://localhost:1317/cosmos/auth/v1beta1/accounts');
    const resp: AccountsResponse = await response.json();
    const newWallets = resp.accounts.map(account => {
      // 根据不同类型提取地址
      let address: string;
      let accountNumber: string;
      
      if (account["@type"] === "/cosmos.auth.v1beta1.BaseAccount") {
        address = account.address;
        accountNumber = account.account_number;
      } else {
        // 其他类型的账户，跳过或设默认值
        return null;
      }
      
      return {
        id: address,
        address: address,
        accountNumber: accountNumber,
        stake: 0,
        tokens: 0
      };
    }).filter(Boolean);
    
    setWallets(wallets.concat(newWallets.map(account => ({
      id: account?.address ?? "", 
      address: account?.address ?? "",
      stake: 0,
      tokens: 0
    }))));
  }

  const updateWalletBalance = useCallback(async (address: string) => {
    try {
      const client = await StargateClient.connect("http://localhost:26657");
      const balances = await client.getAllBalances(address);
      
      setWallets(prevWallets => 
        prevWallets.map(wallet => {
          if (wallet.address === address) {
            const stakeAmount = balances.find(b => b.denom === "stake")?.amount || "0";
            const tokenAmount = balances.find(b => b.denom === "token")?.amount || "0";
            
            return {
              ...wallet,
              stake: parseInt(stakeAmount),
              tokens: parseInt(tokenAmount)
            };
          }
          return wallet;
        })
      );
    } catch (error) {
      console.error("更新余额失败:", error);
    }
  }, []);

  const updateAllWalletsBalance = async () => {
    try {
      const client = await StargateClient.connect("http://localhost:26657");
      console.log(wallets)
      const updatedWallets = await Promise.all(
        wallets.map(async (wallet) => {
          try {
            const balances = await client.getAllBalances(wallet.address);
            const stakeAmount = balances.find(b => b.denom === "stake")?.amount || "0";
            const tokenAmount = balances.find(b => b.denom === "token")?.amount || "0";
            return {
              ...wallet,
              stake: parseInt(stakeAmount),
              tokens: parseInt(tokenAmount)
            };
          } catch (error) {
            console.error(`获取 ${wallet.address} 余额失败:`, error);
            return wallet; // 保持原数据
          }
        })
      );
      setDisplayWallets(updatedWallets);
    } catch (error) {
      console.error("批量更新余额失败:", error);
    }
  };

  const handleNetworkUpdate = async (updates: Partial<NetworkConfigType>) => {

    if (updates.isConnected) {
      fetchAccount()
      // updateAllWalletsBalance()
    }
    setNetworkConfig(prev => ({
      ...prev,
      ...updates
    }));
  };

  const handleReconnect = () => {
    console.log('重新连接网络...');
    setNetworkConfig(prev => ({
      ...prev,
      isConnected: false,
      chainId: 'unknown',
      currentHeight: 0,
      connectionTime: ''
    }));
  };

  const handleCreateWallet = async () => {
    const wallet = await DirectSecp256k1HdWallet.generate(12)
    if (wallet) {
      setGeneratedWallet(wallet) // 存储wallet对象
      setMnemonicModalConfig(() => ({
        display: true,
        mnemonic: wallet.mnemonic,
      }))
    }
  };

  const saveGeneratedWallet = async () => {
    if (generatedWallet) {
      const [account] = await generatedWallet.getAccounts()
      // 保存到本地存储（加密存储更安全）
      localStorage.setItem(`wallet_${account.address}`, generatedWallet.mnemonic);
      if (account)  {
        setWallets(wallets => [
          {
            id: account.address,
            address: account.address,
            stake: 0,
            tokens: 0
          },
          ...wallets
        ])
      }
    }
  }
  const handleRequestTokensForWallet = async (address: string) => {
    console.log('为钱包申请代币:', address);
    const response = await fetch(networkConfig.faucetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address: address })
    });

    if (client) {
      const allBalances = await client.getAllBalances(address);
      console.log(allBalances)
      updateWalletBalance(address)
    }
  };

  const handleTransferResult = (result: DeliverTxResponse) => {
  if (result.code === 0) { // code 0 表示成功
    console.log("✅ 转账成功!");
    console.log("📦 区块高度:", result.height);
    console.log("🔗 交易哈希:", result.transactionHash);
    
    // 更新 UI 显示
    alert(`转账成功！\n区块: ${result.height}\n哈希: ${result.transactionHash}`);
    
    // 刷新余额
    updateAllWalletsBalance();
  } else {
    console.log("❌ 转账失败:", result.rawLog);
  }
};

  const handleQueryBalance = (walletId: string) => {
    console.log('查询钱包余额:', walletId);
    const wallet = wallets.find(w => w.id === walletId);
    if (wallet) {
      alert(`钱包 ${walletId}\n地址: ${wallet.address}\nStake: ${wallet.stake}\nTokens: ${wallet.tokens}`);
    }
  };

  return (
    <div className="container">
      <h1 style={{ 
        textAlign: 'center', 
        marginBottom: '30px',
        color: '#1f2937',
        fontSize: '28px'
      }}>
        Cosmos SDK 钱包演示
      </h1>
      
      <NetworkConfig 
        networkConfig={networkConfig}
        onReconnect={handleReconnect}
        onNetworkUpdate={handleNetworkUpdate}
        onConnected={(client) => {
          setClient(() => client)
        }}
      />
      
      <div className="grid-2">
        <WalletManager 
          wallets={displayWallets}
          onCreateWallet={handleCreateWallet}
          onRequestTokens={() => {}}
          onQueryBalance={handleQueryBalance}
          onRequestTokensForWallet={handleRequestTokensForWallet}
        />
        
        <TokenTransfer 
          wallets={wallets}
          onTransferSuccess={handleTransferResult}
        />
        <MnemonicModal
          isOpen={mnemonicModalConfig.display}
          mnemonic={mnemonicModalConfig.mnemonic}
          onConfirm={() => {
            saveGeneratedWallet()
            setMnemonicModalConfig(() => ({
              display: false,
              mnemonic: '',
            }))
          }}
        />
      </div>
      
    </div>
  );
};

export default App;