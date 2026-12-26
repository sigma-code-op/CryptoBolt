# Privacy Policy — CryptoBolt

> CryptoBolt's privacy policy: what stays in your browser, what your account stores, which services we use, and how to delete your data.

Source: https://cryptobolt.io/privacy

In short: you can use most of CryptoBolt without an account, and then your watchlist, alerts, notes and settings stay in your own browser. If you create an account, we store your email address, username and the data you choose to sync, so it follows you across devices. We don't sell your data, and only you can see your private account data. You can ask us to delete your account at any time.

## Using CryptoBolt without an account

Without an account, CryptoBolt saves the following to your browser's `localStorage`, on your device only:

- Watchlist, price alerts and alert history
- Spot holdings, futures positions and your paper trading account
- Notes and trade journal entries
- AI read and research history
- Free course progress and your certificate name
- Your Groq API key, if you choose to add one (see below)
- Interface preferences such as accent colour, chart interval, language and sound

Clearing your browser's site data for cryptobolt.io deletes all of it. We can't recover it, because we never had a copy.

## If you create an account

Accounts are run on [Supabase](https://supabase.com/privacy), which provides our sign-in and database. When you have an account, we store:

- **Sign-in details:** your email address and password. Supabase stores your password in hashed form, and we never see it. If you use **Continue with Google**, Google shares your name, email address and profile picture with us.
- **Your username**, which you choose, or which we generate for you.
- **Synced app data:** your watchlist, alerts, holdings, notes and paper trading account, so they appear on every device you sign in on. Your Groq API key is never synced.
- **Paper trading leaderboard:** your username and virtual (paper) account value. These are shown publicly on the leaderboard.
- **Invites:** who invited you, or whom you invited, so both of you can receive the virtual cash bonus.
- **Receipt log:** any crypto purchases you choose to record on your account page.
- **Trading Course Pro:** whether you have access, your lesson progress, quiz scores, notes and course trade journal.
- **Alert delivery:** if you turn them on, your browser's push notification subscription, whether you asked for product update notifications, and your Telegram chat ID.
- **Email updates:** whether you opted in, and when (see below).

Database rules let only you read or change your private account data. The exceptions are your username and leaderboard figures, which are public. We keep your data for as long as you have an account. When your account is deleted, all of the data above is deleted with it.

## What our server handles

Some features go through our own backend at `api.cryptobolt.io`, which runs on [Hostinger](https://www.hostinger.com/legal/privacy-policy):

- **AI features:** your question, the market data it relies on and, for AI paper-trading actions, your paper positions are sent to [Groq](https://groq.com/privacy-policy/) to generate the answer. If you turn on web research, Groq may also search the web for your question. We don't save your AI conversations on our server. We do keep a public, anonymous record of the AI's own trade calls so that their track record can be checked. That record isn't linked to you.
- **Contact form:** your name, email address and message are emailed to our inbox so that we can reply. This includes ebook and course orders.
- **Price alerts:** our server checks your alerts and delivers them through your browser's push service or Telegram.
- **Error reports:** if the site breaks in your browser, it sends us the error message, the page address and your browser type so that we can fix it.

Like any web server, ours records basic request logs, such as IP address, time and page requested, for security and troubleshooting.

## Your Groq API key

If you add a Groq API key to unlock AI-generated reads, that key is stored only in your browser's `localStorage`. When you request an AI read, the key is sent once, over HTTPS, to this app's own lightweight backend proxy in a request header — the backend uses it to call Groq on your behalf and immediately discards it. The key is never written to a database, a log file, or any persistent storage on the backend. If you don't add a key, AI features may use CryptoBolt's own key instead, as described in "What our server handles" above.

## Email updates

If you have a CryptoBolt account, you can choose to receive occasional emails with trading tips, new guides and product updates. This is off unless you tick the box when you sign up or turn on **Email updates** on your [account page](https://cryptobolt.io/account.html). We store your choice and when you made it with your account.

If you opt in, your email address and username are shared with [Hostinger Reach](https://www.hostinger.com/legal/privacy-policy), the service we use to send these emails. Every email includes an unsubscribe link, and you can also turn Email updates off on your account page at any time. We never sell your email address.

## Ebook and course orders

When you order an ebook or Trading Course Pro, we use the name and email address you give us to arrange payment, send your purchase and unlock course access on your account. Any payment details you send us are used only to confirm your payment. We never ask for or store card numbers on this site.

## Your choices and rights

- **Get a copy or correct your data:** email [info@cryptobolt.io](mailto:info@cryptobolt.io) from your account's email address.
- **Delete your account:** email [info@cryptobolt.io](mailto:info@cryptobolt.io) from your account's email address, and we'll delete your account and everything linked to it.
- **Stop emails:** use the unsubscribe link in any email, or turn off Email updates on your [account page](https://cryptobolt.io/account.html).
- **Stop alerts:** turn off push or Telegram alerts on your account page. Product update notifications are a separate switch there. It is on when you allow notifications, including for price alerts, until you turn it off.
- **Data in your browser:** clear your browser's site data for cryptobolt.io.

## Third-party services this app talks to

To show live market data, your browser connects directly to these services. Each one has its own privacy policy, which we don't control:

- [Binance](https://www.binance.com/en/privacy): spot and futures prices, order book and trade data
- Coinbase, Kraken, Bybit, OKX and Hyperliquid: price comparison across exchanges, and backup price data
- [CoinGecko](https://www.coingecko.com/en/privacy): global market cap, volume and trending coins
- [Alternative.me](https://alternative.me/): the Fear & Greed Index
- [GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement): public project statistics on the home page

The services that process data for us are Supabase (accounts), Hostinger (hosting and Hostinger Reach email), Groq (AI), Google (sign-in, if you choose it, plus analytics and ads below), Telegram (if you link it), and your browser's push notification service (if you turn on push alerts).

These connections carry standard network information, such as your IP address, to each provider, the same as visiting any website that uses their services.

## Cookies & analytics

CryptoBolt uses [Google Analytics](https://policies.google.com/privacy) (GA4) to understand traffic at a high level, and [Google AdSense](https://policies.google.com/technologies/ads) to show ads. Both set cookies in your browser and are how this free tool is funded.

A banner asks for your choice the first time you visit. If you accept, analytics and ad-personalization cookies are enabled; if you reject, they stay off and ads are shown without personalization instead. You can change your mind anytime: .

**Language selection.** The language button on our public pages swaps the page text for translations stored in the site itself. No third party is contacted. Your choice is saved in your browser's local storage (cb-lang) so the next page opens in the same language; choosing English resets it. Text without a stored translation stays in English. Terminal screens are never translated.

This is separate from the `localStorage` data described above. That data is not a cookie and is never sent to Google or any analytics provider. It only leaves your device if you sign in and it syncs to your account.

## Children's privacy

CryptoBolt is a financial-market tool for adults and is not directed at children. Accounts are for people aged 18 and over. If you believe a child has created an account, email [info@cryptobolt.io](mailto:info@cryptobolt.io) and we'll delete it.

## Changes to this policy

If this policy changes, the "last updated" date at the top of this page changes with it. If we make a significant change that affects your account data, we'll also show a notice on the site. Questions about this policy can be sent to [info@cryptobolt.io](mailto:info@cryptobolt.io).

Questions about this policy or how the app handles your data? [Get in touch](https://cryptobolt.io/contact).

---
CryptoBolt is a market-data and education tool, not an exchange and not financial advice. Contact: info@cryptobolt.io