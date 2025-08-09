import React, { useState, useEffect } from 'react';
import './App.css';
import ChatInterface from './components/ChatInterface';
import VoiceRecorder from './components/VoiceRecorder';
import ImageUploader from './components/ImageUploader';
import AdvancedFeatures from './components/AdvancedFeatures';
import TestSamples from './components/TestSamples';
import Header from './components/Header';
import { Message, AIProvider } from './types';
import { io, Socket } from 'socket.io-client';

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentProvider, setCurrentProvider] = useState<AIProvider>('openai');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [sessionId, setSessionId] = useState<string>('');
  const [pendingImageAction, setPendingImageAction] = useState<{action: string, prompt: string} | null>(null);

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to server');
      setSessionId(newSocket.id || '');
    });

    newSocket.on('ai-response', (response: any) => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        type: 'ai',
        content: response.content,
        timestamp: new Date(),
        provider: response.provider
      }]);
      setIsLoading(false);
    });

    newSocket.on('error', (error: any) => {
      console.error('Socket error:', error);
      setIsLoading(false);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const addMessage = (message: Omit<Message, 'id' | 'timestamp'>) => {
    const newMessage: Message = {
      ...message,
      id: Date.now().toString(),
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleTextMessage = async (text: string) => {
    addMessage({ type: 'user', content: text });
    setIsLoading(true);

    if (socket) {
      socket.emit('text-message', {
        content: text,
        provider: currentProvider,
        sessionId: sessionId
      });
    }
  };

  const handleVoiceMessage = async (audioBlob: Blob) => {
    addMessage({ type: 'user', content: 'Voice message sent', isVoice: true });
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'voice.wav');
      formData.append('provider', currentProvider);
      formData.append('sessionId', sessionId);

      const response = await fetch('/api/voice', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to process voice message');
      }

      const data = await response.json();
      
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        type: 'ai',
        content: data.response,
        timestamp: new Date(),
        provider: data.provider
      }]);
    } catch (error) {
      console.error('Error processing voice message:', error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        type: 'ai',
        content: 'Sorry, I had trouble processing your voice message. Please try again.',
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageMessage = async (imageFile: File, prompt?: string) => {
    const imageUrl = URL.createObjectURL(imageFile);
    
    // Use pending action prompt if available
    const finalPrompt = pendingImageAction?.prompt || prompt || 'Describe this image in detail';
    
    addMessage({ 
      type: 'user', 
      content: pendingImageAction ? `[${pendingImageAction.action}] ${finalPrompt}` : (prompt || 'Image uploaded for analysis'),
      imageUrl 
    });
    setIsLoading(true);

    // Clear pending action
    setPendingImageAction(null);

    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('prompt', finalPrompt);
      formData.append('provider', currentProvider);
      formData.append('sessionId', sessionId);

      const response = await fetch('/api/image', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to process image message');
      }

      const data = await response.json();
      
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        type: 'ai',
        content: data.response,
        timestamp: new Date(),
        provider: data.provider
      }]);
    } catch (error) {
      console.error('Error processing image message:', error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        type: 'ai',
        content: 'Sorry, I had trouble analyzing your image. Please try again.',
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearMessages = async () => {
    setMessages([]);
    
    // Also clear server-side conversation context
    try {
      await fetch('/api/clear', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sessionId }),
      });
    } catch (error) {
      console.error('Error clearing server context:', error);
    }
  };

  const handleQuickAction = (action: string, prompt?: string) => {
    setPendingImageAction({ action, prompt: prompt || 'Analyze this image' });
    // The user will now upload an image and it will use this prompt
  };

  const handleTestSample = (type: string, description: string) => {
    if (type === 'conversation') {
      // This is a follow-up question, send it as text
      handleTextMessage(description);
    } else {
      // This is an image analysis test, set up the pending action
      setPendingImageAction({ action: type, prompt: description });
    }
  };

  const handleClearContext = async () => {
    try {
      await fetch('/api/clear', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sessionId }),
      });
      
      addMessage({
        type: 'ai',
        content: '🧹 **Context cleared!** I\'ve forgotten our previous conversation. Feel free to start fresh with new images or questions.'
      });
    } catch (error) {
      console.error('Error clearing context:', error);
    }
  };

  return (
    <div className="App">
      <Header 
        currentProvider={currentProvider}
        onProviderChange={setCurrentProvider}
        onClearMessages={clearMessages}
      />
      
      <main className="main-content">
        <div className="chat-container">
          <ChatInterface 
            messages={messages}
            isLoading={isLoading}
            onSendMessage={handleTextMessage}
          />
        </div>
        
        <div className="input-controls">
          <VoiceRecorder 
            onVoiceMessage={handleVoiceMessage}
            disabled={isLoading}
          />
          <ImageUploader 
            onImageMessage={handleImageMessage}
            disabled={isLoading}
            pendingAction={pendingImageAction}
          />
          <AdvancedFeatures
            onQuickAction={handleQuickAction}
            onClearContext={handleClearContext}
            disabled={isLoading}
          />
          <TestSamples
            onTestSample={handleTestSample}
            disabled={isLoading}
          />
        </div>
      </main>
    </div>
  );
}

export default App;