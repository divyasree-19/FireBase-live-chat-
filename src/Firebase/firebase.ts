// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getMessaging, getToken } from "firebase/messaging";
// import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";
const firebaseConfig = {
    apiKey: "AIzaSyCZ_ypyCN0-g8jsrCfu5dBtBklaH4aLRiQ",
    authDomain: "pushnotifications-23dd7.firebaseapp.com",
    projectId: "pushnotifications-23dd7",
    storageBucket: "pushnotifications-23dd7.firebasestorage.app",
    messagingSenderId: "932981069376",
    appId: "1:932981069376:web:4fd995f8dd5e9ab20b31a5",
    measurementId: "G-0CF4B1FPRQ",

    databaseURL:"https://pushnotifications-23dd7-default-rtdb.asia-southeast1.firebasedatabase.app",
};
console.log("🔥 Initializing Firebase app");

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const messaging = getMessaging(app);
console.log("✅ Messaging initialized");

// export const db = getFirestore(app);

export const rtdb = getDatabase(app);
console.log("✅ Firestore initialized");

getToken(messaging, { vapidKey: "BPlhfUxtfm_FLzkryTg8Vkw-K0M1y1OIyuD6wx4VyBYW78otPwo4tjrlQq4neYdmm4Mp4i0KcHsxofC53y0Eefs" });

export const generateToken = async () => {
    console.log("🔔 Requesting notification permission");

    const permission = await Notification.requestPermission();
    console.log("🔐 Permission:", permission);

    if (permission === "granted") {
        const token = await getToken(messaging, {
            vapidKey: "BPlhfUxtfm_FLzkryTg8Vkw-K0M1y1OIyuD6wx4VyBYW78otPwo4tjrlQq4neYdmm4Mp4i0KcHsxofC53y0Eefs"
        })
        console.log(token)
    }
}