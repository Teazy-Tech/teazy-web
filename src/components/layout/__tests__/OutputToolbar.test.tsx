import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OutputToolbar } from "../OutputToolbar";

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

function deferred() {
  let resolve!: () => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

beforeEach(() => {
  toast.success.mockReset();
  toast.error.mockReset();
});

describe("OutputToolbar", () => {
  it("shows only the actions the page provides, inside a labelled group", () => {
    render(<OutputToolbar label="Lesson actions" getText={() => "x"} onPrint={null} />);
    const group = screen.getByRole("group", { name: "Lesson actions" });
    expect(
      within(group)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual(["Copy"]);
  });

  it("copies the output's text and confirms it", async () => {
    const user = userEvent.setup();
    render(<OutputToolbar label="Lesson actions" getText={() => "Lesson: Photosynthesis"} />);
    await user.click(screen.getByRole("button", { name: "Copy" }));
    await expect(navigator.clipboard.readText()).resolves.toBe("Lesson: Photosynthesis");
    expect(toast.success).toHaveBeenCalledWith("Copied to the clipboard.");
  });

  it("tells the teacher how to copy by hand when the clipboard is blocked", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(new Error("NotAllowedError"));
    render(<OutputToolbar label="Lesson actions" getText={() => "x"} />);
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(toast.error).toHaveBeenCalledWith("Couldn't copy. Select the text and copy it instead.");
  });

  it("toggles editing and reports it as a pressed button", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [editing, setEditing] = useState(false);
      return <OutputToolbar label="Lesson actions" editing={editing} onEditChange={setEditing} />;
    }
    render(<Harness />);
    const edit = screen.getByRole("button", { name: "Edit" });
    expect(edit).toHaveAttribute("aria-pressed", "false");
    await user.click(edit);
    expect(screen.getByRole("button", { name: "Done editing" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("blocks a second download while one is being prepared", async () => {
    const user = userEvent.setup();
    const pdf = deferred();
    const onDownloadPdf = vi.fn(() => pdf.promise);
    const onDownloadWord = vi.fn(async () => {});
    render(
      <OutputToolbar
        label="Lesson actions"
        onDownloadPdf={onDownloadPdf}
        onDownloadWord={onDownloadWord}
      />,
    );

    await user.click(screen.getByRole("button", { name: "PDF" }));
    const preparing = screen.getByRole("button", { name: "Preparing PDF…" });
    expect(preparing).toBeDisabled();
    expect(preparing).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Word" })).toBeDisabled();

    pdf.resolve();
    expect(await screen.findByRole("button", { name: "PDF" })).toBeEnabled();
    expect(onDownloadPdf).toHaveBeenCalledTimes(1);
    expect(onDownloadWord).not.toHaveBeenCalled();
  });

  it("shows a plain message, not the raw error, when a download fails", async () => {
    const user = userEvent.setup();
    const onDownloadWord = vi.fn(async () => {
      throw new Error("docx: Packer failed at offset 42");
    });
    render(<OutputToolbar label="Quiz actions" onDownloadWord={onDownloadWord} />);
    await user.click(screen.getByRole("button", { name: "Word" }));
    expect(toast.error).toHaveBeenCalledWith("Couldn't create the Word file. Please try again.");
    expect(await screen.findByRole("button", { name: "Word" })).toBeEnabled();
  });

  it("prints with the browser dialog by default", async () => {
    const user = userEvent.setup();
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    render(<OutputToolbar label="Quiz actions" />);
    await user.click(screen.getByRole("button", { name: "Print" }));
    expect(print).toHaveBeenCalledTimes(1);
  });

  it("announces the save status and offers a retry when saving failed", async () => {
    const user = userEvent.setup();
    const onRetrySave = vi.fn();
    const { rerender } = render(
      <OutputToolbar label="Lesson actions" onPrint={null} saveStatus="saving" />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Saving…");

    rerender(<OutputToolbar label="Lesson actions" onPrint={null} saveStatus="saved" />);
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
    expect(screen.queryByRole("button")).toBeNull();

    rerender(
      <OutputToolbar
        label="Lesson actions"
        onPrint={null}
        saveStatus="error"
        onRetrySave={onRetrySave}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Not saved");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetrySave).toHaveBeenCalledTimes(1);
  });
});
