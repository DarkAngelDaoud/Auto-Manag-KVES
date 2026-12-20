<p align="center"><a href="https://auto-manag-kves.github.io/Auto-Manag-KVES/"><img src="docs/banner.jpg" alt="Auto Manag KVES" width="100%"></a></p>

# Auto Manag KVES

The pocket manager for Moroccan auto-entrepreneurs: clients, PDF quotes and invoices, receipts, expenses, tax declarations and a tax simulator, **offline**, **encrypted** and **with no account**.

Version 2.1 ([what's new, in French](MISE-A-JOUR.txt)) · © KVES · Installable web app (PWA) · All your data stays on your phone

**README languages:** [Français](README.md) · English · [العربية](README.ar.md) · [Darija](README.darija.md)

**[Open the app](https://auto-manag-kves.github.io/Auto-Manag-KVES/)** · [See it in pictures and video](https://darkangeldaoud.github.io/KVES-Auto-Manag-Vitrine/) · [Publication repository](https://github.com/Auto-Manag-KVES/Auto-Manag-KVES)

<p align="center"><img src="docs/captures.jpg" alt="Home, invoices, deadlines and simulator" width="100%"></p>
<p align="center"><i>Screenshots taken with sample data. The app itself is in French, English, Arabic and Moroccan Darija; the screens shown are in French.</i></p>

---

## In short

- **Offline**: after the first opening, everything works without internet.
- **Encrypted**: your data is always encrypted (AES-256); the master password is optional (turn it on or off in More > Security) and a recovery key protects your backups. No account, no ads, no tracking, no data sent anywhere.
- **Built for the Moroccan auto-entrepreneur regime**: annual ceiling, 1 % or 0.5 % tax, declaration deadlines, complementary right, late-payment rules.
- **Four languages**: French, English, العربية (right-to-left), Moroccan Darija.
- **Two devices**: direct sync by QR code, with no server.

## What it is for

| The problem | What the app does |
|---|---|
| I don't know where I stand against the annual ceiling | A gauge on the home screen and an alert at 80 % |
| I forget my declaration deadlines | Deadlines (30 April, 31 July, 31 October, 31 January), reminders and a "to declare, declared, paid" tracker |
| My invoices don't look professional | PDF invoices numbered automatically (YYYY-001), total in words, legal mentions, logo, payment due date |
| I send offers and chase payments | Quotes that turn into invoices, credit notes, recurring invoices, reminders for unpaid invoices |
| I don't know how much I will owe | Estimated tax per quarter, a tax + contribution simulator and a minimum price to charge |
| I lose track of receipts and expenses | Receipts linked to invoices, expenses by category, real result, traced cancellation (nothing is silently deleted) |
| I'm afraid of losing my data | Encrypted file backup, automatic copies (last 8, and before each update), automatic backup to a folder on a computer, vault health check |
| I use a phone and a computer | Encrypted sync between two devices on the same network, with a verification code (More > Sync with another device) |
| I want to be sure the app has not been tampered with | Digital signature you can check inside the app |

**Who is it for?** A Moroccan auto-entrepreneur (services, and trade according to the app's rules) who wants to keep their own books, simply.

**What the app is not.** A management aid, not tax or legal advice, and not a replacement for an accountant or the administration. Amounts and dates are indicative: check them on rn.ae.gov.ma and with the administration. See [Legal rules](#legal-rules-and-points-to-check).

---

## Install the app

Installation is done once, with internet. The app address:

**[https://auto-manag-kves.github.io/Auto-Manag-KVES/](https://auto-manag-kves.github.io/Auto-Manag-KVES/)**

> [!NOTE]
> Have you used the app for a while? This address replaces the old one, `darkangeldaoud.github.io/Auto-Manag-KVES/`. Your data does not follow by itself: at the old address, open **More > Backup**, then follow the **guided move**. Do not erase anything until you have compared the figures on both sides.

**Android (Chrome)**
1. Open the address in Chrome.
2. Tap the menu, then **Install app** (or **Add to Home screen**).
3. Open the Auto Manag icon and let it load for a few seconds.
4. Test in airplane mode: the app must open normally.

**iPhone / iPad (Safari)**
1. Open the address in Safari.
2. Tap **Share**, then **Add to Home Screen**.
3. Open the app from its icon (not from Safari): this is what gives it its own storage.

**Computer**: works in Chrome or Edge; the browser menu also offers installation.

---

## Use the app

**1. First launch (3 minutes)**
- Tap "Get started": no password is asked on first launch. A "Secure your app" window then offers to turn on a **master password** (12 characters minimum, a strength indicator helps you); you can also create one right from the welcome screen ("I'd rather create a password now").
- **Write down your recovery key** and keep it away from the phone: it is the only way back if you forget the password.
- In **More**, fill in **My business** (name, ICE, address) and your **activity**. You can first try the **sample data** (More > Sample data), which can be erased in one tap.

**2. Day to day**
- **Clients**: add your clients (ICE recommended for invoices).
- **Invoices**: create an invoice, check the preview, issue it, share the PDF. An issued invoice is locked; you cancel it with a trace, you do not delete it.
- **Receipts**: when a payment arrives, tap **Collect** on the invoice. The home screen updates your ceiling and your estimated tax.
- **Expenses**: record them to see your real result (this does not change the auto-entrepreneur tax).

**3. Every quarter**
- Open **Deadlines**: the app reminds you of the date and shows the revenue received and the estimated tax. Declare on the official portal, then mark the quarter **declared**, then **paid**. A PDF summary is available. Even with no revenue, the zero declaration must still be filed (otherwise a 100 DH penalty).

**4. Back up**
- **More > Backup**: create an encrypted file and send it to your Drive or keep it on another device. The app reminds you (after 3, then 7 days). It is your protection against a lost or reset phone.

---

## Your security

| Protection | Detail |
|---|---|
| Encryption | Optional master password (PBKDF2, 600,000 iterations) or device key, AES-256-GCM |
| Locking | Automatic after 5 minutes of inactivity; in the background: immediately, 1 min or 5 min (your choice) |
| Forgotten password | Recovery key; without password or key, the data cannot be recovered |
| Repeated attempts | After 5 failures, a waiting delay grows with each new failure |
| Network | No data sent; no external script, style or connection (strict content security policy) |
| Updates | In two steps (announcement, then you choose); they never touch your data or your password |

Details in [SECURITY.md](SECURITY.md) (French).

## Your data

- **Everything stays on your device**, in the app's storage. No server.
- **Clearing the browser's data erases everything**: export a backup first.
- **Reset everything** (More > Security) permanently erases the data, after confirmation.
- **Exports**: quarterly PDF summary, receipts, invoices and expenses as CSV, full readable backup as JSON. Legal documents (invoices, summaries, exports) always stay in French.

## Check authenticity (KVES signature)

Every published file is listed with its SHA-256 fingerprint in `SIGNATURE-KVES.txt`, signed with a private key specific to Auto Manag (Ed25519, like Coach-Mass-KVES). In **More > Verify the application** you see "Valid signature" and the key fingerprint, which you can compare with the one in the notes of the latest Release. An update with a bad signature is refused.

Honest limit: the signature proves origin and detects any modification; it does not make the code uncopyable, and a web app cannot, on its own, stop someone who controls the whole repository. Hence GitHub two-factor authentication and, later, an Android version (APK).

---

## Legal rules and points to check

The rules are inside the app (More > Legal rules) with their source, and can be edited if the law changes: law 114-13 (auto-entrepreneur status), General Tax Code (art. 73, 82 bis, 184, 208), decree 2-21-928 (complementary right and social contribution), law 98-15.

**Still to confirm with your tax office or accountant:** whether the client's ICE is mandatory on invoices, combining two activity categories, how the complementary-right bracket is withheld during the year (the simulator gives an estimate), the order setting the 1 % monthly increase, and the exact contribution amounts. The Darija translation has been reviewed by a native speaker; the English and Arabic translations still need a review.

---

## For developers

Static web app: HTML, CSS and JavaScript, with no build tool. Only one library, bundled: jsQR (QR code reading).

| File | Role |
|---|---|
| `index.html` | Single page and navigation bar |
| `app-noyau.js`, `app-vues.js`, `app-factures.js`, `app-declarations.js`, `app-depenses.js`, `app-encaissements.js`, `app-reglages.js`, `app-maj.js` | Logic, by domain |
| `securite.js` | Encryption and vault |
| `donnees.js`, `regles-2026.js`, `regles-2027.js` | Version and legal rules by year (with sources) |
| `langues.js`, `lang-en.js`, `lang-ar.js`, `lang-ary.js` | Texts in French (reference), English, Arabic, Darija |
| `aide.js`, `aide-en.js`, `aide-ar.js`, `aide-ary.js` | Built-in user guide |
| `synchro.js`, `qr.js`, `jsqr.js` | Sync between two devices, QR codes |
| `pdf.js` | PDF invoices, quotes, credit notes and summaries |
| `signature.js`, `kves-automanag-cle-publique.txt`, `SIGNATURE-KVES.txt`, `SIGNATURE-KVES.sig` | Signature verification |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Offline operation and installation |
| `outils/` | Signature check (`verifier.js`), fingerprint list (`manifeste.js`) |
| `tests/` | Automated tests (Playwright) |
| `docs/` | Images for this README |

See [ARCHITECTURE.md](ARCHITECTURE.md) for details. Tests: `cd tests && npm ci && npx playwright install chromium && node run.js` (also run by GitHub on every push).

**Publish or update with GitHub Pages.** In the repository, *Add file > Upload files*, then *Settings > Pages*, branch `main`, folder `/ (root)`. For each version: update the number (`donnees.js`, `sw.js`, `version.json`, `index.html`), sign, then upload all files. Never put a private key, a backup or a recovery key in this public repository.

## Version history

| Version | What it brought |
|---|---|
| 2.1 | Quotes, credit notes, reminders, recurring invoices; legal rules by year; optional password; built-in user guide; Darija; automatic copies; sync between two devices |
| 2.0 | KVES digital signature (Ed25519) checkable in the app, badly signed updates refused |
| 1.8 | Modern, airy look, stronger security (strict policy, delay after failures), translation review |
| 1.7 | Compliance: late-payment rules (tax code), complementary right, social contribution, simulator, vault health, deregistration alerts, monthly or quarterly declaration |
| 1.6 | PDF invoices with logo, verifiable backup |
| 1.5 | French, English, Arabic; reset; background locking; backup reminders |
| 1.4 | Completed invoices: preview, total in words, due date, ICE; stronger password |
| 1.3 | Declarations (to declare, declared, paid), PDF summary, exports |
| 1.2 | Expenses and real result |
| 1.1 | Numbered invoices, business details, linked receipt |
| 1.0 | Encrypted vault, clients, activities, receipts, tax per quarter, deadlines, backup |

Full history: [MISE-A-JOUR.txt](MISE-A-JOUR.txt) (French).

## Roadmap

- Android version (APK), under study, for stronger protection of the app.
- Review by native speakers of the app's Arabic and English translations, and of the Arabic and Moroccan Darija READMEs.
- Confirmation of the legal points listed above.

## KVES apps

<table>
  <tr>
    <td width="33%" valign="top">
      <a href="https://darkangeldaoud.github.io/KVES-Auto-Manag-Vitrine/"><img src="https://darkangeldaoud.github.io/KVES-Auto-Manag-Vitrine/img/apercu.jpg" alt="Preview of Auto Manag KVES" width="100%"></a>
      <p><b>Auto Manag KVES</b><br>PDF invoices, ceiling and declarations for Moroccan auto-entrepreneurs.</p>
      <p><a href="https://auto-manag-kves.github.io/Auto-Manag-KVES/"><b>▶ Open</b></a> · <a href="https://darkangeldaoud.github.io/KVES-Auto-Manag-Vitrine/">Website</a> · <a href="https://github.com/DarkAngelDaoud/Auto-Manag-KVES">Code</a></p>
    </td>
    <td width="33%" valign="top">
      <a href="https://darkangeldaoud.github.io/KVES-Coach-Mass-Vitrine/"><img src="https://darkangeldaoud.github.io/KVES-Coach-Mass-Vitrine/img/apercu.jpg" alt="Preview of Coach-Mass KVES" width="100%"></a>
      <p><b>Coach-Mass KVES</b><br>Voice-guided workouts, meals and tracking, at home with no equipment.</p>
      <p><a href="https://coach-mass-kves.github.io/Coach-Mass-KVES/"><b>▶ Open</b></a> · <a href="https://darkangeldaoud.github.io/KVES-Coach-Mass-Vitrine/">Website</a> · <a href="https://github.com/DarkAngelDaoud/Coach-Mass-KVES">Code</a></p>
    </td>
    <td width="33%" valign="top">
      <a href="https://darkangeldaoud.github.io/badgequest-offline/"><img src="https://darkangeldaoud.github.io/badgequest-offline/docs/apercu.jpg" alt="Preview of BadgeQuest Offline" width="100%"></a>
      <p><b>BadgeQuest Offline</b><br>Quests, timer and tracking to earn GitHub badges honestly.</p>
      <p><a href="https://darkangeldaoud.github.io/badgequest-offline/"><b>▶ Open</b></a> · <a href="https://github.com/DarkAngelDaoud/badgequest-offline">Code</a></p>
    </td>
  </tr>
</table>

<p align="center">All projects: <a href="https://github.com/DarkAngelDaoud">KVES Services &amp; Tech profile</a></p>

---

© KVES · Services & Tech
