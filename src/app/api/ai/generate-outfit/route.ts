import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { generateOutfit, AIGenerationError } from "@/lib/ai/generate";
import { AIConfigError } from "@/lib/ai/client";
import { checkAiRateLimit, recordAiGeneration } from "@/lib/ai/rateLimit";

const schema = z.object({ prompt: z.string().min(1).max(500) });

export async function POST(req: Request) {
  // The AI Style Assistant is gated behind authentication entirely — every
  // generation costs real money, so there's no anonymous entry point at all,
  // not even a preview. This also gives rate limiting a real, non-spoofable
  // key (the session user id, never anything from the request body).
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in to use the AI Style Assistant." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Tell us what you're looking for." }, { status: 400 });
  }

  const rateLimit = await checkAiRateLimit(session.user.id);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `You've reached your styling limit for now — try again in about ${rateLimit.retryAfterMinutes} minute${rateLimit.retryAfterMinutes === 1 ? "" : "s"}.`,
      },
      { status: 429 }
    );
  }

  try {
    const { request: _request, ...outfit } = await generateOutfit(parsed.data.prompt, session.user.id);
    void _request; // internal only — not part of the client-facing response
    await recordAiGeneration(session.user.id);
    return NextResponse.json({ outfit });
  } catch (e) {
    if (e instanceof AIConfigError) {
      return NextResponse.json(
        { error: "The AI Style Assistant isn't configured yet. Add an AI_API_KEY to enable it." },
        { status: 503 }
      );
    }
    if (e instanceof AIGenerationError) {
      return NextResponse.json({ error: e.message }, { status: 422 });
    }
    console.error("AI outfit generation failed unexpectedly:", e);
    return NextResponse.json({ error: "We couldn't create your outfit right now." }, { status: 500 });
  }
}
