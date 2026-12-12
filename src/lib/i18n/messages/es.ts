import type { Messages } from "./en";

/** Spanish (neutral) UI copy, translated from en.ts. */
export const es: Messages = {
  meta: {
    siteDescription: "Pequeñas herramientas web privadas que se ejecutan en el navegador. Gratis para empezar, un solo pago para desbloquearlo todo.",
    homeOgTitle: "Pequeñas herramientas que hacen una cosa y la hacen bien",
  },
  nav: {
    breadcrumb: "Ruta de navegación",
    home: "Inicio",
    tools: "Herramientas",
    language: "Idioma",
  },
  common: {
    backToTop: "Volver arriba",
    free: "Gratis",
    oneTime: "pago único",
    openTool: "Abrir la herramienta",
  },
  home: {
    headlineStart: "Pequeñas herramientas que hacen",
    headlineAccent: "una cosa y la hacen bien",
    intro:
      "Cada herramienta se ejecuta en el navegador y guarda sus datos en el dispositivo: sin cuenta, sin seguimiento, sin nada que instalar. Gratis para empezar; un solo pago lo desbloquea todo, sin suscripción.",
    primary: "Ver las herramientas",
    toolsTitle: "Las herramientas",
    soon: "Vienen más herramientas en camino. El boletín anuncia cada una.",
    principlesTitle: "Cómo se construye cada herramienta",
    principles: [
      { title: "Los datos se quedan en el dispositivo", text: "Lo que se escribe en una herramienta se guarda en el navegador, no en un servidor. Borrar los datos del navegador lo elimina." },
      { title: "No hace falta cuenta", text: "Basta con abrir la página y empezar. El desbloqueo Pro está ligado a una clave de licencia, no a una contraseña." },
      { title: "Se paga una sola vez", text: "La versión gratuita es útil por sí sola. Pro es un único pago a través de Stripe, nunca una suscripción." },
      { title: "Reembolso en 14 días", text: "Si Pro no resulta adecuado, hay reembolso disponible a petición dentro de los 14 días posteriores a la compra." },
    ],
    faqTitle: "Preguntas",
    faq: [
      {
        q: "¿Dónde se guardan mis datos?",
        a: "En el navegador del dispositivo donde se usa la herramienta (almacenamiento local). No se suben. Las herramientas Pro pueden exportarlos a un archivo para hacer una copia de seguridad o pasarlos a otro dispositivo.",
      },
      {
        q: "¿Cómo funciona el desbloqueo Pro?",
        a: "El pago lo gestiona Stripe. Tras pagar, la herramienta se desbloquea en ese navegador y se muestra una clave de licencia. La clave puede restaurarse en otro dispositivo con el correo electrónico usado al pagar.",
      },
      {
        q: "¿Es una suscripción?",
        a: "No. Pro es un pago único por herramienta. Las actualizaciones futuras de esa herramienta están incluidas.",
      },
      {
        q: "¿Quién hace estas herramientas?",
        a: "{brand}, un estudio independiente que crea pequeñas herramientas web enfocadas. Los datos de la tarjeta los gestiona Stripe y nunca llegan a este sitio.",
      },
    ],
  },
  tool: {
    freeTitle: "Gratis",
    freeText: "Hasta {limit} elementos, guardados en este navegador.",
    proTitle: "Pro",
    proText: "Sin límite de elementos, además de todas las funciones Pro indicadas. Un solo pago, sin suscripción.",
    buy: "Desbloquear Pro por {price}",
    buying: "Abriendo el pago…",
    buyError: "No se pudo abrir el pago. Volver a intentarlo en un momento.",
    secure: "Pago con Stripe. Los datos de la tarjeta nunca llegan a este sitio.",
    proActive: "Pro está desbloqueado en este navegador.",
    licenseKey: "Clave de licencia",
    copy: "Copiar",
    copied: "Copiada",
    activating: "Confirmando el pago…",
    activated: "Gracias. Pro está desbloqueado en este navegador.",
    activateError: "Todavía no se pudo confirmar el pago. Recargar esta página en un minuto.",
    restoreTitle: "¿Ya se compró Pro?",
    restoreText: "Introducir el correo electrónico usado al pagar y se enviará a esa dirección un enlace para desbloquear este navegador.",
    restoreKeyText: "O pegar la clave de licencia:",
    restoreEmail: "Correo electrónico",
    restoreSend: "Enviar el enlace",
    restoreSent: "Si existe una compra para esa dirección, un correo con el enlace de desbloqueo va en camino.",
    restoreUse: "Desbloquear",
    restoreBadKey: "Esa clave de licencia no es válida.",
    restoreSubject: "Licencia Pro de {tool}",
    restoreBody: "Abrir este enlace en el navegador donde {tool} debe quedar desbloqueado:",
    restoreKeyLine: "Clave de licencia: {key}",
    restoreIgnore: "Si no se solicitó esto, ignorar este correo.",
    privacyNote: "Todo lo que se introduce aquí se queda en este navegador. No se sube nada.",
    faqTitle: "Preguntas sobre {tool}",
  },
  tools: {
    "shelf-life": {
      tagline: "Saber cuándo hay que desechar los cosméticos abiertos",
      summary:
        "Registrar cada producto de cuidado de la piel, maquillaje o cabello al abrirlo, con el período después de abierto que indica el símbolo del tarro abierto (6M, 12M…). La lista muestra lo que caduca pronto, para no usar nada pasada su fecha.",
      metaTitle: "Shelf Life: control de caducidad de cosméticos (PAO)",
      metaDescription:
        "Controlar los productos de cuidado de la piel y maquillaje abiertos según el período después de abierto. Gratis, privado, se ejecuta en el navegador. Un solo pago desbloquea productos ilimitados, exportación a CSV y recordatorios de calendario.",
      proFeatures: ["Productos ilimitados", "Exportar a CSV", "Recordatorios de calendario (.ics) para cada fecha de caducidad"],
      app: {
        addTitle: "Añadir un producto",
        name: "Producto",
        namePlaceholder: "p. ej., sérum de vitamina C",
        category: "Tipo",
        categories: { skincare: "Cuidado de la piel", suncare: "Protector solar", makeup: "Maquillaje", hair: "Cuidado del cabello", fragrance: "Fragancia", other: "Otro" },
        opened: "Abierto el",
        pao: "Período después de abierto",
        paoHint: "El número junto al símbolo del tarro abierto en el envase.",
        months: { one: "{count} mes", other: "{count} meses" },
        expiry: "Fecha de caducidad del envase (opcional)",
        add: "Añadir",
        empty: "Aún no hay productos. Añadir el primero arriba.",
        listTitle: "Productos abiertos",
        expiresIn: { one: "Usar en {count} día", other: "Usar en {count} días" },
        expiresToday: "Último día hoy",
        expiredAgo: { one: "Caducó hace {count} día", other: "Caducó hace {count} días" },
        until: "Hasta el {date}",
        status: { ok: "Bien", soon: "Pronto", expired: "Caducado" },
        remove: "Eliminar {name}",
        limitReached: "La versión gratuita guarda {limit} productos. Pro quita el límite.",
        exportCsv: "Exportar CSV",
        exportIcs: "Recordatorios de calendario",
        proOnly: "Pro",
        counts: { one: "{total} producto · {soon} caducan en 30 días · {expired} caducados", other: "{total} productos · {soon} caducan en 30 días · {expired} caducados" },
      },
      faq: [
        {
          q: "¿Qué es el período después de abierto (PAO)?",
          a: "El símbolo del tarro abierto con un número y una M (por ejemplo, 12M) indica cuántos meses se conserva un producto una vez abierto. Shelf Life suma ese plazo a la fecha de apertura.",
        },
        {
          q: "¿Y si el envase también tiene fecha de caducidad?",
          a: "Introducirla también. Shelf Life usa la que llegue primero.",
        },
        {
          q: "¿Indica si un producto es seguro de usar?",
          a: "No. Solo calcula las fechas a partir de lo introducido. Un cambio de textura, olor o color es motivo para dejar de usar un producto antes.",
        },
      ],
    },
  },
  success: {
    title: "Pago recibido",
  },
  footer: {
    label: "Pie de página",
    blurb:
      "Pequeñas herramientas web privadas de {brand}. Las herramientas se ejecutan en el navegador y guardan sus datos en el dispositivo. Los pagos los gestiona Stripe.",
    tools: "Herramientas",
    terms: "Términos del servicio",
    cookiePolicy: "Política de cookies",
    cookieSettings: "Configuración de cookies",
  },
  newsletter: {
    title: "Nuevas herramientas, cuando se lancen",
    text: "Un correo breve cuando {brand} publique una herramienta nueva. Nada más.",
    placeholder: "Correo electrónico",
    button: "Suscribirse",
    sending: "Enviando…",
    done: "Casi listo: se envió un enlace de confirmación a esa dirección.",
    error: "No funcionó. Comprobar la dirección y volver a intentarlo más tarde.",
    privacy: "Cancelar la suscripción con un clic desde cualquier correo.",
    confirmSubject: "Confirmar el boletín de {brand}",
    confirmText: "Se solicitó para esta dirección una suscripción a los correos de nuevas herramientas de {brand}. No se enviará nada si no se confirma.",
    confirmButton: "Confirmar suscripción",
    confirmIgnore: "Si esta solicitud no se hizo desde esta dirección, ignorar este correo.",
    pageConfirm: "¿Confirmar los correos de nuevas herramientas para {email}?",
    confirmedTitle: "Suscripción confirmada",
    confirmedText: "El próximo correo llegará cuando se publique una herramienta nueva.",
    invalidLink: "Este enlace no es válido o ha caducado.",
    welcomeSubject: "Bienvenido a {brand}",
    welcomeText: "Cuando se publique una herramienta nueva, se anunciará aquí. Estas están disponibles hoy:",
    newsSubject: "Novedad en {brand}",
    newsText: "Recién publicada:",
    footerWhy: "Este correo se envió porque esta dirección se suscribió en {brand}.",
    unsubscribe: "Cancelar suscripción",
    open: "Abrir la herramienta",
  },
  cookieBanner: {
    label: "Consentimiento de cookies",
    title: "Cookies en este sitio.",
    body: "Solo se usan las cookies necesarias para que el sitio funcione. Las cookies opcionales de analítica o publicidad nunca se instalan sin aceptación. Los detalles están en la <link>Política de cookies</link>.",
    decline: "Rechazar",
    accept: "Aceptar",
  },
  install: {
    label: "Instalar la aplicación",
    title: "Instalar {brand}",
    body: "Añadirla a la pantalla de inicio para abrir las herramientas con un toque, a pantalla completa.",
    ios: "Tocar Compartir y luego «Añadir a pantalla de inicio».",
    install: "Instalar",
    later: "Ahora no",
  },
  legal: {
    lastUpdated: "Última actualización: {date}",
    terms: {
      title: "Términos del servicio",
      description: "Los términos que se aplican al uso de {brand} y sus herramientas, y a la compra de una licencia Pro.",
      intro:
        "Estos términos se aplican a cualquier persona que use {brand} (el «sitio»). Usar el sitio implica aceptarlos. Si no resultan aceptables, no debe usarse el sitio.",
      sections: [
        {
          h: "1. Qué ofrece el sitio",
          p: [
            "{brand} publica pequeñas herramientas web que se ejecutan en el navegador. Cada herramienta tiene una versión gratuita y una licencia Pro opcional, que se vende como pago único por herramienta.",
          ],
        },
        {
          h: "2. Datos introducidos en las herramientas",
          p: [
            "Las herramientas guardan lo que se introduce en ellas en el navegador del dispositivo en uso (almacenamiento local). No se envía a {brand}. Si se borran los datos del sitio en el navegador, o se usa otro navegador u otro dispositivo, esos datos no estarán disponibles allí; las funciones de exportación de Pro permiten conservar una copia.",
          ],
        },
        {
          h: "3. Compra de Pro",
          p: [
            "Los pagos los procesa Stripe, que gestiona los datos de la tarjeta conforme a sus propios términos y política de privacidad; los datos de la tarjeta nunca llegan a {brand}. El precio mostrado antes del pago es el total cobrado, más los impuestos que Stripe añada según el país del comprador. Tras el pago, Pro se desbloquea en el navegador utilizado y se facilita una clave de licencia. {brand} conserva la dirección de correo electrónico indicada al pagar, la herramienta comprada, el importe y la fecha, para entregar y restaurar la licencia y llevar los registros contables.",
          ],
        },
        {
          h: "4. Licencia",
          p: [
            "Una licencia Pro es personal y cubre la herramienta para la que se compró, en los dispositivos de la persona o empresa que la compró, incluidas las futuras actualizaciones de esa herramienta. No se permite compartir públicamente una clave de licencia ni revenderla.",
          ],
        },
        {
          h: "5. Reembolsos",
          p: [
            "Se puede obtener un reembolso completo a petición dentro de los 14 días posteriores a la compra, sin necesidad de indicar el motivo, respondiendo al recibo del pago. Una licencia reembolsada deja de desbloquear Pro. Esto no limita ningún derecho legal del comprador.",
          ],
        },
        {
          h: "6. Solo información, no asesoramiento profesional",
          p: [
            "Las herramientas realizan cálculos sencillos a partir de lo introducido. No constituyen asesoramiento médico, jurídico, financiero ni de otro tipo profesional. Las herramientas de cuidado de la piel no indican si un producto es seguro de usar; los cambios de textura, olor o color, o cualquier reacción cutánea, son motivos para dejar de usar un producto y consultar a un profesional cualificado.",
          ],
        },
        {
          h: "7. Uso aceptable",
          p: [],
          ul: [
            "No usar el sitio para nada ilícito, fraudulento o dañino.",
            "No intentar dañar ni sobrecargar el sitio o sus sistemas, ni acceder a ellos sin autorización.",
            "No intentar eludir el desbloqueo Pro ni generar claves de licencia.",
          ],
        },
        {
          h: "8. Propiedad intelectual",
          p: [
            "Las herramientas, los textos y el diseño pertenecen a {brand}. Los datos introducidos en una herramienta pertenecen a la persona que los introdujo.",
          ],
        },
        {
          h: "9. Responsabilidad",
          p: [
            "Las herramientas se ofrecen «tal cual». En la medida en que la ley lo permita, {brand} no es responsable de ninguna pérdida derivada de confiar en los resultados de una herramienta, de los datos perdidos al borrar los datos del navegador o de que el sitio no esté disponible, y su responsabilidad total se limita al importe pagado por la licencia en cuestión. Nada de lo dispuesto en estos términos limita ningún derecho que no pueda limitarse conforme a la legislación de protección de los consumidores del país de residencia del usuario.",
          ],
        },
        {
          h: "10. Privacidad y cookies",
          p: ["El uso de las cookies y del almacenamiento del navegador se explica en la <link>Política de cookies</link>."],
        },
        {
          h: "11. Cambios en estos términos",
          p: [
            "Estos términos pueden actualizarse de vez en cuando. La fecha en la parte superior de esta página indica la última versión, que se aplica desde el momento de su publicación. Una compra se rige por la versión vigente el día en que se realizó.",
          ],
        },
      ],
    },
    cookies: {
      title: "Política de cookies",
      description: "Qué cookies usa {brand}, para qué y cómo aceptarlas o rechazarlas.",
      intro: "Las cookies son pequeños archivos de texto que un sitio web guarda en el navegador. Esta página explica qué cookies usa {brand} y cómo controlarlas.",
      setTitle: "Cookies que instala este sitio",
      setIntro: "El sitio solo instala las cookies que necesita para funcionar. No usa cookies de analítica, de publicidad ni de redes sociales.",
      caption: "Cookies instaladas por {brand}",
      columns: { name: "Nombre", purpose: "Finalidad", type: "Tipo", duration: "Duración" },
      rows: {
        consent: {
          purpose: "Recuerda si las cookies se aceptaron o rechazaron, para que el aviso no se muestre en cada página.",
          type: "Estrictamente necesaria",
          duration: "6 meses",
        },
        install: {
          purpose: "Se instala solo cuando se pulsa «Ahora no» en la sugerencia de instalación que se muestra en los teléfonos, para que no vuelva a aparecer.",
          type: "Estrictamente necesaria",
          duration: "30 días",
        },
        admin: {
          purpose: "Mantiene al administrador del sitio con la sesión iniciada en el área de administración privada. Nunca se instala para los visitantes.",
          type: "Estrictamente necesaria",
          duration: "Hasta 12 horas",
        },
      },
      sections: [
        {
          h: "Datos guardados en el navegador",
          p: [
            "Cada herramienta guarda lo que se introduce en ella, y una clave de licencia Pro, en el almacenamiento local del navegador. No es una cookie y nunca se envía a {brand}; permanece en el dispositivo hasta que se elimina en la herramienta o al borrar los datos del sitio en el navegador.",
          ],
        },
        {
          h: "Cookies opcionales",
          p: [
            "Hoy no se usa ninguna cookie opcional. Si en el futuro se añaden cookies de analítica o de publicidad, esta página las indicará primero y solo se instalarán después de que el visitante pulse «Aceptar» en el aviso de cookies. Rechazar no afecta al funcionamiento del sitio.",
          ],
        },
        {
          h: "Recuento de visitas sin cookies",
          p: [
            "Cada visita a una página registra la página, el idioma, el tipo de dispositivo y el sitio web de procedencia del visitante. No se usa ninguna cookie ni se guarda ninguna dirección IP; un hash unidireccional que cambia cada día se usa únicamente para contar visitantes únicos, de modo que no se puede seguir a un visitante de un día para otro.",
          ],
        },
        {
          h: "Pago con Stripe",
          p: [
            "Comprar Pro abre una página de pago gestionada por Stripe, que instala allí sus propias cookies para procesar el pago y prevenir el fraude. Esas cookies se rigen por las políticas de cookies y de privacidad de Stripe.",
          ],
        },
        {
          h: "Cambiar la elección",
          p: [
            "La elección puede cambiarse en cualquier momento con la <settings>Configuración de cookies</settings>, que también aparece al final de cada página. Los navegadores también permiten bloquear o eliminar cookies en sus ajustes; bloquear las cookies estrictamente necesarias puede impedir que algunas partes del sitio funcionen.",
          ],
        },
        {
          h: "Más información",
          p: [
            "Las reglas de uso del sitio figuran en los <link>Términos del servicio</link>. Esta política puede actualizarse; la fecha en la parte superior indica la última versión.",
          ],
        },
      ],
    },
  },
};
