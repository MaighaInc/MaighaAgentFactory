import { createServer, type AddressInfo } from "node:net";

const reservedPorts = new Set<number>();
let reservationChain = Promise.resolve();

function canBind(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = createServer();
    server.once("error", () => {
      resolve(false);
    });
    server.listen(port, "127.0.0.1", () => {
      server.close(() => resolve(true));
    });
  });
}

function allocateEphemeralPort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address() as AddressInfo;
      const port = address.port;
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(port);
      });
    });
  });
}

async function reserveGeneratedAppPort(preferredPort: number): Promise<number> {
  let release!: () => void;
  const previous = reservationChain;
  reservationChain = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous;

  try {
    if (!reservedPorts.has(preferredPort) && (await canBind(preferredPort))) {
      reservedPorts.add(preferredPort);
      return preferredPort;
    }

    for (let attempt = 0; attempt < 20; attempt += 1) {
      const port = await allocateEphemeralPort();
      if (!reservedPorts.has(port) && (await canBind(port))) {
        reservedPorts.add(port);
        return port;
      }
    }

    throw new Error("No generated application port is available.");
  } finally {
    release();
  }
}

export async function withGeneratedAppPort<T>(
  preferredPort: number,
  action: (port: number) => Promise<T>,
): Promise<T> {
  const port = await reserveGeneratedAppPort(preferredPort);
  try {
    return await action(port);
  } finally {
    reservedPorts.delete(port);
  }
}
