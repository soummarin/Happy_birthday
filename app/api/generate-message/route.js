import OpenAI from "openai";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { name, age, theme } = await req.json();

    if (!name || !age) {
      return NextResponse.json({ error: "Missing name or age" }, { status: 400 });
    }

    // Guard: only use OpenAI if key is configured
    if (!process.env.OPENAI_API_KEY) {
      const fallback = getLocalMessage(name, age, theme);
      return NextResponse.json({ message: fallback });
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const themeHints = {
      fun: "playful, energetic, with emojis and jokes",
      elegant: "poetic, sophisticated, and heartfelt",
      cute: "sweet, warm, adorable, like a hug in words",
      adventurous: "bold, motivational, full of wanderlust and courage",
    };
    const tone = themeHints[theme] || "warm and joyful";

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You write short, beautiful birthday messages (2-3 sentences max). Tone: ${tone}. No hashtags. No "Dear X," opener — start directly.`,
        },
        {
          role: "user",
          content: `Write a birthday message for ${name} who is turning ${age}.`,
        },
      ],
      max_tokens: 120,
      temperature: 0.9,
    });

    const message = completion.choices[0]?.message?.content?.trim();
    return NextResponse.json({ message: message || getLocalMessage(name, age, theme) });
  } catch (err) {
    console.error("AI generation error:", err);
    return NextResponse.json(
      { message: getLocalMessage("friend", 0, "fun") },
      { status: 200 }
    );
  }
}

/** Offline fallback messages — no API key needed */
function getLocalMessage(name, age, theme) {
  const templates = {
    fun: [
      `${name}, you've officially leveled up to ${age}! 🎮 May this year be your best quest yet — full of epic wins, legendary friends, and infinite respawns of joy! 🎂✨`,
      `${age} looks SO good on you, ${name}! 🎉 May your day be as extra as you are and your cake have zero calories! 🍰💫`,
    ],
    elegant: [
      `To ${name} on this beautiful day — may ${age} bring you the clarity of a clear sky, the warmth of golden light, and the quiet joy of dreams coming true. ✨`,
      `${name}, another year of grace, growth, and glow. Here's to ${age} — may it be your most beautiful chapter yet. 🌹`,
    ],
    cute: [
      `Happy birthday, ${name}! 🌸 You're ${age} years of pure sunshine and magic — the world is a sweeter place with you in it! 🎀🍭`,
      `Wishing the coziest, most wonderful birthday to ${name}! 🧁 ${age} is going to be absolutely adorable, just like you! 🩷`,
    ],
    adventurous: [
      `${name}, ${age} is just the beginning of your greatest adventure! 🌍 Pack your boldness, your courage, and your best playlist — the world is waiting for you! 🚀`,
      `Here's to ${name} — ${age} years of blazing your own trail! May this year take you further than you ever dared to dream. ⚡🗺️`,
    ],
  };

  const pool = templates[theme] || templates.fun;
  return pool[Math.floor(Math.random() * pool.length)];
}
