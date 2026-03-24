const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const app = express();
const server = http.createServer(app);

const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

app.use(cors());
app.use(express.json());

// Initialize Google Gemini with correct configuration
const genAI = new GoogleGenerativeAI(
  process.env.GOOGLE_API_KEY || "your_google_api_key_here"
);

// Store conversation history
const userConversations = new Map();

const getAIResponse = async (message, userId) => {
  try {
    // For Gemini, we'll use a simpler approach without chat history for now
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash", // Updated model name
      generationConfig: {
        maxOutputTokens: 1000,
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
      },
    });

    // Create prompt with context
    const prompt = `You are a helpful, friendly AI assistant. Provide clear, concise, and helpful responses. 
    Keep responses conversational but informative. Be engaging and natural in your conversation.
    
    User: ${message}
    Assistant:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const aiResponse = response.text();

    return aiResponse;
  } catch (error) {
    console.error("Google AI error:", error);

    // Enhanced fallback responses
    const lowerMessage = message.toLowerCase();

    if (
      lowerMessage.includes("hello") ||
      lowerMessage.includes("hi") ||
      lowerMessage.includes("hey")
    ) {
      return "Hello! I'm your AI assistant. How can I help you today? 😊";
    } else if (lowerMessage.includes("how are you")) {
      return "I'm doing great! Ready to help you with anything you need. What's on your mind?";
    } else if (lowerMessage.includes("thank")) {
      return "You're welcome! I'm happy to help. Is there anything else you'd like to know?";
    } else if (lowerMessage.includes("time")) {
      return `The current time is: ${new Date().toLocaleTimeString()}`;
    } else if (
      lowerMessage.includes("date") ||
      lowerMessage.includes("today")
    ) {
      return `Today is: ${new Date().toDateString()}`;
    } else if (lowerMessage.includes("joke")) {
      const jokes = [
        "Why do programmers prefer dark mode? Because light attracts bugs!",
        "Why did the developer go broke? Because he used up all his cache!",
        "What's a programmer's favorite hangout place? The Foo Bar!",
        "Why do programmers confuse Halloween and Christmas? Because Oct 31 equals Dec 25!",
        "How many programmers does it take to change a light bulb? None, that's a hardware problem!",
      ];
      return jokes[Math.floor(Math.random() * jokes.length)];
    } else if (lowerMessage.includes("weather")) {
      return "I can't check real-time weather, but I'm great at answering questions and having conversations!";
    } else if (lowerMessage.includes("your name")) {
      return "I'm your friendly AI chatbot! You can call me ChatBot. I'm here to help and chat with you.";
    } else if (lowerMessage.includes("help")) {
      return "I can help you with various topics like technology, programming, science, general knowledge, creative writing, and more! What would you like to know?";
    } else {
      return "That's an interesting question! I'm here to help with various topics. Could you tell me more about what you're looking for?";
    }
  }
};

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);
  const userId = socket.id;

  socket.on("join_chat", (userData) => {
    socket.join(userId);
    console.log(`User ${userData.username} joined chat`);
  });

  socket.on("send_message", async (data) => {
    try {
      // Immediately show user's message
      socket.emit("receive_message", {
        id: Date.now(),
        text: data.message,
        sender: "user",
        timestamp: new Date().toISOString(),
      });

      // Show typing indicator
      socket.emit("typing_start");

      // Get AI response from Google Gemini
      const aiResponse = await getAIResponse(data.message, userId);

      // Hide typing indicator and show AI response
      socket.emit("typing_stop");
      socket.emit("receive_message", {
        id: Date.now() + 1,
        text: aiResponse,
        sender: "bot",
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Error processing message:", error);
      socket.emit("typing_stop");
      socket.emit("receive_message", {
        id: Date.now(),
        text: "I'm here to help! Please try asking your question again.",
        sender: "bot",
        timestamp: new Date().toISOString(),
      });
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🤖 AI ChatBot with Google Gemini is ready!`);
  console.log(
    `🔑 Using API: ${
      process.env.GOOGLE_API_KEY ? "Google Gemini" : "Fallback Mode"
    }`
  );
});
