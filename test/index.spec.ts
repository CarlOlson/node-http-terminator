import NodeHttpTerminator from "../src/index.ts";
import { defer, waitFor } from "./util.ts";
import * as http from "node:http";
import * as timers from "node:timers";

const port = 8080;

afterEach(() => jest.useRealTimers());

test("should force close after gracefulTerminationTimeout", async () => {
  jest.useFakeTimers();

  const reqPromise = Promise.withResolvers();
  const server = http.createServer((req, res) => {
    res.writeHead(200);
    reqPromise.resolve(void 0);
  });

  await waitFor((fn) => server.listen(8080, fn));

  const close = jest.fn();
  server.once("close", close);

  const terminator = new NodeHttpTerminator(server, {
    gracefulTerminationTimeout: 1000,
  });

  fetch(`http://localhost:${port}`, {}).catch(() => void 0);
  await reqPromise.promise;

  expect(server.listening).toBe(true);
  const terminatePromise = terminator.terminate();
  expect(server.listening).toBe(false);
  await jest.advanceTimersByTimeAsync(1000);
  await terminatePromise;

  expect(close).toHaveBeenCalled();
});

test.only("should close idle connections immediately", async () => {
  // jest.useFakeTimers();

  const server = http.createServer((_req, res) => {
    res.writeHead(200);
    res.end();
  });

  await waitFor((fn) => server.listen(8080, fn));

  const close = jest.fn();
  server.once("close", close);

  const terminator = new NodeHttpTerminator(server, {
    gracefulTerminationTimeout: 1000,
  });

  await fetch(`http://localhost:${port}`, { keepalive: false }).catch(
    () => void 0,
  );

  await timers.promises.scheduler.wait(1000);

  await terminator.terminate();

  expect(close).toHaveBeenCalled();
});
