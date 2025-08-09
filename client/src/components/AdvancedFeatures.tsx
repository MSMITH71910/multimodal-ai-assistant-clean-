import React, { useState } from 'react';
import { Brain, Zap, FileText, Smile, MessageSquare, Trash2 } from 'lucide-react';
import './AdvancedFeatures.css';

interface AdvancedFeaturesProps {
  onQuickAction: (action: string, prompt?: string) => void;
  onClearContext: () => void;
  disabled?: boolean;
}

const AdvancedFeatures: React.FC<AdvancedFeaturesProps> = ({ 
  onQuickAction, 
  onClearContext,
  disabled = false 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const quickActions = [
    {
      id: 'analyze-document',
      icon: FileText,
      title: 'Document Analysis',
      description: 'Extract text and analyze documents',
      prompt: 'Please analyze this document and extract all text content, including any tables, headers, and important information.'
    },
    {
      id: 'explain-meme',
      icon: Smile,
      title: 'Meme Explanation',
      description: 'Explain memes and humor',
      prompt: 'Please explain this meme - what makes it funny, what cultural references it contains, and what meme format this is.'
    },
    {
      id: 'detailed-analysis',
      icon: Brain,
      title: 'Detailed Analysis',
      description: 'Comprehensive image analysis',
      prompt: 'Please provide a comprehensive analysis of this image including visual elements, composition, colors, context, and any notable details.'
    },
    {
      id: 'extract-text',
      icon: MessageSquare,
      title: 'Text Extraction',
      description: 'Extract all visible text',
      prompt: 'Please extract all text visible in this image, maintaining the original structure and formatting as much as possible.'
    }
  ];

  const handleQuickAction = (action: any) => {
    onQuickAction(action.id, action.prompt);
  };

  return (
    <div className="advanced-features">
      <button 
        className="features-toggle"
        onClick={() => setIsExpanded(!isExpanded)}
        disabled={disabled}
      >
        <Zap size={16} />
        Smart Actions
        <span className={`toggle-arrow ${isExpanded ? 'expanded' : ''}`}>▼</span>
      </button>

      {isExpanded && (
        <div className="features-panel">
          <div className="features-header">
            <h3>Quick Actions</h3>
            <button 
              className="clear-context-btn"
              onClick={onClearContext}
              title="Clear conversation context"
            >
              <Trash2 size={14} />
              Clear Context
            </button>
          </div>
          
          <div className="quick-actions-grid">
            {quickActions.map((action) => (
              <button
                key={action.id}
                className="quick-action-card"
                onClick={() => handleQuickAction(action)}
                disabled={disabled}
              >
                <action.icon size={20} />
                <div className="action-content">
                  <h4>{action.title}</h4>
                  <p>{action.description}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="features-info">
            <p>💡 <strong>Context-Aware:</strong> The AI remembers your previous images and conversations for better follow-up questions.</p>
            <p>🔄 <strong>Smart Analysis:</strong> Automatically detects document types, memes, and other content for specialized processing.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedFeatures;