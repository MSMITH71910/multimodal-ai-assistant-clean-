import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Image, X, Send } from 'lucide-react';
import { ImageUploaderProps } from '../types';
import './ImageUploader.css';

const ImageUploader: React.FC<ImageUploaderProps> = ({ 
  onImageMessage, 
  disabled = false,
  pendingAction = null
}) => {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [showPromptInput, setShowPromptInput] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedImage(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
      setShowPromptInput(true);
      
      // If there's a pending action, set the prompt automatically
      if (pendingAction) {
        setPrompt(pendingAction.prompt);
      }
    }
  }, [pendingAction]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp', '.bmp']
    },
    multiple: false,
    disabled
  });

  const handleSubmit = () => {
    if (selectedImage) {
      onImageMessage(selectedImage, prompt || 'Describe this image in detail');
      clearSelection();
    }
  };

  const clearSelection = () => {
    setSelectedImage(null);
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
      setImagePreview(null);
    }
    setPrompt('');
    setShowPromptInput(false);
  };

  const quickPrompts = [
    'Describe this image in detail',
    'What text can you see in this image?',
    'Explain what\'s happening in this image',
    'What objects do you see?',
    'Is this image funny? Explain why.',
    'Extract any text from this document'
  ];

  return (
    <div className="image-uploader">
      {!selectedImage ? (
        <div
          {...getRootProps()}
          className={`dropzone ${isDragActive ? 'active' : ''} ${disabled ? 'disabled' : ''} ${pendingAction ? 'pending-action' : ''}`}
        >
          <input {...getInputProps()} />
          <div className="dropzone-content">
            <Upload size={32} />
            <h3>{pendingAction ? `Ready for ${pendingAction.action}` : 'Upload Image'}</h3>
            <p>
              {pendingAction 
                ? `Upload an image to ${pendingAction.action.toLowerCase()}`
                : isDragActive
                ? 'Drop the image here...'
                : 'Drag & drop an image, or click to select'}
            </p>
            <div className="supported-formats">
              <small>Supports: JPG, PNG, GIF, WebP, BMP</small>
            </div>
            {pendingAction && (
              <div className="pending-action-indicator">
                <span>🎯 {pendingAction.action}</span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="image-preview-container">
          <div className="image-preview">
            <img src={imagePreview!} alt="Selected" />
            <button 
              className="remove-image"
              onClick={clearSelection}
              title="Remove image"
            >
              <X size={16} />
            </button>
          </div>
          
          {showPromptInput && (
            <div className="prompt-section">
              <div className="prompt-input-container">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="What would you like to know about this image?"
                  className="prompt-input"
                  rows={2}
                />
                <button 
                  onClick={handleSubmit}
                  className="send-image-button"
                  disabled={disabled}
                  title="Send image with prompt"
                >
                  <Send size={18} />
                </button>
              </div>
              
              <div className="quick-prompts">
                <div className="quick-prompts-label">Quick prompts:</div>
                <div className="quick-prompts-grid">
                  {quickPrompts.map((quickPrompt, index) => (
                    <button
                      key={index}
                      className="quick-prompt-button"
                      onClick={() => setPrompt(quickPrompt)}
                    >
                      {quickPrompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      
      <div className="uploader-label">
        <Image size={16} />
        Image Analysis
      </div>
    </div>
  );
};

export default ImageUploader;