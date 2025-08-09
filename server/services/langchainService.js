const { ChatOpenAI } = require('@langchain/openai');
const { ChatAnthropic } = require('@langchain/anthropic');
const { HumanMessage, SystemMessage, AIMessage } = require('@langchain/core/messages');
const { StringOutputParser } = require('@langchain/core/output_parsers');
const { ChatPromptTemplate, MessagesPlaceholder } = require('@langchain/core/prompts');
const { RunnableSequence } = require('@langchain/core/runnables');

class LangChainService {
  constructor() {
    // Initialize LLM instances
    this.openaiChat = process.env.OPENAI_API_KEY ? new ChatOpenAI({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: 'gpt-4',
      temperature: 0.7,
      maxTokens: 1000,
    }) : null;

    this.anthropicChat = process.env.ANTHROPIC_API_KEY ? new ChatAnthropic({
      anthropicApiKey: process.env.ANTHROPIC_API_KEY,
      modelName: 'claude-3-sonnet-20240229',
      temperature: 0.7,
      maxTokens: 1000,
    }) : null;

    // Conversation memory (in production, use Redis or database)
    this.conversationHistory = new Map();
  }

  // Enhanced text processing with conversation context
  async processTextWithContext(content, provider = 'openai', sessionId = 'default') {
    try {
      const llm = this.getLLM(provider);
      if (!llm) {
        throw new Error(`${provider} is not available or not configured`);
      }

      // Get conversation history
      const history = this.getConversationHistory(sessionId);

      // Create a prompt template with context
      const prompt = ChatPromptTemplate.fromMessages([
        new SystemMessage(`You are a helpful AI assistant with multimodal capabilities. 
        You can analyze images, process voice messages, and engage in meaningful conversations.
        Provide clear, informative, and engaging responses. Use markdown formatting when appropriate.
        
        Context: You are part of a multimodal AI system that can:
        - Analyze and describe images in detail
        - Process voice messages through speech-to-text
        - Maintain conversation context across multiple interactions
        - Extract text from documents and images
        - Answer questions about visual content
        
        Always be helpful, accurate, and engaging in your responses.`),
        new MessagesPlaceholder('history'),
        new HumanMessage(content)
      ]);

      // Create the chain
      const chain = RunnableSequence.from([
        prompt,
        llm,
        new StringOutputParser()
      ]);

      // Execute the chain
      const response = await chain.invoke({
        history: history
      });

      // Update conversation history
      this.updateConversationHistory(sessionId, content, response);

      return response;
    } catch (error) {
      console.error(`Error processing text with LangChain (${provider}):`, error);
      throw error;
    }
  }

  // Enhanced image analysis with context and follow-up capabilities
  async processImageWithContext(imageBuffer, mimeType, prompt, provider = 'openai', sessionId = 'default') {
    try {
      if (provider !== 'openai') {
        // For now, only OpenAI supports vision in LangChain
        return await this.processImageWithOpenAI(imageBuffer, mimeType, prompt, sessionId);
      }

      return await this.processImageWithOpenAI(imageBuffer, mimeType, prompt, sessionId);
    } catch (error) {
      console.error(`Error processing image with LangChain (${provider}):`, error);
      throw error;
    }
  }

  async processImageWithOpenAI(imageBuffer, mimeType, prompt, sessionId) {
    // Convert buffer to base64
    const base64Image = imageBuffer.toString('base64');
    const dataUrl = `data:${mimeType};base64,${base64Image}`;

    // Get conversation history
    const history = this.getConversationHistory(sessionId);

    // Create enhanced prompt for image analysis
    const enhancedPrompt = `${prompt}

Please provide a comprehensive analysis including:
1. **Visual Description**: What do you see in the image?
2. **Text Extraction**: Any text visible in the image
3. **Context & Purpose**: What might this image be used for?
4. **Key Details**: Important elements, colors, composition
5. **Follow-up Suggestions**: What questions might someone ask about this image?

Format your response using markdown for better readability.`;

    const llm = this.getLLM('openai');
    
    // For vision, we'll use the direct OpenAI approach since LangChain vision support is limited
    const OpenAI = require('openai');
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo",
      messages: [
        {
          role: "system",
          content: `You are an expert image analyst with multimodal capabilities. 
          Provide detailed, structured analysis of images with markdown formatting.
          Consider the conversation context when analyzing images.`
        },
        ...history.map(msg => ({
          role: msg.type === 'human' ? 'user' : 'assistant',
          content: msg.content
        })),
        {
          role: "user",
          content: [
            {
              type: "text",
              text: enhancedPrompt
            },
            {
              type: "image_url",
              image_url: {
                url: dataUrl,
                detail: "high"
              }
            }
          ]
        }
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    const response = completion.choices[0].message.content;

    // Update conversation history
    this.updateConversationHistory(sessionId, `[Image Analysis] ${prompt}`, response);

    return response;
  }

  // RAG-like functionality for document analysis
  async analyzeDocument(imageBuffer, mimeType, sessionId = 'default') {
    const documentPrompt = `Analyze this document image and extract:

1. **Document Type**: What kind of document is this?
2. **Text Content**: Extract all readable text
3. **Structure**: Headers, sections, tables, lists
4. **Key Information**: Important data, dates, numbers
5. **Summary**: Brief overview of the document's purpose

Please format the extracted text clearly and highlight any important information.`;

    return await this.processImageWithContext(
      imageBuffer, 
      mimeType, 
      documentPrompt, 
      'openai', 
      sessionId
    );
  }

  // Meme and humor analysis
  async analyzeMeme(imageBuffer, mimeType, sessionId = 'default') {
    const memePrompt = `Analyze this meme and explain:

1. **Visual Elements**: What's shown in the image?
2. **Text Content**: Any text or captions
3. **Meme Format**: What meme template or format is this?
4. **Humor Explanation**: Why is this funny? What's the joke?
5. **Cultural Context**: Any references or context needed to understand it
6. **Popularity**: Is this a well-known meme format?

Be engaging and explain the humor in a way that's accessible to everyone.`;

    return await this.processImageWithContext(
      imageBuffer, 
      mimeType, 
      memePrompt, 
      'openai', 
      sessionId
    );
  }

  // Multi-turn conversation with image context
  async continueImageConversation(content, sessionId = 'default') {
    const history = this.getConversationHistory(sessionId);
    
    // Check if there's recent image context
    const hasRecentImage = history.some(msg => 
      msg.content.includes('[Image Analysis]') && 
      history.indexOf(msg) > history.length - 10
    );

    let enhancedContent = content;
    if (hasRecentImage) {
      enhancedContent = `Based on our previous image discussion: ${content}`;
    }

    return await this.processTextWithContext(enhancedContent, 'openai', sessionId);
  }

  // Helper methods
  getLLM(provider) {
    switch (provider) {
      case 'openai':
        return this.openaiChat;
      case 'anthropic':
        return this.anthropicChat;
      default:
        return this.openaiChat;
    }
  }

  getConversationHistory(sessionId) {
    if (!this.conversationHistory.has(sessionId)) {
      this.conversationHistory.set(sessionId, []);
    }
    return this.conversationHistory.get(sessionId);
  }

  updateConversationHistory(sessionId, userMessage, aiResponse) {
    const history = this.getConversationHistory(sessionId);
    
    // Add user message
    history.push({
      type: 'human',
      content: userMessage,
      timestamp: new Date()
    });

    // Add AI response
    history.push({
      type: 'ai',
      content: aiResponse,
      timestamp: new Date()
    });

    // Keep only last 20 messages to manage memory
    if (history.length > 20) {
      history.splice(0, history.length - 20);
    }

    this.conversationHistory.set(sessionId, history);
  }

  clearConversationHistory(sessionId) {
    this.conversationHistory.delete(sessionId);
  }

  // Get available services
  getAvailableServices() {
    return {
      openai: !!this.openaiChat,
      anthropic: !!this.anthropicChat,
      langchain: true
    };
  }
}

module.exports = new LangChainService();