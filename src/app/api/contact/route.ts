import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  message?: unknown;
}

export async function POST(request: Request) {
  let payload: ContactPayload;
  try {
    payload = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 },
    );
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const message =
    typeof payload.message === "string" ? payload.message.trim() : "";

  if (name.length < 1 || name.length > 100) {
    return NextResponse.json(
      { ok: false, error: "Please enter your name (max 100 characters)." },
      { status: 400 },
    );
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (message.length < 10 || message.length > 5000) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please write a message between 10 and 5000 characters.",
      },
      { status: 400 },
    );
  }

  const endpoint = process.env.FORMSPREE_ENDPOINT?.trim();
  if (!endpoint) {
    // No delivery backend configured: be honest instead of faking a send.
    return NextResponse.json(
      {
        ok: false,
        delivered: false,
        error:
          "The contact form is not connected to an inbox yet, so your message was not sent. Please email me directly at revoalrasyid@gmail.com.",
      },
      { status: 503 },
    );
  }

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ name, email, message }),
    });
    if (!res.ok) {
      return NextResponse.json(
        {
          ok: false,
          delivered: false,
          error:
            "Message delivery failed. Please email me directly at revoalrasyid@gmail.com.",
        },
        { status: 502 },
      );
    }
  } catch {
    return NextResponse.json(
      {
        ok: false,
        delivered: false,
        error:
          "Message delivery failed. Please email me directly at revoalrasyid@gmail.com.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, delivered: true });
}
