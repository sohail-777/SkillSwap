import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Send, Paperclip, ArrowLeft, Circle } from "lucide-react";
import api from "../services/api";
import { getSocket } from "../services/socket";
import { useAuth } from "../context/AuthContext";
import { Card, Avatar, Spinner } from "../components/ui/UI";

const Chat = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [typingUser, setTypingUser] = useState(null);
  const [onlineIds, setOnlineIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  const loadContacts = async () => {
    const { data } = await api.get("/messages");
    setContacts(data.contacts);
  };

  const loadActiveUser = useCallback(async () => {
    if (!userId) return setActiveUser(null);
    const existing = contacts.find((c) => c.user._id === userId);
    if (existing) return setActiveUser(existing.user);
    const { data } = await api.get(`/users/${userId}`);
    setActiveUser(data.user);
  }, [userId, contacts]);

  const loadMessages = async () => {
    if (!userId) return;
    setLoading(true);
    const { data } = await api.get(`/messages/${userId}`);
    setMessages(data.messages);
    setLoading(false);
  };

  useEffect(() => { loadContacts(); }, []);
  useEffect(() => { loadActiveUser(); }, [loadActiveUser]);
  useEffect(() => { loadMessages(); }, [userId]);

  useEffect(() => {
    const socket = getSocket();
    socket.emit("chat:join", user._id);

    const onMessage = (msg) => {
      if (msg.sender === userId || msg.receiver === userId || msg.sender === user._id) {
        setMessages((prev) => [...prev, msg]);
      }
      loadContacts();
    };
    const onTyping = ({ senderId, isTyping }) => {
      if (senderId === userId) setTypingUser(isTyping ? senderId : null);
    };
    const onPresence = (ids) => setOnlineIds(ids);

    socket.on("chat:message", onMessage);
    socket.on("chat:typing", onTyping);
    socket.on("presence:update", onPresence);

    return () => {
      socket.off("chat:message", onMessage);
      socket.off("chat:typing", onTyping);
      socket.off("presence:update", onPresence);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !userId) return;
    const socket = getSocket();
    socket.emit("chat:message", { senderId: user._id, receiverId: userId, message: text.trim() });
    setText("");
  };

  const handleTyping = (val) => {
    setText(val);
    const socket = getSocket();
    socket.emit("chat:typing", { senderId: user._id, receiverId: userId, isTyping: true });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit("chat:typing", { senderId: user._id, receiverId: userId, isTyping: false });
    }, 1200);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display text-3xl font-bold mb-6">Chat</h1>
      <Card className="grid md:grid-cols-3 overflow-hidden h-[70vh]" hover={false}>
        <div className={`border-r border-violet-50 overflow-y-auto scrollbar-thin ${userId ? "hidden md:block" : ""}`}>
          {contacts.length === 0 && <p className="text-slate-400 text-sm p-6 text-center">No conversations yet. Message someone from their profile!</p>}
          {contacts.map((c) => (
            <button
              key={c.user._id}
              onClick={() => navigate(`/chat/${c.user._id}`)}
              className={`w-full flex items-center gap-3 p-4 hover:bg-violet-50 transition-colors text-left ${userId === c.user._id ? "bg-violet-50" : ""}`}
            >
              <div className="relative">
                <Avatar src={c.user.profileImage} name={c.user.name} size="w-11 h-11" />
                {onlineIds.includes(c.user._id) && <Circle className="w-3 h-3 fill-mint-500 text-mint-500 absolute -bottom-0.5 -right-0.5" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">{c.user.name}</p>
                <p className="text-xs text-slate-400 truncate">{c.lastMessage}</p>
              </div>
              {c.unread > 0 && <span className="w-5 h-5 rounded-full bg-magenta-500 text-white text-[10px] font-bold flex items-center justify-center">{c.unread}</span>}
            </button>
          ))}
        </div>

        <div className="md:col-span-2 flex flex-col">
          {!userId || !activeUser ? (
            <div className="flex-1 flex items-center justify-center text-slate-400">Select a conversation to start chatting</div>
          ) : (
            <>
              <div className="flex items-center gap-3 p-4 border-b border-violet-50">
                <button onClick={() => navigate("/chat")} className="md:hidden"><ArrowLeft className="w-5 h-5" /></button>
                <Avatar src={activeUser.profileImage} name={activeUser.name} size="w-9 h-9" />
                <div>
                  <p className="font-bold text-sm">{activeUser.name}</p>
                  <p className="text-xs text-slate-400">
                    {typingUser ? "typing..." : onlineIds.includes(userId) ? "online" : "offline"}
                  </p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3">
                {loading ? <div className="flex justify-center py-10"><Spinner /></div> : messages.map((m) => {
                  const mine = m.sender === user._id;
                  return (
                    <motion.div key={m._id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${mine ? "bg-swap-gradient text-white rounded-br-sm" : "bg-violet-50 text-slate-700 rounded-bl-sm"}`}>
                        {m.message}
                        {m.file && <a href={m.file} target="_blank" rel="noreferrer" className="block underline text-xs mt-1">Attachment</a>}
                      </div>
                    </motion.div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={handleSend} className="p-4 border-t border-violet-50 flex items-center gap-2">
                <button type="button" className="p-2.5 text-slate-400 hover:text-violet-600"><Paperclip className="w-5 h-5" /></button>
                <input
                  className="flex-1 px-4 py-2.5 rounded-2xl border-2 border-violet-100 focus:border-violet-400 outline-none text-sm"
                  placeholder="Type a message..."
                  value={text}
                  onChange={(e) => handleTyping(e.target.value)}
                />
                <button type="submit" className="p-2.5 bg-swap-gradient rounded-2xl text-white shadow-glow"><Send className="w-4 h-4" /></button>
              </form>
            </>
          )}
        </div>
      </Card>
    </div>
  );
};

export default Chat;
