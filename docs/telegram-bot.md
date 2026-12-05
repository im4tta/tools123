# 123 Toolbox Telegram bot

The bot runs inside this Next.js app on Vercel. It needs no separate server and no database.

- Webhook: `app/api/telegram/route.ts`
- Setup: `app/api/telegram/setup/route.ts`
- Daily channel post: `app/api/telegram/daily/route.ts`, run by Vercel Cron (`vercel.json`) at 01:00 UTC (08:00 in Cambodia)
- Mini App server route: `app/api/telegram/webapp/route.ts` ("Send result to chat")
- Logic: `lib/telegram/` (`bot.ts` holds menus and flows, `extra.ts` the More tools menu, `core.ts` search, parsing and Rich Message helpers with tests, `webapp.ts` Mini App init-data check, `png.ts` QR images, `api.ts` the Telegram client)
- Mini App in the site: `components/TelegramMiniApp.tsx`
- Optional Telegram Serverless endpoints: `telegram-serverless/` (see its README)

## What it does

- **Menu with buttons:** Find a tool, Browse by category, Glossary term, Word of the day, Number → Khmer words, Khmer date, QR code, New tools and Tool of the day.
- **Typing anything:** a number gives its Khmer words, a known term gives its glossary entry, and anything else lists matching tools as buttons. In groups, the bot answers only commands.
- **🧰 More tools menu (`/more`):** official MEF exchange rates with USD ⇄ KHR conversion (`/fx`), riel or dollar notes for an amount (`/cash`), upcoming public holidays (`/holidays`), the time in Khmer (`/time`), a calculator (`/calc`, or just type a sum), a unit converter (`/units`), a password generator (`/password`), a Plus Code from a shared location (`/location`), and dice, coin and random number.
- **Rich replies:** answers are sent as [Rich Messages](https://core.telegram.org/bots/api#rich-html-style) (`sendRichMessage`): real tables (exchange rates, riel notes, holidays, glossary sources, dates), collapsible sections (glossary definitions, the command list) and copy buttons (passwords, Plus Codes, results). Every reply also has a plain-text version, sent automatically if Telegram refuses the rich one; set `TELEGRAM_RICH_MESSAGES=off` to send plain text only. Questions the bot asks (force reply) stay plain.
- **Mini App:** tool buttons open the full site inside Telegram, and an "Open app" button sits beside the message box. Inside Telegram the site uses Telegram's own Back button and colours, and on a tool page with a result Telegram's bottom button **Send result to chat** shares the result (as a rich message with a link back to the tool) to any chat the user picks.
- **Inline mode:** typing `@BotName watershed` in any chat shares a term or tool card.
- **Channel:** a daily post with the word of the day, the tool of the day and any tools added since yesterday.
- **Privacy:** nothing users send is stored. Glossary answers name their source and say they are not official translations.

## Setup (once)

1. In Telegram, open **@BotFather** and send `/newbot`. Copy the token, and keep it private.
2. In @BotFather, send `/setinline`, choose the bot and type a placeholder (e.g. `tool or term…`). This turns inline mode on.
3. Optional channel: create a channel, add the bot as an admin that can post, and note its `@username`.
4. In Vercel, open **Project → Settings → Environment Variables** (Production) and add:
   - `TELEGRAM_BOT_TOKEN`: the token from step 1
   - `TELEGRAM_WEBHOOK_SECRET`: a long random string (letters, digits, `_` and `-` only, up to 256 characters)
   - `TELEGRAM_CHANNEL_ID`: e.g. `@your_channel` (optional)
   - `CRON_SECRET`: another long random string. Vercel sends it to the daily route automatically.
5. Optional: `TELEGRAM_BOT_USERNAME` (without @) for the channel post's "Open the bot" link.
6. Redeploy, then open `https://123tool.app/api/telegram/setup?key=<TELEGRAM_WEBHOOK_SECRET>` once. It registers the webhook, the command list and the bot's description. Run it again after changing commands.

## Telegram Serverless (optional)

`telegram-serverless/` is a [Telegram Serverless](https://core.telegram.org/bots/serverless) project with the Mini App's `shareResult` endpoint. It has no update handlers on purpose: Serverless manages the webhook from deployed handlers, which would take the bot away from Vercel. Its README covers enabling it in @BotFather, the CLI token and the webhook check.

## Cost on the Vercel free plan

Each message is one short function call with a few KB of text (a QR image is about 1–5 KB). The glossary and tool data are bundled with the function, not downloaded per message. Requests without the webhook secret are refused before any work is done. Vercel Hobby runs cron jobs once a day, which is all the channel post needs.

## Profile picture

`docs/telegram-bot-avatar.png` (640×640, the site's gold "123" with ប្រអប់ឧបករណ៍). In Telegram, open @BotFather, send `/setuserpic`, choose the bot and send that image as a photo.

## Smart search (no AI)

Free text is understood without an AI service (`lib/telegram/smart.ts`, with tests):

- Question words, filler words and plurals are ignored, everyday words map to tool words ("photo smaller" → compress or resize), one-letter typos are forgiven, and Khmer questions typed without spaces are understood.
- Requests answered directly: `100 usd to khr`, `5 ft to cm`, `30 c to f`, `15% of 200`, `bmi 70 175`, `loan 10000 8% 3 years`.

## Saving files from the Mini App

A Telegram web view cannot download files. Inside the Mini App every tool's save or download button sends the file to the user's chat with the bot instead (`app/api/telegram/webapp/file/route.ts`, up to 4 MB). Images go as documents, so they keep full quality. Only valid Mini App users are accepted, and files are passed straight to Telegram, not stored.
