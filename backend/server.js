require("dotenv").config();
const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.send("Navrang Medical Backend Running");
});

// Debug logs (optional – remove in production)
console.log("CHAT_ID:", process.env.TELEGRAM_CHAT_ID);
console.log("BOT TOKEN EXISTS:", !!process.env.TELEGRAM_BOT_TOKEN);

// Contact form route
app.post("/api/contact", async (req, res) => {
    try {
        const { name, phone, email, subject, message } = req.body;

        // Validation
        if (!name || !phone || !subject || !message) {
            return res.status(400).json({
                success: false,
                error: "Required fields missing"
            });
        }

        // Plain text message (NO markdown)
        const text =
            "New Enquiry - Navrang Medical\n\n" +
            "Name: " + name + "\n" +
            "Phone: " + phone + "\n" +
            "Email: " + (email || "Not provided") + "\n" +
            "Product: " + subject + "\n\n" +
            "Message:\n" +
            message;

        await axios.post(
            `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
            {
                chat_id: process.env.TELEGRAM_CHAT_ID, // keep as string
                text: text
            }
        );

        return res.status(200).json({
            success: true,
            message: "Enquiry sent successfully"
        });

    } catch (error) {
        console.error(
            "Telegram Error:",
            error.response?.data || error.message
        );

        return res.status(500).json({
            success: false,
            error: "Failed to send enquiry"
        });
    }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
