import type { Messages } from "./en";

/** French (France) UI copy, translated from en.ts. */
export const fr: Messages = {
  meta: {
    siteDescription: "Comparatifs objectifs, côte à côte, de logiciels professionnels et de produits de bien-être.",
    homeOgTitle: "Comparatifs de produits côte à côte",
  },
  nav: {
    sections: "Rubriques",
    breadcrumb: "Fil d’Ariane",
    home: "Accueil",
    language: "Langue",
  },
  search: {
    label: "Rechercher des produits",
    placeholder: "Rechercher un produit…",
    empty: "Aucun produit ne correspond.",
    open: "Ouvrir la recherche",
    close: "Fermer la recherche",
  },
  niches: {
    "b2b-saas": {
      name: "Logiciels professionnels",
      title: "Logiciels professionnels, comparés",
      scope:
        "Outils d’IA, de productivité, d’hébergement, de comptabilité et d’automatisation pour les petites équipes, comparés sur le prix, les limites et les compromis.",
    },
    "womens-wellness": {
      name: "Bien-être et soins de la peau",
      title: "Bien-être et soins de la peau, comparés",
      scope:
        "Soins de la peau par ingrédient, bien-être au quotidien, maternité pratique et produits d’organisation, comparés sur leur composition et sur les personnes auxquelles ils conviennent.",
    },
  },
  disclosure: {
    label: "Mention d’affiliation",
    title: "Mention d’affiliation :",
    body: "{brand} peut percevoir une commission lorsqu’un achat est effectué via les liens de cette page. Les commissions ne modifient jamais les produits listés, leur ordre ni les faits présentés.",
  },
  common: {
    seeOffer: "Voir l’offre",
    bestFor: "Idéal pour",
    strengths: "Points forts",
    tradeoffs: "Compromis",
    product: { one: "produit", other: "produits" },
    category: { one: "catégorie", other: "catégories" },
  },
  home: {
    headlineStart: "Trouver le bon produit,",
    headlineAccent: "côte à côte",
    intro:
      "Un tableau clair par catégorie : les mêmes informations pour chaque produit, le principal compromis énoncé simplement et un lien direct vers l’offre. Aucune note, et les commissions ne modifient jamais l’ordre.",
    browseOffers: "Parcourir les offres du moment",
    compareFirst: "Comparer les logiciels professionnels",
    stats: { products: "Produits comparés", categories: "Catégories", niches: "Thématiques" },
    offersTitle: "Offres du moment, les plus récentes d’abord",
    offersNote:
      "Les liens d’offre sont des liens d’affiliation. Les prix proviennent de la fiche du fournisseur au moment de la rédaction et peuvent changer.",
    noOffers: "Les premiers produits sont en cours d’examen.",
    sampleData: "Données d’exemple : les produits, les prix et les caractéristiques sont fictifs.",
    browseTitle: "Ou partir d’un tableau par catégorie",
    comingSoon: "Premiers comparatifs bientôt disponibles.",
    openComparisons: "Ouvrir les comparatifs",
    methodTitle: "Comment chaque comparatif est construit",
    methodIntro:
      "Les mêmes règles s’appliquent à chaque catégorie : un tableau se lit ainsi d’un coup d’œil et les offres peuvent être vérifiées à partir de celui-ci.",
    method: [
      {
        title: "Les mêmes informations pour chaque produit",
        text: "Chaque ligne correspond à une information, renseignée d’après les caractéristiques publiées de chaque produit du tableau.",
      },
      {
        title: "Des compromis énoncés simplement",
        text: "Chaque produit indique ce qu’il fait bien et ce qu’il laisse de côté ; le bon choix dépend donc des besoins du lecteur.",
      },
      {
        title: "L’ordre n’est jamais vendu",
        text: "Les tableaux par catégorie sont classés par ordre alphabétique et la liste des offres va des plus récentes aux plus anciennes. Les commissions d’affiliation ne modifient ni le contenu affiché ni sa place.",
      },
      {
        title: "Les offres sont signalées",
        text: "Chaque lien d’offre est marqué comme sponsorisé et précédé, sur la page, de la mention d’affiliation.",
      },
    ],
    faqTitle: "Questions sur le fonctionnement du site",
    faq: [
      {
        q: "Comment ce site gagne-t-il de l’argent ?",
        a: "Les liens d’offre sont des liens d’affiliation. Une commission peut être versée lorsqu’un achat est effectué via l’un d’eux. Les commissions ne modifient jamais les produits listés, leur ordre ni les faits présentés.",
      },
      {
        q: "Comment les produits sont-ils choisis et décrits ?",
        a: "Les fiches sont établies à partir des caractéristiques et des pages tarifaires des fournisseurs. Chaque fiche indique les caractéristiques, les points forts, les compromis et les personnes auxquelles le produit convient, et tous les produits d’une catégorie figurent dans un même tableau afin que les informations soient alignées.",
      },
      {
        q: "Les prix sont-ils à jour ?",
        a: "Les prix sont ceux affichés par le fournisseur au moment de la rédaction de la fiche. Ils peuvent changer ; il convient donc de vérifier la page du fournisseur ouverte par le lien d’offre avant d’acheter.",
      },
      {
        q: "Y a-t-il des notes ou des avis ?",
        a: "Non. Il n’y a ni notes, ni étoiles, ni avis d’utilisateurs. Chaque fiche présente les caractéristiques, les compromis et les personnes auxquelles le produit convient.",
      },
      {
        q: "Que se passe-t-il lorsqu’on clique sur un lien d’offre ?",
        a: "Le lien passe par une redirection suivie, puis ouvre la page du fournisseur. Le clic est comptabilisé avec la page d’origine, la chaîne user-agent du navigateur et, lorsque cela est configuré, une empreinte salée de l’adresse IP. Aucune donnée d’achat, de compte ou de contact n’est collectée sur ce site.",
      },
      {
        q: "Le contenu bien-être constitue-t-il un avis médical ?",
        a: "Non. Les fiches de soins de la peau et de bien-être décrivent les ingrédients et les caractéristiques des produits en termes généraux et ne constituent pas un avis médical. Pour toute préoccupation de santé, la source appropriée est un professionnel qualifié.",
      },
    ],
    ctaTitle: "Réduire la présélection, puis passer à l’offre.",
    ctaText: "Choisir une catégorie et lire un tableau de haut en bas.",
  },
  // Client-side home widgets (showcase, offer finder, sticky bar).
  homeUi: {
    browseOffers: "Parcourir les offres du moment",
    seeOffer: "Voir l’offre",
    bestFor: "Idéal pour :",
    chooseNiche: "Choisir une thématique",
    readComparison: "Lire le comparatif",
    sampleProduct: "Données d’exemple : ce produit et ce prix sont fictifs.",
    moreIn: "Plus dans {niche}",
    preparing: "Les comparatifs pour {niche} sont en préparation.",
    openCategory: "Ouvrir la catégorie",
    finderLabel: "De quoi s’agit-il ? Choisir une catégorie pour filtrer les offres.",
    allOffers: "Toutes les offres",
    showing: "{shown} offres affichées sur {total}",
    fullComparison: "Comparatif complet",
    sampleFictional: "Données d’exemple : produit et prix fictifs.",
    noOffersInCategory: "Aucune offre dans cette catégorie pour le moment.",
  },
  photo: {
    alt: "Un ordinateur portable, un téléphone et des écouteurs sans fil disposés côte à côte sur un bureau, sous une lumière violette",
    title: "Chaque produit, présenté de la même façon",
    body: "Les logiciels et les produits de bien-être figurent côte à côte dans un tableau par catégorie, avec les mêmes informations sur chaque ligne, afin que les différences soient faciles à repérer.",
  },
  niche: {
    empty: "Aucun comparatif n’est encore publié dans cette rubrique. Les nouvelles catégories apparaissent ici dès qu’elles ont été examinées.",
    compared: "{tab}, comparés",
    alphabetical: "Classement alphabétique · L’ordre n’est pas payant",
    sampleData: "Données d’exemple : les produits, les prix et les caractéristiques sont fictifs",
    caption: "{tab} : produits comparés",
    loading: "Chargement du comparatif",
    categories: "Catégories",
    // {count} = number, {products} = the plural word, {facts} = a list joined in this language, {total} = number of facts.
    scopeNone: "Comparaison de {count} {products}, avec le principal compromis de chacun.",
    scopeFew: "Comparaison de {count} {products} sur {facts}, avec en plus le principal compromis de chacun.",
    scopeMany: "Comparaison de {count} {products} sur {total} critères, dont {facts}, avec en plus le principal compromis de chacun.",
  },
  table: {
    yes: "Oui",
    no: "Non",
    included: "inclus",
    notIncluded: "non inclus",
    notStated: "— non précisé ou sans objet",
  },
  diff: {
    toggle: "Afficher uniquement les différences",
    identical: { one: "({n} ligne identique)", other: "({n} lignes identiques)" },
  },
  product: {
    metaTitle: "{title} : prix, caractéristiques et compromis",
    price: "Prix",
    notStated: "Non précisé",
    compareOther: "Comparer avec d’autres options de {tab}",
    sample: "Données d’exemple : ce produit, son prix et ses caractéristiques sont fictifs.",
    specs: "Caractéristiques",
    included: "Inclus",
    notIncluded: "Non inclus",
    strengthsAndTradeoffs: "Points forts et compromis",
    faq: "Questions et réponses",
    updated: "Mis à jour le {date}",
    compareWith: "Comparer avec d’autres produits {tab}",
    versus: "{a} vs {b}",
    alternatives: "Alternatives à {title}",
  },
  compare: {
    metaTitle: "{a} vs {b} : prix, caractéristiques et compromis",
    metaDescription: "{a} et {b} côte à côte : prix, caractéristiques, points forts et compromis, d’après les informations publiées par les éditeurs.",
    intro: "Les deux produits figurent dans la catégorie {tab}. Le tableau met les mêmes faits côte à côte. Aucun gagnant n’est désigné, car le bon choix dépend du besoin.",
    caption: "Comparaison de {a} et {b}",
    fitsTitle: "Lequel convient à qui",
    fitsNote: "Chaque produit est décrit par le profil pour lequel il est indiqué comme le plus adapté.",
    viewProduct: "Voir {title}",
    moreTitle: "Autres comparaisons {tab}",
    altMetaTitle: "Alternatives à {title} : prix, caractéristiques et compromis",
    altMetaDescription: "Autres produits {tab} à considérer à côté de {title}, avec le prix, le profil le mieux adapté et une comparaison côte à côte.",
    altHeading: "Alternatives à {title}",
    altIntro: "Autres produits de la catégorie {tab}, classés par ordre alphabétique. Les commissions ne changent jamais l’ordre.",
  },
  links: {
    title: "Produits des vidéos",
    intro: "Tous les produits présentés dans les vidéos {brand}, du plus récent au plus ancien. Chacun ouvre son prix, ses caractéristiques et ses compromis.",
    empty: "Aucune vidéo de produit n’a encore été publiée.",
  },
  footer: {
    label: "Pied de page",
    blurb:
      "Comparatifs côte à côte établis à partir de caractéristiques publiées. Les produits sont listés par ordre alphabétique ; l’emplacement n’est jamais vendu. Certains liens sont des liens d’affiliation, qui peuvent générer une commission sans coût supplémentaire pour l’acheteur.",
    comparisons: "Comparatifs",
    terms: "Conditions d’utilisation",
    cookiePolicy: "Politique relative aux cookies",
    cookieSettings: "Paramètres des cookies",
  },
  cookieBanner: {
    label: "Consentement aux cookies",
    title: "Cookies sur ce site.",
    body: "Seuls les cookies nécessaires au fonctionnement du site sont utilisés. Les cookies facultatifs d’analyse ou de publicité ne sont jamais déposés sans acceptation. Les détails figurent dans la <link>Politique relative aux cookies</link>.",
    decline: "Refuser",
    accept: "Accepter",
  },
  install: {
    label: "Installer l’application",
    title: "Installer {brand}",
    body: "L’ajouter à l’écran d’accueil pour ouvrir les comparatifs en un geste, en plein écran.",
    ios: "Appuyer sur Partager, puis sur « Sur l’écran d’accueil ».",
    install: "Installer",
    later: "Pas maintenant",
  },
  legal: {
    lastUpdated: "Dernière mise à jour : {date}",
    terms: {
      title: "Conditions d’utilisation",
      description: "Les conditions applicables à l’utilisation de {brand}, de ses comparatifs et de ses liens d’affiliation.",
      intro:
        "Les présentes conditions s’appliquent à toute personne qui utilise {brand} (le « site »). L’utilisation du site vaut acceptation de ces conditions. Si elles ne sont pas acceptables, le site ne doit pas être utilisé.",
      sections: [
        {
          h: "1. Ce que fait le site",
          p: [
            "{brand} publie des comparatifs côte à côte de logiciels professionnels et de produits de bien-être, de soins de la peau et d’usage domestique, établis à partir d’informations publiées par les fabricants de ces produits. Le site ne vend rien lui-même et ne traite aucun paiement.",
          ],
        },
        {
          h: "2. Information uniquement, et non conseil professionnel",
          p: [
            "Les comparatifs constituent une information générale. Ils ne constituent pas un conseil financier, juridique, fiscal, technique ou médical et ne tiennent pas compte de la situation personnelle de chacun. Le contenu relatif au bien-être et aux soins de la peau ne permet pas de diagnostiquer, de traiter ou de prévenir une affection ; toute personne ayant un problème de santé, une allergie connue, ou qui est enceinte ou allaite doit consulter un professionnel qualifié avant d’utiliser un produit.",
          ],
        },
        {
          h: "3. Liens d’affiliation",
          p: [
            "Certains liens du site sont des liens d’affiliation. Lorsqu’un achat est effectué après avoir suivi l’un d’eux, {brand} peut percevoir une commission du vendeur ou d’un réseau d’affiliation, sans coût supplémentaire pour l’acheteur. Les commissions ne déterminent jamais les produits listés ni la manière dont ils sont comparés, et l’emplacement sur le site n’est pas vendu. Les liens d’affiliation sont signalés par une mention placée avant toute offre.",
          ],
        },
        {
          h: "4. Exactitude et modifications",
          p: [
            "Les prix, les formules, les ingrédients et les fonctionnalités changent souvent et peuvent différer selon les pays. Le site s’efforce d’être exact et à jour, mais ne peut garantir que chaque détail soit complet ou à jour au moment de la lecture. Le site du vendeur fait référence pour le prix final et les conditions avant tout achat.",
          ],
        },
        {
          h: "5. Sites tiers et achats",
          p: [
            "Les liens d’offre mènent vers des sites exploités par d’autres sociétés. Tout achat, abonnement, remboursement ou demande d’assistance relève de la relation entre l’acheteur et cette société, selon ses propres conditions et sa propre politique de confidentialité. {brand} n’exerce aucun contrôle sur ces sites et n’est pas responsable de leur contenu, de leurs produits ou de leurs services.",
          ],
        },
        {
          h: "6. Utilisation acceptable",
          p: [],
          ul: [
            "Ne pas utiliser le site à des fins illicites, frauduleuses ou nuisibles.",
            "Ne pas tenter de perturber ou de surcharger le site ou ses systèmes, ni d’y accéder sans autorisation.",
            "Ne pas copier automatiquement le contenu du site à une échelle qui nuit à son fonctionnement, ni le republier dans son intégralité.",
            "Ne pas générer de faux clics sur les liens d’affiliation.",
          ],
        },
        {
          h: "7. Propriété intellectuelle",
          p: [
            "Les textes, les tableaux comparatifs et la conception du site appartiennent à {brand}. Les courtes citations accompagnées d’un lien vers la page source sont les bienvenues. Les noms de produits, les logos et les images appartiennent à leurs propriétaires respectifs et ne sont utilisés que pour identifier les produits comparés.",
          ],
        },
        {
          h: "8. Responsabilité",
          p: [
            "Le site est fourni « en l’état ». Dans la mesure permise par la loi, {brand} n’est pas responsable des pertes résultant de la confiance accordée à son contenu, des achats effectués sur des sites tiers ou de l’indisponibilité du site. Aucune disposition des présentes conditions ne limite les droits qui ne peuvent être limités en vertu du droit de la consommation du pays de résidence de l’utilisateur.",
          ],
        },
        {
          h: "9. Confidentialité et cookies",
          p: ["L’utilisation des cookies, ainsi que la manière de les accepter ou de les refuser, sont expliquées dans la <link>Politique relative aux cookies</link>."],
        },
        {
          h: "10. Modification des présentes conditions",
          p: [
            "Les présentes conditions peuvent être mises à jour de temps à autre. La date indiquée en haut de cette page correspond à la dernière version, qui s’applique dès sa publication.",
          ],
        },
      ],
    },
    cookies: {
      title: "Politique relative aux cookies",
      description: "Les cookies utilisés par {brand}, leur finalité et la manière de les accepter ou de les refuser.",
      intro:
        "Les cookies sont de petits fichiers texte qu’un site enregistre dans le navigateur. Cette page explique quels cookies {brand} utilise et comment les contrôler.",
      setTitle: "Cookies déposés par ce site",
      setIntro:
        "Le site ne dépose que les cookies dont il a besoin pour fonctionner. Il n’utilise aucun cookie d’analyse, de publicité ou de réseaux sociaux.",
      caption: "Cookies déposés par {brand}",
      columns: { name: "Nom", purpose: "Finalité", type: "Type", duration: "Durée" },
      rows: {
        consent: {
          purpose: "Mémorise si les cookies ont été acceptés ou refusés, afin que l’avis ne s’affiche pas sur chaque page.",
          type: "Strictement nécessaire",
          duration: "6 mois",
        },
        install: {
          purpose: "Déposé uniquement lorsque « Pas maintenant » est sélectionné sur la suggestion d’installation affichée sur téléphone, afin qu’elle ne soit plus affichée.",
          type: "Strictement nécessaire",
          duration: "30 jours",
        },
        admin: {
          purpose: "Maintient l’administrateur du site connecté à l’espace d’administration privé. Jamais déposé pour les visiteurs.",
          type: "Strictement nécessaire",
          duration: "Jusqu’à 12 heures",
        },
      },
      sections: [
        {
          h: "Cookies facultatifs",
          p: [
            "Aucun cookie facultatif n’est utilisé actuellement. Si des cookies d’analyse ou de publicité sont ajoutés à l’avenir, cette page les listera au préalable, et ils ne seront déposés qu’après que le visiteur a sélectionné « Accepter » dans l’avis relatif aux cookies. Un refus n’a aucune incidence sur le fonctionnement du site.",
          ],
        },
        {
          h: "Comptage des clics sans cookies",
          p: [
            "Lorsqu’un lien d’offre est suivi, le site enregistre le clic sur son propre serveur afin de déterminer quels comparatifs sont utiles. Aucun cookie n’est utilisé à cette fin. L’adresse IP du visiteur n’est pas conservée ; seule une empreinte à sens unique de celle-ci est stockée, avec le type de navigateur et la page d’où provient le clic.",
            "Les visites sont comptées de la même façon : chaque page vue enregistre la page, la langue, le type d’appareil et le site d’où vient le visiteur. Aucun cookie n’est utilisé et aucune adresse IP n’est conservée ; une empreinte à sens unique qui change chaque jour sert uniquement à compter les visiteurs uniques, de sorte qu’un visiteur ne peut pas être suivi d’un jour à l’autre.",
          ],
        },
        {
          h: "Cookies sur les sites des vendeurs et des réseaux d’affiliation",
          p: [
            "Une fois un lien d’offre suivi, le visiteur se trouve sur le site d’une autre société. Ce vendeur, ou le réseau d’affiliation qui suit la recommandation, peut y déposer ses propres cookies, par exemple pour attribuer la vente à {brand}. Ces cookies relèvent des politiques relatives aux cookies et à la confidentialité du site qui les dépose et peuvent y être contrôlés.",
          ],
        },
        {
          h: "Modifier son choix",
          p: [
            "Le choix peut être modifié à tout moment via les <settings>Paramètres des cookies</settings>, également accessibles en bas de chaque page. Les navigateurs permettent aussi de bloquer ou de supprimer les cookies dans leurs paramètres ; le blocage des cookies strictement nécessaires peut empêcher certaines parties du site de fonctionner.",
          ],
        },
        {
          h: "Informations complémentaires",
          p: [
            "Les règles d’utilisation du site figurent dans les <link>Conditions d’utilisation</link>. Cette politique peut être mise à jour ; la date indiquée en haut correspond à la dernière version.",
          ],
        },
      ],
    },
  },
};
