# Invoice SaaS - Fakturačný nástroj

Profesionálny fakturačný systém pre freelancerov a malé firmy s podporou predplatného.

## ⚡ Čo to dokáže?

- Vytváranie faktúr s PDF exportom
- Správa klientov
- Sledovanie statusov (koncept, odoslaná, zaplatená, po splatnosti)
- Stripe platobná brána pre predplatné
- Viacero mien (EUR, USD, CZK)
- Admin panel
- Responzívny dizajn

## 🚀 Ako to spustiť

### Lokálne

```bash
# 1. Inštalácia balíčkov
npm install

# 2. Uprav .env súbor
# PORT=3000
# SESSION_SECRET=tvoj_tajny_kluc

# 3. Spustenie
npm start
```

Otvor `http://localhost:3000`

### Nasadenie na produkciu (3 spôsoby)

#### A) Render.com (najjednoduchšie - zadarmo)

1. Registrácia na https://render.com
2. New Web Service → pripoj GitHub repo
3. Settings:
   - Build Command: `npm install`
   - Start Command: `node server.js`
4. Add Environment Variables (podľa .env)
5. Deploy → hotovo za 5 minút

#### B) Railway.app

1. Registrácia na https://railway.app
2. New Project → Deploy from GitHub repo
3. Add variables z .env
4. Railway automaticky detekuje Node.js

#### C) Vlasný VPS

```bash
git clone https://github.com/tvojrepo/invoice-saas.git
cd invoice-saas
npm install --production
npm install -g pm2
pm2 start server.js --name invoice-saas
```

## 💳 Stripe nastavenie (platby)

1. Registrácia na https://stripe.com
2. V dashboarde získaj:
   - `STRIPE_SECRET_KEY` (sk_...)
   - `STRIPE_WEBHOOK_SECRET` (whsec_...)
3. Pridaj do `.env`
4. Stripe webhook: https://tvoja-domena.com/stripe/webhook

## 🛠 Vytvorenie admin účtu

Pri prvom spustení si zaregistruj účet. Pre povýšenie na admina:

```bash
# Spustíš SQLite konzolu
npm install -g sqlite3
sqlite3 data/invoices.db
UPDATE users SET role = 'admin' WHERE email = 'tvoj@email.sk';
.exit
```

Alebo v kóde v `database.js`:
```sql
UPDATE users SET role = 'admin' WHERE email = 'tvoj@email.sk';
```

Potom sa ti v menu zobrazí Admin panel.

## 💰 Ako na tom zarobiť

### 1. Predaj ako SaaS (mesačné predplatné)

- **Free tier**: 10 faktúr mesačne zadarmo (láka ľudí)
- **PRO tier**: €9/mesiac neobmedzené faktúry
- 100 platiacich zákazníkov = €900/mesiac pasívneho príjmu

### 2. Kde predávať

| Platforma | Popis | Cena |
|-----------|-------|------|
| **AppSumo** | Lifetime deal pre prvých zákazníkov | $39-99 lifetime |
| **Gumroad** | Predaj zdrojového kódu | €49-149 jednorazovo |
| **CodeCanyon** | Trh s PHP/JS skriptami | $20-60 |
| **Vlastný web** | Tvoja doména + Stripe | 100% marža |

### 3. Marketing (ako získať zákazníkov)

- **Facebook skupiny** pre freelancerov a SZČO
- **Reddit** (r/Slovakia, r/czech, r/freelance)
- **Instagram/TikTok** - krátke videá ako fakturuješ
- **Zadarmo prvý mesiac** - nech ľudia otestujú
- **Affiliate program** - daj 20% províziu za referral

### 4. Target market (Slovensko + Česko)

- **SZČO / živnostníci**: ~500 000 v SK + 1M v CZ
- **Malé s.r.o.**: ~300 000 v SK
- **Freelanceri**: dizajnéri, programátori, copywriteri, fotografovia

### 5. Cenové plány (odporúčame)

| Plán | Cena | Limit |
|------|------|-------|
| Free | €0 | 5 faktúr/mesiac |
| Pro | €9/mesiac | Neobmedzene |
| Pro ročne | €89/rok | 2 mesiace zadarmo |

### 6. Automatizácia predaja

Appka je postavená tak, že:
- Používatelia sa registrujú sami
- Free tier používajú automaticky
- Keď minú limit, sú tlačení k predplatnému
- Stripe spracúva platby automaticky
- Ty len sleduješ prichádzajúce peniaze

## 📁 Štruktúra projektu

```
invoice-saas/
├── server.js          # Hlavný server
├── database.js        # Databáza a schéma
├── .env               # Konfigurácia
├── routes/
│   ├── auth.js        # Login/register
│   ├── invoices.js    # Faktúry CRUD
│   ├── clients.js     # Klienti CRUD
│   ├── admin.js       # Admin panel
│   └── middleware.js   # Autentifikácia
├── views/             # EJS šablóny
├── public/            # CSS, JS
└── utils/
    ├── pdf.js          # Generovanie PDF
    └── helpers.js      # Pomocné funkcie
```

## 🔧 Technológie

- **Backend**: Node.js, Express
- **Databáza**: SQLite (better-sqlite3)
- **PDF**: PDFKit
- **Platby**: Stripe
- **Auth**: JWT
- **Šablóny**: EJS
- **Štýly**: Custom CSS (Inter font)

## 📝 Poznámky

- Stripe webhook endpoint je pripravený na doplnenie v `routes/subscription.js`
- Pre plnú funkčnosť Stripe platieb treba doplniť Stripe Checkout Session vytvorenie
- Databáza sa automaticky vytvorí pri prvom spustení
- Pre ostrú prevádzku odporúčame PostgreSQL namiesto SQLite (jednoduchá zmena)
