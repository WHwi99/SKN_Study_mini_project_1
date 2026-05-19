import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import Ai01 from "./ui/Ai01";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const markdownClass = `
  prose prose-invert max-w-none text-[17px] leading-9
  prose-p:text-gray-100
  prose-li:text-gray-100
  prose-headings:text-white prose-headings:font-bold
  prose-strong:text-white prose-strong:font-semibold
  prose-a:text-blue-400
  prose-code:text-green-400 prose-code:bg-[#1a1a1a] prose-code:px-1.5 prose-code:py-1 prose-code:rounded-md
  prose-pre:bg-black prose-pre:text-green-400 prose-pre:p-5 prose-pre:rounded-2xl prose-pre:overflow-x-auto
  prose-table:w-full prose-table:border-collapse prose-table:my-8
  prose-th:border prose-td:border prose-th:border-gray-600 prose-td:border-gray-700
  prose-th:bg-[#1f1f1f] prose-th:text-white prose-th:font-semibold
  prose-th:px-4 prose-td:px-4 prose-th:py-3 prose-td:py-3
`;

function Avatar() {
  return (
    <div className="w-11 h-11 rounded-full bg-[#2b2b2b] border border-[#3a3a3a] flex items-center justify-center text-sm font-semibold shrink-0 mt-2 text-gray-200">
      AI
    </div>
  );
}

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";

  return (
    <div className={isUser ? "flex justify-end" : "flex justify-start gap-5"}>
      {!isUser && <Avatar />}

      <div
        className={
          isUser
            ? "bg-black text-white rounded-[28px] px-7 py-5 max-w-[75%] shadow-xl text-[17px] leading-8"
            : "bg-[#2b2b2b] border border-[#3a3a3a] rounded-[28px] px-8 py-7 max-w-[78%] shadow-xl"
        }
      >
        <div className="text-xs tracking-wide uppercase text-gray-400 mb-6">
          {isUser ? "USER" : "ASSISTANT"}
        </div>

        {isUser ? (
          <div className="leading-8 whitespace-pre-wrap">{msg.content}</div>
        ) : (
          <div className={markdownClass}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={{
                p: ({ children }) => (
                  <p className="mb-3 leading-8 text-gray-100">{children}</p>
                ),
                h1: ({ children }) => (
                  <h1 className="text-3xl font-bold mt-8 mb-6 text-white">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-2xl font-bold mt-10 mb-5 text-white">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-xl font-bold mt-8 mb-4 text-white">
                    {children}
                  </h3>
                ),
                ul: ({ children }) => (
                  <ul className="my-3 space-y-1 list-disc pl-6">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="my-4 space-y-2 list-decimal pl-6">
                    {children}
                  </ol>
                ),
                li: ({ children }) => (
                  <li className="leading-8 text-gray-100">{children}</li>
                ),
                hr: () => <hr className="my-6 border-gray-600" />,
              }}
            >
              {msg.content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div className="flex justify-start gap-5">
      <Avatar />

      <div className="bg-[#2b2b2b] border border-[#3a3a3a] rounded-[28px] px-7 py-6 shadow-xl">
        <div className="flex gap-2">
          {[0, 0.2, 0.4].map((delay) => (
            <div
              key={delay}
              className="w-2.5 h-2.5 rounded-full bg-gray-400 animate-bounce"
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function App() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    const currentMessage = message;
    setMessage("");
    setLoading(true);

    setMessages((prev) => [
      ...prev,
      { role: "user", content: currentMessage },
      { role: "assistant", content: "" },
    ]);

    try {
      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: currentMessage,
        }),
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("응답 스트림을 읽을 수 없습니다.");

      let aiText = "";

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        aiText += decoder.decode(value);

        setMessages((prev) => {
          const updated = [...prev];

          updated[updated.length - 1] = {
            role: "assistant",
            content: aiText,
          };

          return updated;
        });
      }
    } catch (error) {
      console.error(error);

      setMessages((prev) => {
        const updated = [...prev];

        updated[updated.length - 1] = {
          role: "assistant",
          content: "오류가 발생했습니다. 백엔드 서버를 확인해주세요.",
        };

        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#212121] text-white">
      <div className="flex-1 overflow-y-auto px-6 py-10">
        <div className="max-w-5xl mx-auto space-y-12">
          {messages.length === 0 && (
            <div className="text-center mt-32">
              <h1 className="text-5xl font-bold tracking-tight text-white">
                안녕하세요! 👋
              </h1>

              <p className="text-gray-400 mt-5 text-xl">
                무엇을 도와드릴까요?
              </p>
            </div>
          )}

          {messages.map((msg, index) => (
            <MessageBubble key={index} msg={msg} />
          ))}

          {loading && <TypingDots />}

          <div ref={bottomRef} />
        </div>
      </div>

      <div className="p-5 border-t border-[#303030] bg-[#212121]">
        <Ai01
          message={message}
          setMessage={setMessage}
          sendMessage={sendMessage}
        />
      </div>
    </div>
  );
}

export default App;