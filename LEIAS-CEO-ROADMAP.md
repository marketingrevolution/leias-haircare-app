# Leia's CEO Roadmap & Vader-Dochter To-Do Lijst (LHC App)

> **Missie:** Leia (9 jaar) stap voor stap haar eigen echte app & eerste business laten bouwen, meedenken én straks zelf deels beheren — veilig, leerzaam en vooral superleuk!

---

## 1. Leia's Voice Idea Box (Ideeën inspreken wanneer jullie elkaar niet zien)

### Het beste idee: een verborgen "Leia's CEO Knop" in haar eigen LHC App!
- **Hoe ze erin komt:** 3× tikken op haar eigen avatar-logo in de header (of een eigen geheime 4-cijferige CEO-code).
- **Wat ze ziet:** 1 grote, vrolijke opnameknop: *"Got a new idea for LHC App? Tell Dad!"*
- **Wat er automatisch gebeurt (via n8n op Sven's VPS):**
  1. Leia spreekt haar idee in op de telefoon of iPad (audio of spraak-naar-tekst).
  2. n8n zet de opname automatisch om in tekst (via Whisper/Gemini) + maakt er een kort actiepuntje van.
  3. **Sven ontvangt het direct** (via e-mail/WhatsApp/Telegram én automatisch opgeslagen als nieuw item op Leia's ideeënlijst in het project / Marketing Dashboard AI sub-account).
  4. **Extra leuk voor Leia:** ze krijgt direct een blij schermpje van haar feestende avatar: *"Idea sent to Dad! +20 CEO Stars!"*

---

## 2. Later: Leia's Eigen "Mini-CEO Beheerpaneel" (Zelf dingen managen!)

In plaats van deze technische code-sessie rechtstreeks te delen (waar ze per ongeluk code zou kunnen breken), bouwen we later een **veilig, kindvriendelijk CEO-scherm** achter haar eigen PIN-code, gekoppeld aan een simpele database (Supabase / Marketing Dashboard AI):

- **Zelf content aanpassen (met "Goedkeuring van Papa"-knop):**
  - Haar eigen **"Leia says..."**-tips en haarverzorgingsweetjes typen of inspreken.
  - Zelf een **"Leia's Pick of the Week"** product of bundel uitkiezen.
  - Nieuwe eerlijke/grappige quizvragen voorstellen.
- **Haar eigen live CEO-cijfers bekijken:**
  - Aantal haarscans deze week
  - Populairste haartype & favoriete routine
  - Aantal nieuwe community-reviews
  - Geschatte zakgeld-commissie uit Amazon-bundels & VIP-leden

---

## 3. Gezamenlijke To-Do Lijst (Volgorde van aanpak)

### Nu / Eerstvolgende sessie samen met Leia
- [ ] **Samen door de Engelse Business Presentatie lopen** (`leias-business-presentation-en.md`) — haar eigen 2 regels: *Hoe helpen we mensen?* + *Hoe verdienen we geld?*
- [ ] **Samen door LHC App op de telefoon lopen** en Leia's eigen feedback, kleuren, favoriete producten en grappige survey-vragen noteren.

### Korte termijn (Week 1–2)
- [ ] **Leia's Voice Idea Box** inbouwen (geheime CEO-knop in LHC App → n8n → direct naar Sven).
- [ ] **Amazon Associates account aanmaken** op naam van Sven / Marketing Revolution BV (zie `AMAZON-TODO.md`) + Associate Tags voor ES, NL en UK in `data.js` zetten.
- [ ] **Marketing Dashboard AI sub-account ("Leia's Haircare")** aanmaken voor contacten, haarprofielen en automatische ml/wasfrequentie restock-reminders.

### Middellange termijn (Week 3–4)
- [ ] **Echte AI-haaranalyse & Product Scanner** aansluiten via Google AI Studio (Gemini Vision API via veilige n8n-webhook).
- [ ] **Live voorraadcheck & actuele prijzen** via Amazon PA-API 5.0 (zodra eerste 3 verkopen binnen zijn) + automatisch fallback-product.

### Later (Fase 2 — Groei!)
- [ ] **Leia's Mini-CEO Beheerpaneel** (zelf tips, Pick of the Week & live cijfers bekijken met ouder-goedkeuring).
- [ ] **Talk to Hair Expert** (Chat & Video Call met Mute/Pause) als VIP-extra.
- [ ] **Eigen mini-product van Leia** (bijv. *LHC Satin Scrunchie Set*).
