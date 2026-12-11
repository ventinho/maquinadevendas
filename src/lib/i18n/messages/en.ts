/**
 * English UI copy: the source every other locale is translated from.
 * Plain data only (strings and plural forms), so whole sections can be passed to client components.
 * Placeholders: {name}. Rich text: <link>…</link> / <settings>…</settings>, rendered by `rich()` in ../format.tsx.
 * Plural forms follow Intl.PluralRules categories ("one", "other"; add "many" where the language needs it).
 */
export const en = {
  meta: {
    siteDescription: "Objective, side-by-side comparisons of business software and wellness products.",
    homeOgTitle: "Side-by-side product comparisons",
  },
  nav: {
    sections: "Sections",
    breadcrumb: "Breadcrumb",
    home: "Home",
    language: "Language",
  },
  search: {
    label: "Search products",
    placeholder: "Search products…",
    empty: "No products match.",
    open: "Open search",
    close: "Close search",
  },
  niches: {
    "b2b-saas": {
      name: "Business software",
      title: "Business software, compared",
      scope: "AI, productivity, hosting, accounting and automation tools for small teams, compared on price, limits and trade-offs.",
    },
    "womens-wellness": {
      name: "Wellness & skincare",
      title: "Wellness and skincare, compared",
      scope:
        "Skincare by ingredient, everyday wellness, practical motherhood and organisation products, compared on what they contain and who they suit.",
    },
    pets: {
      name: "Pets & training",
      title: "Pet training and care, compared",
      scope: "Dog and cat training courses, behaviour guides and care products, compared on method, format and who they suit.",
    },
    languages: {
      name: "Language learning",
      title: "Language learning, compared",
      scope: "Apps, courses and study guides for learning a new language, compared on method, level, format and price.",
    },
  },
  disclosure: {
    label: "Affiliate disclosure",
    title: "Affiliate disclosure:",
    body: "{brand} may earn a commission when a purchase is made through links on this page. Commissions never change which products are listed, their order, or the facts shown.",
  },
  common: {
    seeOffer: "See offer",
    bestFor: "Best for",
    strengths: "Strengths",
    tradeoffs: "Trade-offs",
    product: { one: "product", other: "products" },
    category: { one: "category", other: "categories" },
  },
  home: {
    headlineStart: "Find the right product,",
    headlineAccent: "side by side",
    intro:
      "One clear table per category: the same facts for every product, the main trade-off stated plainly, and a direct link to the offer. No scores, and commissions never change the order.",
    browseOffers: "Browse current offers",
    compareFirst: "Compare business software",
    stats: { products: "Products compared", categories: "Categories", niches: "Niches" },
    offersTitle: "Current offers, newest first",
    offersNote: "Offer links are affiliate links. Prices come from the vendor listing when the entry was written and can change.",
    noOffers: "The first products are being reviewed.",
    sampleData: "Sample data: products, prices and specs are fictional.",
    browseTitle: "Or start from a category table",
    comingSoon: "First comparisons coming soon.",
    openComparisons: "Open the comparisons",
    methodTitle: "How every comparison is built",
    methodIntro: "The same rules apply to every category, so a table can be trusted at a glance and offers can be checked against it.",
    method: [
      { title: "Same facts, every product", text: "Each row is one fact, filled in from published specifications for every product in the table." },
      {
        title: "Trade-offs stated plainly",
        text: "Every product lists what it does well and what it gives up, so the right choice depends on the reader's needs.",
      },
      {
        title: "Order is never sold",
        text: "Category tables are alphabetical and the offers list is newest first. Affiliate commissions never change what is shown or where.",
      },
      { title: "Offers are marked", text: "Every offer link is tagged as sponsored and is preceded by the affiliate disclosure on the page." },
    ],
    faqTitle: "Questions about how this works",
    faq: [
      {
        q: "How does this site earn money?",
        a: "Offer links are affiliate links. A commission may be paid when a purchase is made through one. Commissions never change which products are listed, their order, or the facts shown.",
      },
      {
        q: "How are products chosen and described?",
        a: "Entries are compiled from vendor specifications and pricing pages. Each entry lists its specifications, strengths, trade-offs and who it suits, and every product in a category sits in one table so the facts line up.",
      },
      {
        q: "Are prices current?",
        a: "Prices are those shown by the vendor when the entry was written. They can change, so check the vendor page that the offer link opens before buying.",
      },
      {
        q: "Are there ratings or reviews?",
        a: "No. There are no scores, star ratings or user reviews. Each entry states specifications, trade-offs and who the product suits.",
      },
      {
        q: "What happens when an offer link is clicked?",
        a: "The link passes through a tracked redirect, then opens the vendor page. The click is counted with the referring page, the browser user-agent string and, where configured, a salted hash of the IP address. No purchase, account or contact details are collected on this site.",
      },
      {
        q: "Is the wellness content medical advice?",
        a: "No. Skincare and wellness entries describe ingredients and product features in general terms and are not medical advice. A qualified professional is the right source for health concerns.",
      },
    ],
    ctaTitle: "Narrow the shortlist, then go to the offer.",
    ctaText: "Pick a category and read one table from top to bottom.",
  },
  // Client-side home widgets (showcase, offer finder, sticky bar).
  homeUi: {
    browseOffers: "Browse current offers",
    seeOffer: "See offer",
    bestFor: "Best for:",
    chooseNiche: "Choose a niche",
    readComparison: "Read the comparison",
    sampleProduct: "Sample data: this product and price are fictional.",
    moreIn: "More in {niche}",
    preparing: "Comparisons for {niche} are being prepared.",
    openCategory: "Open the category",
    finderLabel: "What do you need? Pick a category to filter the offers.",
    allOffers: "All offers",
    showing: "Showing {shown} of {total} offers",
    fullComparison: "Full comparison",
    sampleFictional: "Sample data: fictional product and price.",
    noOffersInCategory: "No offers in this category yet.",
  },
  photo: {
    alt: "A laptop, a phone and wireless earbuds laid out side by side on a desk under violet light",
    title: "Every product, laid out the same way",
    body: "Software and wellness products sit side by side in one table per category, with the same facts in every row, so the differences are easy to see.",
  },
  niche: {
    empty: "No comparisons are published in this section yet. New categories appear here as soon as they are reviewed.",
    compared: "{tab}, compared",
    alphabetical: "Listed alphabetically · Order is not paid for",
    sampleData: "Sample data: products, prices and specs are fictional",
    caption: "{tab}: products compared",
    loading: "Loading comparison",
    categories: "Categories",
    // {count} = number, {products} = the plural word, {facts} = a list joined in this language, {total} = number of facts.
    scopeNone: "{count} {products} compared, with the main trade-off of each.",
    scopeFew: "{count} {products} compared on {facts}, plus the main trade-off of each.",
    scopeMany: "{count} {products} compared on {total} facts, including {facts}, plus the main trade-off of each.",
  },
  table: {
    yes: "Yes",
    no: "No",
    included: "included",
    notIncluded: "not included",
    notStated: "— not stated or not applicable",
  },
  diff: {
    toggle: "Show only differences",
    identical: { one: "({n} identical row)", other: "({n} identical rows)" },
  },
  product: {
    metaTitle: "{title}: price, specs and trade-offs",
    price: "Price",
    notStated: "Not stated",
    compareOther: "Compare with other {tab} options",
    sample: "Sample data: this product, its price and specs are fictional.",
    specs: "Specifications",
    included: "Included",
    notIncluded: "Not included",
    strengthsAndTradeoffs: "Strengths and trade-offs",
    faq: "Questions and answers",
    updated: "Updated {date}",
    compareWith: "Compare with other {tab} products",
    versus: "{a} vs {b}",
    alternatives: "Alternatives to {title}",
  },
  compare: {
    metaTitle: "{a} vs {b}: price, specs and trade-offs",
    metaDescription: "{a} and {b} side by side: price, specifications, strengths and trade-offs, taken from published vendor information.",
    intro: "Both products are listed under {tab}. The table sets the same facts side by side. No winner is picked, because the right choice depends on the need.",
    caption: "{a} and {b} compared",
    fitsTitle: "Which one fits whom",
    fitsNote: "Each product is described by who it is listed as best for.",
    viewProduct: "View {title}",
    moreTitle: "More {tab} comparisons",
    altMetaTitle: "Alternatives to {title}: price, specs and trade-offs",
    altMetaDescription: "Other {tab} products to consider next to {title}, with price, who each is best for and a side-by-side comparison.",
    altHeading: "Alternatives to {title}",
    altIntro: "Other products in {tab}, listed alphabetically. Commissions never change the order.",
  },
  links: {
    title: "Products from the videos",
    intro: "Every product shown in the {brand} videos, newest first. Each one opens its price, specs and trade-offs.",
    empty: "No product videos have been posted yet.",
  },
  tools: {
    title: "Free tools",
    intro: "Small calculators and checkers that run in the browser. Nothing is stored or sent, and no sign-up is needed.",
    open: "Open tool",
    products: { details: "See price, specs and trade-offs" },
    saas: {
      name: "SaaS cost calculator",
      description: "Add up several software subscriptions, compare monthly and annual billing, and see the cost per seat.",
      intro: "Enter the tools a team pays for. The monthly price is the list price when billed monthly; tools billed annually get the discount below.",
      team: "Team size (seats)",
      discount: "Annual billing discount (%)",
      discountHint: "Vendors set their own discount; the pricing page of each tool shows the real figure.",
      toolsTitle: "Tools",
      toolName: "Tool name",
      defaultName: "Tool {n}",
      price: "Monthly price",
      pricing: "Pricing",
      perSeat: "Per seat",
      flat: "Flat rate",
      billing: "Billing",
      monthly: "Monthly",
      annual: "Annual",
      add: "Add a tool",
      remove: "Remove {name}",
      resultsTitle: "Results",
      monthlyTotal: "Per month",
      annualTotal: "Per year",
      perSeatCost: "Per seat, per month",
      saving: "Saved by annual billing, per year",
      note: "Prices use whatever currency is entered. Taxes, usage fees and add-ons are not included.",
      productsTitle: "Business software to compare",
      productsIntro: "Published products from the business software comparisons. Prices are the listing labels stored with each product and can change.",
    },
    skin: {
      name: "Skincare layering checker",
      description: "Tick the actives in a routine and see general layering guidance for the combination.",
      intro: "Tick the cosmetic actives in a routine. The notes below summarise general, widely published layering guidance for cosmetic products.",
      pick: "Actives in the routine",
      resultsTitle: "Layering notes",
      none: "Tick two or more actives to see layering notes.",
      noPair: "No specific note for this combination.",
      levels: { ok: "Commonly combined", care: "Use with care", separate: "Often kept apart" },
      actives: {
        retinoid: "Retinol / retinoids",
        aha: "AHA (glycolic, lactic acid)",
        bha: "BHA (salicylic acid)",
        vitc: "Vitamin C (L-ascorbic acid)",
        bpo: "Benzoyl peroxide",
        niacinamide: "Niacinamide",
        azelaic: "Azelaic acid",
        hyaluronic: "Hyaluronic acid",
        peptides: "Peptides",
        sunscreen: "Sunscreen",
      },
      rules: {
        "retinoid-exfoliant": "Strong exfoliants and retinoids together can add up to irritation. They are often alternated, for example one in the morning and one in the evening, or on different nights.",
        "retinoid-bpo": "Benzoyl peroxide can break down some retinoids, and both can dry the skin. They are often used at different times of day or on alternate days.",
        "vitc-bpo": "Benzoyl peroxide is an oxidising ingredient and can degrade vitamin C. They are often used at different times of day.",
        "retinoid-vitc": "A common pattern is vitamin C in the morning and the retinoid in the evening, which also limits irritation.",
        "retinoid-azelaic": "Both can cause dryness or stinging at first. Starting one at a time and introducing the second gradually is the usual approach.",
        "aha-bha": "Layering two exfoliating acids raises the chance of irritation. One exfoliating acid at a time, a few evenings a week, is the usual guidance.",
        "exfoliant-vitc": "Both are acidic and can sting together. They are often split, with vitamin C in the morning and the exfoliant in the evening.",
        "exfoliant-bpo": "Exfoliating acids and benzoyl peroxide can both dry the skin. Many routines use them on alternate days.",
        "azelaic-exfoliant": "Azelaic acid with an exfoliating acid can add up to irritation. Alternating nights is a common way to limit it.",
        "peptides-acids": "Strongly acidic products may interfere with some peptide formulas, so peptides are often applied at a different time of day.",
        "vitc-niacinamide": "Widely used together. The older advice to keep them apart is now generally regarded as outdated for modern formulas.",
        "niacinamide-actives": "Niacinamide is commonly combined with retinoids, exfoliating acids and azelaic acid; formulas often include it alongside them.",
        "hyaluronic-any": "Hyaluronic acid is a humectant that is commonly layered with other actives, usually on damp skin and before a heavier moisturiser.",
      },
      sun: {
        needed: "Retinoids and exfoliating acids are generally followed by daily broad-spectrum sunscreen. Sunscreen is not ticked in this routine.",
        ok: "Sunscreen goes last in the morning routine, and is generally reapplied when outdoors for longer periods.",
      },
      disclaimer: "General cosmetic information, not personal advice. Patch-test a new product first, and ask a dermatologist or pharmacist about skin conditions or prescription products.",
      productsTitle: "Skincare products to compare",
      productsIntro: "Published skincare products from the comparisons, with ingredients and trade-offs. Prices are the listing labels stored with each product.",
    },
  },
  footer: {
    label: "Footer",
    tools: "Free tools",
    blurb:
      "Side-by-side comparisons built from published specifications. Products are listed alphabetically; placement is never sold. Some links are affiliate links, which may earn a commission at no extra cost to the buyer.",
    comparisons: "Comparisons",
    terms: "Terms of Service",
    cookiePolicy: "Cookie Policy",
    cookieSettings: "Cookie settings",
  },
  newsletter: {
    title: "New comparisons, once a week",
    text: "Products added to {brand} in the past week, with their comparison pages. No more than one email a week.",
    placeholder: "Email address",
    button: "Subscribe",
    sending: "Sending…",
    done: "Almost there: a confirmation link was sent to that address.",
    error: "That did not work. Check the address and try again later.",
    privacy: "Unsubscribe in one click from any email.",
    confirmSubject: "Confirm the {brand} newsletter",
    confirmText: "A subscription to the {brand} weekly email was requested for this address. Nothing will be sent unless it is confirmed.",
    confirmButton: "Confirm subscription",
    confirmIgnore: "If this request was not made from this address, ignore this email.",
    pageConfirm: "Confirm the weekly email to {email}?",
    confirmedTitle: "Subscription confirmed",
    confirmedText: "The first weekly email will arrive when new products are added.",
    invalidLink: "This link is not valid or has expired.",
    welcomeSubject: "Welcome to the {brand} weekly email",
    welcomeText: "Each week this email lists the products added to {brand}, with links to their comparison pages. In the meantime, the comparisons and free tools are here:",
    welcomeTools: "Free tools",
    digestSubject: "New on {brand} this week",
    digestText: "Products added in the past week:",
    footerWhy: "This email was sent because this address subscribed on {brand}.",
    footerAffiliate: "Some links are affiliate links, which may earn a commission at no extra cost.",
    unsubscribe: "Unsubscribe",
    open: "See the comparison",
  },
  cookieBanner: {
    label: "Cookie consent",
    title: "Cookies on this site.",
    body: "Only cookies needed to run the site are used. Optional analytics or advertising cookies are never set without acceptance. Details are in the <link>Cookie Policy</link>.",
    decline: "Decline",
    accept: "Accept",
  },
  install: {
    label: "Install the app",
    title: "Install {brand}",
    body: "Add it to the home screen to open the comparisons in one tap, full screen.",
    ios: "Tap Share, then “Add to Home Screen”.",
    install: "Install",
    later: "Not now",
  },
  legal: {
    lastUpdated: "Last updated: {date}",
    terms: {
      title: "Terms of Service",
      description: "The terms that apply to using {brand}, its comparisons and its affiliate links.",
      intro:
        "These terms apply to anyone who uses {brand} (the “site”). Using the site means accepting them. If they are not acceptable, the site should not be used.",
      sections: [
        {
          h: "1. What the site does",
          p: [
            "{brand} publishes side-by-side comparisons of business software and of wellness, skincare and household products, built from information that the makers of those products publish. The site does not sell anything itself and does not process payments.",
          ],
        },
        {
          h: "2. Information only, not professional advice",
          p: [
            "Comparisons are general information. They are not financial, legal, tax, technical or medical advice, and they do not take anyone’s personal circumstances into account. Wellness and skincare content does not diagnose, treat or prevent any condition; anyone with a health concern, a known allergy, or who is pregnant or breastfeeding should check with a qualified professional before using a product.",
          ],
        },
        {
          h: "3. Affiliate links",
          p: [
            "Some links on the site are affiliate links. When a purchase is made after following one, {brand} may earn a commission from the seller or an affiliate network, at no extra cost to the buyer. Commissions never decide which products are listed or how they are compared, and placement on the site is not sold. Affiliate links are marked with a disclosure before any offer.",
          ],
        },
        {
          h: "4. Accuracy and changes",
          p: [
            "Prices, plans, ingredients and features change often and can differ by country. The site aims to be accurate and up to date, but it cannot guarantee that every detail is complete or current at the moment it is read. The seller’s own website is the reference for the final price and terms before any purchase.",
          ],
        },
        {
          h: "5. Third-party websites and purchases",
          p: [
            "Offer links lead to websites run by other companies. Any purchase, subscription, refund or support request is between the buyer and that company, under its own terms and privacy policy. {brand} has no control over those websites and is not responsible for their content, products or services.",
          ],
        },
        {
          h: "6. Acceptable use",
          p: [],
          ul: [
            "No use of the site for anything unlawful, fraudulent or harmful.",
            "No attempts to break, overload or gain unauthorised access to the site or its systems.",
            "No automated copying of the site’s content at a scale that affects its operation, and no republishing of it as a whole.",
            "No generating fake clicks on affiliate links.",
          ],
        },
        {
          h: "7. Intellectual property",
          p: [
            "The site’s text, comparison tables and design belong to {brand}. Short quotations with a link back to the source page are welcome. Product names, logos and images belong to their respective owners and are used only to identify the products compared.",
          ],
        },
        {
          h: "8. Liability",
          p: [
            "The site is provided “as is”. To the extent the law allows, {brand} is not liable for any loss arising from reliance on its content, from purchases made on third-party websites, or from the site being unavailable. Nothing in these terms limits any right that cannot be limited under the consumer protection law of the user’s country of residence.",
          ],
        },
        {
          h: "9. Privacy and cookies",
          p: ["How cookies are used, and how to accept or decline them, is explained in the <link>Cookie Policy</link>."],
        },
        {
          h: "10. Changes to these terms",
          p: [
            "These terms may be updated from time to time. The date at the top of this page shows the latest version, which applies from the moment it is published.",
          ],
        },
      ],
    },
    cookies: {
      title: "Cookie Policy",
      description: "Which cookies {brand} uses, why, and how to accept or decline them.",
      intro: "Cookies are small text files that a website stores in the browser. This page explains which cookies {brand} uses and how to control them.",
      setTitle: "Cookies this site sets",
      setIntro: "The site only sets cookies that it needs to work. It does not use analytics, advertising or social media cookies.",
      caption: "Cookies set by {brand}",
      columns: { name: "Name", purpose: "Purpose", type: "Type", duration: "Duration" },
      rows: {
        consent: {
          purpose: "Remembers whether cookies were accepted or declined, so the notice is not shown on every page.",
          type: "Strictly necessary",
          duration: "6 months",
        },
        install: {
          purpose: "Set only when “Not now” is pressed on the install suggestion shown on phones, so it is not shown again.",
          type: "Strictly necessary",
          duration: "30 days",
        },
        admin: {
          purpose: "Keeps the site administrator signed in to the private admin area. Never set for visitors.",
          type: "Strictly necessary",
          duration: "Up to 12 hours",
        },
      },
      sections: [
        {
          h: "Optional cookies",
          p: [
            "No optional cookies are in use today. If analytics or advertising cookies are added in the future, this page will list them first, and they will only be set after the visitor presses “Accept” in the cookie notice. Declining has no effect on how the site works.",
          ],
        },
        {
          h: "Click counting without cookies",
          p: [
            "When an offer link is followed, the site records the click on its own server to count which comparisons are useful. No cookie is used for this. The visitor’s IP address is not stored; only a one-way hash of it is kept, together with the browser type and the page the click came from.",
            "Visits are counted the same way: each page view records the page, the language, the type of device and the website the visitor came from. No cookie is used and no IP address is stored; a one-way hash that changes every day is used only to count unique visitors, so a visitor cannot be followed from one day to the next.",
          ],
        },
        {
          h: "Cookies on seller and affiliate network websites",
          p: [
            "After an offer link is followed, the visitor is on another company’s website. That seller, or the affiliate network that tracks the referral, may set its own cookies there, for example to credit the sale to {brand}. Those cookies are covered by the cookie and privacy policies of the website that sets them, and can be controlled there.",
          ],
        },
        {
          h: "Changing the choice",
          p: [
            "The choice can be changed at any time with <settings>Cookie settings</settings>, also linked at the bottom of every page. Browsers can also block or delete cookies in their settings; blocking strictly necessary cookies may stop parts of the site from working.",
          ],
        },
        {
          h: "More information",
          p: [
            "The rules for using the site are in the <link>Terms of Service</link>. This policy may be updated; the date at the top shows the latest version.",
          ],
        },
      ],
    },
  },
};

type Widen<T> = T extends string ? string : T extends readonly (infer U)[] ? Widen<U>[] : { [K in keyof T]: Widen<T[K]> };
/** Shape every locale must match: same keys, any wording. */
export type Messages = Widen<typeof en>;
