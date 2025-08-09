import React from 'react';
import { Brain, Trash2, Settings } from 'lucide-react';
import { HeaderProps, AIProvider } from '../types';
import './Header.css';

const Header: React.FC<HeaderProps> = ({ 
  currentProvider, 
  onProviderChange, 
  onClearMessages 
}) => {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <Brain size={32} />
          <h1>Multimodal AI Assistant</h1>
        </div>
        
        <div className="header-controls">
          <div className="provider-selector">
            <Settings size={18} />
            <select 
              value={currentProvider} 
              onChange={(e) => onProviderChange(e.target.value as AIProvider)}
              className="provider-select"
            >
              <option value="openai">GPT-4 Vision</option>
              <option value="anthropic">Claude</option>
            </select>
          </div>
          
          <button 
            onClick={onClearMessages}
            className="clear-button"
            title="Clear conversation"
          >
            <Trash2 size={18} />
            Clear
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;