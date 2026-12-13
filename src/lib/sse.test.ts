import { describe, expect, it } from "vitest";
import { readSse } from "./sse";

function body(...chunks: string[]) {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
}

async function collect(stream: ReadableStream<Uint8Array>) {
  const out = [];
  for await (const message of readSse(stream)) out.push(message);
  return out;
}

describe("readSse", () => {
  it("keeps one message together when a \\r\\n pair is split across chunks", async () => {
    const messages = await collect(
      body("event: delta\r", "\ndata: a\r", "\n\r", "\nevent: done\r\ndata: b\r\n\r\n"),
    );
    expect(messages).toEqual([
      { event: "delta", data: "a" },
      { event: "done", data: "b" },
    ]);
  });

  it("reads named events with their data", async () => {
    const messages = await collect(
      body('event: delta\ndata: {"text":"Hi"}\n\n', 'event: done\ndata: {"data":1}\n\n'),
    );
    expect(messages).toEqual([
      { event: "delta", data: '{"text":"Hi"}' },
      { event: "done", data: '{"data":1}' },
    ]);
  });

  it("joins a message split across network chunks, even mid-line", async () => {
    const messages = await collect(
      body("event: del", 'ta\ndata: {"te', 'xt":"ab"}\n', "\nevent: done\ndata: 1\n\n"),
    );
    expect(messages.map((m) => m.event)).toEqual(["delta", "done"]);
    expect(messages[0].data).toBe('{"text":"ab"}');
  });

  it("handles CRLF line ends, comments and multi-line data", async () => {
    const messages = await collect(
      body(": keep-alive\r\n\r\nevent: delta\r\ndata: a\r\ndata: b\r\n\r\n"),
    );
    expect(messages).toEqual([{ event: "delta", data: "a\nb" }]);
  });

  it("defaults the event name and ignores a message with no data", async () => {
    const messages = await collect(body("data: plain\n\nevent: empty\n\n"));
    expect(messages).toEqual([{ event: "message", data: "plain" }]);
  });

  it("delivers a final message that has no closing blank line", async () => {
    expect(await collect(body("event: done\ndata: end"))).toEqual([{ event: "done", data: "end" }]);
  });
});
