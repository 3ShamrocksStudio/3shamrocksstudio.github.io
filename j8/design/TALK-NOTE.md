# Talk to J8NIX: chat and voice

> b-1125-23 · 29 Nov 2026 · **NEEDS YOUR EYES (Dave)**: step 2 needs a Telegram bot made by you (2 minutes, free). Nothing in this note sends anything.

## What Dave gets

Ask from the phone, get one line back, tap to open the right screen.

> **You:** what needs me?
> **J8NIX:** 21 waiting for your OK · 8 of your tasks due today or late → *Open*
> (real answer from the live data, 29 Nov 2026 08:30 UTC)

Approving, killing and sending stay a tap inside J8NIX. Chat and voice can only ask.

## Built today (free prototype)

`public.j8_talk(org, question)` in Supabase (migrations `j8_talk_v1`, `j8_talk_v1_wording`; source `design/sql/j8_talk_v1.sql`). This is the one place that answers; every channel below calls it.

- **Six answers, fixed SQL, no AI guessing:** what needs me · what is due · replies (7 days) · what was sent today · what failed (24 h) · help. Anything else gets "I did not get that" plus the list.
- **English and Hebrew.** A question with Hebrew letters gets a Hebrew answer.
- **Link back:** "what needs me" links straight to the oldest waiting approval (`/j8/?approve=<id>`, the same link the phone push uses).
- **Known limit:** "your tasks" counts tasks with owner `dave`, so it is right for Dave only. Before a second person uses chat, map each member to their task owner name. "Approved, not sent yet" counts status `approved` only, not `queued`.
- **Safe by design:** runs as the signed-in person (row rules apply), refuses anyone who is not on the team, refuses signed-out calls, writes nothing, never repeats text from replies (only counts).

## Channel options (researched 29 Nov 2026)

| Channel | Cost | Set-up | Verdict |
|---|---|---|---|
| **Telegram bot** | Free | Make a bot in BotFather, webhook to a Supabase Edge Function | **First.** Free, documented, minutes to set up. Buttons can carry the J8NIX link. |
| **iPhone Shortcut + Siri** ("Hey Siri, what needs me") | Free | Shortcut calls an Edge Function and speaks the line | **Second, for voice.** Works hands-free; the in-app microphone does not work in the installed iPhone app. |
| WhatsApp Cloud API | Replies inside 24 h free; other messages paid per message | Meta Business account, a phone number not used in normal WhatsApp, webhook | Later, only if Dave wants WhatsApp. Allowed: since 15 Jan 2026 Meta bans general AI assistants, but a business's own task tool is fine. |
| Microphone button in the app (Web Speech) | Free | Small app change | Desktop Chrome and Android only. Audio goes to Google or Apple unless on-device mode is on. Low value for now. |
| Paid speech (OpenAI, Google, ElevenLabs) | about $0.003–0.12 per minute | API key + proxy | Not needed while Siri does the listening. |
| SMS (Twilio, Israel) | about $0.26 per message + $15 a month | Account + number | No: costly for chat. |
| Signal | Free | No official bot API | No: unofficial and fragile. |

## Rules every channel follows

1. **Ask only.** No send, approve or kill from chat or voice. Buttons only open J8NIX. (OWASP LLM06 Excessive Agency.)
2. **Fixed questions, fixed SQL.** A model may pick which question was asked, never the number. A clear "I did not get that" beats a wrong number. (dbt 2026: 100% correct with a fixed metrics layer vs 51–63% for free text-to-SQL.)
3. **Text from outside is data.** Reply text from prospects never reaches an instruction path; answers carry counts, not snippets. (OWASP LLM01.)
4. **One line, one link.** Short enough to hear once; the link finishes the job. (Slack agent guidance, Apple Siri HIG.)
5. **Link the account once, with a one-time code.** Telegram `/start <code>` made in J8NIX Settings; the bot only answers chat ids on that list; the code expires in 10 minutes. (Telegram bot docs.)
6. **Every question is logged and rate-limited.** One receipt row per question: who, channel, intent, time. 30 questions an hour per person. (OWASP LLM06, LLM10.)

## Next steps, in order

1. ~~Answer function~~ (done, this note).
2. **Telegram (needs Dave once):** Dave makes the bot in BotFather and pastes the token into J8NIX Settings (the builder may not create accounts). Then the builder adds: Edge Function `j8-telegram` (checks Telegram's secret header, looks up the linked chat id, calls `j8_talk` as that member, logs a receipt), a link-code button in Settings, and a rolled-back test that an unknown chat id gets nothing.
3. **iPhone Shortcut:** Settings shows "Add to Siri": a revocable read-only token for that one person, an Edge Function `j8-ask` that takes the question and returns one line. Shortcut file built by the builder; Dave taps Add.
4. **WhatsApp:** only if Dave asks after using Telegram for a week.

## Roll back

`drop function public.j8_talk(uuid, text); drop function j8private.try_ts(text);` Nothing in the app depends on them yet.

## Sources

- Telegram bots, free and deep linking: https://core.telegram.org/bots/faq · https://core.telegram.org/bots/features
- Telegram bot on Supabase Edge Functions: https://supabase.com/docs/guides/functions/examples/telegram-bot · https://grammy.dev/hosting/supabase
- WhatsApp pricing (per message since 1 Jul 2025): https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing · set-up: https://developers.facebook.com/docs/whatsapp/cloud-api/get-started/
- WhatsApp AI chatbot rule (15 Jan 2026): https://techcrunch.com/2025/10/18/whatssapp-changes-its-terms-to-bar-general-purpose-chatbots-from-its-platform · https://respond.io/blog/whatsapp-general-purpose-chatbots-ban
- SMS price Israel: https://www.twilio.com/en-us/sms/pricing/il
- Web Speech support and the iPhone home-screen gap: https://caniuse.com/speech-recognition · https://bugs.webkit.org/show_bug.cgi?id=225298 · on-device mode: https://developer.mozilla.org/docs/Web/API/SpeechRecognition/processLocally
- iPhone Shortcuts (Get Contents of URL, Speak Text): https://support.apple.com/guide/shortcuts/apd58d46713f/ios
- Google Assistant replaced by Gemini on Android (Sep 2026): https://9to5google.com/2026/08/04/google-assistant-september-2026-shutdown/
- Speech API prices: https://developers.openai.com/api/docs/models/gpt-4o-mini-transcribe · https://cloud.google.com/speech-to-text/pricing/ · https://www.elevenlabs.io/speech-to-text
- Fixed metrics vs text-to-SQL: https://docs.getdbt.com/blog/semantic-layer-vs-text-to-sql-2026
- OWASP LLM Top 10 2025: https://genai.owasp.org/llmrisk/llm062025-excessive-agency/ · https://genai.owasp.org/llmrisk/llm01-prompt-injection/ · https://genai.owasp.org/llmrisk/LLM10/
- Short answers with links: https://docs.slack.dev/ai/agent-design/ · https://developer.apple.com/design/human-interface-guidelines/siri
- Asking from chat, scoped to the person: https://linear.app/docs/linear-agent · https://linear.app/docs/linear-asks-slack
