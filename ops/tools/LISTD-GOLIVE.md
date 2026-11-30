# Listd go-live checklist

Goal: Listd sells the moment the Gemini key exists. About 5 minutes.
Page: https://3shamrocks.com/listd/ · Supabase project `otkvebgrdiayjnqrytrn`.

## State today (30 Nov 2026)

- Door check works without the key for accessibility only. Speed shows "not checked" when Google's free PageSpeed quota is used up. Design, content and the AI name check say "opens soon".
- Buy buttons say "התשלום נפתח בקרוב" because `pack_buy_url` and `watch_buy_url` are empty in `mamlitz_config`.
- Gumroad product ids are already set (`gumroad_pack_product_id`, `gumroad_watch_product_id`). Both products are drafts, not published.

## Only Dave (2 steps)

1. **Paste the key.** Open https://supabase.com/dashboard/project/otkvebgrdiayjnqrytrn/functions/secrets → Add new secret → name `GEMINI_API_KEY`, value = the key from https://aistudio.google.com/apikey → Save.
2. **Say "publish Listd".** That is the OK to publish the two Gumroad products (fix pack ₪490, monthly watch ₪149). Before publishing, both need "Generate a unique license key per sale" switched on, and the receipt text: "Open your personal Listd link and paste this license key there. Lost the link? Run the check again at 3shamrocks.com/listd/."

## Claude does the rest

3. **Key is live?**
   `curl -s https://otkvebgrdiayjnqrytrn.supabase.co/functions/v1/mamlitz-check` → must show `"ready":true`.
   Still `false` after 1 minute: redeploy `mamlitz-check`, `mamlitz-pack` and `listd-site` from `listd/edge/` unchanged (new boot reads the secret).
4. **AI name check works.** On https://3shamrocks.com/listd/#check run one real check (3Shamrocks Studio · מודיעין · סטודיו לעיצוב · 3shamrocks.com). Expect a score, the list, the "knows you" part and a personal link. Uses 1 of the 5 daily checks.
5. **Door check works.** Paste 3shamrocks.com in the hero. Design and content must show scores. If speed says "Google PageSpeed לא זמין", the key's Google project does not have the PageSpeed Insights API on. Speed then still works on the free quota, so note it and move on.
6. **Wire the buy buttons** (only after step 2, with the real product links):
   ```sql
   update mamlitz_config set value = 'https://markodave.gumroad.com/l/<pack-link>'  where key = 'pack_buy_url';
   update mamlitz_config set value = 'https://markodave.gumroad.com/l/<watch-link>' where key = 'watch_buy_url';
   ```
   Within 60 seconds the GET from step 3 shows `pack_url` and `watch_url`, and the page buttons read "לקנות את חבילת התיקון" / "להירשם למעקב החודשי". Only `https://…gumroad.com/` links are accepted.
7. **Unlock path.** Open the personal link from step 4 (`/listd/pack/#t=…`), paste a made-up key → must say the key is not valid. A real purchase is the only full test.
8. **Report to Dave:** what's live, the numbers from steps 4 and 5.

## Undo

Set both URLs back to `''` (same SQL). Buttons return to "coming soon" within 60 seconds. Removing the secret puts the AI parts back to "opens soon".
