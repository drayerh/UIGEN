import { test, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationBadge, getToolLabel } from "../ToolInvocationBadge";
import type { ToolInvocation } from "ai";

afterEach(() => { cleanup(); });
beforeEach(() => { vi.clearAllMocks(); });

function makeCall(toolName: string, args: Record<string, string>): ToolInvocation {
  return { state: "call", toolCallId: "id", toolName, args } as ToolInvocation;
}

function makeResult(toolName: string, args: Record<string, string>, result: unknown = "ok"): ToolInvocation {
  return { state: "result", toolCallId: "id", toolName, args, result } as ToolInvocation;
}

// --- getToolLabel unit tests ---

test("str_replace_editor create pending", () => {
  expect(getToolLabel(makeCall("str_replace_editor", { command: "create", path: "/App.jsx" }))).toBe("Creating App.jsx");
});

test("str_replace_editor create done", () => {
  expect(getToolLabel(makeResult("str_replace_editor", { command: "create", path: "/App.jsx" }))).toBe("Created App.jsx");
});

test("str_replace_editor str_replace pending", () => {
  expect(getToolLabel(makeCall("str_replace_editor", { command: "str_replace", path: "/components/Card.tsx" }))).toBe("Editing Card.tsx");
});

test("str_replace_editor str_replace done", () => {
  expect(getToolLabel(makeResult("str_replace_editor", { command: "str_replace", path: "/components/Card.tsx" }))).toBe("Edited Card.tsx");
});

test("str_replace_editor insert pending", () => {
  expect(getToolLabel(makeCall("str_replace_editor", { command: "insert", path: "/utils/index.ts" }))).toBe("Editing index.ts");
});

test("str_replace_editor insert done", () => {
  expect(getToolLabel(makeResult("str_replace_editor", { command: "insert", path: "/utils/index.ts" }))).toBe("Edited index.ts");
});

test("str_replace_editor view pending", () => {
  expect(getToolLabel(makeCall("str_replace_editor", { command: "view", path: "/App.jsx" }))).toBe("Reading App.jsx");
});

test("str_replace_editor view done", () => {
  expect(getToolLabel(makeResult("str_replace_editor", { command: "view", path: "/App.jsx" }))).toBe("Read App.jsx");
});

test("str_replace_editor undo_edit falls to fallback", () => {
  expect(getToolLabel(makeCall("str_replace_editor", { command: "undo_edit", path: "/App.jsx" }))).toBe("Working...");
});

test("file_manager rename pending", () => {
  expect(getToolLabel(makeCall("file_manager", { command: "rename", path: "/Old.tsx" }))).toBe("Renaming Old.tsx");
});

test("file_manager rename done", () => {
  expect(getToolLabel(makeResult("file_manager", { command: "rename", path: "/Old.tsx" }))).toBe("Renamed Old.tsx");
});

test("file_manager delete pending", () => {
  expect(getToolLabel(makeCall("file_manager", { command: "delete", path: "/Old.tsx" }))).toBe("Deleting Old.tsx");
});

test("file_manager delete done", () => {
  expect(getToolLabel(makeResult("file_manager", { command: "delete", path: "/Old.tsx" }))).toBe("Deleted Old.tsx");
});

test("partial-call with empty args returns Working...", () => {
  const inv = { state: "partial-call", toolCallId: "id", toolName: "str_replace_editor", args: {} } as ToolInvocation;
  expect(getToolLabel(inv)).toBe("Working...");
});

test("unknown toolName pending returns Working...", () => {
  expect(getToolLabel(makeCall("unknown_tool", {}))).toBe("Working...");
});

test("unknown toolName done returns Done", () => {
  expect(getToolLabel(makeResult("unknown_tool", {}))).toBe("Done");
});

// --- Render tests ---

test("shows spinner when state is call", () => {
  const { container } = render(
    <ToolInvocationBadge toolInvocation={makeCall("str_replace_editor", { command: "create", path: "/App.jsx" })} />
  );
  expect(container.querySelector("svg")).not.toBeNull();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
  expect(screen.getByText("Creating App.jsx")).toBeDefined();
});

test("shows spinner when state is partial-call", () => {
  const inv = { state: "partial-call", toolCallId: "id", toolName: "str_replace_editor", args: {} } as ToolInvocation;
  const { container } = render(<ToolInvocationBadge toolInvocation={inv} />);
  expect(container.querySelector("svg")).not.toBeNull();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("shows green dot and label when state is result with truthy result", () => {
  const { container } = render(
    <ToolInvocationBadge toolInvocation={makeResult("str_replace_editor", { command: "create", path: "/App.jsx" })} />
  );
  expect(container.querySelector(".bg-emerald-500")).not.toBeNull();
  expect(container.querySelector("svg")).toBeNull();
  expect(screen.getByText("Created App.jsx")).toBeDefined();
});

test("shows spinner when state is result but result is null", () => {
  const inv = makeResult("str_replace_editor", { command: "create", path: "/App.jsx" }, null);
  const { container } = render(<ToolInvocationBadge toolInvocation={inv} />);
  expect(container.querySelector("svg")).not.toBeNull();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("badge container retains styling", () => {
  const { container } = render(
    <ToolInvocationBadge toolInvocation={makeCall("str_replace_editor", { command: "create", path: "/App.jsx" })} />
  );
  const badge = container.firstChild as HTMLElement;
  expect(badge.className).toContain("inline-flex");
  expect(badge.className).toContain("items-center");
  expect(badge.className).toContain("bg-neutral-50");
  expect(badge.className).toContain("rounded-lg");
  expect(badge.className).toContain("font-mono");
  expect(badge.className).toContain("border-neutral-200");
});
