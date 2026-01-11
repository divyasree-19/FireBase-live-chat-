import { generateToken, messaging } from "./Firebase/firebase";
import "./App.css";
import { useEffect } from "react";
import { onMessage } from "firebase/messaging";
import toast, { Toaster } from "react-hot-toast";
import "antd/dist/reset.css"
import Chat from "./components/Chat";
function App() {

  useEffect(() => {
    generateToken()
    
    onMessage(messaging, (payload) => {
      console.log(payload);
      if (payload.notification?.body) {
        toast(payload.notification.body);
      }
    })
  }, []);

  return (

    <>
      <Toaster position="top-right" />
       <Chat />
    </>
  );
}

export default App;
