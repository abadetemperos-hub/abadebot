const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("AbadeBot está funcionando! 🤖");
});

app.get("/health", (req, res) => {
  res.json({
    bot: "AbadeBot",
    channel: "Abade_BK",
    status: "online"
  });
});

app.post("/webhook/kick", (req, res) => {
  res.status(501).json({
    message: "Webhook ainda será configurado"
  });
});

app.listen(PORT, () => {
  console.log(`AbadeBot iniciado na porta ${PORT}`);
});
