import { ToolInvocation } from "ai";
import { Loader2 } from "lucide-react";

export function getToolLabel(toolInvocation: ToolInvocation): string {
  const { toolName, args, state } = toolInvocation;
  const isDone = state === "result";
  const filename = (args as Record<string, string>)?.path?.split("/").pop() ?? "";
  const command = (args as Record<string, string>)?.command;

  if (toolName === "str_replace_editor") {
    if (command === "create") return isDone ? `Created ${filename}` : `Creating ${filename}`;
    if (command === "str_replace" || command === "insert") return isDone ? `Edited ${filename}` : `Editing ${filename}`;
    if (command === "view") return isDone ? `Read ${filename}` : `Reading ${filename}`;
  }

  if (toolName === "file_manager") {
    if (command === "rename") return isDone ? `Renamed ${filename}` : `Renaming ${filename}`;
    if (command === "delete") return isDone ? `Deleted ${filename}` : `Deleting ${filename}`;
  }

  return isDone ? "Done" : "Working...";
}

export function ToolInvocationBadge({ toolInvocation }: { toolInvocation: ToolInvocation }) {
  const label = getToolLabel(toolInvocation);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {toolInvocation.state === "result" && toolInvocation.result ? (
        <>
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-neutral-700">{label}</span>
        </>
      ) : (
        <>
          <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
          <span className="text-neutral-700">{label}</span>
        </>
      )}
    </div>
  );
}
