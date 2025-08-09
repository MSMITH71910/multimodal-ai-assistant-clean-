import React, { useState } from 'react';
import { TestTube, Download, FileText, Smile, Receipt, Brain } from 'lucide-react';
import './TestSamples.css';

interface TestSamplesProps {
  onTestSample: (type: string, description: string) => void;
  disabled?: boolean;
}

const TestSamples: React.FC<TestSamplesProps> = ({ onTestSample, disabled = false }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const testSamples = [
    {
      id: 'meme-test',
      icon: Smile,
      title: 'Meme Analysis Test',
      description: 'Test meme explanation capabilities',
      prompt: 'Upload a meme image to test humor analysis and cultural context explanation',
      color: '#10b981'
    },
    {
      id: 'document-test',
      icon: FileText,
      title: 'Document OCR Test',
      description: 'Test text extraction from documents',
      prompt: 'Upload a document, receipt, or screenshot with text to test OCR capabilities',
      color: '#3b82f6'
    },
    {
      id: 'receipt-test',
      icon: Receipt,
      title: 'Receipt Analysis Test',
      description: 'Test structured data extraction',
      prompt: 'Upload a receipt to test structured data extraction and itemization',
      color: '#f59e0b'
    },
    {
      id: 'complex-analysis',
      icon: Brain,
      title: 'Complex Scene Analysis',
      description: 'Test detailed visual understanding',
      prompt: 'Upload a complex image to test detailed scene analysis and object recognition',
      color: '#8b5cf6'
    }
  ];

  const conversationTests = [
    'What colors do you see in the image?',
    'Can you identify any text in this image?',
    'What is the main subject of this image?',
    'Describe the composition and layout',
    'What emotions or mood does this convey?',
    'Are there any people in this image?'
  ];

  const handleTestSample = (sample: any) => {
    onTestSample(sample.id, sample.prompt);
  };

  const handleConversationTest = (question: string) => {
    onTestSample('conversation', question);
  };

  return (
    <div className="test-samples">
      <button 
        className="test-toggle"
        onClick={() => setIsExpanded(!isExpanded)}
        disabled={disabled}
      >
        <TestTube size={16} />
        Test Samples
        <span className={`toggle-arrow ${isExpanded ? 'expanded' : ''}`}>▼</span>
      </button>

      {isExpanded && (
        <div className="test-panel">
          <div className="test-header">
            <h3>🧪 Test the AI Capabilities</h3>
            <p>Try these sample scenarios to test different AI features</p>
          </div>

          <div className="test-section">
            <h4>📸 Image Analysis Tests</h4>
            <div className="test-grid">
              {testSamples.map((sample) => (
                <button
                  key={sample.id}
                  className="test-sample-card"
                  onClick={() => handleTestSample(sample)}
                  disabled={disabled}
                  style={{ borderLeftColor: sample.color }}
                >
                  <sample.icon size={18} style={{ color: sample.color }} />
                  <div className="test-content">
                    <h5>{sample.title}</h5>
                    <p>{sample.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="test-section">
            <h4>💬 Conversation Follow-ups</h4>
            <p className="test-description">
              After uploading an image, try these follow-up questions to test context memory:
            </p>
            <div className="conversation-tests">
              {conversationTests.map((question, index) => (
                <button
                  key={index}
                  className="conversation-test-btn"
                  onClick={() => handleConversationTest(question)}
                  disabled={disabled}
                >
                  "{question}"
                </button>
              ))}
            </div>
          </div>

          <div className="test-section">
            <h4>🎯 Testing Tips</h4>
            <div className="testing-tips">
              <div className="tip">
                <strong>🖼️ Image Quality:</strong> Use clear, well-lit images for best results
              </div>
              <div className="tip">
                <strong>📝 Text Extraction:</strong> High contrast text works better for OCR
              </div>
              <div className="tip">
                <strong>🗣️ Voice Testing:</strong> Speak clearly and avoid background noise
              </div>
              <div className="tip">
                <strong>🔄 Context Testing:</strong> Upload an image, then ask follow-up questions
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestSamples;