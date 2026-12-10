import type { Messages } from "./en";

/** Italian UI copy, translated from en.ts (impersonal form, third person, no hype). */
export const it: Messages = {
  meta: {
    siteDescription: "Confronti oggettivi, affiancati, di software aziendale e prodotti per il benessere.",
    homeOgTitle: "Confronti di prodotti affiancati",
  },
  nav: {
    sections: "Sezioni",
    breadcrumb: "Percorso di navigazione",
    home: "Home",
    language: "Lingua",
  },
  search: {
    label: "Cerca prodotti",
    placeholder: "Cerca prodotti…",
    empty: "Nessun prodotto corrisponde.",
    open: "Apri la ricerca",
    close: "Chiudi la ricerca",
  },
  niches: {
    "b2b-saas": {
      name: "Software aziendale",
      title: "Software aziendale a confronto",
      scope: "Strumenti di IA, produttività, hosting, contabilità e automazione per piccoli team, confrontati su prezzo, limiti e compromessi.",
    },
    "womens-wellness": {
      name: "Benessere e skincare",
      title: "Benessere e skincare a confronto",
      scope:
        "Skincare per ingrediente, benessere quotidiano, maternità pratica e prodotti per l’organizzazione, confrontati su ciò che contengono e a chi si adattano.",
    },
  },
  disclosure: {
    label: "Informativa sui link di affiliazione",
    title: "Informativa sui link di affiliazione:",
    body: "{brand} può ricevere una commissione quando un acquisto viene effettuato tramite i link presenti in questa pagina. Le commissioni non cambiano mai i prodotti elencati, il loro ordine o i dati mostrati.",
  },
  common: {
    seeOffer: "Vedi l’offerta",
    bestFor: "Ideale per",
    strengths: "Punti di forza",
    tradeoffs: "Compromessi",
    product: { one: "prodotto", other: "prodotti" },
    category: { one: "categoria", other: "categorie" },
  },
  home: {
    headlineStart: "Trovare il prodotto giusto,",
    headlineAccent: "affiancato",
    intro:
      "Una tabella chiara per categoria: gli stessi dati per ogni prodotto, il principale compromesso indicato senza giri di parole e un link diretto all’offerta. Nessun punteggio, e le commissioni non cambiano mai l’ordine.",
    browseOffers: "Sfoglia le offerte attuali",
    compareFirst: "Confronta il software aziendale",
    stats: { products: "Prodotti confrontati", categories: "Categorie", niches: "Nicchie" },
    offersTitle: "Offerte attuali, dalle più recenti",
    offersNote:
      "I link alle offerte sono link di affiliazione. I prezzi provengono dalla scheda del venditore al momento della stesura della voce e possono cambiare.",
    noOffers: "I primi prodotti sono in fase di revisione.",
    sampleData: "Dati di esempio: prodotti, prezzi e specifiche sono fittizi.",
    browseTitle: "Oppure partire da una tabella per categoria",
    comingSoon: "I primi confronti arriveranno presto.",
    openComparisons: "Apri i confronti",
    methodTitle: "Come viene costruito ogni confronto",
    methodIntro: "Le stesse regole valgono per ogni categoria, così una tabella è affidabile a colpo d’occhio e le offerte possono essere verificate rispetto ad essa.",
    method: [
      { title: "Stessi dati, ogni prodotto", text: "Ogni riga è un dato, compilato a partire dalle specifiche pubblicate per ogni prodotto della tabella." },
      {
        title: "Compromessi indicati con chiarezza",
        text: "Ogni prodotto riporta ciò che fa bene e ciò a cui rinuncia, così la scelta giusta dipende dalle esigenze di chi legge.",
      },
      {
        title: "L’ordine non è in vendita",
        text: "Le tabelle per categoria sono in ordine alfabetico e l’elenco delle offerte parte dalle più recenti. Le commissioni di affiliazione non cambiano mai ciò che viene mostrato né dove.",
      },
      { title: "Le offerte sono segnalate", text: "Ogni link a un’offerta è contrassegnato come sponsorizzato ed è preceduto dall’informativa sull’affiliazione presente nella pagina." },
    ],
    faqTitle: "Domande su come funziona",
    faq: [
      {
        q: "Come guadagna questo sito?",
        a: "I link alle offerte sono link di affiliazione. Può essere corrisposta una commissione quando un acquisto viene effettuato tramite uno di essi. Le commissioni non cambiano mai i prodotti elencati, il loro ordine o i dati mostrati.",
      },
      {
        q: "Come vengono scelti e descritti i prodotti?",
        a: "Le voci sono compilate a partire dalle specifiche e dalle pagine dei prezzi dei venditori. Ogni voce riporta specifiche, punti di forza, compromessi e a chi si adatta, e tutti i prodotti di una categoria si trovano in un’unica tabella, così i dati risultano allineati.",
      },
      {
        q: "I prezzi sono aggiornati?",
        a: "I prezzi sono quelli indicati dal venditore al momento della stesura della voce. Possono cambiare, quindi prima di acquistare conviene controllare la pagina del venditore aperta dal link all’offerta.",
      },
      {
        q: "Ci sono valutazioni o recensioni?",
        a: "No. Non ci sono punteggi, valutazioni a stelle né recensioni degli utenti. Ogni voce riporta specifiche, compromessi e a chi si adatta il prodotto.",
      },
      {
        q: "Cosa succede quando si clicca su un link a un’offerta?",
        a: "Il link passa attraverso un reindirizzamento tracciato, quindi apre la pagina del venditore. Il clic viene conteggiato insieme alla pagina di provenienza, alla stringa user-agent del browser e, se configurato, a un hash con salt dell’indirizzo IP. Su questo sito non vengono raccolti dati su acquisti, account o contatti.",
      },
      {
        q: "I contenuti sul benessere sono consigli medici?",
        a: "No. Le voci su skincare e benessere descrivono ingredienti e caratteristiche dei prodotti in termini generali e non costituiscono consigli medici. Per qualsiasi problema di salute la fonte giusta è un professionista qualificato.",
      },
    ],
    ctaTitle: "Restringere la scelta, poi passare all’offerta.",
    ctaText: "Scegliere una categoria e leggere una tabella dall’alto in basso.",
  },
  // Client-side home widgets (showcase, offer finder, sticky bar).
  homeUi: {
    browseOffers: "Sfoglia le offerte attuali",
    seeOffer: "Vedi l’offerta",
    bestFor: "Ideale per:",
    chooseNiche: "Scegliere una nicchia",
    readComparison: "Leggi il confronto",
    sampleProduct: "Dati di esempio: questo prodotto e questo prezzo sono fittizi.",
    moreIn: "Altro in {niche}",
    preparing: "I confronti per {niche} sono in preparazione.",
    openCategory: "Apri la categoria",
    finderLabel: "Di cosa si ha bisogno? Scegliere una categoria per filtrare le offerte.",
    allOffers: "Tutte le offerte",
    showing: "Visualizzate {shown} offerte su {total}",
    fullComparison: "Confronto completo",
    sampleFictional: "Dati di esempio: prodotto e prezzo fittizi.",
    noOffersInCategory: "Ancora nessuna offerta in questa categoria.",
  },
  photo: {
    alt: "Un portatile, un telefono e degli auricolari wireless disposti uno accanto all’altro su una scrivania sotto una luce viola",
    title: "Ogni prodotto, presentato allo stesso modo",
    body: "Software e prodotti per il benessere si trovano affiancati in un’unica tabella per categoria, con gli stessi dati in ogni riga, così le differenze si vedono facilmente.",
  },
  niche: {
    empty: "In questa sezione non è ancora stato pubblicato alcun confronto. Le nuove categorie compaiono qui non appena vengono riviste.",
    compared: "{tab} a confronto",
    alphabetical: "In ordine alfabetico · L’ordine non è a pagamento",
    sampleData: "Dati di esempio: prodotti, prezzi e specifiche sono fittizi",
    caption: "{tab}: prodotti a confronto",
    loading: "Caricamento del confronto",
    categories: "Categorie",
    // {count} = number, {products} = the plural word, {facts} = a list joined in this language, {total} = number of facts.
    scopeNone: "{count} {products} a confronto, con il principale compromesso di ciascuno.",
    scopeFew: "{count} {products} a confronto su {facts}, più il principale compromesso di ciascuno.",
    scopeMany: "{count} {products} a confronto su {total} dati, tra cui {facts}, più il principale compromesso di ciascuno.",
  },
  table: {
    yes: "Sì",
    no: "No",
    included: "incluso",
    notIncluded: "non incluso",
    notStated: "— non indicato o non applicabile",
  },
  diff: {
    toggle: "Mostra solo le differenze",
    identical: { one: "({n} riga identica)", other: "({n} righe identiche)" },
  },
  product: {
    metaTitle: "{title}: prezzo, specifiche e compromessi",
    price: "Prezzo",
    notStated: "Non indicato",
    compareOther: "Confronta con altre opzioni di {tab}",
    sample: "Dati di esempio: questo prodotto, il suo prezzo e le sue specifiche sono fittizi.",
    specs: "Specifiche",
    included: "Incluso",
    notIncluded: "Non incluso",
    strengthsAndTradeoffs: "Punti di forza e compromessi",
    faq: "Domande e risposte",
    updated: "Aggiornato il {date}",
    compareWith: "Confronta con altri prodotti di {tab}",
    versus: "{a} vs {b}",
    alternatives: "Alternative a {title}",
  },
  compare: {
    metaTitle: "{a} vs {b}: prezzo, caratteristiche e compromessi",
    metaDescription: "{a} e {b} a confronto: prezzo, caratteristiche, punti di forza e compromessi, secondo le informazioni pubblicate dai fornitori.",
    intro: "Entrambi i prodotti sono nella categoria {tab}. La tabella affianca gli stessi dati. Non si indica un vincitore, perché la scelta giusta dipende dall’esigenza.",
    caption: "Confronto tra {a} e {b}",
    fitsTitle: "Quale si adatta a chi",
    fitsNote: "Ogni prodotto è descritto in base a chi è indicato come più adatto.",
    viewProduct: "Vedi {title}",
    moreTitle: "Altri confronti in {tab}",
    altMetaTitle: "Alternative a {title}: prezzo, caratteristiche e compromessi",
    altMetaDescription: "Altri prodotti di {tab} da considerare accanto a {title}, con prezzo, profilo più adatto e un confronto affiancato.",
    altHeading: "Alternative a {title}",
    altIntro: "Altri prodotti di {tab}, in ordine alfabetico. Le commissioni non cambiano mai l’ordine.",
  },
  links: {
    title: "Prodotti dei video",
    intro: "Tutti i prodotti mostrati nei video di {brand}, dal più recente. Ognuno apre prezzo, specifiche e compromessi.",
    empty: "Non è ancora stato pubblicato nessun video di prodotto.",
  },
  tools: {
    title: "Strumenti gratuiti",
    intro: "Piccoli calcolatori e verificatori che funzionano nel browser. Non viene salvato né inviato nulla e non serve registrarsi.",
    open: "Apri lo strumento",
    products: { details: "Vedi prezzo, specifiche e compromessi" },
    saas: {
      name: "Calcolatore del costo SaaS",
      description: "Somma più abbonamenti software, confronta fatturazione mensile e annuale e vedi il costo per postazione.",
      intro: "Inserisci gli strumenti pagati da un team. Il prezzo mensile è il prezzo di listino con fatturazione mensile; gli strumenti fatturati annualmente ricevono lo sconto indicato sotto.",
      team: "Dimensione del team (postazioni)",
      discount: "Sconto per fatturazione annuale (%)",
      discountHint: "Ogni fornitore stabilisce il proprio sconto; la pagina dei prezzi di ciascuno strumento mostra il valore reale.",
      toolsTitle: "Strumenti",
      toolName: "Nome dello strumento",
      defaultName: "Strumento {n}",
      price: "Prezzo mensile",
      pricing: "Tariffa",
      perSeat: "Per postazione",
      flat: "Tariffa fissa",
      billing: "Fatturazione",
      monthly: "Mensile",
      annual: "Annuale",
      add: "Aggiungi uno strumento",
      remove: "Rimuovi {name}",
      resultsTitle: "Risultati",
      monthlyTotal: "Al mese",
      annualTotal: "All’anno",
      perSeatCost: "Per postazione al mese",
      saving: "Risparmio con la fatturazione annuale, all’anno",
      note: "I prezzi usano la valuta inserita. Imposte, costi di utilizzo e componenti aggiuntivi non sono inclusi.",
      productsTitle: "Software aziendale da confrontare",
      productsIntro: "Prodotti pubblicati nei confronti di software aziendale. I prezzi sono le etichette salvate con ciascun prodotto e possono cambiare.",
    },
    skin: {
      name: "Verifica delle combinazioni skincare",
      description: "Spunta gli attivi di una routine e vedi le indicazioni generali per combinarli.",
      intro: "Spunta gli attivi cosmetici di una routine. Le note qui sotto riassumono indicazioni generali e molto diffuse sull’abbinamento dei prodotti cosmetici.",
      pick: "Attivi della routine",
      resultsTitle: "Note sulle combinazioni",
      none: "Spunta due o più attivi per vedere le note sulle combinazioni.",
      noPair: "Nessuna nota specifica per questa combinazione.",
      levels: { ok: "Spesso abbinati", care: "Da usare con cautela", separate: "Spesso tenuti separati" },
      actives: {
        retinoid: "Retinolo / retinoidi",
        aha: "AHA (acido glicolico, lattico)",
        bha: "BHA (acido salicilico)",
        vitc: "Vitamina C (acido L-ascorbico)",
        bpo: "Perossido di benzoile",
        niacinamide: "Niacinamide",
        azelaic: "Acido azelaico",
        hyaluronic: "Acido ialuronico",
        peptides: "Peptidi",
        sunscreen: "Protezione solare",
      },
      rules: {
        "retinoid-exfoliant": "Esfolianti forti e retinoidi insieme possono sommare l’irritazione. Spesso si alternano, per esempio uno la mattina e uno la sera, oppure in sere diverse.",
        "retinoid-bpo": "Il perossido di benzoile può degradare alcuni retinoidi ed entrambi possono seccare la pelle. Spesso si usano in momenti diversi della giornata o a giorni alterni.",
        "vitc-bpo": "Il perossido di benzoile è un ingrediente ossidante e può degradare la vitamina C. Spesso si usano in momenti diversi della giornata.",
        "retinoid-vitc": "Uno schema comune è la vitamina C al mattino e il retinoide alla sera, che limita anche l’irritazione.",
        "retinoid-azelaic": "Entrambi possono causare secchezza o bruciore all’inizio. Di solito si comincia con uno solo e si introduce il secondo gradualmente.",
        "aha-bha": "Sovrapporre due acidi esfolianti aumenta la probabilità di irritazione. L’indicazione abituale è un solo acido esfoliante alla volta, poche sere a settimana.",
        "exfoliant-vitc": "Entrambi sono acidi e insieme possono pizzicare. Spesso si separano: vitamina C al mattino ed esfoliante alla sera.",
        "exfoliant-bpo": "Gli acidi esfolianti e il perossido di benzoile possono seccare la pelle. Molte routine li usano a giorni alterni.",
        "azelaic-exfoliant": "L’acido azelaico con un acido esfoliante può sommare l’irritazione. Alternare le sere è un modo comune per limitarla.",
        "peptides-acids": "I prodotti molto acidi possono interferire con alcune formule di peptidi, perciò i peptidi si applicano spesso in un altro momento della giornata.",
        "vitc-niacinamide": "Si usano spesso insieme. Il vecchio consiglio di tenerle separate è oggi generalmente considerato superato per le formule moderne.",
        "niacinamide-actives": "La niacinamide si abbina comunemente a retinoidi, acidi esfolianti e acido azelaico; le formule spesso la includono accanto a questi.",
        "hyaluronic-any": "L’acido ialuronico è un umettante che si sovrappone comunemente ad altri attivi, di solito sulla pelle umida e prima di una crema più ricca.",
      },
      sun: {
        needed: "Dopo retinoidi e acidi esfolianti si usa in genere ogni giorno una protezione solare ad ampio spettro. In questa routine la protezione solare non è spuntata.",
        ok: "La protezione solare va per ultima nella routine del mattino e di solito si riapplica quando si resta all’aperto a lungo.",
      },
      disclaimer: "Informazioni cosmetiche generali, non un consiglio personale. Prova prima un nuovo prodotto su una piccola area e chiedi a un dermatologo o a un farmacista in caso di problemi della pelle o di prodotti con prescrizione.",
      productsTitle: "Prodotti per la cura della pelle da confrontare",
      productsIntro: "Prodotti per la cura della pelle pubblicati nei confronti, con ingredienti e compromessi. I prezzi sono le etichette salvate con ciascun prodotto.",
    },
  },
  footer: {
    label: "Piè di pagina",
    tools: "Strumenti gratuiti",
    blurb:
      "Confronti affiancati costruiti a partire da specifiche pubblicate. I prodotti sono elencati in ordine alfabetico; la posizione non è mai in vendita. Alcuni link sono link di affiliazione, che possono generare una commissione senza costi aggiuntivi per l’acquirente.",
    comparisons: "Confronti",
    terms: "Termini di servizio",
    cookiePolicy: "Cookie Policy",
    cookieSettings: "Impostazioni dei cookie",
  },
  cookieBanner: {
    label: "Consenso ai cookie",
    title: "Cookie su questo sito.",
    body: "Vengono utilizzati solo i cookie necessari al funzionamento del sito. I cookie facoltativi di analisi o pubblicità non vengono mai impostati senza accettazione. I dettagli sono nella <link>Cookie Policy</link>.",
    decline: "Rifiuta",
    accept: "Accetta",
  },
  install: {
    label: "Installa l’app",
    title: "Installa {brand}",
    body: "Aggiungerla alla schermata Home consente di aprire i confronti con un tocco, a schermo intero.",
    ios: "Toccare Condividi, poi «Aggiungi a Home».",
    install: "Installa",
    later: "Non ora",
  },
  legal: {
    lastUpdated: "Ultimo aggiornamento: {date}",
    terms: {
      title: "Termini di servizio",
      description: "I termini che si applicano all’uso di {brand}, dei suoi confronti e dei suoi link di affiliazione.",
      intro:
        "I presenti termini si applicano a chiunque utilizzi {brand} (il «sito»). L’uso del sito comporta la loro accettazione. Se non sono accettabili, il sito non deve essere utilizzato.",
      sections: [
        {
          h: "1. Cosa fa il sito",
          p: [
            "{brand} pubblica confronti affiancati di software aziendale e di prodotti per il benessere, la skincare e la casa, costruiti a partire dalle informazioni pubblicate dai produttori di tali prodotti. Il sito non vende nulla direttamente e non elabora pagamenti.",
          ],
        },
        {
          h: "2. Solo informazioni, non consulenza professionale",
          p: [
            "I confronti sono informazioni di carattere generale. Non costituiscono consulenza finanziaria, legale, fiscale, tecnica o medica e non tengono conto della situazione personale di nessuno. I contenuti su benessere e skincare non diagnosticano, non trattano e non prevengono alcuna patologia; chi ha un problema di salute, un’allergia nota oppure è in gravidanza o in allattamento deve consultare un professionista qualificato prima di usare un prodotto.",
          ],
        },
        {
          h: "3. Link di affiliazione",
          p: [
            "Alcuni link presenti sul sito sono link di affiliazione. Quando viene effettuato un acquisto dopo averne seguito uno, {brand} può ricevere una commissione dal venditore o da una rete di affiliazione, senza costi aggiuntivi per l’acquirente. Le commissioni non decidono mai quali prodotti vengano elencati né come vengano confrontati, e la posizione sul sito non è in vendita. I link di affiliazione sono contrassegnati da un’informativa che precede ogni offerta.",
          ],
        },
        {
          h: "4. Accuratezza e modifiche",
          p: [
            "Prezzi, piani, ingredienti e funzionalità cambiano spesso e possono variare da un paese all’altro. Il sito si impegna a essere accurato e aggiornato, ma non può garantire che ogni dettaglio sia completo o attuale nel momento in cui viene letto. Il sito web del venditore è il riferimento per il prezzo finale e le condizioni prima di qualsiasi acquisto.",
          ],
        },
        {
          h: "5. Siti web e acquisti di terzi",
          p: [
            "I link alle offerte portano a siti web gestiti da altre aziende. Qualsiasi acquisto, abbonamento, rimborso o richiesta di assistenza riguarda esclusivamente l’acquirente e tale azienda, secondo i suoi termini e la sua informativa sulla privacy. {brand} non ha alcun controllo su tali siti web e non è responsabile dei loro contenuti, prodotti o servizi.",
          ],
        },
        {
          h: "6. Uso consentito",
          p: [],
          ul: [
            "Il sito non può essere usato per scopi illeciti, fraudolenti o dannosi.",
            "Sono vietati i tentativi di danneggiare, sovraccaricare o ottenere accesso non autorizzato al sito o ai suoi sistemi.",
            "È vietata la copia automatizzata dei contenuti del sito su una scala che ne comprometta il funzionamento, così come la loro ripubblicazione integrale.",
            "È vietato generare clic falsi sui link di affiliazione.",
          ],
        },
        {
          h: "7. Proprietà intellettuale",
          p: [
            "I testi, le tabelle di confronto e la grafica del sito appartengono a {brand}. Le citazioni brevi con un link alla pagina di origine sono benvenute. I nomi dei prodotti, i loghi e le immagini appartengono ai rispettivi proprietari e sono utilizzati solo per identificare i prodotti confrontati.",
          ],
        },
        {
          h: "8. Responsabilità",
          p: [
            "Il sito è fornito «così com’è». Nei limiti consentiti dalla legge, {brand} non è responsabile di alcuna perdita derivante dall’affidamento sui suoi contenuti, da acquisti effettuati su siti web di terzi o dall’indisponibilità del sito. Nulla nei presenti termini limita alcun diritto che non possa essere limitato ai sensi della normativa a tutela dei consumatori del paese di residenza dell’utente.",
          ],
        },
        {
          h: "9. Privacy e cookie",
          p: ["Il modo in cui vengono utilizzati i cookie, e come accettarli o rifiutarli, è spiegato nella <link>Cookie Policy</link>."],
        },
        {
          h: "10. Modifiche ai presenti termini",
          p: [
            "I presenti termini possono essere aggiornati di volta in volta. La data in cima a questa pagina indica la versione più recente, che si applica dal momento della sua pubblicazione.",
          ],
        },
      ],
    },
    cookies: {
      title: "Cookie Policy",
      description: "Quali cookie utilizza {brand}, perché, e come accettarli o rifiutarli.",
      intro: "I cookie sono piccoli file di testo che un sito web memorizza nel browser. Questa pagina spiega quali cookie utilizza {brand} e come controllarli.",
      setTitle: "Cookie impostati da questo sito",
      setIntro: "Il sito imposta solo i cookie necessari al suo funzionamento. Non utilizza cookie di analisi, pubblicitari o dei social media.",
      caption: "Cookie impostati da {brand}",
      columns: { name: "Nome", purpose: "Finalità", type: "Tipo", duration: "Durata" },
      rows: {
        consent: {
          purpose: "Ricorda se i cookie sono stati accettati o rifiutati, così l’avviso non viene mostrato in ogni pagina.",
          type: "Strettamente necessario",
          duration: "6 mesi",
        },
        install: {
          purpose: "Impostato solo quando si preme «Non ora» sul suggerimento di installazione mostrato sui telefoni, così da non mostrarlo di nuovo.",
          type: "Strettamente necessario",
          duration: "30 giorni",
        },
        admin: {
          purpose: "Mantiene l’amministratore del sito connesso all’area di amministrazione privata. Mai impostato per i visitatori.",
          type: "Strettamente necessario",
          duration: "Fino a 12 ore",
        },
      },
      sections: [
        {
          h: "Cookie facoltativi",
          p: [
            "Al momento non è in uso alcun cookie facoltativo. Se in futuro verranno aggiunti cookie di analisi o pubblicitari, questa pagina li elencherà in anticipo e saranno impostati solo dopo che il visitatore avrà premuto «Accetta» nell’avviso sui cookie. Rifiutare non ha alcun effetto sul funzionamento del sito.",
          ],
        },
        {
          h: "Conteggio dei clic senza cookie",
          p: [
            "Quando viene seguito un link a un’offerta, il sito registra il clic sul proprio server per contare quali confronti risultano utili. Per questo non viene utilizzato alcun cookie. L’indirizzo IP del visitatore non viene memorizzato; viene conservato soltanto un hash irreversibile, insieme al tipo di browser e alla pagina da cui proviene il clic.",
            "Le visite sono contate allo stesso modo: ogni pagina vista registra la pagina, la lingua, il tipo di dispositivo e il sito da cui arriva il visitatore. Non viene usato alcun cookie e non viene conservato alcun indirizzo IP; un’impronta unidirezionale che cambia ogni giorno serve solo a contare i visitatori unici, quindi un visitatore non può essere seguito da un giorno all’altro.",
          ],
        },
        {
          h: "Cookie sui siti web dei venditori e delle reti di affiliazione",
          p: [
            "Dopo aver seguito un link a un’offerta, il visitatore si trova sul sito web di un’altra azienda. Tale venditore, o la rete di affiliazione che traccia la segnalazione, può impostare lì i propri cookie, ad esempio per attribuire la vendita a {brand}. Tali cookie sono disciplinati dalle policy sui cookie e sulla privacy del sito web che li imposta e possono essere controllati lì.",
          ],
        },
        {
          h: "Modificare la scelta",
          p: [
            "La scelta può essere modificata in qualsiasi momento tramite <settings>Impostazioni dei cookie</settings>, collegate anche in fondo a ogni pagina. I browser possono inoltre bloccare o eliminare i cookie dalle proprie impostazioni; il blocco dei cookie strettamente necessari può impedire il funzionamento di alcune parti del sito.",
          ],
        },
        {
          h: "Ulteriori informazioni",
          p: [
            "Le regole per l’uso del sito sono nei <link>Termini di servizio</link>. La presente policy può essere aggiornata; la data in cima indica la versione più recente.",
          ],
        },
      ],
    },
  },
};
