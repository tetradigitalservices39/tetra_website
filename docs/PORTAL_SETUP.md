# Tetra Admin Portal – Stock + Delivery (setup)

The portal lives in the website under `/admin`. Website par admin ka koi link nahi hai. Browser me khud `/admin` likh kar kholo (jaise `tetra.digital/admin`). Password Vercel ke `ADMIN_PASSWORD` me rakhte hain.

Phone par neeche tab bar hai (Home · Nayi sale · Stock · Sales · Bhejo · Leads). Desktop par yahi links upar hain.

| Page | Kaam |
|---|---|
| `/admin` 🏠 Home | Aaj ki aur is mahine ki sale, naye leads, jo bheja nahi, renewal/expire list (WhatsApp msg button), aur kis service me kitna stock khaali hai. |
| `/admin/sell` 🧾 Nayi sale | Payment aane ke baad number, service, TV/Mobile/Personal aur plan bharo. System stock se khaali slot wala account apne aap chunta hai aur delivery message banata hai. |
| `/admin/sales/<id>` 📦 Delivery | Message edit kar sakte ho. **"WhatsApp me kholo"** dabane par customer ki chat me message likha hua khulta hai, aap khud Send dabate ho. "Bhej diya" mark karo. Account band ho jaye toh **Replacement do**: naya account milega, expiry same rahegi, aur purana account Locked ho jayega. |
| `/admin/stock` 📦 Stock | Har service ke accounts aur kitne TV/Mobile slot khaali hain. Google Sheet se seedha paste, slots aur status badlo. |
| `/admin/sales` 📋 Sales | Recent sales, **7 din / 30 din me expiry** (renewal message ek tap me), aur jo bheja nahi. Is mahine ki kamai bhi. |
| `/admin/leads` 👥 Leads | Website par jisne bhi number diya (10% OFF popup ya cart). **WhatsApp** button se 10% OFF wala message likha hua khulta hai. Status: Naye / Baat hui / Customer bane / Chhod diya. Excel (CSV) download. |
| `/admin/send` 📨 Message bhejo | Leads aur customers ko **ek-ek karke** message. Ek tap → us number ki WhatsApp chat khulti hai, message likha hua → aap Send dabao → wapas aao, agla number tayyar. 5 list: Naye leads (website wale pehle, phir purani WhatsApp chat wale AI score ke hisaab se; Prime/Netflix/... filter), Follow-up (3+ din pehle message gaya), Renewal (7 din me khatam), Expire ho gaye (30 din), Purane customer (30+ din pehle khatam, mahine me ek baar). Text "Badlo" se apna bhi likh sakte ho. |
| `/admin/logs` 📊 Message logs | Admin panel se kitni WhatsApp chats kholi gayi: aaj, 7 din, 30 din, total, roz ka chart, kis list se kitne, aur sabse naye numbers. |
| `/admin/products` 🛍️ Products | Website ke plans: price, MRP, naam, badge badlo, hide/show karo, naya product add karo. |

## Phone se kaise use kare
1. Phone ke Chrome/Safari me apni website ka `/admin` kholo aur login karo.
2. Menu → **Add to Home screen**. Ab app jaisa icon ban jayega, seedha admin khulega.
3. **Bhejo** tab → list chuno → **WhatsApp kholo**. Chat me message likha milega, Send dabao, browser par wapas aao. Agla number already ready hoga.
4. Phone me WhatsApp aur WhatsApp Business dono hain toh phone puchhega kisse kholna hai: **Business** chuno (9772880079 wala) aur "Always" kar do.

Dhyan rahe: ek din me bahut saare naye numbers ko message karne par WhatsApp number block kar sakta hai. Page 40 message ke baad yaad dilata hai. Roz thode-thode bhejo, aur jo mana kare use **Hatao** dabao.

## Website par 10% OFF aur welcome
- **Naya visitor:** 2–3 second baad popup aata hai: "Get 10% OFF". Number dete hi woh **Leads** me save ho jata hai aur cart me `WELCOME10` (10% off) apne aap lag jata hai. WhatsApp order message me discount aur number dono aate hain.
- **Jo pehle se database me hai** (portal se sale hui ho): agar plan expire ho gaya hai toh pehle **"Your plan has expired"** popup aata hai (Renew on WhatsApp button), phir **Welcome back** message. Expire nahi hua toh sirf Welcome back.
- Customer ko sirf service ka naam aur date dikhti hai. Naam, ID ya password kabhi website par nahi aate.
- Jo pehle khareed chuka hai use 10% OFF nahi milta, sirf naye logon ko.

Passwords database me **encrypted** rehte hain (AES-256-GCM, key `STOCK_SECRET`). Sirf delivery page par khulte hain.

## Ek baar ka setup (online, phone se bhi chalega)

### 1. Supabase (free database)
1. https://supabase.com → Sign up → **New project**. Naam `tetra`, region **Mumbai (ap-south-1)**, ek strong database password rakho.
2. Project → **Connect** → **ORMs → Prisma**. Wahan 2 URL milenge:
   - `DATABASE_URL`: port **6543** wala, aakhir me `?pgbouncer=true`
   - `DIRECT_URL`: port **5432** wala

### 2. Vercel (website + portal)
1. https://vercel.com → us GitHub account se login jahan repo hai → **Add New Project** → `tetra-digital-website` repo → **Import**. Framework apne aap Next.js aayega, kuch badalna nahi.
2. **Environment Variables** me ye daalo:
   - `DATABASE_URL`, `DIRECT_URL`: Supabase wale
   - `ADMIN_PASSWORD`: aapka admin password (yahi `/admin` login me lagega). Ye sirf Vercel me rakho, GitHub code me nahi.
   - `STOCK_SECRET`: ek aur lamba random password. **Isko kabhi mat badalna**, warna purane passwords khulenge nahi. Kahin safe likh ke rakho.
   - `NEXT_PUBLIC_WHATSAPP_NUMBER`: `919772880079`
   - `NEXT_PUBLIC_SITE_URL`: website ka pura address (jaise `https://tetra-digital.vercel.app`)
3. **Deploy**. Pehla deploy tables ke bina bhi ban jayega; step 3 ke baad site poori chalegi.

### 3. Database tables banana (Mac par, ek baar)
```bash
cd tetra-digital-website
npm install
# .env file me upar wale DATABASE_URL aur DIRECT_URL daalo
npx prisma db push
npm run db:seed     # sirf pehli baar: website ke products/categories database me daalta hai
```
Iske baad prices `/admin/products` se badlo.

### 4. Purana stock daalna
`/admin/stock` → **Google Sheet se paste karo**:
1. Service chuno (Prime Video).
2. Accounts sheet me Prime wale 5 columns select karo: **ID | Pass | Note | TV | Mobile** → Copy → Paste.
3. TV slots / Mobile slots me bharo ki ek account me kitne user aate hain.
4. **Import karo**. Note me "Locked" ya "Personal Sold" hai toh wahi status lagega. TV/Mobile wali ginti "pehle se bhare slots" ban jaati hai.
