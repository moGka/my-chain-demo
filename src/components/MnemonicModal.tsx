import React from 'react';

interface MnemonicModalProps {
  isOpen: boolean;
  mnemonic: string;
  onConfirm: () => void;
}

const MnemonicModal: React.FC<MnemonicModalProps> = ({ isOpen, mnemonic, onConfirm }) => {
  if (!isOpen) return null;

  const mnemonicWords = mnemonic.split(' ');

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <span className="icon">🔑</span>
          <h2>钱包助记词</h2>
        </div>
        
        <div className="modal-body">
          <div className="warning-box">
            <div className="warning-icon">⚠️</div>
            <p>请妥善保管您的助记词！这是恢复钱包的唯一方式，丢失后将无法找回资产。</p>
          </div>
          
          <div className="mnemonic-container">
            {mnemonicWords.map((word, index) => (
              <div key={index} className="mnemonic-word">
                <span className="word-number">{index + 1}</span>
                <span className="word-text">{word}</span>
              </div>
            ))}
          </div>
          
          <div className="tips-box">
            <p>💡 建议：</p>
            <ul>
              <li>将助记词抄写在纸上，保存在安全的地方</li>
              <li>不要将助记词保存在电脑或云端</li>
              <li>不要向任何人透露您的助记词</li>
            </ul>
          </div>
        </div>
        
        <div className="modal-footer">
          <button className="btn btn-primary modal-confirm-btn" onClick={onConfirm}>
            我已安全保存助记词
          </button>
        </div>
      </div>
    </div>
  );
};

export default MnemonicModal;