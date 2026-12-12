/**
 * English UI copy: the source every other locale is translated from.
 * Plain data only (strings and plural forms), so whole sections can be passed to client components.
 * Placeholders: {name}. Rich text: <link>…</link> / <settings>…</settings>, rendered by `rich()` in ../format.tsx.
 * Plural forms follow Intl.PluralRules categories ("one", "other"; add "many" where the language needs it).
 */
export const en = {
  meta: {
    siteDescription: "Small, private web tools that run in the browser. Free to start, one payment to unlock everything.",
    homeOgTitle: "Small tools that do one job well",
  },
  nav: {
    breadcrumb: "Breadcrumb",
    home: "Home",
    tools: "Tools",
    language: "Language",
  },
  common: {
    backToTop: "Back to top",
    free: "Free",
    oneTime: "one-time payment",
    openTool: "Open the tool",
  },
  home: {
    headlineStart: "Small tools that do",
    headlineAccent: "one job well",
    intro:
      "Each tool runs in the browser and keeps its data on the device: no account, no tracking, nothing to install. Start free; one payment unlocks everything, with no subscription.",
    primary: "See the tools",
    toolsTitle: "The tools",
    soon: "More tools are on the way. The newsletter announces each one.",
    principlesTitle: "How every tool is built",
    principles: [
      { title: "Data stays on the device", text: "What is typed into a tool is saved in the browser, not on a server. Clearing the browser data clears it." },
      { title: "No account needed", text: "Open the page and start. A Pro unlock is tied to a license key, not to a password." },
      { title: "Pay once", text: "The free version is useful on its own. Pro is a single payment through Stripe, never a subscription." },
      { title: "Refund within 14 days", text: "If Pro does not fit, a refund is available within 14 days of purchase on request." },
    ],
    faqTitle: "Questions",
    faq: [
      {
        q: "Where is my data stored?",
        a: "In the browser of the device the tool is used on (local storage). It is not uploaded. Pro tools can export it to a file for backup or to move it to another device.",
      },
      {
        q: "How does the Pro unlock work?",
        a: "Checkout is handled by Stripe. After payment, the tool unlocks in that browser and a license key is shown. The key can be restored on another device with the email used at checkout.",
      },
      {
        q: "Is it a subscription?",
        a: "No. Pro is a one-time payment per tool. Future updates to that tool are included.",
      },
      {
        q: "Who makes these tools?",
        a: "{brand}, an independent studio that builds small, focused web tools. Card details are handled by Stripe and never reach this site.",
      },
    ],
  },
  tool: {
    freeTitle: "Free",
    freeText: "Up to {limit} items, saved in this browser.",
    proTitle: "Pro",
    proText: "No item limit, plus every Pro feature listed. One payment, no subscription.",
    buy: "Unlock Pro for {price}",
    buying: "Opening checkout…",
    buyError: "Checkout could not be opened. Try again in a moment.",
    secure: "Payment by Stripe. Card details never reach this site.",
    proActive: "Pro is unlocked in this browser.",
    licenseKey: "License key",
    copy: "Copy",
    copied: "Copied",
    activating: "Confirming the payment…",
    activated: "Thank you. Pro is unlocked in this browser.",
    activateError: "The payment could not be confirmed yet. Reload this page in a minute.",
    restoreTitle: "Already bought Pro?",
    restoreText: "Enter the email used at checkout and a link to unlock this browser will be sent to it.",
    restoreKeyText: "Or paste the license key:",
    restoreEmail: "Email address",
    restoreSend: "Send the link",
    restoreSent: "If a purchase exists for that address, an email with the unlock link is on its way.",
    restoreUse: "Unlock",
    restoreBadKey: "That license key is not valid.",
    restoreSubject: "Your {tool} Pro license",
    restoreBody: "Open this link in the browser where {tool} should be unlocked:",
    restoreKeyLine: "License key: {key}",
    restoreIgnore: "If this was not requested, ignore this email.",
    privacyNote: "Everything entered here stays in this browser. Nothing is uploaded.",
    faqTitle: "Questions about {tool}",
  },
  tools: {
    "shelf-life": {
      tagline: "Know when opened cosmetics should go",
      summary:
        "Log each skincare, makeup or hair product when it is opened, with the period-after-opening from the open-jar symbol (6M, 12M…). The list shows what expires soon, so nothing is used past its date.",
      metaTitle: "Shelf Life: cosmetics expiry tracker (PAO)",
      metaDescription:
        "Track opened skincare and makeup by period-after-opening. Free, private, runs in the browser. One payment unlocks unlimited products, CSV export and calendar reminders.",
      proFeatures: ["Unlimited products", "Export to CSV", "Calendar reminders (.ics) for every expiry date"],
      app: {
        addTitle: "Add a product",
        name: "Product",
        namePlaceholder: "e.g. Vitamin C serum",
        category: "Type",
        categories: { skincare: "Skincare", suncare: "Sunscreen", makeup: "Makeup", hair: "Hair care", fragrance: "Fragrance", other: "Other" },
        opened: "Opened on",
        pao: "Period after opening",
        paoHint: "The number next to the open-jar symbol on the pack.",
        months: { one: "{count} month", other: "{count} months" },
        expiry: "Expiry date on the pack (optional)",
        add: "Add",
        empty: "No products yet. Add the first one above.",
        listTitle: "Opened products",
        expiresIn: { one: "Use within {count} day", other: "Use within {count} days" },
        expiresToday: "Last day today",
        expiredAgo: { one: "Expired {count} day ago", other: "Expired {count} days ago" },
        until: "Until {date}",
        status: { ok: "Fine", soon: "Soon", expired: "Expired" },
        remove: "Remove {name}",
        limitReached: "The free version keeps {limit} products. Pro removes the limit.",
        exportCsv: "Export CSV",
        exportIcs: "Calendar reminders",
        proOnly: "Pro",
        counts: { one: "{total} product · {soon} expiring within 30 days · {expired} expired", other: "{total} products · {soon} expiring within 30 days · {expired} expired" },
      },
      faq: [
        {
          q: "What is the period after opening (PAO)?",
          a: "The open-jar symbol with a number and an M (for example 12M) is how many months a product keeps once opened. Shelf Life adds that to the opening date.",
        },
        {
          q: "What if the pack also has an expiry date?",
          a: "Enter it too. Shelf Life uses whichever date comes first.",
        },
        {
          q: "Does it say whether a product is safe to use?",
          a: "No. It only does the date arithmetic from what is entered. Texture, smell or colour changes are a reason to stop using a product earlier.",
        },
      ],
    },
  },
  success: {
    title: "Payment received",
  },
  footer: {
    label: "Footer",
    blurb:
      "Small, private web tools by {brand}. Tools run in the browser and keep their data on the device. Payments are handled by Stripe.",
    tools: "Tools",
    terms: "Terms of Service",
    cookiePolicy: "Cookie Policy",
    cookieSettings: "Cookie settings",
  },
  newsletter: {
    title: "New tools, when they launch",
    text: "One short email when {brand} releases a new tool. Nothing else.",
    placeholder: "Email address",
    button: "Subscribe",
    sending: "Sending…",
    done: "Almost there: a confirmation link was sent to that address.",
    error: "That did not work. Check the address and try again later.",
    privacy: "Unsubscribe in one click from any email.",
    confirmSubject: "Confirm the {brand} newsletter",
    confirmText: "A subscription to {brand} new-tool emails was requested for this address. Nothing will be sent unless it is confirmed.",
    confirmButton: "Confirm subscription",
    confirmIgnore: "If this request was not made from this address, ignore this email.",
    pageConfirm: "Confirm new-tool emails to {email}?",
    confirmedTitle: "Subscription confirmed",
    confirmedText: "The next email will arrive when a new tool is released.",
    invalidLink: "This link is not valid or has expired.",
    welcomeSubject: "Welcome to {brand}",
    welcomeText: "When a new tool is released, it will be announced here. These are available today:",
    newsSubject: "New on {brand}",
    newsText: "Just released:",
    footerWhy: "This email was sent because this address subscribed on {brand}.",
    unsubscribe: "Unsubscribe",
    open: "Open the tool",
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
    body: "Add it to the home screen to open the tools in one tap, full screen.",
    ios: "Tap Share, then “Add to Home Screen”.",
    install: "Install",
    later: "Not now",
  },
  legal: {
    lastUpdated: "Last updated: {date}",
    terms: {
      title: "Terms of Service",
      description: "The terms that apply to using {brand} and its tools, and to buying a Pro license.",
      intro:
        "These terms apply to anyone who uses {brand} (the “site”). Using the site means accepting them. If they are not acceptable, the site should not be used.",
      sections: [
        {
          h: "1. What the site offers",
          p: [
            "{brand} publishes small web tools that run in the browser. Each tool has a free version and an optional Pro license, sold as a one-time payment per tool.",
          ],
        },
        {
          h: "2. Data entered into the tools",
          p: [
            "Tools store what is entered into them in the browser of the device in use (local storage). It is not sent to {brand}. Clearing the browser's site data, or using another browser or device, means that data is not available there; Pro export features can be used to keep a copy.",
          ],
        },
        {
          h: "3. Buying Pro",
          p: [
            "Payments are processed by Stripe, which handles card details under its own terms and privacy policy; card details never reach {brand}. The price shown before checkout is the total charged, plus any tax Stripe adds for the buyer's country. After payment, Pro unlocks in the browser used and a license key is provided. {brand} keeps the email address given at checkout, the tool bought, the amount and the date, to deliver and restore the license and to keep accounting records.",
          ],
        },
        {
          h: "4. License",
          p: [
            "A Pro license is personal and covers the tool it was bought for, on the devices of the person or business that bought it, including future updates to that tool. Sharing a license key publicly or reselling it is not allowed.",
          ],
        },
        {
          h: "5. Refunds",
          p: [
            "A full refund is available on request within 14 days of purchase, with no reason needed, by replying to the payment receipt. A refunded license stops unlocking Pro. This does not limit any statutory right of the buyer.",
          ],
        },
        {
          h: "6. Information only, not professional advice",
          p: [
            "Tools perform simple calculations from what is entered. They are not medical, legal, financial or other professional advice. The skincare tools do not say whether a product is safe to use; changes in texture, smell or colour, or any skin reaction, are reasons to stop using a product and to ask a qualified professional.",
          ],
        },
        {
          h: "7. Acceptable use",
          p: [],
          ul: [
            "No use of the site for anything unlawful, fraudulent or harmful.",
            "No attempts to break, overload or gain unauthorised access to the site or its systems.",
            "No attempts to bypass the Pro unlock or to generate license keys.",
          ],
        },
        {
          h: "8. Intellectual property",
          p: [
            "The tools, text and design belong to {brand}. Data entered into a tool belongs to the person who entered it.",
          ],
        },
        {
          h: "9. Liability",
          p: [
            "The tools are provided “as is”. To the extent the law allows, {brand} is not liable for any loss arising from reliance on a tool's results, from data lost when browser data is cleared, or from the site being unavailable, and its total liability is limited to the amount paid for the license concerned. Nothing in these terms limits any right that cannot be limited under the consumer protection law of the user's country of residence.",
          ],
        },
        {
          h: "10. Privacy and cookies",
          p: ["How cookies and browser storage are used is explained in the <link>Cookie Policy</link>."],
        },
        {
          h: "11. Changes to these terms",
          p: [
            "These terms may be updated from time to time. The date at the top of this page shows the latest version, which applies from the moment it is published. A purchase is governed by the version in force on the day it was made.",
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
          h: "Data kept in the browser",
          p: [
            "Each tool saves what is entered into it, and a Pro license key, in the browser's local storage. This is not a cookie and is never sent to {brand}; it stays on the device until it is deleted in the tool or by clearing the browser's site data.",
          ],
        },
        {
          h: "Optional cookies",
          p: [
            "No optional cookies are in use today. If analytics or advertising cookies are added in the future, this page will list them first, and they will only be set after the visitor presses “Accept” in the cookie notice. Declining has no effect on how the site works.",
          ],
        },
        {
          h: "Visit counting without cookies",
          p: [
            "Each page view records the page, the language, the type of device and the website the visitor came from. No cookie is used and no IP address is stored; a one-way hash that changes every day is used only to count unique visitors, so a visitor cannot be followed from one day to the next.",
          ],
        },
        {
          h: "Stripe checkout",
          p: [
            "Buying Pro opens a checkout page run by Stripe, which sets its own cookies there to process the payment and prevent fraud. Those cookies are covered by Stripe's cookie and privacy policies.",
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
