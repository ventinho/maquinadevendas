import type { Messages } from "./en";

/** French (France) UI copy, translated from en.ts. */
export const fr: Messages = {
  meta: {
    siteDescription: "Petits outils web privés qui s'exécutent dans le navigateur. Gratuits pour commencer, un seul paiement pour tout débloquer.",
    homeOgTitle: "De petits outils qui font une chose, et la font bien",
  },
  nav: {
    breadcrumb: "Fil d'Ariane",
    home: "Accueil",
    tools: "Outils",
    language: "Langue",
  },
  common: {
    backToTop: "Retour en haut",
    free: "Gratuit",
    oneTime: "paiement unique",
    openTool: "Ouvrir l'outil",
  },
  home: {
    headlineStart: "De petits outils qui font",
    headlineAccent: "une chose, et la font bien",
    intro:
      "Chaque outil s'exécute dans le navigateur et garde ses données sur l'appareil : sans compte, sans suivi, rien à installer. Gratuit pour commencer ; un seul paiement débloque tout, sans abonnement.",
    primary: "Voir les outils",
    toolsTitle: "Les outils",
    soon: "D'autres outils arrivent. La newsletter annonce chacun d'eux.",
    principlesTitle: "Comment chaque outil est conçu",
    principles: [
      { title: "Les données restent sur l'appareil", text: "Ce qui est saisi dans un outil est enregistré dans le navigateur, pas sur un serveur. Effacer les données du navigateur les efface." },
      { title: "Aucun compte nécessaire", text: "Il suffit d'ouvrir la page et de commencer. Le déblocage Pro est lié à une clé de licence, pas à un mot de passe." },
      { title: "Un seul paiement", text: "La version gratuite est utile en elle-même. Pro est un paiement unique via Stripe, jamais un abonnement." },
      { title: "Remboursement sous 14 jours", text: "Si Pro ne convient pas, un remboursement est possible sur demande dans les 14 jours suivant l'achat." },
    ],
    faqTitle: "Questions",
    faq: [
      {
        q: "Où sont stockées mes données ?",
        a: "Dans le navigateur de l'appareil sur lequel l'outil est utilisé (stockage local). Elles ne sont pas envoyées. Les outils Pro peuvent les exporter dans un fichier pour une sauvegarde ou pour les transférer vers un autre appareil.",
      },
      {
        q: "Comment fonctionne le déblocage Pro ?",
        a: "Le paiement est géré par Stripe. Une fois le paiement effectué, l'outil se débloque dans ce navigateur et une clé de licence s'affiche. La clé peut être restaurée sur un autre appareil avec l'e-mail utilisé lors du paiement.",
      },
      {
        q: "S'agit-il d'un abonnement ?",
        a: "Non. Pro est un paiement unique par outil. Les mises à jour futures de cet outil sont incluses.",
      },
      {
        q: "Qui crée ces outils ?",
        a: "{brand}, un studio indépendant qui conçoit de petits outils web ciblés. Les données de carte sont traitées par Stripe et n'arrivent jamais sur ce site.",
      },
    ],
  },
  tool: {
    freeTitle: "Gratuit",
    freeText: "Jusqu'à {limit} éléments, enregistrés dans ce navigateur.",
    proTitle: "Pro",
    proText: "Aucune limite d'éléments, plus toutes les fonctions Pro listées. Un seul paiement, sans abonnement.",
    buy: "Débloquer Pro pour {price}",
    buying: "Ouverture du paiement…",
    buyError: "Le paiement n'a pas pu être ouvert. Réessayer dans un instant.",
    secure: "Paiement par Stripe. Les données de carte n'arrivent jamais sur ce site.",
    proActive: "Pro est débloqué dans ce navigateur.",
    licenseKey: "Clé de licence",
    copy: "Copier",
    copied: "Copié",
    activating: "Confirmation du paiement…",
    activated: "Merci. Pro est débloqué dans ce navigateur.",
    activateError: "Le paiement n'a pas encore pu être confirmé. Recharger cette page dans une minute.",
    restoreTitle: "Pro déjà acheté ?",
    restoreText: "Saisir l'e-mail utilisé lors du paiement : un lien pour débloquer ce navigateur y sera envoyé.",
    restoreKeyText: "Ou coller la clé de licence :",
    restoreEmail: "Adresse e-mail",
    restoreSend: "Envoyer le lien",
    restoreSent: "Si un achat existe pour cette adresse, un e-mail contenant le lien de déblocage est en route.",
    restoreUse: "Débloquer",
    restoreBadKey: "Cette clé de licence n'est pas valide.",
    restoreSubject: "Votre licence Pro {tool}",
    restoreBody: "Ouvrir ce lien dans le navigateur où {tool} doit être débloqué :",
    restoreKeyLine: "Clé de licence : {key}",
    restoreIgnore: "Si cette demande n'a pas été faite, ignorer cet e-mail.",
    privacyNote: "Tout ce qui est saisi ici reste dans ce navigateur. Rien n'est envoyé.",
    faqTitle: "Questions sur {tool}",
  },
  tools: {
    "shelf-life": {
      tagline: "Savoir quand jeter les cosmétiques ouverts",
      summary:
        "Enregistrer chaque produit de soin, de maquillage ou capillaire à son ouverture, avec la durée d'utilisation après ouverture indiquée par le symbole du pot ouvert (6M, 12M…). La liste montre ce qui expire bientôt, pour ne rien utiliser au-delà de sa date.",
      metaTitle: "Shelf Life : suivi de péremption des cosmétiques (PAO)",
      metaDescription:
        "Suivre les soins et maquillages ouverts selon la période après ouverture. Gratuit, privé, s'exécute dans le navigateur. Un seul paiement débloque les produits illimités, l'export CSV et les rappels de calendrier.",
      proFeatures: ["Produits illimités", "Export en CSV", "Rappels de calendrier (.ics) pour chaque date d'expiration"],
      app: {
        addTitle: "Ajouter un produit",
        name: "Produit",
        namePlaceholder: "p. ex. sérum à la vitamine C",
        category: "Type",
        categories: { skincare: "Soin de la peau", suncare: "Protection solaire", makeup: "Maquillage", hair: "Soin capillaire", fragrance: "Parfum", other: "Autre" },
        opened: "Ouvert le",
        pao: "Période après ouverture",
        paoHint: "Le nombre figurant à côté du symbole du pot ouvert sur l'emballage.",
        months: { one: "{count} mois", other: "{count} mois" },
        expiry: "Date de péremption sur l'emballage (facultatif)",
        add: "Ajouter",
        empty: "Aucun produit pour l'instant. Ajouter le premier ci-dessus.",
        listTitle: "Produits ouverts",
        expiresIn: { one: "À utiliser sous {count} jour", other: "À utiliser sous {count} jours" },
        expiresToday: "Dernier jour aujourd'hui",
        expiredAgo: { one: "Expiré depuis {count} jour", other: "Expiré depuis {count} jours" },
        until: "Jusqu'au {date}",
        status: { ok: "Correct", soon: "Bientôt", expired: "Expiré" },
        remove: "Supprimer {name}",
        limitReached: "La version gratuite garde {limit} produits. Pro supprime la limite.",
        exportCsv: "Exporter en CSV",
        exportIcs: "Rappels de calendrier",
        proOnly: "Pro",
        counts: { one: "{total} produit · {soon} expirent dans les 30 jours · {expired} expirés", other: "{total} produits · {soon} expirent dans les 30 jours · {expired} expirés" },
      },
      faq: [
        {
          q: "Qu'est-ce que la période après ouverture (PAO) ?",
          a: "Le symbole du pot ouvert accompagné d'un nombre et d'un M (par exemple 12M) indique pendant combien de mois un produit se conserve une fois ouvert. Shelf Life ajoute cette durée à la date d'ouverture.",
        },
        {
          q: "Et si l'emballage porte aussi une date de péremption ?",
          a: "La saisir également. Shelf Life retient la date la plus proche.",
        },
        {
          q: "Indique-t-il si un produit est sûr à utiliser ?",
          a: "Non. Il se limite au calcul des dates à partir de ce qui est saisi. Un changement de texture, d'odeur ou de couleur est une raison d'arrêter d'utiliser un produit plus tôt.",
        },
      ],
    },
  },
  success: {
    title: "Paiement reçu",
  },
  footer: {
    label: "Pied de page",
    blurb:
      "De petits outils web privés par {brand}. Les outils s'exécutent dans le navigateur et gardent leurs données sur l'appareil. Les paiements sont gérés par Stripe.",
    tools: "Outils",
    terms: "Conditions d'utilisation",
    cookiePolicy: "Politique relative aux cookies",
    cookieSettings: "Paramètres des cookies",
  },
  newsletter: {
    title: "Les nouveaux outils, dès leur lancement",
    text: "Un court e-mail lorsque {brand} publie un nouvel outil. Rien d'autre.",
    placeholder: "Adresse e-mail",
    button: "S'abonner",
    sending: "Envoi…",
    done: "Presque terminé : un lien de confirmation a été envoyé à cette adresse.",
    error: "Cela n'a pas fonctionné. Vérifier l'adresse et réessayer plus tard.",
    privacy: "Désabonnement en un clic depuis n'importe quel e-mail.",
    confirmSubject: "Confirmer la newsletter {brand}",
    confirmText: "Un abonnement aux e-mails de nouveaux outils de {brand} a été demandé pour cette adresse. Rien ne sera envoyé tant qu'il n'est pas confirmé.",
    confirmButton: "Confirmer l'abonnement",
    confirmIgnore: "Si cette demande n'a pas été faite depuis cette adresse, ignorer cet e-mail.",
    pageConfirm: "Confirmer les e-mails de nouveaux outils pour {email} ?",
    confirmedTitle: "Abonnement confirmé",
    confirmedText: "Le prochain e-mail arrivera à la sortie d'un nouvel outil.",
    invalidLink: "Ce lien n'est pas valide ou a expiré.",
    welcomeSubject: "Bienvenue sur {brand}",
    welcomeText: "Lorsqu'un nouvel outil sera publié, il sera annoncé ici. Voici ceux disponibles aujourd'hui :",
    newsSubject: "Nouveau sur {brand}",
    newsText: "Vient de paraître :",
    footerWhy: "Cet e-mail a été envoyé parce que cette adresse s'est abonnée sur {brand}.",
    unsubscribe: "Se désabonner",
    open: "Ouvrir l'outil",
  },
  cookieBanner: {
    label: "Consentement aux cookies",
    title: "Cookies sur ce site.",
    body: "Seuls les cookies nécessaires au fonctionnement du site sont utilisés. Les cookies facultatifs d'analyse ou de publicité ne sont jamais déposés sans acceptation. Les détails figurent dans la <link>Politique relative aux cookies</link>.",
    decline: "Refuser",
    accept: "Accepter",
  },
  install: {
    label: "Installer l'application",
    title: "Installer {brand}",
    body: "L'ajouter à l'écran d'accueil pour ouvrir les outils en un geste, en plein écran.",
    ios: "Appuyer sur Partager, puis sur « Sur l'écran d'accueil ».",
    install: "Installer",
    later: "Pas maintenant",
  },
  legal: {
    lastUpdated: "Dernière mise à jour : {date}",
    terms: {
      title: "Conditions d'utilisation",
      description: "Les conditions applicables à l'utilisation de {brand} et de ses outils, ainsi qu'à l'achat d'une licence Pro.",
      intro:
        "Ces conditions s'appliquent à toute personne qui utilise {brand} (le « site »). L'utilisation du site vaut acceptation. Si elles ne sont pas acceptables, le site ne doit pas être utilisé.",
      sections: [
        {
          h: "1. Ce que propose le site",
          p: [
            "{brand} publie de petits outils web qui s'exécutent dans le navigateur. Chaque outil dispose d'une version gratuite et d'une licence Pro facultative, vendue en paiement unique par outil.",
          ],
        },
        {
          h: "2. Données saisies dans les outils",
          p: [
            "Les outils enregistrent ce qui y est saisi dans le navigateur de l'appareil utilisé (stockage local). Ces données ne sont pas envoyées à {brand}. Effacer les données du site dans le navigateur, ou utiliser un autre navigateur ou un autre appareil, signifie que ces données n'y sont pas disponibles ; les fonctions d'export Pro permettent d'en conserver une copie.",
          ],
        },
        {
          h: "3. Achat de Pro",
          p: [
            "Les paiements sont traités par Stripe, qui gère les données de carte selon ses propres conditions et sa propre politique de confidentialité ; les données de carte n'arrivent jamais chez {brand}. Le prix affiché avant le paiement est le total facturé, majoré de toute taxe que Stripe ajoute selon le pays de l'acheteur. Après le paiement, Pro se débloque dans le navigateur utilisé et une clé de licence est fournie. {brand} conserve l'adresse e-mail indiquée lors du paiement, l'outil acheté, le montant et la date, afin de livrer et de restaurer la licence et de tenir sa comptabilité.",
          ],
        },
        {
          h: "4. Licence",
          p: [
            "Une licence Pro est personnelle et couvre l'outil pour lequel elle a été achetée, sur les appareils de la personne ou de l'entreprise qui l'a achetée, y compris les futures mises à jour de cet outil. Il est interdit de partager publiquement une clé de licence ou de la revendre.",
          ],
        },
        {
          h: "5. Remboursements",
          p: [
            "Un remboursement intégral est possible sur demande dans les 14 jours suivant l'achat, sans avoir à donner de motif, en répondant au reçu de paiement. Une licence remboursée ne débloque plus Pro. Cela ne limite aucun droit légal de l'acheteur.",
          ],
        },
        {
          h: "6. Informations uniquement, pas de conseil professionnel",
          p: [
            "Les outils effectuent de simples calculs à partir de ce qui est saisi. Ils ne constituent pas un conseil médical, juridique, financier ou autre conseil professionnel. Les outils de soin de la peau n'indiquent pas si un produit est sûr à utiliser ; un changement de texture, d'odeur ou de couleur, ou toute réaction cutanée, sont des raisons d'arrêter d'utiliser un produit et de demander l'avis d'un professionnel qualifié.",
          ],
        },
        {
          h: "7. Utilisation acceptable",
          p: [],
          ul: [
            "Ne pas utiliser le site à des fins illégales, frauduleuses ou nuisibles.",
            "Ne pas tenter de perturber ou de surcharger le site ou ses systèmes, ni d'y accéder sans autorisation.",
            "Ne pas tenter de contourner le déblocage Pro ni de générer des clés de licence.",
          ],
        },
        {
          h: "8. Propriété intellectuelle",
          p: [
            "Les outils, les textes et le design appartiennent à {brand}. Les données saisies dans un outil appartiennent à la personne qui les a saisies.",
          ],
        },
        {
          h: "9. Responsabilité",
          p: [
            "Les outils sont fournis « en l'état ». Dans la mesure permise par la loi, {brand} n'est pas responsable des pertes résultant de la confiance accordée aux résultats d'un outil, des données perdues lorsque les données du navigateur sont effacées, ou de l'indisponibilité du site, et sa responsabilité totale est limitée au montant payé pour la licence concernée. Rien dans ces conditions ne limite les droits qui ne peuvent pas l'être en vertu du droit de la consommation du pays de résidence de l'utilisateur.",
          ],
        },
        {
          h: "10. Confidentialité et cookies",
          p: ["L'utilisation des cookies et du stockage du navigateur est expliquée dans la <link>Politique relative aux cookies</link>."],
        },
        {
          h: "11. Modification de ces conditions",
          p: [
            "Ces conditions peuvent être mises à jour de temps à autre. La date en haut de cette page indique la dernière version, qui s'applique dès sa publication. Un achat est régi par la version en vigueur le jour où il a été effectué.",
          ],
        },
      ],
    },
    cookies: {
      title: "Politique relative aux cookies",
      description: "Les cookies que {brand} utilise, pourquoi, et comment les accepter ou les refuser.",
      intro: "Les cookies sont de petits fichiers texte qu'un site web enregistre dans le navigateur. Cette page explique quels cookies {brand} utilise et comment les contrôler.",
      setTitle: "Cookies déposés par ce site",
      setIntro: "Le site ne dépose que les cookies dont il a besoin pour fonctionner. Il n'utilise pas de cookies d'analyse, de publicité ni de réseaux sociaux.",
      caption: "Cookies déposés par {brand}",
      columns: { name: "Nom", purpose: "Finalité", type: "Type", duration: "Durée" },
      rows: {
        consent: {
          purpose: "Mémorise si les cookies ont été acceptés ou refusés, afin que l'avis ne s'affiche pas sur chaque page.",
          type: "Strictement nécessaire",
          duration: "6 mois",
        },
        install: {
          purpose: "Déposé uniquement lorsque « Pas maintenant » est choisi sur la suggestion d'installation affichée sur téléphone, afin qu'elle ne réapparaisse pas.",
          type: "Strictement nécessaire",
          duration: "30 jours",
        },
        admin: {
          purpose: "Maintient l'administrateur du site connecté à l'espace d'administration privé. Jamais déposé pour les visiteurs.",
          type: "Strictement nécessaire",
          duration: "Jusqu'à 12 heures",
        },
      },
      sections: [
        {
          h: "Données conservées dans le navigateur",
          p: [
            "Chaque outil enregistre ce qui y est saisi, ainsi qu'une clé de licence Pro, dans le stockage local du navigateur. Il ne s'agit pas d'un cookie et ces données ne sont jamais envoyées à {brand} ; elles restent sur l'appareil jusqu'à leur suppression dans l'outil ou par l'effacement des données du site dans le navigateur.",
          ],
        },
        {
          h: "Cookies facultatifs",
          p: [
            "Aucun cookie facultatif n'est utilisé aujourd'hui. Si des cookies d'analyse ou de publicité sont ajoutés à l'avenir, cette page les listera d'abord, et ils ne seront déposés qu'après que le visiteur a appuyé sur « Accepter » dans l'avis relatif aux cookies. Un refus n'a aucun effet sur le fonctionnement du site.",
          ],
        },
        {
          h: "Comptage des visites sans cookies",
          p: [
            "Chaque page vue enregistre la page, la langue, le type d'appareil et le site web d'où vient le visiteur. Aucun cookie n'est utilisé et aucune adresse IP n'est conservée ; un hachage à sens unique qui change chaque jour sert uniquement à compter les visiteurs uniques, de sorte qu'un visiteur ne peut pas être suivi d'un jour à l'autre.",
          ],
        },
        {
          h: "Paiement Stripe",
          p: [
            "L'achat de Pro ouvre une page de paiement gérée par Stripe, qui y dépose ses propres cookies pour traiter le paiement et prévenir la fraude. Ces cookies relèvent des politiques de Stripe en matière de cookies et de confidentialité.",
          ],
        },
        {
          h: "Modifier son choix",
          p: [
            "Le choix peut être modifié à tout moment avec les <settings>Paramètres des cookies</settings>, également accessibles en bas de chaque page. Les navigateurs permettent aussi de bloquer ou de supprimer les cookies dans leurs réglages ; bloquer les cookies strictement nécessaires peut empêcher certaines parties du site de fonctionner.",
          ],
        },
        {
          h: "Plus d'informations",
          p: [
            "Les règles d'utilisation du site figurent dans les <link>Conditions d'utilisation</link>. Cette politique peut être mise à jour ; la date en haut indique la dernière version.",
          ],
        },
      ],
    },
  },
};
