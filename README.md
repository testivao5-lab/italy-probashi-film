# ভাই, আমি ইতালি আসতেছি! — audio-first Remotion film

> ইতালি প্রবাসী সিরিজ · পর্ব ০১ · **৮ সিন / ১২৮ শট / ১৯,৮৬২ ফ্রেম / ১১ মিনিট ০২ সেকেন্ড**

Google Drive ফোল্ডারের সব ম্যাটেরিয়াল (screenplay, storyboard, shot list, script, narration audio) এই রিপোতে
ingest করা হয়েছে, আর সেগুলো থেকে **Remotion** দিয়ে পুরো ফিল্মটা code-based অ্যানিমেশনে বানানো হয়েছে।
রেন্ডারটা হয় **GitHub Actions**-এ, পাবলিক রিপো হওয়ায় বেশি CPU/RAM পাওয়া যায়।

**Repo:** https://github.com/testivao5-lab/italy-probashi-film

---

## যা যা আছে

```
source/                        ← Drive ফোল্ডারের অরিজিনাল ৫টি ডকুমেন্ট
public/assets/narration.wav    ← অডিও মাস্টার (662.05s · 24 kHz · mono · 16-bit · 30.3 MB)
src/assets/img/                ← ১০টি সিন-প্লেট (১৬ মিমি গ্রেইন লুক)
tools/ingest.mjs               ← ডকুমেন্ট + অডিও পার্সার → src/film/data.ts
src/film/                      ← Remotion composition (MainStory)
src/components/                ← প্রোডাকশন বাইন্ডার পাতা
.github/workflows/render.yml   ← CI রেন্ডার পাইপলাইন
```

## Ingest (`tools/ingest.mjs`)

1. `AUDIO-FIRST SCREENPLAY & CINEMATIC STORYBOARD.md` থেকে ৮টি সিন আর ১২৮টি শট পার্স করে —
   `Audio Cue`, `Visual`, `Camera`, `Movement`, `Character Animation`, speaker সহ।
2. `narration.wav` থেকে **প্রতি ১০ মিলিসেকেন্ডে RMS** বের করে, পরে **৩০৩টি silence gap** খুঁজে বের করে।
3. শটের সীমা প্রত্যাশিত সময় নয় — **আসল পজ-এ snap** করে বসায় (source doc-এর PART 4, STEP 02 অনুযায়ী)।
4. `src/film/data.ts` লেখে: `SCENES`, `SHOTS`, `PEAKS` (ওয়েভফর্ম), ফ্রেম কাউন্ট।

```bash
node tools/ingest.mjs      # data.ts নতুন করে লিখে
```

## Remotion

```bash
npm install
npm run dev                # বাইন্ডার পাতা + প্লেয়ার
npx remotion studio        # Remotion Studio (composition সম্পাদনা)
npx remotion render MainStory out/film.mp4 --concurrency=$(nproc)
npx remotion still MainStory out/frame.png --frame=4200
```

Composition: `MainStory` · 1920×1080 · 30 fps · `durationInFrames = 19862` ·
`<Audio src={staticFile('assets/narration.wav')} />` composition-এর ভেতরেই, তাই ভিডিও আর কণ্ঠ কখনো আলাদা হয় না।
সব animation frame-ভিত্তিক ও deterministic — কোনো CSS animation বা browser timer নেই (PART 6 নিয়ম)।

## GitHub Actions render

`main`-এ push করলেই `render.yml` চলে: checkout → `npm ci` → ingest → `remotion render` → MP4 artifact upload →
commit status। পাবলিক রিপো হওয়ায় runner পায় **4 vCPU / 16 GB** (private রিপোর চেয়ে বেশি), আর Actions মিনিট ফ্রি।

- artifact: `italy-probashi-ep01` (৩০ দিন থাকে)
- আবার রেন্ডার দরকার হলে: Actions ট্যাব → *Render film* → **Run workflow**
- কোনো edit পরেও করা যাবে — শটের সময়, স্টিল, স্ক্রিপ্ট — সব `src/` আর `source/`-এ, পুশ করলেই নতুন MP4

## ⚠️ টোকেন নিরাপত্তা

GitHub Personal Access Token **কোনো ফাইলে কখনো কমিট করা হয়নি** — সেটা শুধু
`Settings → Secrets and variables → Actions → RENDER_TOKEN`-এ রাখা আছে, যেখানে থাকার কথা।
টোকেনটা চ্যাটে/স্ক্রিনে পাঠানো হয়েছিল, তাই **rotate করে ফেলা ভালো** — নতুনটা দিয়ে পুরনোটা revoke করুন,
তারপর নতুনটা আবার secret-এ বসান।

---

সোর্স ডক: *AUDIO-FIRST SCREENPLAY & CINEMATIC STORYBOARD* · *Script.md* · *Italy Probashi Series AI Blueprint* ·
*Bangla Story Worlds Master Bible* · *illusion of life animation bible*
