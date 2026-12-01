import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  alternates: { canonical: '/terminos' },
  title: 'Términos',
  description: 'Condiciones de uso de Amigo Secreto.',
};

export default function TermsPage() {
  return (
    <>
      <h1>Términos de uso</h1>
      <p>Al usar Amigo Secreto aceptas estas condiciones sencillas.</p>

      <h2>Uso personal</h2>
      <p>
        La app es para organizar intercambios de regalos entre personas que se conocen: familia,
        amigos, compañeros de trabajo. No está pensada para usos comerciales.
      </p>

      <h2>Buena conducta</h2>
      <ul>
        <li>Invita solo a personas que conoces y que quieren participar.</li>
        <li>No uses los nombres, pistas ni grupos para molestar, ofender o engañar a nadie.</li>
        <li>
          El organizador puede expulsar a quien no respete el grupo. Una persona expulsada no puede
          volver a unirse hasta que el organizador la desbloquee.
        </li>
      </ul>

      <h2>El sorteo</h2>
      <p>
        El sorteo es aleatorio y lo hace el servidor: nadie, ni siquiera el organizador, puede
        elegir ni ver las parejas. El organizador puede repetirlo un número limitado de veces.
      </p>

      <h2>Sin garantías</h2>
      <p>
        Amigo Secreto se ofrece tal cual, sin garantías de disponibilidad. Podemos cambiar o retirar
        funciones. No somos responsables de los regalos ni de lo que acuerden los participantes
        fuera de la app.
      </p>

      <h2>Tus datos</h2>
      <p>
        Cómo tratamos tus datos está en la página de <Link href="/privacidad">privacidad</Link>.
        Puedes eliminar tu cuenta en cualquier momento.
      </p>

      <p>
        <small>Última actualización: 30 de noviembre de 2026.</small>
      </p>
    </>
  );
}
