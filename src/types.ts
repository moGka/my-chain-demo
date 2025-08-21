export interface NetworkConfig {
  rpcUrl: string;
  apiUrl: string;
  faucetUrl: string;
  chainId: string;
  isConnected: boolean;
  currentHeight: number;
  connectionTime: string;
}

export interface Wallet {
  id: string;
  address: string;
  stake: number;
  tokens: number;
}

export interface TransferForm {
  fromWallet: string;
  toWallet: string;
  amount: number;
}

export interface MnemonicModalConfig {
  display: boolean
  mnemonic: string
}

export interface PubKey {
  "@type": string
  key: string
}

export interface BaseAccount {
  "@type": "/cosmos.auth.v1beta1.BaseAccount";
  address: string;
  pub_key?: any;
  account_number: string;
  sequence: string;
}

export interface ModuleAccount {
  "@type": "/cosmos.auth.v1beta1.ModuleAccount";
  base_account: {
    address: string;
    pub_key?: any;
    account_number: string;
    sequence: string;
  };
  name: string;
  permissions: string[];
}

export type Account = BaseAccount | ModuleAccount;


export interface AccountsResponse {
  accounts: Account[]
}

export interface TransferResult {
  code: number
  height: number
  transactionHash: string
  gasUsed: number
  gasWanted: number
  rawLog: string
}