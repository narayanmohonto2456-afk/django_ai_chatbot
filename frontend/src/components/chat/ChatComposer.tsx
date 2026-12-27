"use client";

import {
  ArrowUp,
  Loader2,
} from "lucide-react";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";


type ChatComposerProps = {
  onSendMessage: (message: string) => void;
  isSending?: boolean;
};


export function ChatComposer({
  onSendMessage,
  isSending = false,
}: ChatComposerProps) {
  const [message, setMessage] = useState("");

  const textareaRef =
    useRef<HTMLTextAreaElement>(null);


  // Automatically grow the textarea,
  // but keep it within a reasonable height.
  useEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "auto";

    textarea.style.height =
      `${Math.min(textarea.scrollHeight, 160)}px`;
  }, [message]);


  function submitMessage() {
    const cleaned = message.trim();

    if (!cleaned || isSending) return;

    onSendMessage(cleaned);
    setMessage("");
  }


  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    submitMessage();
  }


  function handleKeyDown(
    event: KeyboardEvent<HTMLTextAreaElement>
  ) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      submitMessage();
    }
  }


  return (
    <div className="w-full shrink-0 border-t border-border/50 bg-background px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:px-6 md:pt-4 md:pb-5">

      <div className="mx-auto w-full max-w-3xl">

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border bg-background p-2 shadow-sm"
        >

          <label
            htmlFor="chat-message"
            className="sr-only"
          >
            Message your local AI
          </label>

          <Textarea
            ref={textareaRef}
            id="chat-message"
            value={message}
            onChange={(event) =>
              setMessage(event.target.value)
            }
            onKeyDown={handleKeyDown}
            placeholder="Message your local AI..."
            rows={1}
            className="min-h-12 max-h-40 w-full min-w-0 resize-none overflow-y-auto border-0 bg-transparent px-3 py-2 text-base leading-6 shadow-none focus-visible:ring-0"
          />


          <div className="flex items-center justify-between gap-2 px-1 pb-1">

            <span className="min-w-0 text-xs text-muted-foreground">
              {isSending
                ? "Generating response..."
                : "Local AI"}
            </span>


            <Button
              type="submit"
              size="icon"
              disabled={
                !message.trim() ||
                isSending
              }
              className="h-9 w-9 shrink-0 rounded-full"
              aria-label={
                isSending
                  ? "Generating response"
                  : "Send message"
              }
            >
              {isSending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowUp className="h-4 w-4" />
              )}
            </Button>

          </div>

        </form>


        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          AI can make mistakes. Check important information.
        </p>

      </div>

    </div>
  );
}