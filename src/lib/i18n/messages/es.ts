import type { Messages } from "./en";

export const es: Messages = {
  meta: {
    siteDescription: "Comparativas objetivas, lado a lado, de software empresarial y productos de bienestar.",
    homeOgTitle: "Comparativas de productos lado a lado",
  },
  nav: {
    sections: "Secciones",
    breadcrumb: "Ruta de navegación",
    home: "Inicio",
    language: "Idioma",
  },
  search: {
    label: "Buscar productos",
    placeholder: "Buscar productos…",
    empty: "Ningún producto coincide.",
    open: "Abrir búsqueda",
    close: "Cerrar búsqueda",
  },
  niches: {
    "b2b-saas": {
      name: "Software empresarial",
      title: "Software empresarial, comparado",
      scope: "Herramientas de IA, productividad, alojamiento web, contabilidad y automatización para equipos pequeños, comparadas por precio, límites y contrapartidas.",
    },
    "womens-wellness": {
      name: "Bienestar y cuidado de la piel",
      title: "Bienestar y cuidado de la piel, comparados",
      scope:
        "Cuidado de la piel por ingredientes, bienestar cotidiano, maternidad práctica y productos de organización, comparados por lo que contienen y a quién se adaptan.",
    },
  },
  disclosure: {
    label: "Aviso de afiliación",
    title: "Aviso de afiliación:",
    body: "{brand} puede recibir una comisión cuando se realiza una compra a través de los enlaces de esta página. Las comisiones nunca cambian qué productos aparecen, su orden ni los datos mostrados.",
  },
  common: {
    seeOffer: "Ver oferta",
    bestFor: "Ideal para",
    strengths: "Puntos fuertes",
    tradeoffs: "Contrapartidas",
    product: { one: "producto", other: "productos" },
    category: { one: "categoría", other: "categorías" },
  },
  home: {
    headlineStart: "Encuentra el producto adecuado,",
    headlineAccent: "lado a lado",
    intro:
      "Una tabla clara por categoría: los mismos datos para cada producto, la principal contrapartida expuesta sin rodeos y un enlace directo a la oferta. Sin puntuaciones, y las comisiones nunca cambian el orden.",
    browseOffers: "Ver las ofertas actuales",
    compareFirst: "Comparar software empresarial",
    stats: { products: "Productos comparados", categories: "Categorías", niches: "Nichos" },
    offersTitle: "Ofertas actuales, las más recientes primero",
    offersNote: "Los enlaces de oferta son enlaces de afiliado. Los precios proceden de la ficha del proveedor en el momento de redactar la entrada y pueden cambiar.",
    noOffers: "Los primeros productos están en revisión.",
    sampleData: "Datos de ejemplo: los productos, precios y especificaciones son ficticios.",
    browseTitle: "O empezar por la tabla de una categoría",
    comingSoon: "Las primeras comparativas llegarán pronto.",
    openComparisons: "Abrir las comparativas",
    methodTitle: "Cómo se elabora cada comparativa",
    methodIntro: "Las mismas reglas se aplican a todas las categorías, de modo que una tabla es fiable de un vistazo y las ofertas pueden contrastarse con ella.",
    method: [
      { title: "Los mismos datos, para cada producto", text: "Cada fila es un dato, completado a partir de las especificaciones publicadas de cada producto de la tabla." },
      {
        title: "Contrapartidas expuestas con claridad",
        text: "Cada producto indica lo que hace bien y a qué renuncia, de modo que la elección adecuada depende de las necesidades del lector.",
      },
      {
        title: "El orden nunca se vende",
        text: "Las tablas de categoría están en orden alfabético y la lista de ofertas muestra primero las más recientes. Las comisiones de afiliado nunca cambian lo que se muestra ni dónde.",
      },
      { title: "Las ofertas están señaladas", text: "Cada enlace de oferta está marcado como patrocinado y va precedido del aviso de afiliación de la página." },
    ],
    faqTitle: "Preguntas sobre cómo funciona",
    faq: [
      {
        q: "¿Cómo gana dinero este sitio?",
        a: "Los enlaces de oferta son enlaces de afiliado. Puede pagarse una comisión cuando se realiza una compra a través de uno de ellos. Las comisiones nunca cambian qué productos aparecen, su orden ni los datos mostrados.",
      },
      {
        q: "¿Cómo se eligen y describen los productos?",
        a: "Las entradas se elaboran a partir de las especificaciones y las páginas de precios de los proveedores. Cada entrada indica sus especificaciones, puntos fuertes, contrapartidas y a quién se adapta, y todos los productos de una categoría figuran en una misma tabla para que los datos queden alineados.",
      },
      {
        q: "¿Los precios están actualizados?",
        a: "Los precios son los que mostraba el proveedor cuando se redactó la entrada. Pueden cambiar, por lo que conviene comprobar la página del proveedor que abre el enlace de oferta antes de comprar.",
      },
      {
        q: "¿Hay valoraciones u opiniones?",
        a: "No. No hay puntuaciones, estrellas ni opiniones de usuarios. Cada entrada expone especificaciones, contrapartidas y a quién se adapta el producto.",
      },
      {
        q: "¿Qué ocurre al hacer clic en un enlace de oferta?",
        a: "El enlace pasa por una redirección con seguimiento y después abre la página del proveedor. El clic se contabiliza junto con la página de origen, la cadena de agente de usuario del navegador y, si está configurado, un hash con sal de la dirección IP. En este sitio no se recogen datos de compra, de cuenta ni de contacto.",
      },
      {
        q: "¿El contenido de bienestar es asesoramiento médico?",
        a: "No. Las entradas de cuidado de la piel y bienestar describen ingredientes y características de los productos en términos generales y no constituyen asesoramiento médico. Para cualquier problema de salud, la fuente adecuada es un profesional cualificado.",
      },
    ],
    ctaTitle: "Reducir la lista y pasar a la oferta.",
    ctaText: "Elegir una categoría y leer una tabla de arriba abajo.",
  },
  // Client-side home widgets (showcase, offer finder, sticky bar).
  homeUi: {
    browseOffers: "Ver las ofertas actuales",
    seeOffer: "Ver oferta",
    bestFor: "Ideal para:",
    chooseNiche: "Elegir un nicho",
    readComparison: "Leer la comparativa",
    sampleProduct: "Datos de ejemplo: este producto y su precio son ficticios.",
    moreIn: "Más en {niche}",
    preparing: "Las comparativas de {niche} están en preparación.",
    openCategory: "Abrir la categoría",
    finderLabel: "¿Qué se necesita? Elegir una categoría para filtrar las ofertas.",
    allOffers: "Todas las ofertas",
    showing: "Mostrando {shown} de {total} ofertas",
    fullComparison: "Comparativa completa",
    sampleFictional: "Datos de ejemplo: producto y precio ficticios.",
    noOffersInCategory: "Aún no hay ofertas en esta categoría.",
  },
  photo: {
    alt: "Un portátil, un teléfono y unos auriculares inalámbricos dispuestos lado a lado sobre un escritorio bajo una luz violeta",
    title: "Cada producto, presentado de la misma manera",
    body: "El software y los productos de bienestar aparecen lado a lado en una tabla por categoría, con los mismos datos en cada fila, para que las diferencias se vean con facilidad.",
  },
  niche: {
    empty: "Aún no hay comparativas publicadas en esta sección. Las nuevas categorías aparecerán aquí en cuanto se revisen.",
    compared: "{tab}, comparado",
    alphabetical: "Orden alfabético · El orden no se paga",
    sampleData: "Datos de ejemplo: los productos, precios y especificaciones son ficticios",
    caption: "{tab}: productos comparados",
    loading: "Cargando la comparativa",
    categories: "Categorías",
    // {count} = number, {products} = the plural word, {facts} = a list joined in this language, {total} = number of facts.
    scopeNone: "{count} {products} comparados, con la principal contrapartida de cada uno.",
    scopeFew: "{count} {products} comparados según {facts}, además de la principal contrapartida de cada uno.",
    scopeMany: "{count} {products} comparados según {total} datos, entre ellos {facts}, además de la principal contrapartida de cada uno.",
  },
  table: {
    yes: "Sí",
    no: "No",
    included: "incluido",
    notIncluded: "no incluido",
    notStated: "— no indicado o no aplicable",
  },
  diff: {
    toggle: "Mostrar solo las diferencias",
    identical: { one: "({n} fila idéntica)", other: "({n} filas idénticas)" },
  },
  product: {
    metaTitle: "{title}: precio, especificaciones y contrapartidas",
    price: "Precio",
    notStated: "No indicado",
    compareOther: "Comparar con otras opciones de {tab}",
    sample: "Datos de ejemplo: este producto, su precio y sus especificaciones son ficticios.",
    specs: "Especificaciones",
    included: "Incluido",
    notIncluded: "No incluido",
    strengthsAndTradeoffs: "Puntos fuertes y contrapartidas",
    faq: "Preguntas y respuestas",
    updated: "Actualizado el {date}",
    compareWith: "Comparar con otros productos de {tab}",
    versus: "{a} vs {b}",
    alternatives: "Alternativas a {title}",
  },
  compare: {
    metaTitle: "{a} vs {b}: precio, características y compromisos",
    metaDescription: "{a} y {b} lado a lado: precio, características, puntos fuertes y compromisos, según la información publicada por los proveedores.",
    intro: "Ambos productos figuran en {tab}. La tabla muestra los mismos datos lado a lado. No se elige un ganador, porque la opción adecuada depende de la necesidad.",
    caption: "Comparación de {a} y {b}",
    fitsTitle: "Cuál encaja con quién",
    fitsNote: "Cada producto se describe según el perfil para el que figura como más adecuado.",
    viewProduct: "Ver {title}",
    moreTitle: "Más comparaciones de {tab}",
    altMetaTitle: "Alternativas a {title}: precio, características y compromisos",
    altMetaDescription: "Otros productos de {tab} que considerar junto a {title}, con el precio, el perfil más adecuado de cada uno y una comparación lado a lado.",
    altHeading: "Alternativas a {title}",
    altIntro: "Otros productos de {tab}, en orden alfabético. Las comisiones nunca cambian el orden.",
  },
  links: {
    title: "Productos de los vídeos",
    intro: "Todos los productos que aparecen en los vídeos de {brand}, del más reciente al más antiguo. Cada uno abre su precio, sus especificaciones y sus contrapartidas.",
    empty: "Todavía no se ha publicado ningún vídeo de producto.",
  },
  tools: {
    title: "Herramientas gratuitas",
    intro: "Pequeñas calculadoras y verificadores que funcionan en el navegador. No se guarda ni se envía nada, y no hace falta registrarse.",
    open: "Abrir herramienta",
    products: { details: "Ver precio, especificaciones y compromisos" },
    saas: {
      name: "Calculadora de coste SaaS",
      description: "Suma varias suscripciones de software, compara la facturación mensual y anual y consulta el coste por puesto.",
      intro: "Introduce las herramientas que paga un equipo. El precio mensual es el precio de lista con facturación mensual; las herramientas con facturación anual reciben el descuento indicado abajo.",
      team: "Tamaño del equipo (puestos)",
      discount: "Descuento por facturación anual (%)",
      discountHint: "Cada proveedor fija su propio descuento; la página de precios de cada herramienta muestra la cifra real.",
      toolsTitle: "Herramientas",
      toolName: "Nombre de la herramienta",
      defaultName: "Herramienta {n}",
      price: "Precio mensual",
      pricing: "Tarifa",
      perSeat: "Por puesto",
      flat: "Tarifa plana",
      billing: "Facturación",
      monthly: "Mensual",
      annual: "Anual",
      add: "Añadir una herramienta",
      remove: "Quitar {name}",
      resultsTitle: "Resultados",
      monthlyTotal: "Al mes",
      annualTotal: "Al año",
      perSeatCost: "Por puesto y mes",
      saving: "Ahorro por facturación anual, al año",
      note: "Los precios usan la moneda que se introduzca. No se incluyen impuestos, cargos por uso ni complementos.",
      productsTitle: "Software empresarial para comparar",
      productsIntro: "Productos publicados en las comparativas de software empresarial. Los precios son las etiquetas guardadas con cada producto y pueden cambiar.",
    },
    skin: {
      name: "Verificador de combinaciones de cosmética",
      description: "Marca los activos de una rutina y consulta la orientación general sobre cómo combinarlos.",
      intro: "Marca los activos cosméticos de una rutina. Las notas siguientes resumen orientaciones generales y muy difundidas sobre cómo combinar productos cosméticos.",
      pick: "Activos de la rutina",
      resultsTitle: "Notas de combinación",
      none: "Marca dos o más activos para ver las notas de combinación.",
      noPair: "No hay una nota específica para esta combinación.",
      levels: { ok: "Se combinan con frecuencia", care: "Usar con cuidado", separate: "A menudo se separan" },
      actives: {
        retinoid: "Retinol / retinoides",
        aha: "AHA (ácido glicólico, láctico)",
        bha: "BHA (ácido salicílico)",
        vitc: "Vitamina C (ácido L-ascórbico)",
        bpo: "Peróxido de benzoílo",
        niacinamide: "Niacinamida",
        azelaic: "Ácido azelaico",
        hyaluronic: "Ácido hialurónico",
        peptides: "Péptidos",
        sunscreen: "Protector solar",
      },
      rules: {
        "retinoid-exfoliant": "Los exfoliantes potentes y los retinoides juntos pueden sumar irritación. Suelen alternarse, por ejemplo uno por la mañana y otro por la noche, o en noches distintas.",
        "retinoid-bpo": "El peróxido de benzoílo puede degradar algunos retinoides, y ambos pueden resecar la piel. Suelen usarse en momentos distintos del día o en días alternos.",
        "vitc-bpo": "El peróxido de benzoílo es un ingrediente oxidante y puede degradar la vitamina C. Suelen usarse en momentos distintos del día.",
        "retinoid-vitc": "Un patrón habitual es vitamina C por la mañana y retinoide por la noche, lo que además limita la irritación.",
        "retinoid-azelaic": "Ambos pueden causar sequedad o escozor al principio. Lo habitual es empezar con uno solo e introducir el segundo poco a poco.",
        "aha-bha": "Superponer dos ácidos exfoliantes aumenta la probabilidad de irritación. La pauta habitual es un solo ácido exfoliante cada vez, unas pocas noches por semana.",
        "exfoliant-vitc": "Los dos son ácidos y juntos pueden escocer. A menudo se separan: vitamina C por la mañana y exfoliante por la noche.",
        "exfoliant-bpo": "Los ácidos exfoliantes y el peróxido de benzoílo pueden resecar la piel. Muchas rutinas los usan en días alternos.",
        "azelaic-exfoliant": "El ácido azelaico junto con un ácido exfoliante puede sumar irritación. Alternar las noches es una forma habitual de limitarla.",
        "peptides-acids": "Los productos muy ácidos pueden interferir con algunas fórmulas de péptidos, por lo que estos suelen aplicarse en otro momento del día.",
        "vitc-niacinamide": "Se usan juntas con frecuencia. El antiguo consejo de separarlas se considera hoy, en general, obsoleto para las fórmulas modernas.",
        "niacinamide-actives": "La niacinamida se combina habitualmente con retinoides, ácidos exfoliantes y ácido azelaico; las fórmulas suelen incluirla junto a ellos.",
        "hyaluronic-any": "El ácido hialurónico es un humectante que se superpone habitualmente con otros activos, normalmente sobre la piel húmeda y antes de una crema más densa.",
      },
      sun: {
        needed: "Los retinoides y los ácidos exfoliantes suelen ir acompañados de protector solar de amplio espectro a diario. En esta rutina no está marcado el protector solar.",
        ok: "El protector solar va en último lugar en la rutina de la mañana y suele reaplicarse cuando se pasa mucho tiempo al aire libre.",
      },
      disclaimer: "Información cosmética general, no un consejo personal. Prueba primero un producto nuevo en una zona pequeña y consulta a un dermatólogo o farmacéutico si hay afecciones de la piel o productos con receta.",
      productsTitle: "Productos de cuidado de la piel para comparar",
      productsIntro: "Productos de cuidado de la piel publicados en las comparativas, con ingredientes y compromisos. Los precios son las etiquetas guardadas con cada producto.",
    },
  },
  footer: {
    label: "Pie de página",
    tools: "Herramientas gratuitas",
    blurb:
      "Comparativas lado a lado elaboradas a partir de especificaciones publicadas. Los productos se ordenan alfabéticamente; la posición nunca se vende. Algunos enlaces son enlaces de afiliado, que pueden generar una comisión sin coste adicional para el comprador.",
    comparisons: "Comparativas",
    terms: "Términos del servicio",
    cookiePolicy: "Política de cookies",
    cookieSettings: "Configuración de cookies",
  },
  cookieBanner: {
    label: "Consentimiento de cookies",
    title: "Cookies en este sitio.",
    body: "Solo se usan las cookies necesarias para que el sitio funcione. Las cookies opcionales de analítica o publicidad nunca se instalan sin aceptación. Los detalles figuran en la <link>Política de cookies</link>.",
    decline: "Rechazar",
    accept: "Aceptar",
  },
  install: {
    label: "Instalar la aplicación",
    title: "Instalar {brand}",
    body: "Añadirla a la pantalla de inicio permite abrir las comparativas con un toque, a pantalla completa.",
    ios: "Pulsar Compartir y después «Añadir a pantalla de inicio».",
    install: "Instalar",
    later: "Ahora no",
  },
  legal: {
    lastUpdated: "Última actualización: {date}",
    terms: {
      title: "Términos del servicio",
      description: "Los términos que se aplican al uso de {brand}, sus comparativas y sus enlaces de afiliado.",
      intro:
        "Estos términos se aplican a cualquier persona que utilice {brand} (el «sitio»). Usar el sitio supone aceptarlos. Si no resultan aceptables, no debe usarse el sitio.",
      sections: [
        {
          h: "1. Qué hace el sitio",
          p: [
            "{brand} publica comparativas lado a lado de software empresarial y de productos de bienestar, cuidado de la piel y hogar, elaboradas a partir de la información que publican los fabricantes de esos productos. El sitio no vende nada por sí mismo y no procesa pagos.",
          ],
        },
        {
          h: "2. Solo información, no asesoramiento profesional",
          p: [
            "Las comparativas son información general. No constituyen asesoramiento financiero, jurídico, fiscal, técnico ni médico, y no tienen en cuenta las circunstancias personales de nadie. El contenido de bienestar y cuidado de la piel no diagnostica, trata ni previene ninguna afección; quien tenga un problema de salud o una alergia conocida, o esté embarazada o en periodo de lactancia, debe consultar a un profesional cualificado antes de usar un producto.",
          ],
        },
        {
          h: "3. Enlaces de afiliado",
          p: [
            "Algunos enlaces del sitio son enlaces de afiliado. Cuando se realiza una compra tras seguir uno de ellos, {brand} puede recibir una comisión del vendedor o de una red de afiliación, sin coste adicional para el comprador. Las comisiones nunca deciden qué productos aparecen ni cómo se comparan, y la posición en el sitio no se vende. Los enlaces de afiliado se señalan con un aviso antes de cualquier oferta.",
          ],
        },
        {
          h: "4. Exactitud y cambios",
          p: [
            "Los precios, planes, ingredientes y características cambian con frecuencia y pueden variar según el país. El sitio procura ser exacto y estar actualizado, pero no puede garantizar que cada dato esté completo o vigente en el momento de la lectura. El sitio web del propio vendedor es la referencia para el precio final y las condiciones antes de cualquier compra.",
          ],
        },
        {
          h: "5. Sitios web y compras de terceros",
          p: [
            "Los enlaces de oferta llevan a sitios web gestionados por otras empresas. Cualquier compra, suscripción, reembolso o solicitud de soporte se establece entre el comprador y esa empresa, conforme a sus propios términos y a su política de privacidad. {brand} no tiene control sobre esos sitios web y no es responsable de sus contenidos, productos o servicios.",
          ],
        },
        {
          h: "6. Uso aceptable",
          p: [],
          ul: [
            "No se permite usar el sitio para nada ilícito, fraudulento o dañino.",
            "No se permite intentar vulnerar ni sobrecargar el sitio o sus sistemas, ni acceder a ellos sin autorización.",
            "No se permite la copia automatizada del contenido del sitio a una escala que afecte a su funcionamiento, ni su republicación íntegra.",
            "No se permite generar clics falsos en los enlaces de afiliado.",
          ],
        },
        {
          h: "7. Propiedad intelectual",
          p: [
            "Los textos, las tablas comparativas y el diseño del sitio pertenecen a {brand}. Se aceptan citas breves con un enlace a la página de origen. Los nombres de productos, los logotipos y las imágenes pertenecen a sus respectivos propietarios y se utilizan únicamente para identificar los productos comparados.",
          ],
        },
        {
          h: "8. Responsabilidad",
          p: [
            "El sitio se ofrece «tal cual». En la medida en que la ley lo permita, {brand} no es responsable de ninguna pérdida derivada de haber confiado en su contenido, de compras realizadas en sitios web de terceros o de la falta de disponibilidad del sitio. Nada de lo dispuesto en estos términos limita ningún derecho que, conforme a la legislación de protección de los consumidores del país de residencia del usuario, no pueda limitarse.",
          ],
        },
        {
          h: "9. Privacidad y cookies",
          p: ["El uso de las cookies, y cómo aceptarlas o rechazarlas, se explica en la <link>Política de cookies</link>."],
        },
        {
          h: "10. Cambios en estos términos",
          p: [
            "Estos términos pueden actualizarse de vez en cuando. La fecha que figura al inicio de esta página indica la versión más reciente, que se aplica desde el momento de su publicación.",
          ],
        },
      ],
    },
    cookies: {
      title: "Política de cookies",
      description: "Qué cookies utiliza {brand}, para qué y cómo aceptarlas o rechazarlas.",
      intro: "Las cookies son pequeños archivos de texto que un sitio web almacena en el navegador. Esta página explica qué cookies utiliza {brand} y cómo controlarlas.",
      setTitle: "Cookies que instala este sitio",
      setIntro: "El sitio solo instala las cookies que necesita para funcionar. No utiliza cookies de analítica, publicidad ni redes sociales.",
      caption: "Cookies instaladas por {brand}",
      columns: { name: "Nombre", purpose: "Finalidad", type: "Tipo", duration: "Duración" },
      rows: {
        consent: {
          purpose: "Recuerda si las cookies se aceptaron o se rechazaron, para que el aviso no aparezca en cada página.",
          type: "Estrictamente necesaria",
          duration: "6 meses",
        },
        install: {
          purpose: "Se instala solo al pulsar «Ahora no» en la sugerencia de instalación que se muestra en los teléfonos, para que no vuelva a mostrarse.",
          type: "Estrictamente necesaria",
          duration: "30 días",
        },
        admin: {
          purpose: "Mantiene la sesión iniciada del administrador del sitio en la zona privada de administración. Nunca se instala a los visitantes.",
          type: "Estrictamente necesaria",
          duration: "Hasta 12 horas",
        },
      },
      sections: [
        {
          h: "Cookies opcionales",
          p: [
            "Actualmente no se utiliza ninguna cookie opcional. Si en el futuro se añaden cookies de analítica o de publicidad, esta página las enumerará antes, y solo se instalarán después de que el visitante pulse «Aceptar» en el aviso de cookies. Rechazarlas no afecta al funcionamiento del sitio.",
          ],
        },
        {
          h: "Recuento de clics sin cookies",
          p: [
            "Cuando se sigue un enlace de oferta, el sitio registra el clic en su propio servidor para contabilizar qué comparativas resultan útiles. Para ello no se usa ninguna cookie. La dirección IP del visitante no se almacena; solo se conserva un hash unidireccional de ella, junto con el tipo de navegador y la página desde la que se hizo el clic.",
            "Las visitas se cuentan del mismo modo: cada página vista registra la página, el idioma, el tipo de dispositivo y el sitio del que llega el visitante. No se usa ninguna cookie ni se guarda ninguna dirección IP; una huella unidireccional que cambia cada día sirve solo para contar visitantes únicos, de modo que no se puede seguir a un visitante de un día a otro.",
          ],
        },
        {
          h: "Cookies en los sitios web de vendedores y redes de afiliación",
          p: [
            "Tras seguir un enlace de oferta, el visitante se encuentra en el sitio web de otra empresa. Ese vendedor, o la red de afiliación que realiza el seguimiento de la derivación, puede instalar allí sus propias cookies, por ejemplo para atribuir la venta a {brand}. Esas cookies se rigen por las políticas de cookies y de privacidad del sitio web que las instala, y allí pueden controlarse.",
          ],
        },
        {
          h: "Cambiar la elección",
          p: [
            "La elección puede cambiarse en cualquier momento en <settings>Configuración de cookies</settings>, también enlazada al pie de todas las páginas. Los navegadores también permiten bloquear o eliminar cookies en su configuración; bloquear las cookies estrictamente necesarias puede impedir que algunas partes del sitio funcionen.",
          ],
        },
        {
          h: "Más información",
          p: [
            "Las normas de uso del sitio figuran en los <link>Términos del servicio</link>. Esta política puede actualizarse; la fecha que figura al inicio indica la versión más reciente.",
          ],
        },
      ],
    },
  },
};
