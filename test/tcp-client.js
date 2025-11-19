const net = require("net");

const HOST = "127.0.0.1"; // NÃO use 0.0.0.0 no cliente
const PORT = 3005;

function sendRequest(userId) {
  const client = new net.Socket();

  const payload = {
    pattern: "get_user",
    data: { id: userId },
  };

  const json = JSON.stringify(payload);

  const header = Buffer.alloc(4);
  header.writeUInt32BE(Buffer.byteLength(json), 0);

  const message = Buffer.concat([header, Buffer.from(json)]);

  client.connect(PORT, HOST, () => {
    console.log("✔ Conectado ao TCP Nest");
    client.write(message);
  });

  let buffer = Buffer.alloc(0);
  let expectedLength = null;

  client.on("data", (data) => {
    buffer = Buffer.concat([buffer, data]);

    while (true) {
      if (expectedLength === null) {
        if (buffer.length < 4) return;
        expectedLength = buffer.readUInt32BE(0);
        buffer = buffer.slice(4);
      }

      if (buffer.length >= expectedLength) {
        const body = buffer.slice(0, expectedLength).toString();
        buffer = buffer.slice(expectedLength);
        expectedLength = null;

        console.log("📥 Resposta do servidor:", JSON.parse(body));
      } else {
        return;
      }
    }
  });
}

sendRequest(123);
