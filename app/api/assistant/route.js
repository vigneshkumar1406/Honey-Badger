import { NextResponse } from "next/server";

const FAQ = [
  { keys: ["delivery", "shipping", "how long", "எத்தனை நாள்", "டெலிவரி", "eppo varum"], reply: "We deliver across India. Standard delivery usually takes 4–7 business days, depending on your location. You can track your order from the Track Order page.\n\nஇந்தியா முழுவதும் டெலிவரி செய்கிறோம். பொதுவாக 4–7 வேலை நாட்கள் ஆகும்." },
  { keys: ["return", "refund", "exchange", "damaged", "damage", "திருப்பி", "ரிட்டர்ன்"], reply: "Returns/damage requests are for products received damaged. Please report the issue within 48 hours of delivery, with clear photos, through Track Orders → delivered order → issue/return option. Requests are reviewed by our team; submission does not guarantee approval.\n\nடெலிவரியான 48 மணி நேரத்திற்குள் சேதம் இருந்தால் புகைப்படத்துடன் தெரிவிக்கவும்." },
  { keys: ["payment", "upi", "cash", "cod", "card", "பணம்"], reply: "We accept Razorpay payments (cards, UPI, netbanking and wallets) and Cash on Delivery. COD has a ₹30 fee." },
  { keys: ["free delivery", "shipping fee", "delivery charge", "கட்டணம்"], reply: "Delivery is free on orders above ₹799. A flat shipping fee applies below ₹799. COD has an additional ₹30 fee." },
  { keys: ["track", "order status", "where is my order", "ஆர்டர்"], reply: "To check your order status, open the Track Order page and enter your order details, or use the tracking link in your confirmation email. For account-specific help, please contact our support team." },
  { keys: ["size", "sizing", "fit", "அளவு"], reply: "Please check the size guide on the product page before ordering. If you share the product name and your usual size, our team can help you choose." },
  { keys: ["hello", "hi", "hey", "வணக்கம்", "ஹாய்"], reply: "Hello! 👋 Welcome to Honey Badger. What can I help you with today? You can ask in Tamil, English or Tanglish." }
];

function fallback(message) {
  const q = message.toLowerCase();
  const match = FAQ.find((item) => item.keys.some((key) => q.includes(key)));
  if (match) return match.reply;
  if (["complaint", "issue", "problem", "not received", "பிரச்சனை"].some((k) => q.includes(k))) {
    return "I'm sorry you're facing an issue. Please use the WhatsApp human-support button so our team can review it. Keep your order number ready. I can't approve refunds or make promises about a resolution.";
  }
  return "I can help with delivery, payment, returns, sizing and basic order guidance. For an order-specific issue or anything I can't confirm, please contact our human support team on WhatsApp.\n\nஉங்கள் கேள்வியை இன்னும் கொஞ்சம் தெளிவாகக் கேளுங்கள்; உதவுகிறேன்.";
}

export async function POST(request) {
  try {
    const body = await request.json();
    const message = typeof body?.message === "string" ? body.message.trim().slice(0, 1000) : "";
    if (!message) return NextResponse.json({ reply: "Please type a message." }, { status: 400 });

    // Optional OpenAI-compatible provider. No key is required for the policy-based fallback.
    const apiKey = process.env.AI_API_KEY;
    const baseUrl = process.env.AI_BASE_URL || "https://api.openai.com/v1";
    const model = process.env.AI_MODEL || "gpt-4o-mini";
    if (apiKey) {
      try {
        const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({
            model,
            temperature: 0.2,
            max_tokens: 350,
            messages: [
              { role: "system", content: "You are Honey Badger Outfits customer support. Reply in the language the customer uses (Tamil, English or Tanglish). Be concise and friendly. Only state these verified policies: pan-India delivery usually 4–7 business days; free shipping above ₹799 and flat shipping below; COD fee ₹30; Razorpay cards/UPI/netbanking/wallets; damage-only return requests must be submitted within 48 hours with photos via Track Orders and are individually reviewed, not automatically approved. Never invent product stock, prices, order status, refund approval, or delivery guarantees. For account-specific/order-specific cases, direct the customer to human support. Do not request passwords, OTPs, card details or sensitive information." },
              { role: "user", content: message }
            ]
          }),
          signal: AbortSignal.timeout(12000)
        });
        if (response.ok) {
          const data = await response.json();
          const reply = data?.choices?.[0]?.message?.content;
          if (typeof reply === "string" && reply.trim()) return NextResponse.json({ reply: reply.trim().slice(0, 1800) });
        }
      } catch { /* Use the safe policy fallback if the provider is unavailable. */ }
    }
    return NextResponse.json({ reply: fallback(message) });
  } catch {
    return NextResponse.json({ reply: "Sorry, something went wrong. Please try again or contact human support." }, { status: 500 });
  }
}
