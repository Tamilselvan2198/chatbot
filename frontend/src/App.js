import React from "react";
import ChatBot from "./components/ChatBot";
import "./App.css";

function App() {
  return (
    <div className="App">
      <header className="app-header">
        <h1>AI ChatBot</h1>
        <p>Real-time intelligent assistant</p>
      </header>
      <ChatBot />
    </div>
  );
}

export default App;
