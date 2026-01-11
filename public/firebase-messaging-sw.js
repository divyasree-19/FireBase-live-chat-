/* eslint-disable no-undef */
importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyCZ_ypyCN0-g8jsrCfu5dBtBklaH4aLRiQ",
  authDomain: "pushnotifications-23dd7.firebaseapp.com",
  projectId: "pushnotifications-23dd7",
  storageBucket: "pushnotifications-23dd7.firebasestorage.app",
  messagingSenderId: "932981069376",
  appId: "1:932981069376:web:4fd995f8dd5e9ab20b31a5",
  measurementId: "G-0CF4B1FPRQ"
  
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  console.log("Background message received:", payload);

  const notificationTitle = payload.notification?.title || "New Notification";
  const notificationOptions = {
    body: payload.notification?.body,
    icon: payload.notification?.image,
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
