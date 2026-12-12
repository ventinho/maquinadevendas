import type { Messages } from "./en";

/** German UI copy, translated from en.ts. */
export const de: Messages = {
  meta: {
    siteDescription: "Kleine, private Web-Tools, die im Browser laufen. Der Einstieg ist kostenlos, eine einzige Zahlung schaltet alles frei.",
    homeOgTitle: "Kleine Tools, die eine Aufgabe gut erledigen",
  },
  nav: {
    breadcrumb: "Brotkrumennavigation",
    home: "Startseite",
    tools: "Tools",
    language: "Sprache",
  },
  common: {
    backToTop: "Nach oben",
    free: "Kostenlos",
    oneTime: "Einmalzahlung",
    openTool: "Tool öffnen",
  },
  home: {
    headlineStart: "Kleine Tools, die",
    headlineAccent: "eine Aufgabe gut erledigen",
    intro:
      "Jedes Tool läuft im Browser und behält seine Daten auf dem Gerät: kein Konto, kein Tracking, nichts zu installieren. Der Einstieg ist kostenlos; eine einzige Zahlung schaltet alles frei, ohne Abonnement.",
    primary: "Tools ansehen",
    toolsTitle: "Die Tools",
    soon: "Weitere Tools sind in Arbeit. Der Newsletter kündigt jedes davon an.",
    principlesTitle: "Wie jedes Tool aufgebaut ist",
    principles: [
      { title: "Daten bleiben auf dem Gerät", text: "Was in ein Tool eingegeben wird, wird im Browser gespeichert, nicht auf einem Server. Das Löschen der Browserdaten löscht es." },
      { title: "Kein Konto nötig", text: "Seite öffnen und loslegen. Die Pro-Freischaltung ist an einen Lizenzschlüssel gebunden, nicht an ein Passwort." },
      { title: "Einmal zahlen", text: "Die kostenlose Version ist für sich genommen nützlich. Pro ist eine einzelne Zahlung über Stripe, nie ein Abonnement." },
      { title: "Erstattung innerhalb von 14 Tagen", text: "Wenn Pro nicht passt, ist auf Anfrage innerhalb von 14 Tagen nach dem Kauf eine Erstattung möglich." },
    ],
    faqTitle: "Fragen",
    faq: [
      {
        q: "Wo werden meine Daten gespeichert?",
        a: "Im Browser des Geräts, auf dem das Tool verwendet wird (lokaler Speicher). Sie werden nicht hochgeladen. Pro-Tools können sie als Datei exportieren, zur Sicherung oder für den Umzug auf ein anderes Gerät.",
      },
      {
        q: "Wie funktioniert die Pro-Freischaltung?",
        a: "Die Zahlung wird von Stripe abgewickelt. Nach der Zahlung wird das Tool in diesem Browser freigeschaltet und ein Lizenzschlüssel angezeigt. Der Schlüssel lässt sich auf einem anderen Gerät mit der beim Bezahlen verwendeten E-Mail-Adresse wiederherstellen.",
      },
      {
        q: "Ist das ein Abonnement?",
        a: "Nein. Pro ist eine Einmalzahlung pro Tool. Künftige Updates dieses Tools sind enthalten.",
      },
      {
        q: "Wer macht diese Tools?",
        a: "{brand}, ein unabhängiges Studio, das kleine, fokussierte Web-Tools entwickelt. Kartendaten verarbeitet Stripe; sie gelangen nie auf diese Website.",
      },
    ],
  },
  tool: {
    freeTitle: "Kostenlos",
    freeText: "Bis zu {limit} Einträge, in diesem Browser gespeichert.",
    proTitle: "Pro",
    proText: "Keine Begrenzung der Einträge, dazu alle aufgeführten Pro-Funktionen. Eine Zahlung, kein Abonnement.",
    buy: "Pro für {price} freischalten",
    buying: "Kasse wird geöffnet…",
    buyError: "Die Kasse konnte nicht geöffnet werden. In einem Moment erneut versuchen.",
    secure: "Zahlung über Stripe. Kartendaten gelangen nie auf diese Website.",
    proActive: "Pro ist in diesem Browser freigeschaltet.",
    licenseKey: "Lizenzschlüssel",
    copy: "Kopieren",
    copied: "Kopiert",
    activating: "Zahlung wird bestätigt…",
    activated: "Vielen Dank. Pro ist in diesem Browser freigeschaltet.",
    activateError: "Die Zahlung konnte noch nicht bestätigt werden. Diese Seite in einer Minute neu laden.",
    restoreTitle: "Pro bereits gekauft?",
    restoreText: "Die beim Bezahlen verwendete E-Mail-Adresse eingeben; an sie wird ein Link zum Freischalten dieses Browsers gesendet.",
    restoreKeyText: "Oder den Lizenzschlüssel einfügen:",
    restoreEmail: "E-Mail-Adresse",
    restoreSend: "Link senden",
    restoreSent: "Falls zu dieser Adresse ein Kauf besteht, ist eine E-Mail mit dem Freischaltlink unterwegs.",
    restoreUse: "Freischalten",
    restoreBadKey: "Dieser Lizenzschlüssel ist ungültig.",
    restoreSubject: "Pro-Lizenz für {tool}",
    restoreBody: "Diesen Link in dem Browser öffnen, in dem {tool} freigeschaltet werden soll:",
    restoreKeyLine: "Lizenzschlüssel: {key}",
    restoreIgnore: "Wurde dies nicht angefordert, kann diese E-Mail ignoriert werden.",
    privacyNote: "Alles, was hier eingegeben wird, bleibt in diesem Browser. Nichts wird hochgeladen.",
    faqTitle: "Fragen zu {tool}",
  },
  tools: {
    "shelf-life": {
      tagline: "Wissen, wann geöffnete Kosmetik aufgebraucht sein sollte",
      summary:
        "Jedes Hautpflege-, Make-up- oder Haarprodukt beim Öffnen erfassen, mit der Haltbarkeit nach dem Öffnen laut Symbol des offenen Tiegels (6M, 12M …). Die Liste zeigt, was bald abläuft, damit nichts über das Datum hinaus verwendet wird.",
      metaTitle: "Shelf Life: Haltbarkeitsübersicht für Kosmetik (PAO)",
      metaDescription:
        "Geöffnete Hautpflege und Make-up nach der Haltbarkeit nach dem Öffnen verfolgen. Kostenlos, privat, läuft im Browser. Eine einzige Zahlung schaltet unbegrenzte Produkte, CSV-Export und Kalendererinnerungen frei.",
      proFeatures: ["Unbegrenzte Produkte", "Export als CSV", "Kalendererinnerungen (.ics) für jedes Ablaufdatum"],
      app: {
        addTitle: "Produkt hinzufügen",
        name: "Produkt",
        namePlaceholder: "z. B. Vitamin-C-Serum",
        category: "Art",
        categories: { skincare: "Hautpflege", suncare: "Sonnenschutz", makeup: "Make-up", hair: "Haarpflege", fragrance: "Duft", other: "Sonstiges" },
        opened: "Geöffnet am",
        pao: "Haltbarkeit nach dem Öffnen",
        paoHint: "Die Zahl neben dem Symbol des offenen Tiegels auf der Verpackung.",
        months: { one: "{count} Monat", other: "{count} Monate" },
        expiry: "Mindesthaltbarkeitsdatum auf der Verpackung (optional)",
        add: "Hinzufügen",
        empty: "Noch keine Produkte. Oben das erste hinzufügen.",
        listTitle: "Geöffnete Produkte",
        expiresIn: { one: "Innerhalb von {count} Tag verwenden", other: "Innerhalb von {count} Tagen verwenden" },
        expiresToday: "Heute letzter Tag",
        expiredAgo: { one: "Vor {count} Tag abgelaufen", other: "Vor {count} Tagen abgelaufen" },
        until: "Bis {date}",
        status: { ok: "In Ordnung", soon: "Bald", expired: "Abgelaufen" },
        remove: "{name} entfernen",
        limitReached: "Die kostenlose Version speichert {limit} Produkte. Pro hebt die Begrenzung auf.",
        exportCsv: "CSV exportieren",
        exportIcs: "Kalendererinnerungen",
        proOnly: "Pro",
        counts: { one: "{total} Produkt · {soon} laufen innerhalb von 30 Tagen ab · {expired} abgelaufen", other: "{total} Produkte · {soon} laufen innerhalb von 30 Tagen ab · {expired} abgelaufen" },
      },
      faq: [
        {
          q: "Was ist die Haltbarkeit nach dem Öffnen (PAO)?",
          a: "Das Symbol des offenen Tiegels mit einer Zahl und einem M (zum Beispiel 12M) gibt an, wie viele Monate ein Produkt nach dem Öffnen haltbar ist. Shelf Life addiert diese Dauer zum Öffnungsdatum.",
        },
        {
          q: "Was gilt, wenn die Verpackung auch ein Mindesthaltbarkeitsdatum trägt?",
          a: "Es ebenfalls eingeben. Shelf Life verwendet das Datum, das zuerst eintritt.",
        },
        {
          q: "Sagt das Tool, ob ein Produkt sicher verwendbar ist?",
          a: "Nein. Es rechnet lediglich mit den Daten aus den eingegebenen Angaben. Veränderungen bei Textur, Geruch oder Farbe sind ein Grund, ein Produkt früher nicht mehr zu verwenden.",
        },
      ],
    },
  },
  success: {
    title: "Zahlung eingegangen",
  },
  footer: {
    label: "Fußbereich",
    blurb:
      "Kleine, private Web-Tools von {brand}. Die Tools laufen im Browser und behalten ihre Daten auf dem Gerät. Zahlungen werden von Stripe abgewickelt.",
    tools: "Tools",
    terms: "Nutzungsbedingungen",
    cookiePolicy: "Cookie-Richtlinie",
    cookieSettings: "Cookie-Einstellungen",
  },
  newsletter: {
    title: "Neue Tools, sobald sie erscheinen",
    text: "Eine kurze E-Mail, wenn {brand} ein neues Tool veröffentlicht. Sonst nichts.",
    placeholder: "E-Mail-Adresse",
    button: "Abonnieren",
    sending: "Wird gesendet…",
    done: "Fast geschafft: Ein Bestätigungslink wurde an diese Adresse gesendet.",
    error: "Das hat nicht funktioniert. Die Adresse prüfen und später erneut versuchen.",
    privacy: "Abmeldung mit einem Klick aus jeder E-Mail.",
    confirmSubject: "Newsletter von {brand} bestätigen",
    confirmText: "Für diese Adresse wurde ein Abonnement der E-Mails zu neuen Tools von {brand} angefordert. Ohne Bestätigung wird nichts gesendet.",
    confirmButton: "Abonnement bestätigen",
    confirmIgnore: "Wurde diese Anfrage nicht von dieser Adresse aus gestellt, kann diese E-Mail ignoriert werden.",
    pageConfirm: "E-Mails zu neuen Tools an {email} bestätigen?",
    confirmedTitle: "Abonnement bestätigt",
    confirmedText: "Die nächste E-Mail kommt, wenn ein neues Tool erscheint.",
    invalidLink: "Dieser Link ist ungültig oder abgelaufen.",
    welcomeSubject: "Willkommen bei {brand}",
    welcomeText: "Wenn ein neues Tool erscheint, wird es hier angekündigt. Heute verfügbar sind:",
    newsSubject: "Neu bei {brand}",
    newsText: "Gerade erschienen:",
    footerWhy: "Diese E-Mail wurde gesendet, weil sich diese Adresse bei {brand} angemeldet hat.",
    unsubscribe: "Abmelden",
    open: "Tool öffnen",
  },
  cookieBanner: {
    label: "Cookie-Einwilligung",
    title: "Cookies auf dieser Website.",
    body: "Es werden nur Cookies verwendet, die für den Betrieb der Website nötig sind. Optionale Analyse- oder Werbe-Cookies werden nie ohne Zustimmung gesetzt. Einzelheiten stehen in der <link>Cookie-Richtlinie</link>.",
    decline: "Ablehnen",
    accept: "Akzeptieren",
  },
  install: {
    label: "App installieren",
    title: "{brand} installieren",
    body: "Zum Startbildschirm hinzufügen, um die Tools mit einem Tippen im Vollbild zu öffnen.",
    ios: "Auf „Teilen“ tippen, dann auf „Zum Home-Bildschirm“.",
    install: "Installieren",
    later: "Jetzt nicht",
  },
  legal: {
    lastUpdated: "Zuletzt aktualisiert: {date}",
    terms: {
      title: "Nutzungsbedingungen",
      description: "Die Bedingungen für die Nutzung von {brand} und seinen Tools sowie für den Kauf einer Pro-Lizenz.",
      intro:
        "Diese Bedingungen gelten für alle, die {brand} (die „Website“) nutzen. Mit der Nutzung der Website werden sie akzeptiert. Sind sie nicht akzeptabel, sollte die Website nicht genutzt werden.",
      sections: [
        {
          h: "1. Was die Website bietet",
          p: [
            "{brand} veröffentlicht kleine Web-Tools, die im Browser laufen. Jedes Tool hat eine kostenlose Version und eine optionale Pro-Lizenz, die als Einmalzahlung pro Tool verkauft wird.",
          ],
        },
        {
          h: "2. In die Tools eingegebene Daten",
          p: [
            "Die Tools speichern das Eingegebene im Browser des verwendeten Geräts (lokaler Speicher). Es wird nicht an {brand} gesendet. Werden die Websitedaten im Browser gelöscht oder ein anderer Browser oder ein anderes Gerät verwendet, sind diese Daten dort nicht verfügbar; mit den Export-Funktionen von Pro lässt sich eine Kopie aufbewahren.",
          ],
        },
        {
          h: "3. Kauf von Pro",
          p: [
            "Zahlungen werden von Stripe verarbeitet, das Kartendaten nach eigenen Bedingungen und eigener Datenschutzerklärung behandelt; Kartendaten gelangen nie zu {brand}. Der vor der Kasse angezeigte Preis ist der berechnete Gesamtbetrag, zuzüglich einer etwaigen Steuer, die Stripe je nach Land des Käufers hinzufügt. Nach der Zahlung wird Pro im verwendeten Browser freigeschaltet und ein Lizenzschlüssel bereitgestellt. {brand} speichert die beim Bezahlen angegebene E-Mail-Adresse, das gekaufte Tool, den Betrag und das Datum, um die Lizenz auszuliefern und wiederherzustellen und die Buchführung zu führen.",
          ],
        },
        {
          h: "4. Lizenz",
          p: [
            "Eine Pro-Lizenz ist personenbezogen und gilt für das Tool, für das sie gekauft wurde, auf den Geräten der Person oder des Unternehmens, die bzw. das sie gekauft hat, einschließlich künftiger Updates dieses Tools. Das öffentliche Teilen eines Lizenzschlüssels oder sein Weiterverkauf ist nicht gestattet.",
          ],
        },
        {
          h: "5. Erstattungen",
          p: [
            "Innerhalb von 14 Tagen nach dem Kauf ist auf Anfrage eine vollständige Erstattung ohne Angabe von Gründen möglich, indem auf den Zahlungsbeleg geantwortet wird. Eine erstattete Lizenz schaltet Pro nicht mehr frei. Gesetzliche Rechte des Käufers bleiben unberührt.",
          ],
        },
        {
          h: "6. Nur Information, keine fachliche Beratung",
          p: [
            "Die Tools führen einfache Berechnungen anhand der eingegebenen Angaben durch. Sie sind keine medizinische, rechtliche, finanzielle oder sonstige fachliche Beratung. Die Hautpflege-Tools sagen nicht, ob ein Produkt sicher verwendbar ist; Veränderungen bei Textur, Geruch oder Farbe oder jede Hautreaktion sind Gründe, ein Produkt nicht mehr zu verwenden und eine qualifizierte Fachperson zu fragen.",
          ],
        },
        {
          h: "7. Zulässige Nutzung",
          p: [],
          ul: [
            "Die Website nicht für rechtswidrige, betrügerische oder schädliche Zwecke nutzen.",
            "Keine Versuche, die Website oder ihre Systeme zu stören, zu überlasten oder sich unbefugt Zugang zu verschaffen.",
            "Keine Versuche, die Pro-Freischaltung zu umgehen oder Lizenzschlüssel zu erzeugen.",
          ],
        },
        {
          h: "8. Geistiges Eigentum",
          p: [
            "Die Tools, Texte und das Design gehören {brand}. In ein Tool eingegebene Daten gehören der Person, die sie eingegeben hat.",
          ],
        },
        {
          h: "9. Haftung",
          p: [
            "Die Tools werden „wie besehen“ bereitgestellt. Soweit gesetzlich zulässig, haftet {brand} nicht für Verluste, die sich aus dem Vertrauen auf die Ergebnisse eines Tools, aus beim Löschen der Browserdaten verlorenen Daten oder aus der Nichtverfügbarkeit der Website ergeben, und die Gesamthaftung ist auf den für die betreffende Lizenz gezahlten Betrag begrenzt. Nichts in diesen Bedingungen schränkt Rechte ein, die nach dem Verbraucherschutzrecht des Wohnsitzlandes der nutzenden Person nicht eingeschränkt werden können.",
          ],
        },
        {
          h: "10. Datenschutz und Cookies",
          p: ["Wie Cookies und der Browserspeicher verwendet werden, ist in der <link>Cookie-Richtlinie</link> erklärt."],
        },
        {
          h: "11. Änderungen dieser Bedingungen",
          p: [
            "Diese Bedingungen können von Zeit zu Zeit aktualisiert werden. Das Datum oben auf dieser Seite zeigt die neueste Fassung, die ab ihrer Veröffentlichung gilt. Für einen Kauf gilt die Fassung, die am Tag des Kaufs in Kraft war.",
          ],
        },
      ],
    },
    cookies: {
      title: "Cookie-Richtlinie",
      description: "Welche Cookies {brand} verwendet, wozu, und wie sie akzeptiert oder abgelehnt werden können.",
      intro: "Cookies sind kleine Textdateien, die eine Website im Browser speichert. Diese Seite erklärt, welche Cookies {brand} verwendet und wie sie gesteuert werden können.",
      setTitle: "Cookies, die diese Website setzt",
      setIntro: "Die Website setzt nur Cookies, die für ihren Betrieb nötig sind. Analyse-, Werbe- oder Social-Media-Cookies werden nicht verwendet.",
      caption: "Von {brand} gesetzte Cookies",
      columns: { name: "Name", purpose: "Zweck", type: "Art", duration: "Dauer" },
      rows: {
        consent: {
          purpose: "Merkt sich, ob Cookies akzeptiert oder abgelehnt wurden, damit der Hinweis nicht auf jeder Seite erscheint.",
          type: "Unbedingt erforderlich",
          duration: "6 Monate",
        },
        install: {
          purpose: "Wird nur gesetzt, wenn bei dem auf Smartphones angezeigten Installationsvorschlag „Jetzt nicht“ gewählt wird, damit er nicht erneut erscheint.",
          type: "Unbedingt erforderlich",
          duration: "30 Tage",
        },
        admin: {
          purpose: "Hält den Website-Administrator im privaten Administrationsbereich angemeldet. Wird für Besucher nie gesetzt.",
          type: "Unbedingt erforderlich",
          duration: "Bis zu 12 Stunden",
        },
      },
      sections: [
        {
          h: "Im Browser gespeicherte Daten",
          p: [
            "Jedes Tool speichert das Eingegebene und einen Pro-Lizenzschlüssel im lokalen Speicher des Browsers. Das ist kein Cookie und wird nie an {brand} gesendet; es bleibt auf dem Gerät, bis es im Tool oder durch Löschen der Websitedaten im Browser entfernt wird.",
          ],
        },
        {
          h: "Optionale Cookies",
          p: [
            "Derzeit sind keine optionalen Cookies im Einsatz. Sollten künftig Analyse- oder Werbe-Cookies hinzukommen, werden sie zuerst auf dieser Seite aufgeführt und erst gesetzt, nachdem der Besucher im Cookie-Hinweis auf „Akzeptieren“ geklickt hat. Eine Ablehnung hat keinen Einfluss auf die Funktionsweise der Website.",
          ],
        },
        {
          h: "Besucherzählung ohne Cookies",
          p: [
            "Jeder Seitenaufruf erfasst die Seite, die Sprache, die Geräteart und die Website, von der der Besucher kam. Es wird kein Cookie verwendet und keine IP-Adresse gespeichert; ein täglich wechselnder Einweg-Hash dient nur dazu, einzelne Besucher zu zählen, sodass ein Besucher nicht von einem Tag zum nächsten verfolgt werden kann.",
          ],
        },
        {
          h: "Stripe-Kasse",
          p: [
            "Der Kauf von Pro öffnet eine von Stripe betriebene Kassenseite, auf der Stripe eigene Cookies setzt, um die Zahlung abzuwickeln und Betrug zu verhindern. Für diese Cookies gelten die Cookie- und Datenschutzrichtlinien von Stripe.",
          ],
        },
        {
          h: "Auswahl ändern",
          p: [
            "Die Auswahl kann jederzeit über die <settings>Cookie-Einstellungen</settings> geändert werden, die auch am Ende jeder Seite verlinkt sind. Browser können Cookies außerdem in ihren Einstellungen blockieren oder löschen; das Blockieren unbedingt erforderlicher Cookies kann dazu führen, dass Teile der Website nicht funktionieren.",
          ],
        },
        {
          h: "Weitere Informationen",
          p: [
            "Die Regeln zur Nutzung der Website stehen in den <link>Nutzungsbedingungen</link>. Diese Richtlinie kann aktualisiert werden; das Datum oben zeigt die neueste Fassung.",
          ],
        },
      ],
    },
  },
};
