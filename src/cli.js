import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { config } from "./config.js";
import { startServer } from "./server.js";

const choices = new Map([
  ["1", "monitor"],
  ["2", "led"],
  ["monitor", "monitor"],
  ["led", "led"]
]);

async function chooseMode() {
  if (process.argv.includes("--monitor")) return "monitor";
  if (process.argv.includes("--led")) return "led";

  const rl = readline.createInterface({ input, output });
  console.log("Choose display mode:");
  console.log("1) monitor");
  console.log("2) led");
  const answer = (await rl.question("> ")).trim().toLowerCase();
  rl.close();

  return choices.get(answer) || "monitor";
}

function getPort() {
  const portFlag = process.argv.find((arg) => arg.startsWith("--port="));
  if (!portFlag) return config.port;
  const port = Number(portFlag.slice("--port=".length));
  return Number.isFinite(port) && port > 0 ? port : config.port;
}

const mode = await chooseMode();
const port = getPort();
startServer(port);

const url = `http://127.0.0.1:${port}/${mode}`;
console.log(`Selected mode: ${mode}`);
console.log(`Open: ${url}`);
