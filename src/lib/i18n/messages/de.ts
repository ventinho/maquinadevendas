import type { Messages } from "./en";

/** German UI copy, translated from en.ts (impersonal phrasing, never "du"). */
export const de: Messages = {
  meta: {
    siteDescription: "Sachliche Gegenüberstellungen von Business-Software und Wellness-Produkten.",
    homeOgTitle: "Produktvergleiche im direkten Nebeneinander",
  },
  nav: {
    sections: "Bereiche",
    breadcrumb: "Brotkrumennavigation",
    home: "Startseite",
    language: "Sprache",
  },
  search: {
    label: "Produkte suchen",
    placeholder: "Produkte suchen…",
    empty: "Keine passenden Produkte.",
    open: "Suche öffnen",
    close: "Suche schließen",
  },
  niches: {
    "b2b-saas": {
      name: "Business-Software",
      title: "Business-Software im Vergleich",
      scope: "KI-, Produktivitäts-, Hosting-, Buchhaltungs- und Automatisierungstools für kleine Teams, verglichen nach Preis, Limits und Kompromissen.",
    },
    "womens-wellness": {
      name: "Wellness & Hautpflege",
      title: "Wellness und Hautpflege im Vergleich",
      scope:
        "Hautpflege nach Inhaltsstoffen, Wellness im Alltag, praktische Produkte rund um Mutterschaft und Organisation, verglichen danach, was sie enthalten und für wen sie sich eignen.",
    },
  },
  disclosure: {
    label: "Hinweis zu Affiliate-Links",
    title: "Hinweis zu Affiliate-Links:",
    body: "{brand} kann eine Provision erhalten, wenn über Links auf dieser Seite ein Kauf zustande kommt. Provisionen haben keinen Einfluss darauf, welche Produkte aufgeführt werden, in welcher Reihenfolge sie erscheinen oder welche Angaben gezeigt werden.",
  },
  common: {
    seeOffer: "Angebot ansehen",
    bestFor: "Am besten für",
    strengths: "Stärken",
    tradeoffs: "Kompromisse",
    product: { one: "Produkt", other: "Produkte" },
    category: { one: "Kategorie", other: "Kategorien" },
  },
  home: {
    headlineStart: "Das passende Produkt finden,",
    headlineAccent: "direkt nebeneinander",
    intro:
      "Eine übersichtliche Tabelle pro Kategorie: dieselben Angaben für jedes Produkt, der wichtigste Kompromiss klar benannt und ein direkter Link zum Angebot. Keine Bewertungen, und Provisionen ändern nie die Reihenfolge.",
    browseOffers: "Aktuelle Angebote ansehen",
    compareFirst: "Business-Software vergleichen",
    stats: { products: "Verglichene Produkte", categories: "Kategorien", niches: "Themenbereiche" },
    offersTitle: "Aktuelle Angebote, neueste zuerst",
    offersNote: "Angebotslinks sind Affiliate-Links. Die Preise stammen aus der Anbieterseite zum Zeitpunkt der Erstellung des Eintrags und können sich ändern.",
    noOffers: "Die ersten Produkte werden gerade geprüft.",
    sampleData: "Beispieldaten: Produkte, Preise und Spezifikationen sind fiktiv.",
    browseTitle: "Oder mit einer Kategorietabelle beginnen",
    comingSoon: "Die ersten Vergleiche folgen in Kürze.",
    openComparisons: "Vergleiche öffnen",
    methodTitle: "So entsteht jeder Vergleich",
    methodIntro: "Für jede Kategorie gelten dieselben Regeln, sodass einer Tabelle auf einen Blick vertraut werden kann und Angebote sich damit abgleichen lassen.",
    method: [
      { title: "Gleiche Angaben für jedes Produkt", text: "Jede Zeile steht für eine Angabe, die für jedes Produkt der Tabelle aus veröffentlichten Spezifikationen übernommen wird." },
      {
        title: "Kompromisse klar benannt",
        text: "Jedes Produkt nennt, was es gut kann und worauf es verzichtet, sodass die richtige Wahl von den Anforderungen der Leserschaft abhängt.",
      },
      {
        title: "Die Reihenfolge ist nie käuflich",
        text: "Kategorietabellen sind alphabetisch sortiert, die Angebotsliste zeigt die neuesten zuerst. Affiliate-Provisionen ändern nie, was gezeigt wird oder wo es steht.",
      },
      { title: "Angebote sind gekennzeichnet", text: "Jeder Angebotslink ist als gesponsert markiert, und auf der Seite steht davor der Hinweis zu Affiliate-Links." },
    ],
    faqTitle: "Fragen zur Funktionsweise",
    faq: [
      {
        q: "Wie verdient diese Website Geld?",
        a: "Angebotslinks sind Affiliate-Links. Wird über einen solchen Link ein Kauf getätigt, kann eine Provision gezahlt werden. Provisionen haben keinen Einfluss darauf, welche Produkte aufgeführt werden, in welcher Reihenfolge sie erscheinen oder welche Angaben gezeigt werden.",
      },
      {
        q: "Wie werden Produkte ausgewählt und beschrieben?",
        a: "Die Einträge werden aus Herstellerangaben und Preisseiten zusammengestellt. Jeder Eintrag nennt Spezifikationen, Stärken, Kompromisse und die Zielgruppe, und alle Produkte einer Kategorie stehen in einer Tabelle, damit die Angaben vergleichbar sind.",
      },
      {
        q: "Sind die Preise aktuell?",
        a: "Es handelt sich um die Preise, die der Anbieter zum Zeitpunkt der Erstellung des Eintrags angezeigt hat. Sie können sich ändern, daher sollte vor dem Kauf die Anbieterseite geprüft werden, die der Angebotslink öffnet.",
      },
      {
        q: "Gibt es Bewertungen oder Rezensionen?",
        a: "Nein. Es gibt weder Punktzahlen noch Sternebewertungen oder Nutzerrezensionen. Jeder Eintrag nennt Spezifikationen, Kompromisse und die Zielgruppe des Produkts.",
      },
      {
        q: "Was passiert, wenn ein Angebotslink angeklickt wird?",
        a: "Der Link läuft über eine nachverfolgte Weiterleitung und öffnet dann die Anbieterseite. Der Klick wird zusammen mit der verweisenden Seite, dem User-Agent-String des Browsers und, sofern konfiguriert, einem gesalzenen Hash der IP-Adresse gezählt. Auf dieser Website werden keine Kauf-, Konto- oder Kontaktdaten erhoben.",
      },
      {
        q: "Sind die Wellness-Inhalte eine medizinische Beratung?",
        a: "Nein. Einträge zu Hautpflege und Wellness beschreiben Inhaltsstoffe und Produkteigenschaften in allgemeiner Form und sind keine medizinische Beratung. Bei gesundheitlichen Anliegen ist eine qualifizierte Fachperson die richtige Anlaufstelle.",
      },
    ],
    ctaTitle: "Die engere Auswahl treffen, dann zum Angebot.",
    ctaText: "Eine Kategorie wählen und eine Tabelle von oben nach unten lesen.",
  },
  // Client-side home widgets (showcase, offer finder, sticky bar).
  homeUi: {
    browseOffers: "Aktuelle Angebote ansehen",
    seeOffer: "Angebot ansehen",
    bestFor: "Am besten für:",
    chooseNiche: "Themenbereich wählen",
    readComparison: "Vergleich lesen",
    sampleProduct: "Beispieldaten: Dieses Produkt und sein Preis sind fiktiv.",
    moreIn: "Mehr aus {niche}",
    preparing: "Die Vergleiche für {niche} werden vorbereitet.",
    openCategory: "Kategorie öffnen",
    finderLabel: "Was wird gebraucht? Eine Kategorie wählen, um die Angebote zu filtern.",
    allOffers: "Alle Angebote",
    showing: "{shown} von {total} Angeboten angezeigt",
    fullComparison: "Vollständiger Vergleich",
    sampleFictional: "Beispieldaten: fiktives Produkt und fiktiver Preis.",
    noOffersInCategory: "In dieser Kategorie gibt es noch keine Angebote.",
  },
  photo: {
    alt: "Ein Laptop, ein Smartphone und kabellose Ohrhörer nebeneinander auf einem Schreibtisch unter violettem Licht",
    title: "Jedes Produkt auf dieselbe Weise dargestellt",
    body: "Software und Wellness-Produkte stehen pro Kategorie nebeneinander in einer Tabelle, mit denselben Angaben in jeder Zeile, sodass Unterschiede leicht zu erkennen sind.",
  },
  niche: {
    empty: "In diesem Bereich sind noch keine Vergleiche veröffentlicht. Neue Kategorien erscheinen hier, sobald sie geprüft wurden.",
    compared: "{tab} im Vergleich",
    alphabetical: "Alphabetisch sortiert · Die Reihenfolge ist nicht bezahlt",
    sampleData: "Beispieldaten: Produkte, Preise und Spezifikationen sind fiktiv",
    caption: "{tab}: Produktvergleich",
    loading: "Vergleich wird geladen",
    categories: "Kategorien",
    // {count} = number, {products} = the plural word, {facts} = a list joined in this language, {total} = number of facts.
    scopeNone: "{count} {products} im Vergleich, jeweils mit dem wichtigsten Kompromiss.",
    scopeFew: "{count} {products} im Vergleich nach {facts}, dazu jeweils der wichtigste Kompromiss.",
    scopeMany: "{count} {products} im Vergleich anhand von {total} Merkmalen, darunter {facts}, dazu jeweils der wichtigste Kompromiss.",
  },
  table: {
    yes: "Ja",
    no: "Nein",
    included: "enthalten",
    notIncluded: "nicht enthalten",
    notStated: "— nicht angegeben oder nicht zutreffend",
  },
  diff: {
    toggle: "Nur Unterschiede anzeigen",
    identical: { one: "({n} identische Zeile)", other: "({n} identische Zeilen)" },
  },
  product: {
    metaTitle: "{title}: Preis, Spezifikationen und Kompromisse",
    price: "Preis",
    notStated: "Nicht angegeben",
    compareOther: "Mit anderen Optionen in {tab} vergleichen",
    sample: "Beispieldaten: Dieses Produkt, sein Preis und seine Spezifikationen sind fiktiv.",
    specs: "Spezifikationen",
    included: "Enthalten",
    notIncluded: "Nicht enthalten",
    strengthsAndTradeoffs: "Stärken und Kompromisse",
    faq: "Fragen und Antworten",
    updated: "Aktualisiert am {date}",
    compareWith: "Mit anderen Produkten aus {tab} vergleichen",
    versus: "{a} vs. {b}",
    alternatives: "Alternativen zu {title}",
  },
  compare: {
    metaTitle: "{a} vs. {b}: Preis, Daten und Abwägungen",
    metaDescription: "{a} und {b} im Vergleich: Preis, Spezifikationen, Stärken und Abwägungen, nach den veröffentlichten Angaben der Anbieter.",
    intro: "Beide Produkte stehen in der Kategorie {tab}. Die Tabelle stellt dieselben Fakten nebeneinander. Einen Sieger gibt es nicht, denn die richtige Wahl hängt vom Bedarf ab.",
    caption: "{a} und {b} im Vergleich",
    fitsTitle: "Was zu wem passt",
    fitsNote: "Jedes Produkt wird danach beschrieben, für wen es als am besten geeignet angegeben ist.",
    viewProduct: "{title} ansehen",
    moreTitle: "Weitere Vergleiche in {tab}",
    altMetaTitle: "Alternativen zu {title}: Preis, Daten und Abwägungen",
    altMetaDescription: "Weitere Produkte aus {tab} neben {title}, mit Preis, Zielgruppe und einem direkten Vergleich.",
    altHeading: "Alternativen zu {title}",
    altIntro: "Weitere Produkte aus {tab}, alphabetisch sortiert. Provisionen ändern die Reihenfolge nie.",
  },
  links: {
    title: "Produkte aus den Videos",
    intro: "Alle Produkte aus den {brand}-Videos, die neuesten zuerst. Jedes öffnet Preis, technische Daten und Nachteile.",
    empty: "Es wurden noch keine Produktvideos veröffentlicht.",
  },
  tools: {
    title: "Kostenlose Tools",
    intro: "Kleine Rechner und Prüfer, die im Browser laufen. Es wird nichts gespeichert oder gesendet, und eine Anmeldung ist nicht nötig.",
    open: "Tool öffnen",
    products: { details: "Preis, Spezifikationen und Abwägungen ansehen" },
    saas: {
      name: "SaaS-Kostenrechner",
      description: "Mehrere Software-Abos addieren, monatliche und jährliche Abrechnung vergleichen und die Kosten pro Platz sehen.",
      intro: "Die Tools eintragen, die ein Team bezahlt. Der Monatspreis ist der Listenpreis bei monatlicher Abrechnung; jährlich abgerechnete Tools erhalten den unten angegebenen Rabatt.",
      team: "Teamgröße (Plätze)",
      discount: "Rabatt bei jährlicher Abrechnung (%)",
      discountHint: "Jeder Anbieter legt seinen Rabatt selbst fest; die Preisseite des jeweiligen Tools nennt den tatsächlichen Wert.",
      toolsTitle: "Tools",
      toolName: "Name des Tools",
      defaultName: "Tool {n}",
      price: "Monatspreis",
      pricing: "Preismodell",
      perSeat: "Pro Platz",
      flat: "Pauschal",
      billing: "Abrechnung",
      monthly: "Monatlich",
      annual: "Jährlich",
      add: "Tool hinzufügen",
      remove: "{name} entfernen",
      resultsTitle: "Ergebnis",
      monthlyTotal: "Pro Monat",
      annualTotal: "Pro Jahr",
      perSeatCost: "Pro Platz und Monat",
      saving: "Ersparnis durch jährliche Abrechnung, pro Jahr",
      note: "Die Preise gelten in der eingegebenen Währung. Steuern, nutzungsabhängige Gebühren und Zusatzoptionen sind nicht enthalten.",
      productsTitle: "Business-Software zum Vergleichen",
      productsIntro: "Veröffentlichte Produkte aus den Vergleichen für Business-Software. Die Preise sind die zu jedem Produkt gespeicherten Angaben und können sich ändern.",
    },
    skin: {
      name: "Hautpflege-Kombinationscheck",
      description: "Die Wirkstoffe einer Routine ankreuzen und allgemeine Hinweise zur Kombination ansehen.",
      intro: "Die kosmetischen Wirkstoffe einer Routine ankreuzen. Die Hinweise unten fassen allgemeine, weit verbreitete Empfehlungen zur Kombination kosmetischer Produkte zusammen.",
      pick: "Wirkstoffe der Routine",
      resultsTitle: "Hinweise zur Kombination",
      none: "Mindestens zwei Wirkstoffe ankreuzen, um Hinweise zu sehen.",
      noPair: "Für diese Kombination gibt es keinen besonderen Hinweis.",
      levels: { ok: "Häufig kombiniert", care: "Mit Vorsicht verwenden", separate: "Oft getrennt angewendet" },
      actives: {
        retinoid: "Retinol / Retinoide",
        aha: "AHA (Glykol-, Milchsäure)",
        bha: "BHA (Salicylsäure)",
        vitc: "Vitamin C (L-Ascorbinsäure)",
        bpo: "Benzoylperoxid",
        niacinamide: "Niacinamid",
        azelaic: "Azelainsäure",
        hyaluronic: "Hyaluronsäure",
        peptides: "Peptide",
        sunscreen: "Sonnenschutz",
      },
      rules: {
        "retinoid-exfoliant": "Starke Peelings und Retinoide zusammen können die Reizung summieren. Sie werden oft abwechselnd angewendet, etwa eines morgens und eines abends oder an verschiedenen Abenden.",
        "retinoid-bpo": "Benzoylperoxid kann manche Retinoide abbauen, und beide können die Haut austrocknen. Sie werden oft zu verschiedenen Tageszeiten oder an wechselnden Tagen angewendet.",
        "vitc-bpo": "Benzoylperoxid ist ein oxidierender Inhaltsstoff und kann Vitamin C abbauen. Sie werden oft zu verschiedenen Tageszeiten angewendet.",
        "retinoid-vitc": "Üblich ist Vitamin C am Morgen und das Retinoid am Abend, was zugleich die Reizung begrenzt.",
        "retinoid-azelaic": "Beide können anfangs Trockenheit oder Brennen verursachen. Üblich ist es, mit einem zu beginnen und den zweiten schrittweise einzuführen.",
        "aha-bha": "Zwei Peeling-Säuren übereinander erhöhen das Risiko für Reizungen. Üblich ist jeweils nur eine Peeling-Säure, an wenigen Abenden pro Woche.",
        "exfoliant-vitc": "Beide sind sauer und können zusammen brennen. Oft werden sie getrennt: Vitamin C morgens, Peeling abends.",
        "exfoliant-bpo": "Peeling-Säuren und Benzoylperoxid können beide die Haut austrocknen. Viele Routinen wenden sie an wechselnden Tagen an.",
        "azelaic-exfoliant": "Azelainsäure zusammen mit einer Peeling-Säure kann die Reizung summieren. Abwechselnde Abende sind ein gängiger Weg, sie zu begrenzen.",
        "peptides-acids": "Stark saure Produkte können manche Peptid-Formeln beeinträchtigen, daher werden Peptide oft zu einer anderen Tageszeit aufgetragen.",
        "vitc-niacinamide": "Werden häufig zusammen verwendet. Der ältere Rat, sie zu trennen, gilt für moderne Formeln heute überwiegend als überholt.",
        "niacinamide-actives": "Niacinamid wird häufig mit Retinoiden, Peeling-Säuren und Azelainsäure kombiniert; Formeln enthalten es oft daneben.",
        "hyaluronic-any": "Hyaluronsäure ist ein Feuchtigkeitsspender, der häufig mit anderen Wirkstoffen geschichtet wird, meist auf feuchter Haut und vor einer reichhaltigeren Creme.",
      },
      sun: {
        needed: "Auf Retinoide und Peeling-Säuren folgt in der Regel täglich ein Sonnenschutz mit Breitbandfilter. In dieser Routine ist kein Sonnenschutz angekreuzt.",
        ok: "Der Sonnenschutz kommt als letzter Schritt in die Morgenroutine und wird bei längerem Aufenthalt im Freien in der Regel erneut aufgetragen.",
      },
      disclaimer: "Allgemeine kosmetische Information, keine persönliche Beratung. Ein neues Produkt zuerst an einer kleinen Stelle testen und bei Hauterkrankungen oder verschreibungspflichtigen Produkten eine Hautärztin, einen Hautarzt oder die Apotheke fragen.",
      productsTitle: "Hautpflegeprodukte zum Vergleichen",
      productsIntro: "Veröffentlichte Hautpflegeprodukte aus den Vergleichen, mit Inhaltsstoffen und Abwägungen. Die Preise sind die zu jedem Produkt gespeicherten Angaben.",
    },
  },
  footer: {
    label: "Fußbereich",
    tools: "Kostenlose Tools",
    blurb:
      "Gegenüberstellungen auf Grundlage veröffentlichter Spezifikationen. Produkte sind alphabetisch aufgeführt; Platzierungen werden nie verkauft. Einige Links sind Affiliate-Links, für die eine Provision anfallen kann, ohne dass dem Käufer Mehrkosten entstehen.",
    comparisons: "Vergleiche",
    terms: "Nutzungsbedingungen",
    cookiePolicy: "Cookie-Richtlinie",
    cookieSettings: "Cookie-Einstellungen",
  },
  cookieBanner: {
    label: "Cookie-Einwilligung",
    title: "Cookies auf dieser Website.",
    body: "Es werden nur Cookies verwendet, die für den Betrieb der Website erforderlich sind. Optionale Analyse- oder Werbe-Cookies werden niemals ohne Zustimmung gesetzt. Einzelheiten stehen in der <link>Cookie-Richtlinie</link>.",
    decline: "Ablehnen",
    accept: "Akzeptieren",
  },
  install: {
    label: "App installieren",
    title: "{brand} installieren",
    body: "Zum Startbildschirm hinzufügen, um die Vergleiche mit einem Tippen im Vollbild zu öffnen.",
    ios: "Auf „Teilen“ tippen, dann auf „Zum Home-Bildschirm“.",
    install: "Installieren",
    later: "Nicht jetzt",
  },
  legal: {
    lastUpdated: "Zuletzt aktualisiert: {date}",
    terms: {
      title: "Nutzungsbedingungen",
      description: "Die Bedingungen für die Nutzung von {brand}, seiner Vergleiche und seiner Affiliate-Links.",
      intro:
        "Diese Bedingungen gelten für alle, die {brand} (die „Website“) nutzen. Mit der Nutzung der Website werden sie akzeptiert. Sind sie nicht akzeptabel, sollte die Website nicht genutzt werden.",
      sections: [
        {
          h: "1. Was die Website leistet",
          p: [
            "{brand} veröffentlicht Gegenüberstellungen von Business-Software sowie von Wellness-, Hautpflege- und Haushaltsprodukten, erstellt aus Informationen, die die Hersteller dieser Produkte veröffentlichen. Die Website verkauft selbst nichts und wickelt keine Zahlungen ab.",
          ],
        },
        {
          h: "2. Nur Information, keine Fachberatung",
          p: [
            "Die Vergleiche sind allgemeine Informationen. Sie stellen keine Finanz-, Rechts-, Steuer-, Technik- oder medizinische Beratung dar und berücksichtigen nicht die persönlichen Umstände einzelner Personen. Inhalte zu Wellness und Hautpflege diagnostizieren, behandeln oder verhindern keine Erkrankung; wer ein gesundheitliches Anliegen oder eine bekannte Allergie hat oder schwanger ist oder stillt, sollte vor der Verwendung eines Produkts eine qualifizierte Fachperson befragen.",
          ],
        },
        {
          h: "3. Affiliate-Links",
          p: [
            "Einige Links auf der Website sind Affiliate-Links. Kommt nach dem Aufruf eines solchen Links ein Kauf zustande, kann {brand} vom Verkäufer oder einem Affiliate-Netzwerk eine Provision erhalten, ohne dass dem Käufer Mehrkosten entstehen. Provisionen entscheiden nie darüber, welche Produkte aufgeführt oder wie sie verglichen werden, und Platzierungen auf der Website werden nicht verkauft. Affiliate-Links werden vor jedem Angebot mit einem Hinweis gekennzeichnet.",
          ],
        },
        {
          h: "4. Richtigkeit und Änderungen",
          p: [
            "Preise, Tarife, Inhaltsstoffe und Funktionen ändern sich häufig und können sich von Land zu Land unterscheiden. Die Website bemüht sich um Richtigkeit und Aktualität, kann aber nicht garantieren, dass jede Angabe zum Zeitpunkt des Lesens vollständig oder aktuell ist. Maßgeblich für den endgültigen Preis und die Bedingungen vor jedem Kauf ist die Website des Verkäufers.",
          ],
        },
        {
          h: "5. Websites Dritter und Käufe",
          p: [
            "Angebotslinks führen zu Websites, die von anderen Unternehmen betrieben werden. Jeder Kauf, jedes Abonnement, jede Erstattung und jede Supportanfrage betrifft allein den Käufer und dieses Unternehmen und unterliegt dessen eigenen Bedingungen und Datenschutzerklärung. {brand} hat keine Kontrolle über diese Websites und ist für deren Inhalte, Produkte oder Dienstleistungen nicht verantwortlich.",
          ],
        },
        {
          h: "6. Zulässige Nutzung",
          p: [],
          ul: [
            "Keine Nutzung der Website für rechtswidrige, betrügerische oder schädliche Zwecke.",
            "Keine Versuche, die Website oder ihre Systeme zu beschädigen, zu überlasten oder sich unbefugt Zugang zu ihnen zu verschaffen.",
            "Kein automatisiertes Kopieren der Inhalte der Website in einem Umfang, der ihren Betrieb beeinträchtigt, und keine Neuveröffentlichung der Inhalte als Ganzes.",
            "Keine Erzeugung künstlicher Klicks auf Affiliate-Links.",
          ],
        },
        {
          h: "7. Geistiges Eigentum",
          p: [
            "Die Texte, Vergleichstabellen und das Design der Website gehören {brand}. Kurze Zitate mit einem Link zurück auf die Quellseite sind willkommen. Produktnamen, Logos und Bilder gehören ihren jeweiligen Inhabern und werden nur verwendet, um die verglichenen Produkte zu bezeichnen.",
          ],
        },
        {
          h: "8. Haftung",
          p: [
            "Die Website wird „wie besehen“ bereitgestellt. Soweit gesetzlich zulässig, haftet {brand} nicht für Verluste, die aus dem Vertrauen auf die Inhalte, aus Käufen auf Websites Dritter oder aus der Nichtverfügbarkeit der Website entstehen. Nichts in diesen Bedingungen schränkt Rechte ein, die nach dem Verbraucherschutzrecht des Wohnsitzlandes der nutzenden Person nicht eingeschränkt werden können.",
          ],
        },
        {
          h: "9. Datenschutz und Cookies",
          p: ["Wie Cookies verwendet werden und wie sie akzeptiert oder abgelehnt werden können, ist in der <link>Cookie-Richtlinie</link> erläutert."],
        },
        {
          h: "10. Änderungen dieser Bedingungen",
          p: [
            "Diese Bedingungen können von Zeit zu Zeit aktualisiert werden. Das Datum am Anfang dieser Seite zeigt die jeweils aktuelle Fassung an, die ab dem Zeitpunkt ihrer Veröffentlichung gilt.",
          ],
        },
      ],
    },
    cookies: {
      title: "Cookie-Richtlinie",
      description: "Welche Cookies {brand} verwendet, warum, und wie sie akzeptiert oder abgelehnt werden können.",
      intro: "Cookies sind kleine Textdateien, die eine Website im Browser speichert. Diese Seite erläutert, welche Cookies {brand} verwendet und wie sie sich steuern lassen.",
      setTitle: "Cookies, die diese Website setzt",
      setIntro: "Die Website setzt nur Cookies, die für ihren Betrieb erforderlich sind. Es werden keine Analyse-, Werbe- oder Social-Media-Cookies verwendet.",
      caption: "Von {brand} gesetzte Cookies",
      columns: { name: "Name", purpose: "Zweck", type: "Art", duration: "Dauer" },
      rows: {
        consent: {
          purpose: "Merkt sich, ob Cookies akzeptiert oder abgelehnt wurden, damit der Hinweis nicht auf jeder Seite erscheint.",
          type: "Unbedingt erforderlich",
          duration: "6 Monate",
        },
        install: {
          purpose: "Wird nur gesetzt, wenn bei dem auf Smartphones angezeigten Installationsvorschlag „Nicht jetzt“ gedrückt wird, damit er nicht erneut erscheint.",
          type: "Unbedingt erforderlich",
          duration: "30 Tage",
        },
        admin: {
          purpose: "Hält die Administration der Website im privaten Verwaltungsbereich angemeldet. Wird für Besucher nie gesetzt.",
          type: "Unbedingt erforderlich",
          duration: "Bis zu 12 Stunden",
        },
      },
      sections: [
        {
          h: "Optionale Cookies",
          p: [
            "Derzeit sind keine optionalen Cookies im Einsatz. Sollten künftig Analyse- oder Werbe-Cookies hinzukommen, werden sie zuerst auf dieser Seite aufgeführt und nur gesetzt, nachdem im Cookie-Hinweis „Akzeptieren“ gedrückt wurde. Das Ablehnen hat keinen Einfluss auf die Funktion der Website.",
          ],
        },
        {
          h: "Klickzählung ohne Cookies",
          p: [
            "Wird ein Angebotslink aufgerufen, erfasst die Website den Klick auf ihrem eigenen Server, um zu zählen, welche Vergleiche nützlich sind. Dafür wird kein Cookie verwendet. Die IP-Adresse der besuchenden Person wird nicht gespeichert; es wird nur ein Einweg-Hash davon aufbewahrt, zusammen mit dem Browsertyp und der Seite, von der der Klick ausging.",
            "Besuche werden auf dieselbe Weise gezählt: Jeder Seitenaufruf erfasst die Seite, die Sprache, die Geräteart und die Website, von der die Besucherin oder der Besucher kommt. Es wird kein Cookie verwendet und keine IP-Adresse gespeichert; ein täglich wechselnder Einweg-Hash dient nur zum Zählen eindeutiger Besuche, sodass niemand von einem Tag zum nächsten verfolgt werden kann.",
          ],
        },
        {
          h: "Cookies auf Websites von Verkäufern und Affiliate-Netzwerken",
          p: [
            "Nach dem Aufruf eines Angebotslinks befindet sich die besuchende Person auf der Website eines anderen Unternehmens. Dieser Verkäufer oder das Affiliate-Netzwerk, das die Weiterleitung nachverfolgt, kann dort eigene Cookies setzen, zum Beispiel um den Verkauf {brand} zuzuordnen. Diese Cookies unterliegen den Cookie- und Datenschutzrichtlinien der Website, die sie setzt, und können dort gesteuert werden.",
          ],
        },
        {
          h: "Die Auswahl ändern",
          p: [
            "Die Auswahl kann jederzeit über die <settings>Cookie-Einstellungen</settings> geändert werden, die auch am Ende jeder Seite verlinkt sind. Browser können Cookies in ihren Einstellungen ebenfalls blockieren oder löschen; das Blockieren unbedingt erforderlicher Cookies kann dazu führen, dass Teile der Website nicht funktionieren.",
          ],
        },
        {
          h: "Weitere Informationen",
          p: [
            "Die Regeln für die Nutzung der Website stehen in den <link>Nutzungsbedingungen</link>. Diese Richtlinie kann aktualisiert werden; das Datum am Anfang zeigt die jeweils aktuelle Fassung an.",
          ],
        },
      ],
    },
  },
};
