import http from "node:http";

const HOST = "127.0.0.1";
const PORT = 5173;
const URL = `http://${HOST}:${PORT}/`;

function request(url) {
  return new Promise((resolve) => {
    const req = http.get(url, { timeout: 2500 }, (res) => {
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

const result = await request(URL);

if (!result.ok) {
  console.error(`MindDrill dev server is not reachable at ${URL}`);
  if (result.error) {
    console.error(result.error.message);
  }
  process.exit(1);
}

if (!result.body.includes("MindDrill")) {
  console.warn(`Dev server answered at ${URL}, but the page title was not detected.`);
} else {
  console.log(`MindDrill is reachable at ${URL} (${result.statusCode})`);
}
