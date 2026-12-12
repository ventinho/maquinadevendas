import type { Messages } from "./en";

/** Italian UI copy, translated from en.ts. */
export const it: Messages = {
  meta: {
    siteDescription: "Piccoli strumenti web privati che funzionano nel browser. Gratuiti per iniziare, un solo pagamento per sbloccare tutto.",
    homeOgTitle: "Piccoli strumenti che fanno una cosa e la fanno bene",
  },
  nav: {
    breadcrumb: "Percorso di navigazione",
    home: "Home",
    tools: "Strumenti",
    language: "Lingua",
  },
  common: {
    backToTop: "Torna su",
    free: "Gratis",
    oneTime: "pagamento unico",
    openTool: "Apri lo strumento",
  },
  home: {
    headlineStart: "Piccoli strumenti che fanno",
    headlineAccent: "una cosa e la fanno bene",
    intro:
      "Ogni strumento funziona nel browser e tiene i dati sul dispositivo: nessun account, nessun tracciamento, niente da installare. Gratuito per iniziare; un solo pagamento sblocca tutto, senza abbonamento.",
    primary: "Vedi gli strumenti",
    toolsTitle: "Gli strumenti",
    soon: "Altri strumenti sono in arrivo. La newsletter li annuncia uno per uno.",
    principlesTitle: "Come è costruito ogni strumento",
    principles: [
      { title: "I dati restano sul dispositivo", text: "Ciò che si scrive in uno strumento viene salvato nel browser, non su un server. Cancellare i dati del browser lo elimina." },
      { title: "Nessun account necessario", text: "Basta aprire la pagina e iniziare. Lo sblocco Pro è legato a una chiave di licenza, non a una password." },
      { title: "Si paga una volta sola", text: "La versione gratuita è utile di per sé. Pro è un unico pagamento tramite Stripe, mai un abbonamento." },
      { title: "Rimborso entro 14 giorni", text: "Se Pro non è adatto, su richiesta è disponibile un rimborso entro 14 giorni dall'acquisto." },
    ],
    faqTitle: "Domande",
    faq: [
      {
        q: "Dove vengono salvati i miei dati?",
        a: "Nel browser del dispositivo su cui si usa lo strumento (archiviazione locale). Non vengono caricati. Gli strumenti Pro possono esportarli in un file per un backup o per spostarli su un altro dispositivo.",
      },
      {
        q: "Come funziona lo sblocco Pro?",
        a: "Il pagamento è gestito da Stripe. Dopo il pagamento, lo strumento si sblocca in quel browser e viene mostrata una chiave di licenza. La chiave può essere ripristinata su un altro dispositivo con l'email usata al pagamento.",
      },
      {
        q: "È un abbonamento?",
        a: "No. Pro è un pagamento unico per ogni strumento. Gli aggiornamenti futuri di quello strumento sono inclusi.",
      },
      {
        q: "Chi realizza questi strumenti?",
        a: "{brand}, uno studio indipendente che crea piccoli strumenti web mirati. I dati della carta sono gestiti da Stripe e non arrivano mai a questo sito.",
      },
    ],
  },
  tool: {
    freeTitle: "Gratis",
    freeText: "Fino a {limit} elementi, salvati in questo browser.",
    proTitle: "Pro",
    proText: "Nessun limite di elementi, più tutte le funzioni Pro elencate. Un solo pagamento, nessun abbonamento.",
    buy: "Sblocca Pro a {price}",
    buying: "Apertura del pagamento…",
    buyError: "Non è stato possibile aprire il pagamento. Riprovare tra un momento.",
    secure: "Pagamento tramite Stripe. I dati della carta non arrivano mai a questo sito.",
    proActive: "Pro è sbloccato in questo browser.",
    licenseKey: "Chiave di licenza",
    copy: "Copia",
    copied: "Copiata",
    activating: "Conferma del pagamento in corso…",
    activated: "Grazie. Pro è sbloccato in questo browser.",
    activateError: "Non è stato ancora possibile confermare il pagamento. Ricaricare questa pagina tra un minuto.",
    restoreTitle: "Pro già acquistato?",
    restoreText: "Inserire l'email usata al pagamento: a quell'indirizzo verrà inviato un link per sbloccare questo browser.",
    restoreKeyText: "Oppure incollare la chiave di licenza:",
    restoreEmail: "Indirizzo email",
    restoreSend: "Invia il link",
    restoreSent: "Se esiste un acquisto per quell'indirizzo, un'email con il link di sblocco è in arrivo.",
    restoreUse: "Sblocca",
    restoreBadKey: "Questa chiave di licenza non è valida.",
    restoreSubject: "Licenza Pro di {tool}",
    restoreBody: "Aprire questo link nel browser in cui {tool} deve essere sbloccato:",
    restoreKeyLine: "Chiave di licenza: {key}",
    restoreIgnore: "Se la richiesta non è stata fatta, ignorare questa email.",
    privacyNote: "Tutto ciò che si inserisce qui resta in questo browser. Nulla viene caricato.",
    faqTitle: "Domande su {tool}",
  },
  tools: {
    "shelf-life": {
      tagline: "Sapere quando buttare i cosmetici aperti",
      summary:
        "Registrare ogni prodotto per la pelle, make-up o capelli al momento dell'apertura, con il periodo dopo l'apertura indicato dal simbolo del barattolo aperto (6M, 12M…). L'elenco mostra cosa scade presto, così nulla viene usato oltre la data.",
      metaTitle: "Shelf Life: controllo della scadenza dei cosmetici (PAO)",
      metaDescription:
        "Tenere traccia dei prodotti per la pelle e del make-up aperti in base al periodo dopo l'apertura. Gratuito, privato, funziona nel browser. Un solo pagamento sblocca prodotti illimitati, esportazione CSV e promemoria nel calendario.",
      proFeatures: ["Prodotti illimitati", "Esportazione in CSV", "Promemoria nel calendario (.ics) per ogni data di scadenza"],
      app: {
        addTitle: "Aggiungi un prodotto",
        name: "Prodotto",
        namePlaceholder: "ad es. siero alla vitamina C",
        category: "Tipo",
        categories: { skincare: "Cura della pelle", suncare: "Protezione solare", makeup: "Make-up", hair: "Cura dei capelli", fragrance: "Profumo", other: "Altro" },
        opened: "Aperto il",
        pao: "Periodo dopo l'apertura",
        paoHint: "Il numero accanto al simbolo del barattolo aperto sulla confezione.",
        months: { one: "{count} mese", other: "{count} mesi" },
        expiry: "Data di scadenza sulla confezione (facoltativa)",
        add: "Aggiungi",
        empty: "Ancora nessun prodotto. Aggiungere il primo qui sopra.",
        listTitle: "Prodotti aperti",
        expiresIn: { one: "Da usare entro {count} giorno", other: "Da usare entro {count} giorni" },
        expiresToday: "Ultimo giorno oggi",
        expiredAgo: { one: "Scaduto da {count} giorno", other: "Scaduto da {count} giorni" },
        until: "Fino al {date}",
        status: { ok: "Ok", soon: "A breve", expired: "Scaduto" },
        remove: "Rimuovi {name}",
        limitReached: "La versione gratuita conserva {limit} prodotti. Pro elimina il limite.",
        exportCsv: "Esporta CSV",
        exportIcs: "Promemoria nel calendario",
        proOnly: "Pro",
        counts: { one: "{total} prodotto · {soon} in scadenza entro 30 giorni · {expired} scaduti", other: "{total} prodotti · {soon} in scadenza entro 30 giorni · {expired} scaduti" },
      },
      faq: [
        {
          q: "Che cos'è il periodo dopo l'apertura (PAO)?",
          a: "Il simbolo del barattolo aperto con un numero e una M (per esempio 12M) indica per quanti mesi un prodotto si conserva una volta aperto. Shelf Life aggiunge questo periodo alla data di apertura.",
        },
        {
          q: "E se sulla confezione c'è anche una data di scadenza?",
          a: "Inserire anche quella. Shelf Life usa la data che arriva per prima.",
        },
        {
          q: "Indica se un prodotto è sicuro da usare?",
          a: "No. Si limita al calcolo delle date a partire da ciò che viene inserito. Cambiamenti di consistenza, odore o colore sono un motivo per smettere di usare un prodotto prima.",
        },
      ],
    },
  },
  success: {
    title: "Pagamento ricevuto",
  },
  footer: {
    label: "Piè di pagina",
    blurb:
      "Piccoli strumenti web privati di {brand}. Gli strumenti funzionano nel browser e tengono i dati sul dispositivo. I pagamenti sono gestiti da Stripe.",
    tools: "Strumenti",
    terms: "Termini di servizio",
    cookiePolicy: "Cookie Policy",
    cookieSettings: "Impostazioni dei cookie",
  },
  newsletter: {
    title: "Nuovi strumenti, quando escono",
    text: "Una breve email quando {brand} pubblica un nuovo strumento. Nient'altro.",
    placeholder: "Indirizzo email",
    button: "Iscriviti",
    sending: "Invio in corso…",
    done: "Quasi fatto: un link di conferma è stato inviato a quell'indirizzo.",
    error: "Non ha funzionato. Controllare l'indirizzo e riprovare più tardi.",
    privacy: "Disiscrizione con un clic da qualsiasi email.",
    confirmSubject: "Conferma la newsletter di {brand}",
    confirmText: "È stata richiesta per questo indirizzo l'iscrizione alle email sui nuovi strumenti di {brand}. Non verrà inviato nulla se non viene confermata.",
    confirmButton: "Conferma l'iscrizione",
    confirmIgnore: "Se la richiesta non è stata fatta da questo indirizzo, ignorare questa email.",
    pageConfirm: "Confermare le email sui nuovi strumenti per {email}?",
    confirmedTitle: "Iscrizione confermata",
    confirmedText: "La prossima email arriverà quando verrà pubblicato un nuovo strumento.",
    invalidLink: "Questo link non è valido o è scaduto.",
    welcomeSubject: "Benvenuto su {brand}",
    welcomeText: "Quando verrà pubblicato un nuovo strumento, sarà annunciato qui. Questi sono disponibili oggi:",
    newsSubject: "Novità su {brand}",
    newsText: "Appena pubblicato:",
    footerWhy: "Questa email è stata inviata perché questo indirizzo si è iscritto su {brand}.",
    unsubscribe: "Annulla l'iscrizione",
    open: "Apri lo strumento",
  },
  cookieBanner: {
    label: "Consenso ai cookie",
    title: "Cookie su questo sito.",
    body: "Vengono usati solo i cookie necessari al funzionamento del sito. I cookie facoltativi di analisi o pubblicitari non vengono mai impostati senza accettazione. I dettagli sono nella <link>Cookie Policy</link>.",
    decline: "Rifiuta",
    accept: "Accetta",
  },
  install: {
    label: "Installa l'app",
    title: "Installa {brand}",
    body: "Aggiungerla alla schermata Home per aprire gli strumenti con un tocco, a schermo intero.",
    ios: "Toccare Condividi, poi «Aggiungi alla schermata Home».",
    install: "Installa",
    later: "Non ora",
  },
  legal: {
    lastUpdated: "Ultimo aggiornamento: {date}",
    terms: {
      title: "Termini di servizio",
      description: "I termini che si applicano all'uso di {brand} e dei suoi strumenti e all'acquisto di una licenza Pro.",
      intro:
        "Questi termini si applicano a chiunque usi {brand} (il «sito»). L'uso del sito ne comporta l'accettazione. Se non sono accettabili, il sito non deve essere usato.",
      sections: [
        {
          h: "1. Che cosa offre il sito",
          p: [
            "{brand} pubblica piccoli strumenti web che funzionano nel browser. Ogni strumento ha una versione gratuita e una licenza Pro facoltativa, venduta come pagamento unico per strumento.",
          ],
        },
        {
          h: "2. Dati inseriti negli strumenti",
          p: [
            "Gli strumenti salvano ciò che vi viene inserito nel browser del dispositivo in uso (archiviazione locale). Non viene inviato a {brand}. Cancellando i dati del sito nel browser, oppure usando un altro browser o dispositivo, quei dati non sono disponibili; le funzioni di esportazione di Pro permettono di conservarne una copia.",
          ],
        },
        {
          h: "3. Acquisto di Pro",
          p: [
            "I pagamenti sono elaborati da Stripe, che gestisce i dati della carta secondo i propri termini e la propria informativa sulla privacy; i dati della carta non arrivano mai a {brand}. Il prezzo mostrato prima del pagamento è il totale addebitato, più eventuali imposte che Stripe aggiunge in base al paese dell'acquirente. Dopo il pagamento, Pro si sblocca nel browser usato e viene fornita una chiave di licenza. {brand} conserva l'indirizzo email indicato al pagamento, lo strumento acquistato, l'importo e la data, per consegnare e ripristinare la licenza e tenere la contabilità.",
          ],
        },
        {
          h: "4. Licenza",
          p: [
            "Una licenza Pro è personale e copre lo strumento per cui è stata acquistata, sui dispositivi della persona o dell'azienda che l'ha acquistata, inclusi i futuri aggiornamenti di quello strumento. Non è consentito condividere pubblicamente una chiave di licenza né rivenderla.",
          ],
        },
        {
          h: "5. Rimborsi",
          p: [
            "Entro 14 giorni dall'acquisto è disponibile su richiesta un rimborso completo, senza bisogno di indicare un motivo, rispondendo alla ricevuta di pagamento. Una licenza rimborsata non sblocca più Pro. Ciò non limita alcun diritto previsto dalla legge a favore dell'acquirente.",
          ],
        },
        {
          h: "6. Solo informazioni, non consulenza professionale",
          p: [
            "Gli strumenti eseguono semplici calcoli a partire da ciò che viene inserito. Non costituiscono consulenza medica, legale, finanziaria o di altro tipo professionale. Gli strumenti per la cura della pelle non indicano se un prodotto sia sicuro da usare; cambiamenti di consistenza, odore o colore, o qualsiasi reazione cutanea, sono motivi per smettere di usare un prodotto e rivolgersi a un professionista qualificato.",
          ],
        },
        {
          h: "7. Uso consentito",
          p: [],
          ul: [
            "Non usare il sito per scopi illeciti, fraudolenti o dannosi.",
            "Non tentare di danneggiare o sovraccaricare il sito o i suoi sistemi, né di accedervi senza autorizzazione.",
            "Non tentare di aggirare lo sblocco Pro né di generare chiavi di licenza.",
          ],
        },
        {
          h: "8. Proprietà intellettuale",
          p: [
            "Gli strumenti, i testi e il design appartengono a {brand}. I dati inseriti in uno strumento appartengono alla persona che li ha inseriti.",
          ],
        },
        {
          h: "9. Responsabilità",
          p: [
            "Gli strumenti sono forniti «così come sono». Nei limiti consentiti dalla legge, {brand} non è responsabile di alcuna perdita derivante dall'affidamento sui risultati di uno strumento, dai dati persi quando vengono cancellati i dati del browser o dall'indisponibilità del sito, e la sua responsabilità complessiva è limitata all'importo pagato per la licenza interessata. Nulla in questi termini limita i diritti che non possono essere limitati ai sensi della normativa a tutela dei consumatori del paese di residenza dell'utente.",
          ],
        },
        {
          h: "10. Privacy e cookie",
          p: ["L'uso dei cookie e dell'archiviazione del browser è spiegato nella <link>Cookie Policy</link>."],
        },
        {
          h: "11. Modifiche a questi termini",
          p: [
            "Questi termini possono essere aggiornati di tanto in tanto. La data in alto in questa pagina indica la versione più recente, che si applica dal momento della pubblicazione. Un acquisto è regolato dalla versione in vigore il giorno in cui è stato effettuato.",
          ],
        },
      ],
    },
    cookies: {
      title: "Cookie Policy",
      description: "Quali cookie usa {brand}, perché, e come accettarli o rifiutarli.",
      intro: "I cookie sono piccoli file di testo che un sito web salva nel browser. Questa pagina spiega quali cookie usa {brand} e come controllarli.",
      setTitle: "Cookie impostati da questo sito",
      setIntro: "Il sito imposta solo i cookie necessari al suo funzionamento. Non usa cookie di analisi, pubblicitari o dei social media.",
      caption: "Cookie impostati da {brand}",
      columns: { name: "Nome", purpose: "Finalità", type: "Tipo", duration: "Durata" },
      rows: {
        consent: {
          purpose: "Ricorda se i cookie sono stati accettati o rifiutati, così l'avviso non viene mostrato in ogni pagina.",
          type: "Strettamente necessario",
          duration: "6 mesi",
        },
        install: {
          purpose: "Impostato solo quando si preme «Non ora» sul suggerimento di installazione mostrato sui telefoni, così non viene mostrato di nuovo.",
          type: "Strettamente necessario",
          duration: "30 giorni",
        },
        admin: {
          purpose: "Mantiene l'amministratore del sito connesso all'area di amministrazione privata. Mai impostato per i visitatori.",
          type: "Strettamente necessario",
          duration: "Fino a 12 ore",
        },
      },
      sections: [
        {
          h: "Dati conservati nel browser",
          p: [
            "Ogni strumento salva ciò che vi viene inserito, e una chiave di licenza Pro, nell'archiviazione locale del browser. Non è un cookie e non viene mai inviato a {brand}; resta sul dispositivo finché non viene eliminato nello strumento o cancellando i dati del sito nel browser.",
          ],
        },
        {
          h: "Cookie facoltativi",
          p: [
            "Oggi non è in uso alcun cookie facoltativo. Se in futuro verranno aggiunti cookie di analisi o pubblicitari, questa pagina li elencherà prima, e saranno impostati solo dopo che il visitatore avrà premuto «Accetta» nell'avviso sui cookie. Il rifiuto non ha effetto sul funzionamento del sito.",
          ],
        },
        {
          h: "Conteggio delle visite senza cookie",
          p: [
            "Ogni visualizzazione di pagina registra la pagina, la lingua, il tipo di dispositivo e il sito web di provenienza del visitatore. Non viene usato alcun cookie né salvato alcun indirizzo IP; un hash unidirezionale che cambia ogni giorno serve solo a contare i visitatori unici, così un visitatore non può essere seguito da un giorno all'altro.",
          ],
        },
        {
          h: "Pagamento con Stripe",
          p: [
            "L'acquisto di Pro apre una pagina di pagamento gestita da Stripe, che vi imposta i propri cookie per elaborare il pagamento e prevenire le frodi. Tali cookie sono disciplinati dalle policy su cookie e privacy di Stripe.",
          ],
        },
        {
          h: "Modificare la scelta",
          p: [
            "La scelta può essere modificata in qualsiasi momento con le <settings>Impostazioni dei cookie</settings>, raggiungibili anche in fondo a ogni pagina. I browser permettono inoltre di bloccare o eliminare i cookie dalle proprie impostazioni; bloccare i cookie strettamente necessari può impedire il funzionamento di alcune parti del sito.",
          ],
        },
        {
          h: "Ulteriori informazioni",
          p: [
            "Le regole per l'uso del sito sono nei <link>Termini di servizio</link>. Questa policy può essere aggiornata; la data in alto indica la versione più recente.",
          ],
        },
      ],
    },
  },
};
