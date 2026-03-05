import cors from "cors";
import express from "express";
import {DEFAULT_PRESETS} from "@visualtimer/shared";

const app = express();
const basePort = Number(process.env.PORT ?? 4000);
const maxPortAttempts = 10;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ok: true});
});

app.get("/timer/presets", (_req, res) => {
  res.json({presets: DEFAULT_PRESETS});
});

function startServer(port: number, attempt = 0) {
  const server = app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });

  server.on("error", (error: NodeJS.ErrnoException) => {
    if (error.code === "EADDRINUSE" && attempt < maxPortAttempts) {
      const nextPort = port + 1;
      console.warn(`Port ${port} is busy, trying ${nextPort}...`);
      startServer(nextPort, attempt + 1);
      return;
    }

    throw error;
  });
}

startServer(basePort);
