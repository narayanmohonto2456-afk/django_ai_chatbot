"use client";

import {
  Bot,
  Copy,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { MarkdownMessage } from "./MarkdownMessage";

import type { Message } from "@/types/chat";


type MessageListProps = {
  messages: Message[];
};


export function MessageList({
  messages,
}: MessageListProps) {
  if (messages.length === 0) {
    return (
      <div className="flex h-full items-center justify-center px-4">
        <div className="max-w-xl text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border bg-muted/40">
            <Bot className="h-7 w-7" />
          </div>

          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
            How can I help you today?
          </h2>

          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Your private local AI assistant powered by
            Next.js, Django and Ollama.
          </p>
        </div>
      </div>
    );
  }


  return (
    <div className="mx-auto w-full max-w-3xl min-w-0 px-3 py-4 md:px-6 md:py-8">
      <div className="space-y-6 md:space-y-8">

        {messages.map((message) => {
          const isUser = message.role === "user";

          if (isUser) {
            return (
              <div
                key={message.id}
                className="flex min-w-0 justify-end"
              >
                <div className="min-w-0 max-w-[90%] whitespace-pre-wrap break-words rounded-3xl rounded-br-lg bg-neutral-900 px-4 py-3 text-sm leading-6 text-white dark:bg-neutral-100 dark:text-neutral-950 md:max-w-[75%]">
                  {message.content}
                </div>
              </div>
            );
          }

          return (
            <div
              key={message.id}
              className="group flex min-w-0 items-start gap-2 sm:gap-3 md:gap-4"
            >
              {/* AI avatar */}
              <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border bg-background sm:h-8 sm:w-8">
                <Bot className="h-4 w-4" />
              </div>

              {/* AI content */}
              <div className="min-w-0 max-w-full flex-1">
                {message.content ? (
                  <MarkdownMessage
                    content={message.content}
                  />
                ) : (
                  <ThinkingIndicator />
                )}

                {/* Copy response */}
                {message.content && (
                  <div className="mt-3 flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      aria-label="Copy response"
                      onClick={() => {
                        void navigator.clipboard
                          .writeText(message.content)
                          .catch((error) => {
                            console.error(
                              "Unable to copy response:",
                              error
                            );
                          });
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

      </div>
    </div>
  );
}


function ThinkingIndicator() {
  return (
    <div className="flex items-center gap-1 py-2">
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" />
    </div>
  );
}