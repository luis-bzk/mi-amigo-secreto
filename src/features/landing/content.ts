// Landing copy in one place: the visible page and the structured data (JSON-LD) read from
// here, so Google always sees exactly what people see.

export const SITE_NAME = 'Amigo Secreto';

export const SEO = {
  title: 'Amigo Secreto online gratis: sorteo e intercambio de regalos',
  description:
    'Organiza el sorteo de tu amigo secreto en minutos y gratis. Crea un grupo, invita por WhatsApp con un enlace o un código, y cada uno descubre a quién regalar con pistas para acertar. Sin trampas: ni el organizador ve las parejas.',
  keywords: [
    'amigo secreto',
    'amigo secreto online',
    'sorteo amigo secreto',
    'amigo invisible',
    'intercambio de regalos',
    'sorteo de regalos navidad',
    'secret santa en español',
  ],
} as const;

export const HOW_IT_WORKS = [
  {
    title: 'Crea el grupo',
    text: 'Ponle nombre, fecha del intercambio, presupuesto y hasta cuándo se puede unir la gente.',
  },
  {
    title: 'Invita por WhatsApp',
    text: 'Comparte un enlace o un código de 8 letras. Cada persona entra con su cuenta de Google.',
  },
  {
    title: 'Cada uno escribe su carta',
    text: 'Su nombre, una pista y sus gustos: lo que le encanta, lo que mejor evitar y su talla.',
  },
  {
    title: 'Sortea y descubre',
    text: 'Se barajan las cartas y cada uno saca la suya para ver a quién le toca regalar.',
  },
] as const;

export const FEATURES = [
  {
    id: 'fair',
    title: 'Sin trampas',
    text: 'El sorteo lo hace el servidor. Nadie, ni siquiera el organizador, puede ver ni elegir las parejas.',
  },
  {
    id: 'hints',
    title: 'Pistas para acertar',
    text: 'Cada carta trae una pista, intereses y tallas. Adiós a los regalos que nadie quiere.',
  },
  {
    id: 'mobile',
    title: 'Hecho para el móvil',
    text: 'Funciona en el navegador, sin instalar nada. Desliza la carta para descubrir tu amigo secreto.',
  },
  {
    id: 'reminders',
    title: 'Avisos y recordatorios',
    text: 'Te avisamos cuando se hace el sorteo y dos días antes del intercambio.',
  },
  {
    id: 'groups',
    title: 'De 3 a 50 personas',
    text: 'Familia, amigos u oficina. El organizador decide el máximo y puede cerrar las inscripciones.',
  },
  {
    id: 'free',
    title: 'Gratis y privado',
    text: 'Sin anuncios ni pagos. Tus datos solo sirven para tu grupo y puedes borrarlos cuando quieras.',
  },
] as const;

export const FAQ = [
  {
    question: '¿Es gratis?',
    answer:
      'Sí. Crear grupos, invitar, sortear y descubrir a tu amigo secreto es gratis y sin anuncios.',
  },
  {
    question: '¿Cómo funciona el sorteo del amigo secreto?',
    answer:
      'Cuando el organizador pulsa "Iniciar sorteo", el servidor reparte las parejas al azar asegurando que nadie se toque a sí mismo. Después cada participante saca su carta y solo ve a quién le toca regalar.',
  },
  {
    question: '¿El organizador puede ver a quién le tocó cada uno?',
    answer:
      'No. Las parejas solo las conoce el sistema: cada persona ve únicamente la suya. El organizador solo ve quién ya sacó su carta.',
  },
  {
    question: '¿Hay que instalar una aplicación?',
    answer:
      'No. Funciona desde el navegador del móvil o del ordenador. Solo necesitas una cuenta de Google para entrar.',
  },
  {
    question: '¿Cuántas personas pueden participar?',
    answer: 'Entre 3 y 50 por grupo. El organizador elige el máximo al crear el grupo.',
  },
  {
    question: '¿Se puede repetir el sorteo?',
    answer:
      'Sí, el organizador puede repetirlo hasta 3 veces si hace falta. Todos vuelven a sacar su carta y las parejas anteriores dejan de valer.',
  },
  {
    question: '¿Amigo secreto y amigo invisible es lo mismo?',
    answer:
      'Sí. Según el país se llama amigo secreto, amigo invisible o Secret Santa: un intercambio de regalos en el que cada persona regala a otra sin que sepa quién es.',
  },
] as const;
