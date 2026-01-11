import { Button, Input, Layout, List, Typography } from "antd";
import { Content, Footer, Header } from "antd/es/layout/layout";
import { useEffect, useState } from "react";
// import { addDoc, collection, serverTimestamp, onSnapshot } from "firebase/firestore";
// import { db } from "../Firebase/firebase";
import { ref, push, onValue } from "firebase/database";
import { rtdb } from "../Firebase/firebase";

const { Text } = Typography;

interface ChatMessage {
     text: string;
}

export default function Chat() {
     const [messages, setMessages] = useState<ChatMessage[]>([]);
     const [text, setText] = useState("");

     // 🔴 LIVE LISTENER WITH DEBUG LOGS
     useEffect(() => {
          console.log("🔥 Chat listener started");

          const chatRef = ref(rtdb, "chats/global/messages");

          const unsubscribe = onValue(chatRef, (snapshot) => {
               const data = snapshot.val();
               console.log("📥 Snapshot:", data);

               if (data) {
                    setMessages(Object.values(data) as ChatMessage[]);

               } else {
                    setMessages([]);
               }
          });

          return () => {
               console.log("🧹 Listener stopped");
               unsubscribe();
          };
     }, []);


     // 🟢 SEND MESSAGE WITH DEBUG LOGS
     const sendMessage = async () => {
          if (!text.trim()) return;

          console.log("➡️ Sending:", text);

          await push(ref(rtdb, "chats/global/messages"), {
               text,
               createdAt: Date.now()
          });

          setText("");
     };


     return (
          <Layout style={{ height: "100vh" }}>
               <Header style={{ color: "white", fontSize: 18 }}>
                    Global Chat
               </Header>

               <Content style={{ padding: 16, overflowY: "auto" }}>
                    <List
                         dataSource={messages}
                         renderItem={(msg, index) => (
                              <List.Item key={index}>
                                   <Text>{msg.text}</Text>
                              </List.Item>
                         )}
                    />
               </Content>

               <Footer style={{ display: "flex", gap: 8 }}>
                    <Input
                         value={text}
                         onChange={(e) => setText(e.target.value)}
                         placeholder="Type a message..."
                         onPressEnter={sendMessage}
                    />
                    <Button type="primary" onClick={sendMessage}>
                         Send
                    </Button>
               </Footer>
          </Layout>
     );
}



// const sendMessage = () => {
//      if (!text.trim()) return;
//      setMessages([...messages, text]);
//      setText("");
// };
