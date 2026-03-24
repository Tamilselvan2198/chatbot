import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import "./ChatBot.css";

const ChatBot = () => {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io("http://localhost:5000");
    setSocket(newSocket);

    newSocket.on("connect", () => {
      setIsConnected(true);
      console.log("✅ Connected to server");

      // Join chat with user data
      newSocket.emit("join_chat", {
        userId: "user_" + Date.now(),
        username: "User",
      });
    });

    newSocket.on("disconnect", () => {
      setIsConnected(false);
      console.log("❌ Disconnected from server");
    });

    newSocket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    newSocket.on("typing_start", () => {
      setIsTyping(true);
    });

    newSocket.on("typing_stop", () => {
      setIsTyping(false);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const sendMessage = (e) => {
    e.preventDefault();
    if (inputMessage.trim() && socket && isConnected) {
      const messageData = {
        message: inputMessage.trim(),
        userId: "user_" + Date.now(),
      };

      socket.emit("send_message", messageData);
      setInputMessage("");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(e);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">
        <div className="header-left">
          <div className="bot-avatar">🤖</div>
          <div className="header-text">
            <h2>Neural Assistant</h2>
            <p>{isConnected ? "Online" : "Offline"}</p>
          </div>
        </div>
        <div className="header-controls">
          <div
            className={`connection-dot ${
              isConnected ? "connected" : "disconnected"
            }`}
          ></div>
          <button onClick={clearChat} className="clear-btn">
            <span className="clear-icon">🗑️</span>
            Clear
          </button>
        </div>
      </div>

      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="empty-state">
            <div className="welcome-icon">⚡</div>
            <h3>Welcome to Neural Chat</h3>
            <p>Your AI-powered conversation partner</p>
            <div className="suggestions">
              <p>Quick starters:</p>
              <div className="suggestion-chips">
                <span>"Explain quantum computing"</span>
                <span>"Help with coding problems"</span>
                <span>"Write a creative story"</span>
                <span>"Discuss philosophy"</span>
              </div>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`message ${
                message.sender === "user" ? "user-message" : "bot-message"
              }`}
            >
              <div className="message-avatar">
                {message.sender === "user" ? "👤" : "🤖"}
              </div>
              <div className="message-content">
                <div className="message-text">{message.text}</div>
                <div className="message-timestamp">
                  {new Date(message.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>
          ))
        )}

        {isTyping && (
          <div className="message bot-message">
            <div className="message-avatar">🤖</div>
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
                <span>Processing...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={sendMessage} className="input-form">
        <div className="input-container">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Message Neural Assistant..."
            disabled={!isConnected}
            maxLength={1000}
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || !isConnected}
            className="send-btn"
          >
            <span className="send-icon">↑</span>
          </button>
        </div>
        <div className="input-hint">
          {isConnected
            ? `💫 Neural link active • ${inputMessage.length}/1000`
            : "🔄 Connecting to neural network..."}
        </div>
      </form>
    </div>
  );
};

export default ChatBot;
