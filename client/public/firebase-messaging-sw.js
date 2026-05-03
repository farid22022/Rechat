importScripts("https://www.gstatic.com/firebasejs/11.1.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/11.1.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyDVn3oGEM-9gKtUXn9BmuPWbaw3pUZQcKU",
  authDomain: "rchat-5eb33.firebaseapp.com",
  projectId: "rchat-5eb33",
  storageBucket: "rchat-5eb33.firebasestorage.app",
  messagingSenderId: "1082222107078",
  appId: "1:1082222107078:web:d5292838b1e1c534647ac7",
  measurementId: "G-ZJ6PXZSMQE"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || "Pulse Chat";
  const options = {
    body: payload.notification?.body || "New message",
    tag: payload.data?.conversationId || "pulse-chat-message",
    data: {
      url: "/chat"
    }
  };

  self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data?.url || "/chat"));
});
