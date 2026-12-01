import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  alternates: { canonical: '/privacidad' },
  title: 'Privacidad',
  description: 'Qué datos guarda Amigo Secreto, quién los ve y cómo borrarlos.',
};

export default function PrivacyPage() {
  return (
    <>
      <h1>Privacidad</h1>
      <p>
        Amigo Secreto sirve para organizar intercambios de regalos. Guardamos lo mínimo para que
        funcione y nunca vendemos ni compartimos tus datos con fines publicitarios.
      </p>

      <h2>Qué datos guardamos</h2>
      <ul>
        <li>
          <strong>De tu cuenta de Google:</strong> tu nombre, tu correo y tu foto de perfil.
        </li>
        <li>
          <strong>Lo que escribes en tu carta:</strong> el nombre que usas en cada grupo, tu pista,
          tus intereses y los datos opcionales (qué evitar, tallas).
        </li>
        <li>
          <strong>Actividad de tus grupos:</strong> notificaciones (por ejemplo, que se hizo el
          sorteo) y el registro de quién entra o sale.
        </li>
      </ul>

      <h2>Quién ve qué</h2>
      <ul>
        <li>Los miembros de tu grupo solo ven el nombre de tu carta.</li>
        <li>
          Tu amigo secreto (quien te regala) ve tu pista, tus intereses y tus datos opcionales.
        </li>
        <li>
          Nadie, ni siquiera el organizador, puede ver a quién le tocó cada persona: solo tú ves tu
          propia carta.
        </li>
        <li>Tu correo no se muestra a nadie.</li>
      </ul>

      <h2>Dónde se guardan</h2>
      <p>
        Los datos están en Supabase (base de datos y acceso con Google) y la aplicación se sirve
        desde Vercel. Los emails se envían con Resend, solo si tienes activada la opción
        &quot;Recibir emails&quot; en <Link href="/account">tu cuenta</Link>.
      </p>

      <h2>Emails</h2>
      <p>
        Solo enviamos dos tipos: cuando se hace (o se repite) el sorteo y dos días antes del evento.
        Ningún email dice quién es tu amigo secreto. Puedes desactivarlos cuando quieras.
      </p>

      <h2>Borrar tus datos</h2>
      <p>
        Desde <Link href="/account">Mi cuenta → Eliminar mi cuenta</Link> se borra todo: tu perfil,
        tus cartas y tus notificaciones. Los grupos que organizas se eliminan y, en los grupos ya
        sorteados en los que participas, el sorteo se deshace para que nadie se quede sin amigo
        secreto.
      </p>

      <h2>Contacto</h2>
      <p>Para cualquier duda sobre tus datos, escribe al responsable de esta aplicación.</p>

      <p>
        <small>Última actualización: 30 de noviembre de 2026.</small>
      </p>
    </>
  );
}
