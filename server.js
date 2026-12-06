
const express = require("express");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

// Verifica a assinatura oficial da KICK
async function verificarKick(req) {
  try {
    const messageId = req.get("Kick-Event-Message-Id");
    const timestamp = req.get("Kick-Event-Message-Timestamp");
    const signature = req.get("Kick-Event-Signature");

    if (!messageId || !timestamp || !signature) return false;

    const resposta = await fetch(
      "https://api.kick.com/public/v1/public-key"
    );

    if (!resposta.ok) return false;

    const chave = await resposta.text();

    const conteudo =
      `${messageId}.${timestamp}.${req.body.toString("utf8")}`;

    return crypto.verify(
      "RSA-SHA256",
      Buffer.from(conteudo),
      chave,
      Buffer.from(signature, "base64")
    );
  } catch (erro) {
    console.error("Erro na verificação:", erro.message);
    return false;
  }
}

// Página inicial
app.get("/", (req, res) => {
  res.send("AbadeBot está funcionando! 🤖");
});

// Verificação de saúde
app.get("/health", (req, res) => {
  res.json({
    bot: "AbadeBot",
    channel: "Abade_BK",
    status: "online"
  });
});

// Receber eventos da KICK
app.post(
  "/webhook/kick",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const valido = await verificarKick(req);

    if (!valido) {
      return res.status(401).json({
        error: "Assinatura inválida"
      });
    }

    try {
      const evento = req.get("Kick-Event-Type");
      const dados = JSON.parse(req.body.toString("utf8"));

      console.log("Evento KICK:", evento);

      if (evento === "chat.message.sent") {
        console.log(
          "Mensagem:",
          dados.sender?.username,
          ":",
          dados.content
        );
      }

      return res.status(200).json({ received: true });
    } catch (erro) {
      console.error("Erro no evento:", erro.message);
      return res.status(400).json({ error: "Evento inválido" });
    }
  }
);

app.listen(PORT, () => {
  console.log(`AbadeBot iniciado na porta ${PORT}`);
});
