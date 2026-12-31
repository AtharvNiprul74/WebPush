import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const webpush = require("web-push");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Configure Web Push
webpush.setVapidDetails(
    "mailto:admin@company.com",
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
);
let savedSubscription = null;
// Test endpoint
app.get("/", (req, res) => {
    res.send("Web Push Backend Running!");
});

// Expose public VAPID key
app.get("/api/push/public-key", (req, res) => {
    res.json({
        publicKey: process.env.VAPID_PUBLIC_KEY
    });
});

app.post("/api/push/subscribe", (req, res) => {
    savedSubscription = req.body;

    console.log("Mobile subscription saved!");

    res.status(201).json({
        message: "Subscription saved successfully",
    });
});

app.post("/api/push/send", async (req, res) => {
    if (!savedSubscription) {
        return res.status(404).json({
            message: "No device subscription found",
        });
    }

    const payload = JSON.stringify({
        title: "Hello from Laptop 💻",
        body: "Your Android phone just received a Web Push notification! 🚀",
    });

    try {
        await webpush.sendNotification(savedSubscription, payload);

        res.json({
            message: "Notification sent successfully!",
        });
    } catch (error) {
        console.error("Push error:", error);

        res.status(500).json({
            message: "Failed to send notification",
        });
    }
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
