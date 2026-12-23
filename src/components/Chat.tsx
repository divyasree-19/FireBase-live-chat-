import { Avatar, Button, Divider, Input, Modal, Select, Tooltip } from "antd";
import { useEffect, useRef, useState } from "react";
import { ref, push, onValue } from "firebase/database";
import toast from "react-hot-toast";
import { rtdb } from "../Firebase/firebase";
import "./Chat.css";

interface ChatMessage {
     id: string;
     text: string;
     createdAt?: number;
     senderId?: string;
     senderName?: string;
}

interface ChatUser {
     id: string;
     name: string;
}

const PROFILES_KEY = "chatProfiles";
const ACTIVE_KEY = "chatActiveUser";
const OLD_USER_KEY = "chatUser"; // single-user format from the previous version
const MESSAGES_PATH = "chats/global/messages";
const AVATAR_COLORS = ["#f56a00", "#7265e6", "#00a2ae", "#e8590c", "#2f9e44", "#c2255c", "#1971c2"];

// Messages sent before names existed have no senderId: they belong to Anonymous.
const ANONYMOUS: ChatUser = { id: "anonymous", name: "Anonymous" };

function loadProfiles(): ChatUser[] {
     try {
          const raw = localStorage.getItem(PROFILES_KEY);
          if (raw) return JSON.parse(raw) as ChatUser[];
          const old = localStorage.getItem(OLD_USER_KEY);
          const list = old ? [JSON.parse(old) as ChatUser, ANONYMOUS] : [ANONYMOUS];
          localStorage.setItem(PROFILES_KEY, JSON.stringify(list));
          if (old) localStorage.setItem(ACTIVE_KEY, list[0].id);
          return list;
     } catch {
          return [ANONYMOUS];
     }
}

function senderIdOf(msg: ChatMessage) {
     return msg.senderId ?? ANONYMOUS.id;
}

function colorFor(name: string) {
     let hash = 0;
     for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
     return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function formatTime(ts?: number) {
     if (!ts) return "";
     return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function UserAvatar({ name, size }: { name: string; size: number }) {
     return (
          <Avatar size={size} style={{ backgroundColor: colorFor(name), flexShrink: 0 }}>
               {name[0]?.toUpperCase()}
          </Avatar>
     );
}

type ModalMode = "add" | "rename" | null;

export default function Chat() {
     const [messages, setMessages] = useState<ChatMessage[]>([]);
     const [text, setText] = useState("");
     const [profiles, setProfiles] = useState<ChatUser[]>(loadProfiles);
     const [activeId, setActiveId] = useState<string>(
          () => localStorage.getItem(ACTIVE_KEY) ?? profiles[0].id
     );
     const [modalMode, setModalMode] = useState<ModalMode>(null);
     const [nameInput, setNameInput] = useState("");
     const bottomRef = useRef<HTMLDivElement>(null);
     const inputRef = useRef<HTMLInputElement>(null);

     const user = profiles.find((p) => p.id === activeId) ?? profiles[0];

     useEffect(() => {
          localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
     }, [profiles]);

     useEffect(() => {
          localStorage.setItem(ACTIVE_KEY, activeId);
     }, [activeId]);

     // Live listener
     useEffect(() => {
          const chatRef = ref(rtdb, MESSAGES_PATH);
          const unsubscribe = onValue(
               chatRef,
               (snapshot) => {
                    const data = (snapshot.val() ?? {}) as Record<string, Omit<ChatMessage, "id">>;
                    const list = Object.entries(data)
                         .map(([id, m]) => ({ id, ...m }))
                         .sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
                    setMessages(list);
               },
               (error) => {
                    console.error("❌ Read failed:", error);
                    toast.error(`Can't load messages: ${error.message}`);
               }
          );
          return () => unsubscribe();
     }, []);

     // Scroll to the newest message
     useEffect(() => {
          bottomRef.current?.scrollIntoView({ behavior: "smooth" });
     }, [messages, activeId]);

     const openModal = (mode: Exclude<ModalMode, null>) => {
          setNameInput(mode === "rename" ? user.name : "");
          setModalMode(mode);
     };

     const saveName = () => {
          const name = nameInput.trim();
          if (!name) return;
          if (modalMode === "rename") {
               setProfiles((list) => list.map((p) => (p.id === user.id ? { ...p, name } : p)));
          } else {
               const next: ChatUser = { id: crypto.randomUUID(), name };
               setProfiles((list) => [...list, next]);
               setActiveId(next.id);
          }
          setModalMode(null);
          setTimeout(() => inputRef.current?.focus(), 0);
     };

     const switchTo = (id: string) => {
          setActiveId(id);
          setTimeout(() => inputRef.current?.focus(), 0);
     };

     const sendMessage = async () => {
          const value = text.trim();
          if (!value) return;
          setText("");
          try {
               await push(ref(rtdb, MESSAGES_PATH), {
                    text: value,
                    createdAt: Date.now(),
                    senderId: user.id,
                    senderName: user.name,
               });
          } catch (error) {
               console.error("❌ Send failed:", error);
               toast.error(`Message not sent: ${(error as Error).message}`);
               setText(value);
          }
     };

     return (
          <div className="chat-page">
               <div className="chat-window">
                    <header className="chat-header">
                         <div className="chat-header-info">
                              <Avatar size={40}>#</Avatar>
                              <div>
                                   <div className="chat-title">Global Chat</div>
                                   <div className="chat-subtitle">
                                        <span className="online-dot" /> Live
                                   </div>
                              </div>
                         </div>
                         <Tooltip title="Rename this person">
                              <button className="chat-me" onClick={() => openModal("rename")}>
                                   <UserAvatar name={user.name} size={28} />
                                   <span>{user.name}</span>
                              </button>
                         </Tooltip>
                    </header>

                    <main className="chat-messages">
                         {messages.length === 0 && (
                              <div className="chat-empty">No messages yet. Say hi 👋</div>
                         )}

                         {messages.map((msg, i) => {
                              const sender = senderIdOf(msg);
                              const mine = sender === user.id;
                              const name =
                                   profiles.find((p) => p.id === sender)?.name ??
                                   msg.senderName ??
                                   ANONYMOUS.name;
                              const prev = messages[i - 1];
                              const firstInGroup = !prev || senderIdOf(prev) !== sender;

                              return (
                                   <div
                                        key={msg.id}
                                        className={`msg-row ${mine ? "mine" : "theirs"} ${firstInGroup ? "group-start" : ""}`}
                                   >
                                        {!mine && (
                                             <div className="msg-avatar">
                                                  {firstInGroup && <UserAvatar name={name} size={32} />}
                                             </div>
                                        )}
                                        <div className="msg-content">
                                             {!mine && firstInGroup && <div className="msg-name">{name}</div>}
                                             <div className="msg-bubble">
                                                  <span className="msg-text">{msg.text}</span>
                                                  <span className="msg-time">{formatTime(msg.createdAt)}</span>
                                             </div>
                                        </div>
                                   </div>
                              );
                         })}
                         <div ref={bottomRef} />
                    </main>

                    <footer className="chat-input">
                         <Tooltip title="Send as">
                              <Select
                                   className="send-as"
                                   size="large"
                                   value={user.id}
                                   onChange={switchTo}
                                   popupMatchSelectWidth={false}
                                   options={profiles.map((p) => ({
                                        value: p.id,
                                        label: (
                                             <span className="send-as-option">
                                                  <UserAvatar name={p.name} size={22} />
                                                  <span>{p.name}</span>
                                             </span>
                                        ),
                                   }))}
                                   popupRender={(menu) => (
                                        <>
                                             {menu}
                                             <Divider style={{ margin: "4px 0" }} />
                                             <Button type="text" block onClick={() => openModal("add")}>
                                                  + Add person
                                             </Button>
                                        </>
                                   )}
                              />
                         </Tooltip>
                         <Input
                              ref={(el) => {
                                   inputRef.current = el?.input ?? null;
                              }}
                              size="large"
                              value={text}
                              onChange={(e) => setText(e.target.value)}
                              placeholder={`Message as ${user.name}...`}
                              onPressEnter={sendMessage}
                         />
                         <Button type="primary" size="large" onClick={sendMessage} disabled={!text.trim()}>
                              Send
                         </Button>
                    </footer>
               </div>

               <Modal
                    title={modalMode === "rename" ? "Rename this person" : "Add a person"}
                    open={modalMode !== null}
                    onOk={saveName}
                    okText={modalMode === "rename" ? "Save" : "Add"}
                    okButtonProps={{ disabled: !nameInput.trim() }}
                    onCancel={() => setModalMode(null)}
                    destroyOnHidden
               >
                    <Input
                         autoFocus
                         size="large"
                         placeholder="e.g. Alex"
                         value={nameInput}
                         maxLength={24}
                         onChange={(e) => setNameInput(e.target.value)}
                         onPressEnter={saveName}
                    />
               </Modal>
          </div>
     );
}
