# Amazon Associates To-Do Lijst — Leia's Haircare App (LHC App)

> **Belangrijk:** Amazon Associates vereist 18+ en zakelijke/persoonlijke belastinggegevens. Maak het account dus aan op naam van **Sven / Marketing Revolution BV** (als beheerder van Leia's business).

---

## 1. Wat er allemaal mogelijk is met Amazon Associates voor LHC App

### Direct vanaf dag 1 (zodra het account is aangemaakt)
- **Losse producten + 1-klik bundels naar eigen Amazon-winkelwagentje:** via `gp/aws/cart/add.html` belanden alle gekozen bundel-items direct in het eigen Amazon-account van de gebruiker (Amazon doet betaling, verzending & tracking).
- **90-dagen winkelwagen-cookie:** bij toevoegen via de Amazon Remote Cart URL blijft Leia's commissie-tracking tot 90 dagen actief (i.p.v. 24 uur bij een normale link!).
- **Meerdere landen (Spanje, Nederland, UK, Duitsland, VS):** via aparte per-land Associate Tags + **Amazon OneLink** verdienen jullie commissie in elk land waar gebruikers bestellen.
- **Commissie op alles in het winkelwagentje:** koopt een gebruiker via Leia's link ook nog andere spullen op Amazon binnen die sessie? Dan telt dat óók mee!

### Na de eerste 3 kwalificerende verkopen (binnen 180 dagen)
- **Toegang tot Amazon PA-API 5.0 (Product Advertising API):**
  - **Live voorraadcheck** per land (`ES`, `NL`, `UK`) via een klein n8n-endpoint op jouw VPS.
  - **Automatische fallback:** is 1 item in een bundel tijdelijk uitverkocht in Spanje of Nederland, dan wisselt de app dat item automatisch om voor het ingestelde alternatief.
  - **Actuele prijzen & officiële Amazon-afbeeldingen** automatisch gesynchroniseerd (met 30 min cache).

---

## 2. Jouw To-Do Lijst (wat jij moet doen & aanleveren)

### Stap 1 — Voorbereiding (5 minuten)
- [ ] **Eigen domein of live URL klaarhebben:** je kunt starten met `https://marketingrevolution.github.io/leias-haircare-app/`, maar een eigen domein (bijv. `leiashaircare.com` of `lhc-app.com`) oogt nog sterker voor Amazon-goedkeuring.
- [ ] **Verplichte Amazon-voettekst in de app zetten** *(kan ik direct voor je toevoegen zodra je go geeft!)*:
  > *"As an Amazon Associate I earn from qualifying purchases."*

### Stap 2 — Aanmelden bij Amazon Associates (15 minuten)
- [ ] Aanmelden bij je primaire land — bijv. **Amazon.es** (`afiliados.amazon.es`) of **Amazon.nl** (`partnernet.amazon.nl`) op naam van **Sven / Marketing Revolution BV**.
- [ ] Invullen tijdens aanmelding:
  - Website/App URL (`https://marketingrevolution.github.io/leias-haircare-app/` of eigen domein)
  - Korte omschrijving: *"Personalized haircare routine & product recommendation web app matching users to haircare products by hair type."*
  - Belastinggegevens (BTW/NIF/KvK) & IBAN voor uitbetaling
- [ ] Optioneel daarna ook aanmelden bij de andere 2 kernlanden (**Amazon.nl** / **Amazon.es** / **Amazon.co.uk**) en in het Amazon-dashboard **OneLink** koppelen.

### Stap 3 — Wat ik daarna van jou nodig heb om alles live te koppelen
Stuur mij deze gegevens zodra je ze hebt (alleen de tags mogen in de app; API-keys gaan **veilig in n8n op jouw VPS**, nooit openbaar in de browser!):
- [ ] **Associate Tag per land** (bijv. `leiashaircare-es-21`, `leiashaircare-nl-21`, `leiashaircare-uk-21`) → zet ik direct in `AMAZON_STORES` in `data.js`.
- [ ] **Eerste 3 test/start-verkopen** laten lopen (via vrienden/familie, niet via je eigen account bestellen — dat staat Amazon niet toe!).
- [ ] **PA-API 5.0 Access Key + Secret Key** (zodra Amazon die na 3 verkopen vrijschakelt) → bouwen we direct 1 n8n-workflow op jouw VPS voor de **live voorraadcheck & actuele prijzen** (`STOCK_CHECK_WEBHOOK_URL`).

---

## 3. Belangrijke Amazon-regels om rekening mee te houden
1. **Nooit via je eigen affiliate-link bestellen** (Amazon keurt dat af).
2. **Alleen echte, actuele prijzen tonen** als je prijzen noemt — zodra PA-API 5.0 draait, halen we die automatisch live op (tot die tijd tonen we duidelijke *indicatieve prijzen* / *"Check live price on Amazon"*).
3. **Verplichte affiliate-melding** zichtbaar in de app/footer (*"As an Amazon Associate I earn from qualifying purchases"*).
