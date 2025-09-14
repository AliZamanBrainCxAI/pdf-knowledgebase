import { useState, useRef, useEffect } from 'react';
import {
  Send,
  MessageCircle,
  Bot,
  User,
  FileText,
  Sparkles,
  Trash2,
} from 'lucide-react';

export default function AskQuestions({ selectedFile }) {
  console.log('selectedFile', selectedFile);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content:
        "Hello! I've analyzed your PDF document and I'm ready to answer any questions you have about it. What would you like to know?",
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [documentName] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Sample suggested questions
  const suggestedQuestions = [
    'What are the key highlights from this document?',
    'Summarize the main conclusions',
    'What are the most important statistics mentioned?',
    'Are there any recommendations in the document?',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() && !selectedFile?.file) return;

    // Add user message to chat
    const userMessage = {
      id: Date.now(),
      type: 'user',
      content:
        inputMessage ||
        (selectedFile?.file ? `📎 ${selectedFile.file.name}` : ''),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const form = new FormData();

      if (selectedFile?.file) {
        form.append('file', selectedFile.file); // ✅ API expects "file"
      }

      if (inputMessage.trim()) {
        form.append('question', inputMessage); // ✅ API expects "question"
      }

      const res = await fetch('/api/ask', {
        method: 'POST',
        body: form,
      });

      const data = await res.json();

      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: data.answer || data.error || 'No response.',
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error('Error:', err);
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, type: 'bot', content: 'Error, try again.' },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSuggestedQuestion = (question) => {
    setInputMessage(question);
    inputRef.current?.focus();
  };

  const clearChat = () => {
    setMessages([messages[0]]); // Keep welcome message
  };

  return (
    <div className="h-screen bg-gradient-to-br from-black via-gray-900 to-black flex flex-col">
      {/* Header */}
      <div className="bg-white/10 border-b border-white/30 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center justify-center w-12 h-12 bg-white rounded-xl">
              <MessageCircle className="w-6 h-6 text-black" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Ask Questions</h1>
              <p className="text-sm text-white flex items-center space-x-2">
                <FileText className="w-4 h-4" />
                <span>Analyzing: {documentName}</span>
              </p>
            </div>
          </div>

          <button
            onClick={clearChat}
            className="flex items-center space-x-2 px-4 py-2 bg-black border border-white hover:bg-white hover:text-black text-white rounded-lg transition-colors duration-300"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Clear Chat</span>
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-start space-x-3 ${
                message.type === 'user'
                  ? 'flex-row-reverse space-x-reverse'
                  : ''
              }`}
            >
              {/* Avatar */}
              <div
                className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  message.type === 'user' ? 'bg-white' : 'bg-white'
                }`}
              >
                {message.type === 'user' ? (
                  <User className="w-4 h-4 text-black" />
                ) : (
                  <Bot className="w-4 h-4 text-black" />
                )}
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-3xl ${
                  message.type === 'user' ? 'ml-auto' : 'mr-auto'
                }`}
              >
                <div
                  className={`rounded-2xl px-4 py-3 ${
                    message.type === 'user'
                      ? 'bg-white text-black ml-auto'
                      : 'bg-white/10 text-white border border-white/30'
                  }`}
                >
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {message.content}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white flex items-center justify-center">
                <Bot className="w-4 h-4 text-black" />
              </div>
              <div className="bg-white/10 rounded-2xl px-4 py-3 border border-white/30">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  <div
                    className="w-2 h-2 bg-white rounded-full animate-pulse"
                    style={{ animationDelay: '0.2s' }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-white rounded-full animate-pulse"
                    style={{ animationDelay: '0.4s' }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Questions */}
        <div className="px-4 py-2">
          <div className="flex items-center space-x-2 mb-3">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-slate-300">Try asking:</span>
          </div>
          <div className="flex flex-wrap gap-2 justify-center">
            {suggestedQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => handleSuggestedQuestion(question)}
                className="px-3 py-2 bg-white/10 hover:bg-white/20 text-slate-200 text-sm rounded-lg border border-white/20 transition-colors duration-300"
              >
                {question}
              </button>
            ))}
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white/5 backdrop-blur-lg border-t border-white/20">
          <div className=" flex items-center space-x-3 max-w-4xl mx-auto">
            <div className=" flex-1  relative">
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about your document..."
                className="w-full px-4 py-3 pr-12 bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl text-white placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                rows="1"
                style={{
                  minHeight: '48px',
                  maxHeight: '120px',
                  resize: 'none',
                }}
              />
            </div>

            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isTyping}
              className="flex-shrink-0 w-12 h-12 bg-black disabled:bg-gray-500 text-white rounded-xl flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-gray-500/50 disabled:shadow-none disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
