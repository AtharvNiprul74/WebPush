import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);

  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);

  return Uint8Array.from(
    [...rawData].map((char) => char.charCodeAt(0))
  );
}

function App() {
  const [subscription, setSubscription] = useState(null);
  const enableNotifications = async () => {
    try {
      const permission = await Notification.requestPermission();

      if (permission !== "granted") {
        console.log("Notification permission not granted");
        return;
      }

      // 1. Get VAPID public key from backend
      const response = await fetch(
        "http://localhost:4000/api/push/public-key"
      );

      const { publicKey } = await response.json();

      // 2. Get registered Service Worker
      const registration = await navigator.serviceWorker.ready;

      // 3. Create Push Subscription
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
      setSubscription(subscription)
      console.log("Push Subscription Created:", subscription);

    } catch (error) {
      console.error("Push subscription failed:", error);
    }

    const saveResponse = await fetch(
      "http://localhost:4000/api/push/subscribe",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(subscription),
      }
    );

    const result = await saveResponse.json();

    console.log("Backend response:", result);

  };
  const sendNotification = async () => {
    if (!subscription) {
      console.log("Please enable notifications first");
      return;
    }

    const response = await fetch(
      "http://localhost:4000/api/push/send",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ subscription }),
      }
    );

    const result = await response.json();
    console.log(result);
  };

  return (
    <div>
      <h1>Web Push Notification Test</h1>

      <button onClick={enableNotifications}>
        Enable Notifications
      </button>

      <button onClick={sendNotification}>
        Send Test Notification
      </button>
    </div>
  );
}

export default App;