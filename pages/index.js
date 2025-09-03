"use client";

import { useState } from "react";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);

  const askQuestion = async () => {
    if (!question) return;
    setMessages([...messages, { type: "user", content: question }]);
    setQuestion("");

    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question })
    });

    const reader = res.body.getReader();
    let result = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      result += new TextDecoder().decode(value);
    }

    setMessages(prev => [...prev, { type: "ai", content: result }]);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-6">Clinical AI Assistant</h1>
      <div className="w-full max-w-3xl bg-white rounded-lg shadow-lg p-6 flex flex-col gap-4 overflow-auto h-[70vh]">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`p-3 rounded ${msg.type === "user" ? "bg-blue-100 self-end" : "bg-gray-100 self-start"}`}
          >
            <p>{msg.content}</p>
          </div>
        ))}
      </div>
      <div className="w-full max-w-3xl flex mt-4">
        <input
          type="text"
          value={question}
          onChange={e => setQuestion(e.target.value)}
          placeholder="Ask any clinical question..."
          className="flex-1 border p-2 rounded-l"
        />
        <button onClick={askQuestion} className="bg-blue-500 text-white px-4 rounded-r">
          Ask
        </button>
      </div>
    </div>
  );
}