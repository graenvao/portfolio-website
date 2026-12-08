"use client";

import { useState } from "react";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: string };

export default function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (res.ok && json?.ok) {
        setStatus({ kind: "sent" });
        form.reset();
      } else {
        setStatus({
          kind: "error",
          message:
            json?.error ??
            "Something went wrong. Please email me directly at revoalrasyid@gmail.com.",
        });
      }
    } catch {
      setStatus({
        kind: "error",
        message:
          "Network error. Please email me directly at revoalrasyid@gmail.com.",
      });
    }
  }

  return (
    <form className="contact-form" onSubmit={onSubmit}>
      <label>
        Your name
        <input name="name" type="text" required maxLength={100} autoComplete="name" />
      </label>
      <label>
        Your email
        <input name="email" type="email" required maxLength={254} autoComplete="email" />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={10} maxLength={5000} rows={6} />
      </label>
      <button type="submit" disabled={status.kind === "sending"}>
        {status.kind === "sending" ? "Sending..." : "Send message"}
      </button>
      {status.kind === "sent" && (
        <p className="form-status success" role="status">
          Thanks, your message was sent. I will get back to you by email.
        </p>
      )}
      {status.kind === "error" && (
        <p className="form-status error" role="alert">
          {status.message}
        </p>
      )}
    </form>
  );
}
