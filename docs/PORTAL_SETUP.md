# Tetra Admin Portal – Stock + Delivery (setup)

The portal lives in the website under `/admin`:

| Page | Kaam |
|---|---|
| `/admin/sell` 🧾 Nayi sale | Payment aane ke baad number, service, TV/Mobile/Personal aur plan bharo. System stock se khaali slot wala account apne aap chunta hai aur delivery message banata hai. |
| `/admin/sales/<id>` 📦 Delivery | Message edit kar sakte ho. **"WhatsApp me kholo"** dabane par customer ki chat me message likha hua khulta hai, aap khud Send dabate ho. "Bhej diya" mark karo. Account band ho jaye toh **Replacement do**: naya account milega, expiry same rahegi, aur purana account Locked ho jayega. |
| `/admin/stock` 📦 Stock | Har service ke accounts aur kitne TV/Mobile slot khaali hain. Google Sheet se seedha paste, slots aur status badlo. |
| `/admin/sales` 📋 Sales | Recent sales, **7 din / 30 din me expiry** (renewal message ek tap me), aur jo bheja nahi. Is mahine ki kamai bhi. |

Passwords database me **encrypted** rehte hain (AES-256-GCM, key `STOCK_SECRET`). Sirf delivery page par khulte hain.

## Ek baar ka setup (online, phone se bhi chalega)

### 1. Supabase (free database)
1. https://supabase.com → Sign up → **New project**. Naam `tetra`, region **Mumbai (ap-south-1)**, ek strong database password rakho.
2. Project → **Connect** → **ORMs → Prisma**. Wahan 2 URL milenge:
   - `DATABASE_URL`: port **6543** wala, aakhir me `?pgbouncer=true`
   - `DIRECT_URL`: port **5432** wala

### 2. Vercel (website + portal)
1. https://vercel.com → GitHub se login → **Add New Project** → `tetra-digital-website` repo chuno.
2. **Environment Variables** me ye daalo:
   - `DATABASE_URL`, `DIRECT_URL`: Supabase wale
   - `ADMIN_PASSWORD`: lamba password (portal login)
   - `STOCK_SECRET`: ek aur lamba random password. **Isko kabhi mat badalna**, warna purane passwords khulenge nahi. Kahin safe likh ke rakho.
   - `NEXT_PUBLIC_WHATSAPP_NUMBER`: `919772880079`
3. **Deploy**.

### 3. Database tables banana (Mac par, ek baar)
```bash
cd tetra-digital-website
npm install
# .env file me upar wale DATABASE_URL aur DIRECT_URL daalo
npx prisma db push
```

### 4. Purana stock daalna
`/admin/stock` → **Google Sheet se paste karo**:
1. Service chuno (Prime Video).
2. Accounts sheet me Prime wale 5 columns select karo: **ID | Pass | Note | TV | Mobile** → Copy → Paste.
3. TV slots / Mobile slots me bharo ki ek account me kitne user aate hain.
4. **Import karo**. Note me "Locked" ya "Personal Sold" hai toh wahi status lagega. TV/Mobile wali ginti "pehle se bhare slots" ban jaati hai.
