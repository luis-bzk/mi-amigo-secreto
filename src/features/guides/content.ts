// SEO guides: useful articles for the searches people actually make around a Secret Santa.
// Each one answers a concrete question and ends with a call to create a group.
// Everything is static text (rendered at build time).

export type GuideSection = {
  heading: string;
  paragraphs?: string[];
  list?: string[];
};

export type Guide = {
  slug: string;
  /** <title> (≈ 60 characters, main search phrase first). */
  metaTitle: string;
  /** Meta description (≈ 150 characters). */
  description: string;
  /** Visible <h1>. */
  title: string;
  intro: string;
  sections: GuideSection[];
  updated: string;
};

export const GUIDES: Guide[] = [
  {
    slug: 'como-organizar-un-amigo-secreto',
    metaTitle: 'Cómo organizar un amigo secreto: pasos y reglas',
    description:
      'Guía para organizar un amigo secreto sin líos: cuándo hacer el sorteo, qué presupuesto poner, reglas claras y cómo evitar que alguien se toque a sí mismo.',
    title: 'Cómo organizar un amigo secreto paso a paso',
    intro:
      'Organizar un amigo secreto parece fácil hasta que alguien se saca a sí mismo, otro pierde el papelito o nadie sabe qué regalar. Estos son los pasos y las reglas que hacen que salga bien a la primera.',
    sections: [
      {
        heading: '1. Decide la fecha del intercambio y la fecha límite',
        paragraphs: [
          'Primero fija el día del intercambio. Después pon una fecha límite para apuntarse unos días antes: así el sorteo se hace con todos dentro y queda tiempo para comprar el regalo.',
          'Una buena regla es cerrar las inscripciones al menos una semana antes del intercambio.',
        ],
      },
      {
        heading: '2. Pon un presupuesto concreto',
        paragraphs: [
          'Es la regla más importante. Un rango cerrado, por ejemplo "entre 15 y 20", evita que uno regale algo simbólico y otro algo carísimo. Que todos lo sepan antes del sorteo.',
        ],
      },
      {
        heading: '3. Que cada persona deje una pista',
        paragraphs: [
          'El secreto de un buen amigo secreto es que cada uno diga algo de sí mismo: qué le gusta, qué no quiere recibir y su talla. Con eso, el regalo acierta casi siempre.',
        ],
        list: [
          'Una pista corta: "Me encantan las plantas y el café".',
          'Intereses: lectura, deporte, cocina, videojuegos…',
          'Qué evitar: "nada de chocolate", "ya tengo muchas tazas".',
          'Talla de ropa y de calzado, si quiere.',
        ],
      },
      {
        heading: '4. Haz un sorteo justo',
        paragraphs: [
          'Con papelitos siempre hay riesgo: alguien se saca a sí mismo y hay que repetir, o el organizador acaba sabiendo parejas. Un sorteo online lo resuelve: reparte al azar, asegura que nadie se toque a sí mismo y solo cada persona ve a quién le toca.',
        ],
      },
      {
        heading: '5. Reglas para que nadie se quede sin regalo',
        list: [
          'El regalo se lleva el día acordado, envuelto y sin el nombre de quien regala.',
          'Nadie cuenta a quién le tocó hasta el intercambio.',
          'Si alguien no puede ir, deja el regalo a otra persona o lo envía.',
          'Si alguien se va del grupo después del sorteo, se repite el sorteo para todos.',
        ],
      },
      {
        heading: '6. El día del intercambio',
        paragraphs: [
          'Un clásico: cada persona da pistas sobre su amigo secreto ("es alguien que siempre llega tarde…") y el resto intenta adivinar antes de entregar el regalo. Rompe el hielo y alarga la diversión.',
        ],
      },
    ],
    updated: '2026-12-01',
  },
  {
    slug: 'ideas-de-regalos-para-amigo-secreto',
    metaTitle: 'Ideas de regalos para amigo secreto según presupuesto',
    description:
      'Ideas de regalos para amigo secreto que sí aciertan: por presupuesto bajo, medio y alto, y según los gustos de la persona (café, lectura, deporte, cocina y más).',
    title: 'Ideas de regalos para amigo secreto que sí aciertan',
    intro:
      'El mejor regalo de amigo secreto no es el más caro, es el que demuestra que pensaste en la persona. Aquí tienes ideas por presupuesto y por gustos, para que no acabes comprando otra taza.',
    sections: [
      {
        heading: 'Antes de comprar: mira su pista',
        paragraphs: [
          'Si la persona dejó una pista, intereses o algo que prefiere evitar, empieza por ahí. Un regalo sencillo pero ligado a lo que le gusta vale más que uno caro y genérico.',
        ],
      },
      {
        heading: 'Presupuesto bajo (unos 10)',
        list: [
          'Una planta pequeña o suculenta con una maceta bonita.',
          'Un café o té de especialidad en paquete pequeño.',
          'Un libro de bolsillo de su género favorito.',
          'Calcetines divertidos o un gorro de invierno.',
          'Dulces artesanales o una caja de galletas caseras.',
        ],
      },
      {
        heading: 'Presupuesto medio (unos 20)',
        list: [
          'Un juego de cartas o de mesa rápido para jugar en grupo.',
          'Una taza térmica o una botella reutilizable.',
          'Un kit de cocina: especias, una salsa especial o un delantal.',
          'Auriculares sencillos o un soporte para el móvil.',
          'Un cuaderno de calidad con un buen bolígrafo.',
        ],
      },
      {
        heading: 'Presupuesto alto (unos 30 o más)',
        list: [
          'Una experiencia: entradas de cine, una clase o un taller.',
          'Un libro ilustrado o una edición especial.',
          'Una manta o una sudadera cómoda (si sabes su talla).',
          'Un juego de mesa completo para reuniones.',
          'Un accesorio deportivo según su deporte.',
        ],
      },
      {
        heading: 'Según sus gustos',
        list: [
          'Café: café en grano de una tostadora local o una prensa francesa pequeña.',
          'Lectura: una novela recomendada con un marcapáginas.',
          'Plantas: herramientas de jardinería pequeñas o semillas aromáticas.',
          'Videojuegos: una tarjeta regalo o una funda para el mando.',
          'Música: un vinilo o una lista de canciones con una tarjeta escrita.',
          'Mascotas: un juguete o unas chuches para su mascota.',
        ],
      },
      {
        heading: 'Lo que mejor evitar',
        list: [
          'Perfumes y cosméticos, salvo que sepas exactamente cuál usa.',
          'Ropa sin conocer la talla.',
          'Regalos de broma que puedan ofender.',
          'Cualquier cosa que la persona haya puesto en "mejor evita".',
        ],
      },
    ],
    updated: '2026-12-01',
  },
  {
    slug: 'amigo-secreto-virtual',
    metaTitle: 'Amigo secreto virtual: cómo hacerlo a distancia',
    description:
      'Cómo hacer un amigo secreto virtual o a distancia: sorteo online, envío de regalos, intercambio por videollamada e ideas para la oficina y equipos en remoto.',
    title: 'Amigo secreto virtual: cómo hacerlo a distancia',
    intro:
      'Familia en otro país, amigos repartidos o un equipo que trabaja en remoto: el amigo secreto también funciona a distancia. Solo hay que cambiar el sorteo de papelitos por uno online y organizar bien los envíos.',
    sections: [
      {
        heading: 'El sorteo online',
        paragraphs: [
          'Crea un grupo, comparte el enlace por WhatsApp o por el chat del equipo y que cada persona se una desde su móvil. Cuando estén todos, el organizador hace el sorteo y cada uno descubre a su amigo secreto en privado.',
        ],
      },
      {
        heading: 'Cómo enviar los regalos',
        list: [
          'Pon una fecha de envío con margen: los paquetes tardan, sobre todo en diciembre.',
          'Que cada persona deje su dirección de envío al organizador o directamente a quien le regala, en privado.',
          'Valen los regalos digitales: tarjetas regalo, suscripciones, libros electrónicos o clases online.',
          'Pide que el paquete llegue envuelto o con la indicación "no abrir hasta el día X".',
        ],
      },
      {
        heading: 'El intercambio por videollamada',
        paragraphs: [
          'Quedad a una hora en videollamada y abrid los regalos por turnos. Antes de abrir, cada persona intenta adivinar quién fue su amigo secreto a partir del regalo. Es la parte más divertida y funciona igual de bien que en persona.',
        ],
      },
      {
        heading: 'Amigo secreto en la oficina o en equipos remotos',
        list: [
          'Pon un presupuesto bajo y cerrado para que nadie se sienta obligado.',
          'Que participar sea voluntario.',
          'Evita regalos demasiado personales: mejor algo útil para el escritorio, un snack o un libro.',
          'Aprovecha la pista de cada carta para conocer un poco mejor a los compañeros.',
        ],
      },
    ],
    updated: '2026-12-01',
  },
  {
    slug: 'amigo-invisible-online',
    metaTitle: 'Amigo invisible online gratis: sorteo en un minuto',
    description:
      'Haz el sorteo del amigo invisible online y gratis: crea el grupo, invita por enlace y cada uno descubre a quién regalar, sin trampas y sin papelitos.',
    title: 'Amigo invisible online: el sorteo en un minuto',
    intro:
      'Amigo invisible en España, amigo secreto en Latinoamérica, intercambio de regalos en México o Secret Santa en inglés: es el mismo juego. Cada persona regala a otra sin que sepa quién es, y la gracia está en el misterio.',
    sections: [
      {
        heading: 'Cómo hacer el sorteo del amigo invisible online',
        list: [
          'Crea el grupo con la fecha del intercambio y el presupuesto.',
          'Comparte el enlace o el código de invitación por WhatsApp.',
          'Cada persona se une con su cuenta de Google y escribe su carta con una pista.',
          'El organizador pulsa "Iniciar sorteo" y cada uno saca su carta para ver a quién le toca.',
        ],
      },
      {
        heading: 'Por qué mejor online que con papelitos',
        list: [
          'Nadie se toca a sí mismo: el sorteo lo garantiza.',
          'Nadie hace trampa: ni el organizador puede ver las parejas.',
          'No hace falta estar juntos para sortear.',
          'Cada uno ve las pistas de su amigo invisible cuando quiera.',
          'Si hace falta, el sorteo se puede repetir para todos.',
        ],
      },
      {
        heading: '¿Cuántas personas hacen falta?',
        paragraphs: [
          'Un mínimo de 3 para que el sorteo tenga sentido. A partir de 5 o 6 es mucho más divertido porque cuesta más adivinar quién te regaló. En un mismo grupo pueden participar hasta 50 personas.',
        ],
      },
    ],
    updated: '2026-12-01',
  },
];

export const findGuide = (slug: string) => GUIDES.find((guide) => guide.slug === slug);
