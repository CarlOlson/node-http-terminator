import * as http from "node:http";
import * as net from "node:net";

export default class NodeHttpTerminator {
  private server: http.Server;
  private gracefulTerminationTimeout: number;
  private sockets: Set<net.Socket>;
  private responses: Set<http.ServerResponse>;

  constructor(server, options) {
    this.server = server;
    this.gracefulTerminationTimeout = options.gracefulTerminationTimeout;
    this.sockets = new Set();
    this.responses = new Set();

    this.server.on("connection", (socket) => {
      this.sockets.add(socket);
      socket.on("close", () => this.sockets.delete(socket));
    });

    this.server.on("request", (_req, res) => {
      this.responses.add(res);
      res.on("close", () => this.responses.delete(res));
    });
  }

  async terminate() {
    const closePromise = Promise.withResolvers();
    // this.server.close(closePromise.resolve);
    // this.server.closeIdleConnections();
    closePromise.resolve();

    console.log({
      sockets: this.sockets.size,
      responses: this.responses.size,
    });

    for (const socket of this.sockets) {
      if (socket.bytesRead === 0) {
        console.log("not read");
      }
      if (socket.bytesWritten === 0) {
        console.log("not written");
      }
      // socket.destroySoon();
    }

    for (const res of this.responses) {
      if (!res.headersSent) {
        console.log("destroy");
        // res.destroy();
      } else {
        // something
      }
    }

    setTimeout(() => {
      console.log("closeAllConnections");
      this.server.closeAllConnections();
    }, this.gracefulTerminationTimeout).unref();

    await closePromise.promise;
  }
}
