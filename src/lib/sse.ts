export interface SseMessage {
  /** The `event:` name; "message" when the server sent none. */
  event: string;
  /** The `data:` lines joined with a newline. */
  data: string;
}

/**
 * Reads a server-sent-events body one message at a time (README §4, D4:
 * streaming doesn't go through RTK Query). Handles messages split across
 * network chunks, `\r\n` line ends and comment lines, and stops when the body
 * ends. Cancelling the iteration releases the reader.
 */
export async function* readSse(body: ReadableStream<Uint8Array>): AsyncGenerator<SseMessage> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  // A `\r` at the end of a chunk may be the first half of a `\r\n` that finishes in the
  // next chunk, so it waits in `held` until we know. Normalising each chunk on its own
  // would turn that pair into two line breaks and cut the message in half.
  let held = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      let text = held + decoder.decode(value, { stream: !done });
      held = "";
      if (!done && text.endsWith("\r")) {
        held = "\r";
        text = text.slice(0, -1);
      }
      buffer += text.replace(/\r\n?/g, "\n");
      let end: number;
      while ((end = buffer.indexOf("\n\n")) !== -1) {
        const message = parseMessage(buffer.slice(0, end));
        buffer = buffer.slice(end + 2);
        if (message) yield message;
      }
      if (done) break;
    }
    const last = parseMessage(buffer);
    if (last) yield last;
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}

function parseMessage(block: string): SseMessage | null {
  let event = "message";
  const data: string[] = [];
  for (const line of block.split("\n")) {
    if (!line || line.startsWith(":")) continue;
    const colon = line.indexOf(":");
    const field = colon === -1 ? line : line.slice(0, colon);
    const value = colon === -1 ? "" : line.slice(colon + 1).replace(/^ /, "");
    if (field === "event") event = value;
    else if (field === "data") data.push(value);
  }
  return data.length ? { event, data: data.join("\n") } : null;
}
