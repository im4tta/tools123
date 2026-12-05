# Telegram Serverless project (Mini App endpoints)

This folder is a [Telegram Serverless](https://core.telegram.org/bots/serverless) project for the 123 Toolbox bot.
It holds **endpoints only**: server functions the Mini App calls with `Telegram.WebApp.Serverless.call`.

| Endpoint | What it does |
| --- | --- |
| `shareResult` | Turns a tool's result into a prepared message (Bot API `savePreparedInlineMessage`, sent as a Rich Message with a plain-text fallback), so the Mini App can call `Telegram.WebApp.shareMessage(id)` and the user can send it to any chat. |

The site has the same endpoint on Vercel (`app/api/telegram/webapp/route.ts`), which is what the Mini App uses by default.

## Read this before you push

- **Do not add `handlers/`.** The bot's chat replies run on Vercel (`app/api/telegram`). Telegram Serverless manages
  the bot's webhook from the handlers you deploy, so deploying handlers here would take the webhook away from Vercel.
  After enabling Serverless, check `npx tgcloud webhook`. If it no longer points at
  `https://123tool.app/api/telegram`, open `/api/telegram/setup?key=<TELEGRAM_WEBHOOK_SECRET>` again to restore it,
  and do not run `npx tgcloud webhook sync`.
- **Where `Serverless.call` goes.** Per Telegram's docs, endpoints are answered under `/api/` on the Serverless Mini App
  host (`https://app<app_id>.tgcloud.ai/`). The 123tool.app Mini App is hosted on Vercel, so it keeps using its own
  route. Set `NEXT_PUBLIC_TELEGRAM_SERVERLESS=1` only for a build that is served from the Serverless host.
- Serverless is in beta. Enabling it and getting the CLI token can only be done by the bot owner in @BotFather.

## Deploy

1. In @BotFather: your bot → **Serverless** → turn it on, then **CLI Access** → copy the access token.
2. From this folder:

```bash
npx tgcloud login
```

```bash
npx tgcloud run endpoints/shareResult '{ title: "Test", text: "hello", path: "/" }' --ctx '{ initData: { user: { id: 1 } } }'
```

```bash
npx tgcloud push
```

Only the `.js` files under `tgcloud/` are deployed. Nothing is stored: there is no `schema.js`.
