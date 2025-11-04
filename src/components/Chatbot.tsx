import { useState, useEffect, useRef } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Send } from "lucide-react";

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: "bot", text: "👋 Hi! I'm CareerBot — your AI career guide! 💼\n" +
        "Ask me about careers in tech or engineering — like Software Engineer, Data Scientist, Mechanical Engineer, Civil Engineer, or AI Specialist! 🚀"  },
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const generateBotResponse = (input: string): string => {
    input = input.toLowerCase();

    if (input.includes("software")) {
      return "To become a Software Engineer 💻, focus on coding (C++, Python, or Java), DSA, and real-world projects. Internships & open source help a lot!";
    } else if (input.includes("data")) {
      return "Data Science 📊 is booming! Learn Python, Pandas, SQL, ML, and start projects like movie recommendations or predictions.";
    } else if (input.includes("mechanical")) {
      return "Mechanical Engineers ⚙️ can explore robotics, CAD, or automation. Try learning design software & mechatronics!";
    } else if (input.includes("civil")) {
      return "Civil Engineers 🏗️ can go into structural design, smart city planning, or sustainability projects.";
    } else if (input.includes("electrical")) {
      return "Electrical Engineers ⚡ can learn IoT, power systems, or embedded systems for future tech roles!";
    } else if (input.includes("ai") || input.includes("artificial intelligence")) {
      return "AI 🤖 is the future! Learn Python, Machine Learning, Deep Learning, and explore computer vision or NLP.";
    } else if (input.includes("career") || input.includes("guide") || input.includes("advice")) {
      return "Career tip 🌱 — Stay consistent, build projects, network on LinkedIn, and keep learning trending skills!";
    } else if (input.includes("motivation")) {
      return "Keep going 💪! Success comes to those who stay consistent and curious!";
    } else if (input.includes("thank")) {
      return "You're welcome 😊 Keep growing and exploring new opportunities!";
    } else {
      return "That’s interesting! 🚀 Tell me your branch or dream job — I’ll guide you better!";
    }
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { from: "user", text: input }];
    setMessages(newMessages);
    setInput("");

    const botReply = generateBotResponse(input);

    setTimeout(() => {
      setMessages((prev) => [...prev, { from: "bot", text: botReply }]);
    }, 700);
  };

  return (
    <div className="fixed z-50 bottom-4 right-4 sm:bottom-6 sm:right-6 transition-all duration-300">
      {/* Chat Button */}
      {!isOpen && (
        <Button
          className="rounded-full shadow-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 
                     hover:scale-105 transition-transform text-white font-medium"
          onClick={() => setIsOpen(true)}
        >
          💬 Chat
        </Button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card
          className="flex flex-col shadow-[0_8px_25px_rgba(0,0,0,0.25)] border border-gray-300 rounded-2xl
                     w-[90vw] h-[75vh] sm:w-80 sm:h-96 md:w-96 md:h-[500px]
                     bg-white transition-all duration-300 relative"
          style={{
            background: "linear-gradient(to bottom right, #ffffff, #f8f9fa)",
          }}
        >
          {/* Header */}
          <div className="flex justify-between items-center p-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-t-2xl shadow-md">
            <span className="font-semibold text-sm sm:text-base">CareerBot AI 🤖</span>
            <button
              onClick={() => setIsOpen(false)}
              className="text-sm hover:scale-110 transition-transform"
            >
              ✖
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin scrollbar-thumb-purple-300 bg-white">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`p-2 rounded-lg max-w-[80%] text-sm sm:text-base ${
                  msg.from === "bot"
                    ? "bg-purple-100 text-gray-800 self-start"
                    : "bg-blue-100 text-gray-900 self-end ml-auto"
                }`}
              >
                {msg.text}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-2 flex gap-2 border-t bg-gray-100 rounded-b-2xl">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Type a message..."
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm sm:text-base
                         focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all bg-white"
            />
            <Button
              size="sm"
              onClick={handleSend}
              className="bg-gradient-to-r from-purple-600 to-blue-600 text-white 
                         hover:shadow-[0_0_10px_rgba(147,51,234,0.4)] transition-all"
            >
              <Send size={16} />
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
