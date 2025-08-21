import React, { useEffect, useRef } from 'react';
import { NetworkConfig as NetworkConfigType } from '../types';
import { StargateClient } from '@cosmjs/stargate'

interface NetworkConfigProps {
  networkConfig: NetworkConfigType;
  onReconnect: () => void;
  onNetworkUpdate?: (updates: Partial<NetworkConfigType>) => void;
  onConnected?: (client: StargateClient) => void
}


const NetworkConfig: React.FC<NetworkConfigProps> = ({ networkConfig, onNetworkUpdate, onConnected }) => {
  const initializingRef = useRef(false); // 防止重复初始化
  
  // 初始化网络连接函数
  const initializeNetwork = async () => {
    connectNetwork()
  };

  const onReconnect = async () => {
    connectNetwork()
  }

  const disconnect = () => {
    StargateClient.connect(networkConfig.rpcUrl);
    // 更新网络状态
      if (onNetworkUpdate) {
        onNetworkUpdate({
          isConnected: false,
          chainId: '',
          currentHeight: 0,
          connectionTime: "off line"
        });
      }
  }

  const connectNetwork = async () => {
    if (initializingRef.current) {
      console.log('网络初始化已在进行中，跳过重复调用');
      return;
    }
    
    initializingRef.current = true;
    try {
      console.log('正在初始化网络连接...');
      
      // 连接到Cosmos网络
      const client = await StargateClient.connect(networkConfig.rpcUrl);
      const chainId = await client.getChainId();
      const height = await client.getHeight();
      
      console.log('网络连接成功:', { chainId, height });
      
      // 更新网络状态
      if (onNetworkUpdate) {
        onNetworkUpdate({
          isConnected: true,
          chainId: chainId,
          currentHeight: height,
          connectionTime: new Date().toLocaleString('zh-CN')
        });
      }

      if (onConnected) {
        onConnected(client)
      }
      
    } catch (error) {
      console.error('网络连接失败:', error);
      
      // 更新连接失败状态
      if (onNetworkUpdate) {
        onNetworkUpdate({
          isConnected: false,
          connectionTime: new Date().toLocaleString('zh-CN')
        });
      }
    } finally {
      initializingRef.current = false; // 重置标志
    }
  }

  // 组件挂载时初始化网络连接
  useEffect(() => {
    // 用于防止组件卸载后的状态更新
    let isMounted = true; 
    
    const init = async () => {
      if (isMounted) {
        await initializeNetwork();
      }
    };
    
    init();
    
    // 清理函数
    return () => {
      isMounted = false;
    };
  }, []); // 空依赖数组确保只在组件挂载时执行一次

  return (
    <div className="card">
      <div className="card-header">
        <span className="icon">🌐</span>
        网络配置
      </div>
      
      <div style={{ marginBottom: '16px' }}>
        <div style={{ marginBottom: '8px' }}>
          <strong>RPC:</strong> {networkConfig.rpcUrl}
        </div>
        <div style={{ marginBottom: '8px' }}>
          <strong>API:</strong> {networkConfig.apiUrl}
        </div>
        <div style={{ marginBottom: '16px' }}>
          <strong>水龙头:</strong> {networkConfig.faucetUrl}
        </div>
      </div>

      <div style={{ 
        padding: '16px', 
        backgroundColor: networkConfig.isConnected ? '#d1fae5' : '#fee2e2',
        borderRadius: '6px',
        marginBottom: '16px'
      }}>
        <div style={{ 
          display: 'flex',
          alignItems: 'center',
          marginBottom: '8px'
        }}>
          <span style={{ marginRight: '8px' }}>●</span>
          <span className={networkConfig.isConnected ? 'status-connected' : 'status-disconnected'}>
            {networkConfig.isConnected ? '已连接到区块链网络' : '未连接到区块链网络'}
          </span>
        </div>
        
        {networkConfig.isConnected && (
          <>
            <div style={{ marginBottom: '4px' }}>
              <strong>链ID:</strong> {networkConfig.chainId}
            </div>
            <div style={{ marginBottom: '4px' }}>
              <strong>节点:</strong> {networkConfig.rpcUrl}
            </div>
            <div style={{ marginBottom: '4px' }}>
              <strong>当前高度:</strong> {networkConfig.currentHeight}
            </div>
            <div>
              <strong>连接时间:</strong> {networkConfig.connectionTime}
            </div>
          </>
        )}
      </div>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <button 
        className="btn btn-primary"
        onClick={() => {
          onReconnect();
        }}
        >
          重新连接
        </button>
        <button
          className='btn'
          onClick={ () => {
            disconnect()
          }
        }
        >
          断开链接
        </button>
      </div>
      
    </div>
  );
};

export default NetworkConfig;