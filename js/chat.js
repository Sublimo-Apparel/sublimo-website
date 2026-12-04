/* ==========================================================================
   Sublimo Assistant: a chat helper on every page.
   It answers common questions from the shop's own info (prices, fabrics,
   timelines, payment, delivery, sizes) and hands anything else to Messenger.
   It runs entirely in the browser: no server, no API key, no cost.
   To change an answer, edit the ANSWERS below.
   ========================================================================== */
(function () {
  const D = window.SUBLIMO || {};
  const MSGR = "https://m.me/sublimoph";
  const STORE = "sublimo-chat";

  /* ---------- Shop facts (keep in sync with the Products and How to order pages) ---------- */
  const PRICES = [
    { k: ["jersey set", "jersey", "jerseys", "set", "terno", "basketball"], en: "Jersey set (top and shorts)", tl: "Jersey set (pang-itaas at shorts)", p: "₱850", note: { en: "Top ₱450 · shorts ₱450", tl: "Pang-itaas ₱450 · shorts ₱450" } },
    { k: ["singlet", "sando", "sleeveless"], en: "Singlet", tl: "Singlet", p: "₱450" },
    { k: ["t-shirt", "tshirt", "t shirt", "shirt", "shirts", "tee", "damit", "class shirt", "org shirt"], en: "T-shirt", tl: "T-shirt", p: "₱500" },
    { k: ["polo", "polo shirt", "uniform", "uniporme", "office"], en: "Polo shirt", tl: "Polo shirt", p: "₱600" },
    { k: ["chinese collar", "chinese", "mandarin", "collar", "half zip"], en: "Chinese collar", tl: "Chinese collar", p: "₱600" },
    { k: ["long sleeves", "long sleeve", "longsleeve", "longsleeves", "mahabang manggas"], en: "Long sleeves", tl: "Long sleeves", p: "₱700" },
    { k: ["warmer", "warmers", "hoodie", "jacket", "warm up", "warm-up"], en: "Warmer", tl: "Warmer", p: "₱800" }
  ];

  const L = (en, tl) => ({ en, tl });
  const link = (label, href, primary) => ({ label, href, primary });
  const msgrBtn = q => link(L("Message us on Messenger", "I-message kami sa Messenger"), MSGR + (q ? "?text=" + encodeURIComponent(q) : ""), true);

  /* ---------- Answers: each has keywords (English + Tagalog) and a reply ---------- */
  const ANSWERS = [
    { id: "human", k: ["person", "human", "agent", "staff", "someone", "talk to", "speak", "call", "contact", "kausap", "tao", "makausap", "tawag", "facebook", "instagram", "tiktok"],
      reply: () => L(
        "Sure! Our team answers fastest on Messenger. You can also find us on Facebook (sublimoph), Instagram (@sublimo.25) and TikTok (@sublimoapparel).",
        "Sige po! Pinakamabilis kaming sumagot sa Messenger. Nasa Facebook (sublimoph), Instagram (@sublimo.25) at TikTok (@sublimoapparel) din kami."),
      links: q => [msgrBtn(q), link(L("Contact page", "Contact page"), "order.html#contact")] },

    { id: "price", k: ["price", "prices", "pricing", "cost", "how much", "rate", "rates", "quote", "budget", "magkano", "presyo", "halaga", "singil", "mahal", "mura"],
      reply: (q, tl) => {
        const items = matchItems(q);
        const list = (items.length ? items : PRICES).map(i => `• ${tl ? i.tl : i.en}: starts at ${i.p}${i.note ? ` (${tl ? i.note.tl : i.note.en})` : ""}`.replace("starts at", tl ? "simula" : "starts at")).join("\n");
        return L(
          `Here are our starting prices:\n${list}\n\nFinal prices still vary depending on the fabric and the number of pieces, and sizes 2XL and up add ₱30 per size (2XL +₱30, 3XL +₱60, 4XL +₱90). Send us your design and quantity for an exact quote.`,
          `Ito po ang aming simulang presyo:\n${list}\n\nNagbabago pa ang final na presyo depende sa tela at dami ng piraso, at may dagdag na ₱30 bawat size mula 2XL (2XL +₱30, 3XL +₱60, 4XL +₱90). I-send lang ang design at dami para sa eksaktong quote.`);
      },
      links: q => [link(L("See all prices", "Tingnan ang presyo"), "products.html#prices")] },

    { id: "time", k: ["how long", "how many days", "days", "when", "ready", "deadline", "rush", "urgent", "asap", "fast", "faster", "soon", "turnaround", "gaano katagal", "ilang araw", "kailan", "matatapos", "matapos", "agad", "madalian", "bilis"],
      reply: () => L(
        "Standard orders take 5–7 days and bulk orders 10–21 days, depending on our production load.\n\nNeed it sooner? Rush orders are ready in 1–4 days: +₱50 per shirt for more than 10 pcs, or a ₱500 rush fee for less than 10 pcs.",
        "5–7 araw po ang standard at 10–21 araw ang bulk, depende sa dami ng aming ginagawa.\n\nKailangan agad? Handa ang rush order sa loob ng 1–4 na araw: +₱50 bawat shirt kapag higit 10 pcs, o ₱500 rush fee kapag kulang sa 10 pcs."),
      links: () => [link(L("Rush fees", "Rush fees"), "order.html#payment")] },

    { id: "pay", k: ["pay", "payment", "payments", "gcash", "bank", "transfer", "downpayment", "down payment", "dp", "cash", "installment", "bayad", "magbayad", "paunang"],
      reply: () => L(
        "We do 50/50: a 50% downpayment to start production, and the remaining 50% before release. We accept cash, GCash and bank transfer.",
        "50/50 po: 50% downpayment para masimulan, at ang natitirang 50% bago i-release. Tumatanggap kami ng cash, GCash at bank transfer."),
      links: () => [link(L("Fees and payment", "Bayad at fees"), "order.html#payment")] },

    { id: "ship", k: ["deliver", "delivery", "ship", "shipping", "pickup", "pick up", "pick-up", "j&t", "jnt", "courier", "where", "location", "address", "located", "shop", "store", "branch", "saan", "hatid", "ihatid", "padala", "ipadala", "lugar", "tabaco", "albay"],
      reply: () => L(
        "Our shop is in Tabaco City, Albay. You can pick up there, get free delivery within Tabaco City, or we ship anywhere in the Philippines via J&T.",
        "Nasa Tabaco City, Albay po ang aming shop. Puwedeng i-pickup doon, libre ang delivery sa loob ng Tabaco City, o ipapadala namin kahit saan sa Pilipinas sa J&T."),
      links: () => [link(L("Contact and location", "Contact at lokasyon"), "order.html#contact")] },

    { id: "layout", k: ["design", "layout", "mockup", "mock up", "artwork", "artist", "logo", "own design", "no design", "idea", "drawing", "wala pang design", "disenyo", "gawan", "gagawa"],
      reply: () => L(
        "No design yet? Our layout artists will make a print-ready mockup for you. It's FREE for 10 pcs and up, and ₱500 for less than 10 pcs. You can also send your own logo or design. You approve the mockup before we print.",
        "Wala pang design? Gagawan ka ng print-ready na mockup ng aming layout artists. LIBRE sa 10 pcs pataas, at ₱500 kapag kulang sa 10 pcs. Puwede ring ipadala ang sarili mong logo o design. I-a-approve mo muna ang mockup bago namin i-print."),
      links: () => [link(L("Browse our designs", "Tingnan ang designs"), "products.html#studio")] },

    { id: "min", k: ["minimum", "min", "few", "small order", "one piece", "1 piece", "1 pc", "1pc", "single", "only one", "kaunti", "konti", "isa lang", "isang piraso", "ilan ang minimum"],
      reply: () => L(
        "Yes, we take small orders too! For less than 10 pcs there's a ₱500 layout fee (the layout is free for 10 pcs and up).",
        "Opo, tumatanggap kami ng maliliit na order! Kapag kulang sa 10 pcs, may ₱500 na layout fee (libre ang layout sa 10 pcs pataas)."),
      links: () => [] },

    { id: "size", k: ["size", "sizes", "sizing", "fit", "measure", "measurement", "chart", "kids", "kid", "children", "adult", "xs", "2xl", "3xl", "4xl", "5xl", "plus size", "big size", "malaki", "small", "medium", "large", "sukat", "laki", "bata"],
      reply: () => L(
        "We make sizes from kids to adults. Sizes 2XL and up add ₱30 per size (2XL +₱30, 3XL +₱60, 4XL +₱90). To find your fit, lay a shirt that fits you well flat on a table, measure it, and compare it with our size chart.",
        "May sizes po kami mula bata hanggang adult. May dagdag na ₱30 bawat size mula 2XL (2XL +₱30, 3XL +₱60, 4XL +₱90). Para malaman ang tamang size, ilatag ang damit na sakto sa iyo, sukatin, at ikumpara sa aming size chart."),
      links: () => [link(L("Open the size chart", "Buksan ang size chart"), "order.html#sizes")] },

    { id: "fabric", k: ["fabric", "fabrics", "material", "cloth", "gsm", "drifit", "dri fit", "dri-fit", "mesh", "ribstop", "aircool", "polydex", "lacoste", "hexagon", "pineapple", "thick", "thin", "breathable", "tela", "makapal", "manipis", "presko"],
      reply: (q, tl) => {
        const list = (D.FABRICS || []).map(f => `• ${f.n} (${f.g} GSM): ${tl ? f.tl : f.en}`).join("\n");
        return L(
          `We have ${(D.FABRICS || []).length || 8} fabric options:\n${list}\n\nNot sure which to pick? Tell us the sport and weather and we'll help you choose.`,
          `May ${(D.FABRICS || []).length || 8} klase kami ng tela:\n${list}\n\nHindi sigurado? Sabihin lang ang laro at panahon at tutulungan ka naming pumili.`);
      },
      links: () => [link(L("See fabrics", "Tingnan ang tela"), "products.html#fabrics")] },

    { id: "names", k: ["name", "names", "number", "numbers", "surname", "pangalan", "numero", "apelyido"],
      reply: () => L(
        "Yes! Our jersey sets are fully sublimated with names and numbers included. For other items, just tell us what you need and we'll include it in your quote.",
        "Opo! Kasama na ang pangalan at numero sa aming jersey set, full sublimation. Sa ibang item, sabihin lang ang kailangan at isasama namin sa quote."),
      links: () => [] },

    { id: "order", k: ["order", "how to order", "process", "steps", "start", "avail", "buy", "purchase", "paano", "umorder", "mag order", "mag-order", "bumili", "proseso"],
      reply: () => L(
        "Ordering takes 3 steps:\n1. Message us on Messenger with your idea, logo, colors and quantity.\n2. We make the layout. Approve it, then pay a 50% downpayment.\n3. We print it. Pay the rest before release, then pick up or get it delivered.",
        "3 hakbang lang po:\n1. I-message kami sa Messenger kasama ang idea, logo, kulay at dami.\n2. Gagawin namin ang layout. I-approve ito, saka magbayad ng 50% downpayment.\n3. Ipi-print namin. Bayaran ang natitira bago i-release, saka i-pickup o ipa-deliver."),
      links: q => [msgrBtn(q), link(L("How to order", "Paano umorder"), "order.html#steps")] },

    { id: "thanks", k: ["thanks", "thank you", "thank", "ty", "salamat", "maraming salamat", "ok", "okay", "great", "nice", "sige"],
      reply: () => L("You're welcome! Anything else you'd like to know?", "Walang anuman po! May iba pa ba kayong gustong malaman?"), links: () => [] },

    { id: "hi", k: ["hi", "hello", "hey", "good morning", "good afternoon", "good evening", "kumusta", "musta", "magandang umaga", "magandang hapon", "magandang gabi", "helo", "yo"],
      reply: () => L("Hi! How can I help? Ask me about prices, fabrics, how long orders take, payment, delivery or sizes.", "Hello po! Paano ako makakatulong? Magtanong tungkol sa presyo, tela, tagal ng order, bayad, delivery o sizes."), links: () => [] }
  ];

  const QUICK = [
    { q: L("How much?", "Magkano?"), say: L("How much are your prices?", "Magkano po ang presyo?") },
    { q: L("How long?", "Ilang araw?"), say: L("How long does an order take?", "Gaano katagal bago matapos?") },
    { q: L("Free layout?", "Libre ang layout?"), say: L("Do you make the design?", "Kayo ba ang gagawa ng design?") },
    { q: L("Payment", "Bayad"), say: L("How do I pay?", "Paano magbayad?") },
    { q: L("Delivery", "Delivery"), say: L("Do you deliver?", "Nagde-deliver ba kayo?") },
    { q: L("Fabrics", "Tela"), say: L("What fabrics do you have?", "Anong tela ang meron kayo?") },
    { q: L("Sizes", "Sizes"), say: L("What sizes do you have?", "Anong sizes ang meron?") },
    { q: L("Talk to a person", "Makausap ang tao"), say: L("I want to talk to a person", "Gusto ko pong makausap ang tao") }
  ];

  /* ---------- Matching ---------- */
  const norm = s => " " + String(s || "").toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9ñ&'₱\s-]/g, " ").replace(/\s+/g, " ").trim() + " ";
  const has = (q, w) => q.includes(" " + w + " ") || (w.length > 4 && q.includes(w));
  function matchItems(raw) { const q = norm(raw); return PRICES.filter(i => i.k.some(w => has(q, w))); }
  const TL_WORDS = /\b(po|magkano|ba|ang|ng|mga|paano|saan|ilan|pwede|puwede|kayo|ninyo|niyo|salamat|opo|gaano|kailan|meron|may|gusto|wala|sana|naman|lang)\b/i;
  const siteTL = () => document.querySelector('[data-lang="tl"]')?.getAttribute("aria-pressed") === "true";

  function intentOf(q) {
    let best = null, score = 0;
    for (const a of ANSWERS) {
      const s = a.k.reduce((n, w) => n + (has(q, w) ? (w.includes(" ") ? 2 : 1) : 0), 0);
      if (s > score) { best = a; score = s; }
    }
    return best;
  }

  /* ---------- Summary for Messenger ----------
     When someone taps a Messenger button in the chat, their questions so far are put into the
     Messenger message box (m.me ?text=), so our team sees them. The customer only taps Send. */
  const TOPIC = { price: ["price", "presyo"], time: ["how long it takes", "tagal ng order"], pay: ["payment", "bayad"], ship: ["delivery", "delivery"],
    layout: ["layout", "layout"], min: ["small order", "kaunting order"], size: ["sizes", "sizes"], fabric: ["fabric", "tela"], names: ["names and numbers", "pangalan at numero"] };
  function summary() {
    const mine = history.filter(m => m.from === "me").map(m => m.text.trim()).filter(Boolean);
    const tl = siteTL() || TL_WORDS.test(mine.join(" "));
    const opener = tl ? "Hi Sublimo! Galing ako sa website ninyo at gusto ko sanang magtanong tungkol sa order." : "Hi Sublimo! I'm coming from your website and I'd like to ask about an order.";
    const all = mine.join(" \n ");
    const items = PRICES.filter(i => i.k.some(w => has(norm(all), w))).map(i => i.en.replace(/ \(.*\)/, ""));
    const qty = [...all.toLowerCase().matchAll(/\b(\d{1,4})\s*(pcs?|pieces?|piraso|sets?|shirts?|jerseys?|polos?|singlets?|warmers?)\b/g)].pop();
    const sizes = [...new Set((all.match(/\b([2-6]\s?xl|xxx?l)\b/gi) || []).map(z => z.toUpperCase().replace(/\s/g, "")))];
    const topics = [...new Set(mine.map(t => intentOf(norm(t))).filter(a => a && TOPIC[a.id]).map(a => TOPIC[a.id][tl ? 1 : 0]))];
    // Each question with the assistant's answer under it, so the team can check that the answer was right
    const seen = new Set(), pairs = [];
    history.forEach((m, j) => {
      const q = m.from === "me" && m.text.trim();
      if (!q || seen.has(q) || ["hi", "thanks", "human", "order"].includes(intentOf(norm(q))?.id)) return;
      seen.add(q); const a = history[j + 1]; pairs.push({ q, a: a && a.from === "bot" ? a.text : "" });
    });
    const qs = pairs.slice(-6);
    const want = [items.join(", "), qty ? qty[1] + " pcs" : "", sizes.length ? (tl ? "size " : "sizes ") + sizes.join(", ") : ""].filter(Boolean).join(" · ");
    // Nothing asked yet (or only "talk to a person"): just a friendly opener, so the chat doesn't start empty
    if (!want && !topics.length && !qs.length) return { text: opener, tl, empty: true };
    const lines = [tl ? "Hi Sublimo! Galing ako sa website ninyo." : "Hi Sublimo! I'm coming from your website."];
    if (want) lines.push((tl ? "Interesado sa: " : "Interested in: ") + want);
    if (topics.length) lines.push((tl ? "Tinanong: " : "Asked about: ") + topics.join(", "));
    const head = lines.slice();
    // Messenger only takes a link up to about 2,000 characters, so answers are shortened to fit (newest questions are kept)
    const cut = (t, n) => { t = t.replace(/:\s*\n+\s*•?\s*/g, ": ").replace(/\s*\n+\s*•?\s*/g, " · ").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1).trim() + "…" : t; };
    const build = (list, n) => head.concat(list.length ? ["", tl ? "Mga tanong ko at sagot ng assistant:" : "My questions and the assistant's answers:"] : [],
      ...list.map((p, i) => [`${i + 1}. ${cut(p.q, 140)}`].concat(p.a ? [`   ↳ Assistant: ${cut(p.a, n)}`] : []))).join("\n");
    let list = qs, n = 220, text = build(list, n);
    while (encodeURIComponent(text).length > 1900) {
      if (n > 90) n -= 40; else if (list.length > 1) list = list.slice(1); else break;
      text = build(list, n);
    }
    return { text, tl, head, pairs };
  }

  function answer(raw) {
    const q = norm(raw), tl = siteTL() || TL_WORDS.test(raw);
    let best = intentOf(q);
    // "just 3 pieces", "5 pcs lang": fewer than 10 pieces is a small-order question
    const few = raw.toLowerCase().match(/\b(\d{1,2})\s*(pcs?|pieces?|piraso|shirts?|jerseys?)\b/);
    if (few && +few[1] < 10 && (!best || ["order", "price", "hi", "thanks"].includes(best.id))) best = ANSWERS.find(a => a.id === "min");
    // Only an item named ("polo?") counts as a price question
    if ((!best || ["hi", "thanks"].includes(best.id)) && matchItems(raw).length) best = ANSWERS.find(a => a.id === "price");
    if (!best) return {
      text: tl ? "Pasensya na, hindi ko pa alam ang sagot diyan. Mas masasagot ito ng aming team sa Messenger. Ipapadala ko ang tanong mo." : "Sorry, I'm not sure about that one yet. Our team can answer it on Messenger. I'll send them your question.",
      links: [msgrBtn(raw)].map(l => ({ ...l, label: tl ? l.label.tl : l.label.en }))
    };
    const r = best.reply(raw, tl);
    return { text: tl ? r.tl : r.en, links: best.links(raw).map(l => ({ ...l, label: tl ? l.label.tl : l.label.en })) };
  }

  /* ---------- UI ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  let history = [];
  try { history = JSON.parse(sessionStorage.getItem(STORE) || "[]"); } catch (e) {}
  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(history.slice(-30))); } catch (e) {} };

  const ui = document.createElement("div");
  ui.className = "sbot";
  ui.innerHTML = `
    <button type="button" class="sbot-launch" aria-expanded="false" aria-controls="sbot-panel">
      <svg viewBox="0 0 24 24" class="sbot-ico-open" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5v-8z" fill="currentColor"/><circle cx="8.5" cy="9.5" r="1.2" fill="#04110e"/><circle cx="12" cy="9.5" r="1.2" fill="#04110e"/><circle cx="15.5" cy="9.5" r="1.2" fill="#04110e"/></svg>
      <svg viewBox="0 0 24 24" class="sbot-ico-close" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>
      <span class="sbot-launch-label"></span>
    </button>
    <section id="sbot-panel" class="sbot-panel" role="dialog" aria-modal="false" aria-labelledby="sbot-title" hidden>
      <header class="sbot-head">
        <span class="sbot-avatar" aria-hidden="true"><svg viewBox="0 0 874 729"><polygon points="79,0 273,0 166,175 166,563 313,563 436,365 631,365 405,729 0,729 0,127"/><polygon points="468,0 874,0 874,603 795,729 600,729 708,555 708,166 560,166 436,365 243,365"/></svg></span>
        <div><p id="sbot-title" class="sbot-title">Sublimo Assistant</p><p class="sbot-sub"></p></div>
        <button type="button" class="sbot-x" aria-label="Close chat">×</button>
      </header>
      <div class="sbot-log" role="log" aria-live="polite"></div>
      <div class="sbot-quick" role="group"></div>
      <form class="sbot-form" autocomplete="off">
        <input class="sbot-input" type="text" maxlength="300" enterkeyhint="send">
        <button class="sbot-send" type="submit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5L4 12z" fill="currentColor"/></svg></button>
      </form>
      <p class="sbot-foot"></p>
      <div class="sbot-sum" hidden>
        <div class="sbot-sum-head"><p class="sbot-sum-title"></p><button type="button" class="sbot-x sbot-sum-x" aria-label="Back to chat">×</button></div>
        <p class="sbot-sum-note"></p>
        <div class="sbot-sum-body"></div>
        <div class="sbot-sum-actions">
          <button type="button" class="sbot-link" data-sum="img"></button>
          <button type="button" class="sbot-link" data-sum="copy"></button>
          <a class="sbot-link is-primary" data-sum="go" target="_blank" rel="noopener"></a>
        </div>
      </div>
    </section>`;
  document.body.appendChild(ui);

  const $ = s => ui.querySelector(s);
  const launch = $(".sbot-launch"), panel = $(".sbot-panel"), log = $(".sbot-log"), input = $(".sbot-input"), quick = $(".sbot-quick");
  const tlNow = () => siteTL();

  function labels() {
    const tl = tlNow();
    $(".sbot-launch-label").textContent = tl ? "May tanong?" : "Questions?";
    launch.setAttribute("aria-label", tl ? "Buksan ang chat" : "Open chat");
    $(".sbot-sub").textContent = tl ? "Agad na sagot · o kausapin ang team" : "Instant answers · or chat with our team";
    input.placeholder = tl ? "Itanong dito…" : "Type your question…";
    $(".sbot-send").setAttribute("aria-label", tl ? "Ipadala" : "Send");
    $(".sbot-foot").textContent = tl ? "Automated na sagot. Para sa eksaktong quote, sasagot ang team sa Messenger." : "Automated answers. For an exact quote, our team replies on Messenger.";
    quick.setAttribute("aria-label", tl ? "Mabilis na tanong" : "Quick questions");
    quick.innerHTML = QUICK.map((c, i) => `<button type="button" data-q="${i}">${esc(tl ? c.q.tl : c.q.en)}</button>`).join("");
  }

  const bubble = m => {
    const links = (m.links || []).map(l => {
      const ext = /^https?:/.test(l.href);
      return `<a class="sbot-link${l.primary ? " is-primary" : ""}" href="${esc(l.href)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${esc(typeof l.label === "string" ? l.label : (tlNow() ? l.label.tl : l.label.en))}</a>`;
    }).join("");
    return `<div class="sbot-msg ${m.from === "me" ? "is-me" : "is-bot"}"><p>${esc(m.text).replace(/\n/g, "<br>")}</p>${links ? `<div class="sbot-links">${links}</div>` : ""}</div>`;
  };
  const render = () => {
    log.innerHTML = history.map(bubble).join("");
    const last = log.lastElementChild;   // show the start of a long answer, not its end
    log.scrollTop = last && last.classList.contains("is-bot") && last.offsetHeight > log.clientHeight - 24
      ? log.scrollTop + last.getBoundingClientRect().top - log.getBoundingClientRect().top - 12 : log.scrollHeight;
  };

  function greet() {
    if (history.length) return;
    const tl = tlNow();
    history.push({ from: "bot", text: tl
      ? "Hi! Ako ang Sublimo Assistant. Magtanong tungkol sa presyo, tela, tagal ng order, bayad, delivery o sizes. Para sa quote, ikokonekta kita sa aming team sa Messenger."
      : "Hi! I'm the Sublimo Assistant. Ask me about prices, fabrics, how long orders take, payment, delivery or sizes. For a quote, I'll connect you with our team on Messenger." });
    save();
  }

  let busy = false;
  function ask(text) {
    text = String(text || "").trim(); if (!text || busy) return;
    history.push({ from: "me", text }); render(); save();
    busy = true;
    log.insertAdjacentHTML("beforeend", `<div class="sbot-msg is-bot sbot-typing" aria-label="typing"><span></span><span></span><span></span></div>`);
    log.scrollTop = log.scrollHeight;
    setTimeout(() => {
      const a = answer(text);
      history.push({ from: "bot", text: a.text, links: a.links }); save(); render(); busy = false;
    }, 450 + Math.min(text.length * 8, 400));
  }

  function open(on) {
    panel.hidden = !on; ui.classList.toggle("is-open", on); launch.setAttribute("aria-expanded", String(on));
    if (on) { ui.classList.remove("is-new"); labels(); greet(); render(); if (matchMedia("(pointer: fine)").matches) input.focus(); try { sessionStorage.setItem(STORE + "-seen", "1"); } catch (e) {} }
  }

  launch.addEventListener("click", () => open(panel.hidden));
  $(".sbot-x").addEventListener("click", () => { open(false); launch.focus(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { open(false); launch.focus(); } });
  $(".sbot-form").addEventListener("submit", e => { e.preventDefault(); ask(input.value); input.value = ""; });
  quick.addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (b) { const c = QUICK[+b.dataset.q]; ask(tlNow() ? c.say.tl : c.say.en); } });
  // The other "Message us" buttons on the site (outside the chat) carry the same summary, or the opener if nothing was asked.
  // Links that already have their own message (like the order form's) are left alone.
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="' + MSGR + '"]');
    if (!a || log.contains(a) || a.href.includes("?")) return;
    a.href = MSGR + "?text=" + encodeURIComponent(summary().text);
    setTimeout(() => { a.href = MSGR; }, 1000);
  }, true);

  /* ---------- "Summary of your conversation" ----------
     Tapping Messenger inside the chat first shows the whole conversation, which the customer can save as an
     image or copy, and send to our team so they can check what the assistant said. */
  const sum = $(".sbot-sum");
  const fullText = (r, tl) => [(tl ? "BUOD NG USAPAN SA SUBLIMO ASSISTANT" : "SUBLIMO ASSISTANT CONVERSATION SUMMARY"), ...r.head.slice(1), ""]
    .concat(...r.pairs.map((p, i) => [`${i + 1}. ${p.q}`, p.a ? (tl ? "Sagot ng assistant: " : "Assistant: ") + p.a : "", ""])).filter((l, i, a) => l || a[i - 1]).join("\n").trim();

  function openSummary(href) {
    const r = summary(), tl = r.tl;
    $(".sbot-sum-title").textContent = tl ? "Buod ng inyong usapan" : "Summary of your conversation";
    $(".sbot-sum-note").textContent = tl
      ? "I-save o i-copy ito at ipadala sa aming team sa Messenger, para makita nila ang mga tanong ninyo at ang sagot ng assistant."
      : "Save or copy this and send it to our team on Messenger, so they can see your questions and what the assistant told you.";
    $(".sbot-sum-body").innerHTML = (r.head.length > 1 ? `<p class="sbot-sum-meta">${r.head.slice(1).map(esc).join("<br>")}</p>` : "") +
      r.pairs.map((p, i) => `<div class="sbot-sum-q"><b>${i + 1}. ${esc(p.q)}</b>${p.a ? `<p>${esc(p.a).replace(/\n/g, "<br>")}</p>` : ""}</div>`).join("");
    $('[data-sum="img"]').textContent = tl ? "I-save bilang larawan" : "Save as image";
    $('[data-sum="copy"]').textContent = tl ? "I-copy" : "Copy text";
    const go = $('[data-sum="go"]'); go.textContent = tl ? "Buksan ang Messenger" : "Open Messenger"; go.href = href;
    sum.dataset.tl = tl ? "1" : ""; sum.hidden = false; $(".sbot-sum-x").focus();
  }
  const closeSummary = () => { sum.hidden = true; };

  // Draw the summary as a picture (no extra libraries): dark card, mint accents, wrapped text
  function summaryImage() {
    const r = summary(), tl = !!sum.dataset.tl, W = 1080, P = 72, F = '"Barlow", "Helvetica Neue", Arial, sans-serif';
    const cv = document.createElement("canvas"), g = cv.getContext("2d");
    const wrap = (t, font, max) => { g.font = font; const out = [];
      String(t).split("\n").forEach(par => { let line = ""; par.split(" ").forEach(w => { const test = line ? line + " " + w : w;
        if (g.measureText(test).width > max && line) { out.push(line); line = w; } else line = test; }); out.push(line); }); return out; };
    const blocks = [];
    r.head.slice(1).forEach(h => blocks.push({ lines: wrap(h, `500 30px ${F}`, W - 2 * P), font: `500 30px ${F}`, color: "#bfc4c2", lh: 42 }));
    if (blocks.length) blocks.push({ gap: 26 });
    r.pairs.forEach((p, i) => {
      blocks.push({ lines: wrap(`${i + 1}. ${p.q}`, `700 34px ${F}`, W - 2 * P), font: `700 34px ${F}`, color: "#5CFFDD", lh: 46 });
      if (p.a) blocks.push({ lines: wrap(p.a, `400 29px ${F}`, W - 2 * P - 28), font: `400 29px ${F}`, color: "#f2f3f1", lh: 41, indent: 28, bar: true });
      blocks.push({ gap: 30 });
    });
    const top = 250, H = top + blocks.reduce((h, b) => h + (b.gap || b.lines.length * b.lh + 6), 0) + 130;
    cv.width = W; cv.height = H;
    g.fillStyle = "#080908"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#5CFFDD"; g.fillRect(0, 0, W, 12);
    g.fillStyle = "#f2f3f1"; g.font = `800 64px ${F}`; g.fillText("SUBLIMO", P, 116);
    g.fillStyle = "#8b918f"; g.font = `600 28px ${F}`; g.fillText((tl ? "BUOD NG USAPAN SA ASSISTANT" : "ASSISTANT CONVERSATION SUMMARY"), P, 164);
    g.fillText(new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" }), P, 204);
    g.fillStyle = "#1d211f"; g.fillRect(P, 226, W - 2 * P, 2);
    let y = top + 30;
    blocks.forEach(b => { if (b.gap) { y += b.gap; return; }
      if (b.bar) { g.fillStyle = "#2a2f2d"; g.fillRect(P, y - 30, 4, b.lines.length * b.lh); }
      g.font = b.font; g.fillStyle = b.color; b.lines.forEach(l => { g.fillText(l, P + (b.indent || 0), y); y += b.lh; }); y += 6; });
    g.fillStyle = "#1d211f"; g.fillRect(P, H - 96, W - 2 * P, 2);
    g.fillStyle = "#8b918f"; g.font = `600 26px ${F}`; g.fillText("m.me/sublimoph  ·  Tabaco City, Albay", P, H - 50);
    return new Promise(res => cv.toBlob(res, "image/png"));
  }

  sum.addEventListener("click", async e => {
    const b = e.target.closest("[data-sum], .sbot-sum-x"); if (!b) return;
    const tl = !!sum.dataset.tl, r = summary();
    if (b.classList.contains("sbot-sum-x")) return closeSummary();
    if (b.dataset.sum === "copy") {
      try { await navigator.clipboard.writeText(fullText(r, tl)); b.textContent = tl ? "Na-copy na ✓" : "Copied ✓"; } catch (err) { b.textContent = tl ? "Hindi ma-copy" : "Couldn't copy"; }
      return;
    }
    if (b.dataset.sum === "img") {
      const blob = await summaryImage(); if (!blob) return;
      const file = new File([blob], "sublimo-chat-summary.png", { type: "image/png" });
      // Phones: open the share menu (Save Image, or send straight to Messenger). Computers: download the picture.
      if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch (err) {} return; }
      const url = URL.createObjectURL(blob), dl = document.createElement("a");
      dl.href = url; dl.download = file.name; document.body.appendChild(dl); dl.click(); dl.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
      b.textContent = tl ? "Na-save ✓" : "Saved ✓";
      return;
    }
    if (b.dataset.sum === "go") {
      try { navigator.clipboard && navigator.clipboard.writeText(fullText(r, tl)).catch(() => {}); } catch (err) {}   // full text ready to paste, too
      closeSummary();
      setTimeout(() => { history.push({ from: "bot", text: tl
        ? "Nailagay ko na ang mga tanong mo sa Messenger. I-tap lang ang Send. Puwede mo ring ipadala ang larawan ng buod para makita ng aming team ang buong usapan."
        : "I've put your questions in the Messenger message box. Just tap Send. You can also send the summary image so our team sees the whole conversation." }); save(); render(); }, 300);
    }
  });

  log.addEventListener("click", e => {
    const a = e.target.closest("a.sbot-link"); if (!a) return;
    if (a.href.startsWith(MSGR)) {
      const { text, empty } = summary();
      a.href = MSGR + "?text=" + encodeURIComponent(text);
      if (!empty) { e.preventDefault(); openSummary(a.href); return; }   // show the summary first
    }
    if (!a.target) open(false);
  });
  // Follow the site's EN / TL switch
  document.addEventListener("click", e => { if (e.target.closest("[data-lang]")) setTimeout(labels, 0); });
  labels();
  try { if (!sessionStorage.getItem(STORE + "-seen")) ui.classList.add("is-new"); } catch (e) {}
})();
