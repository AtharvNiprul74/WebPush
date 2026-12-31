
import { useState } from "react";
import "./App.css";
import { api } from "./config/api";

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

      // 1. Get VAPID public key
      const response = await fetch(api.publicKey);

      if (!response.ok) {
        throw new Error("Failed to fetch VAPID public key");
      }

      const { publicKey } = await response.json();

      // 2. Get Service Worker registration
      const registration = await navigator.serviceWorker.ready;

      // 3. Reuse existing subscription or create one
      let pushSubscription =
        await registration.pushManager.getSubscription();

      if (!pushSubscription) {
        pushSubscription =
          await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey:
              urlBase64ToUint8Array(publicKey),
          });
      }

      // 4. Update React state
      setSubscription(pushSubscription);

      console.log("Push Subscription:", pushSubscription);

      // 5. Send subscription to backend
      const saveResponse = await fetch(api.subscribe, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(pushSubscription),
      });

      if (!saveResponse.ok) {
        throw new Error("Failed to save subscription");
      }

      const result = await saveResponse.json();

      console.log("Backend response:", result);

    } catch (error) {
      console.error("Push subscription failed:", error);
    }
  };

  const sendNotification = async () => {
    if (!subscription) {
      console.log("Please enable notifications first");
      return;
    }

    try {
      const response = await fetch(api.send, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ subscription }),
      });

      if (!response.ok) {
        throw new Error("Failed to send notification");
      }

      const result = await response.json();

      console.log("Notification result:", result);

    } catch (error) {
      console.error("Notification sending failed:", error);
    }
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
