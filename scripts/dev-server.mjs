import http from "node:http";
import { createServer } from "vite";

const HOST = "127.0.0.1";
const PORT = 5173;
const URL = `http://${HOST}:${PORT}/`;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function request(url) {
  return new Promise((resolve) => {
    const req = http.get(url, { timeout: 1500 }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => {
        body += chunk;
      });
      res.on("end", () => {
        resolve({
          ok: res.statusCode >= 200 && res.statusCode < 400,
          statusCode: res.statusCode,
          body,
        });
      });
    });

    req.on("timeout", () => {
      req.destroy(new Error("timeout"));
    });

    req.on("error", (error) => {
      resolve({
        ok: false,
        statusCode: 0,
        body: "",
        error,
      });
    });
  });
}

async function waitUntilReachable() {
  const attempts = 20;

  for (let index = 0; index < attempts; index += 1) {
    const result = await request(URL);

    if (result.ok) {
      return result;
    }

    await sleep(250);
  }

  throw new Error(`MindDrill did not become reachable at ${URL}`);
}

const existingServer = await request(URL);

if (existingServer.ok) {
  console.log(`MindDrill is already running at ${URL} (${existingServer.statusCode})`);
  console.log("Refresh the browser tab if it still shows an old connection error.");
  process.exit(0);
}

let server;

try {
  server = await createServer({
    appType: "spa",
    server: {
      host: HOST,
      port: PORT,
      strictPort: true,
    },
  });

  await server.listen();
  server.printUrls();

  const ready = await waitUntilReachable();
  console.log(`MindDrill ready at ${URL} (${ready.statusCode})`);
  console.log("If the browser shows ERR_CONNECTION_REFUSED, reload the tab or open the URL again.");
} catch (error) {
  console.error("Could not start MindDrill dev server.");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

async function closeServer() {
  if (server) {
    await server.close();
  }
  process.exit(0);
}

process.on("SIGINT", closeServer);
process.on("SIGTERM", closeServer);
