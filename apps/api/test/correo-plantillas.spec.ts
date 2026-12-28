import { describe, expect, it } from 'vitest';

import { correoRecuperacion, correoVerificacion } from '../src/correo/plantillas';

describe('Plantillas de correo (T387, RF-257, D-81, DESIGN.md §9.9 y §11.6)', () => {
  const urlVerificacion = 'https://puntoclaro.es/verificar#secreto-abc123';
  const urlRecuperacion = 'https://puntoclaro.es/recuperar#secreto-xyz789';

  describe('correoVerificacion', () => {
    it('incluye los textos exactos de DESIGN.md §11.6 en asunto, HTML y texto plano', () => {
      const correo = correoVerificacion('Lucía', urlVerificacion);

      expect(correo.asunto).toBe('Confirma tu correo para entrar en Punto Claro');

      expect(correo.html).toContain('Punto Claro');
      expect(correo.html).toContain('Hola, Lucía:');
      expect(correo.html).toContain('Para terminar de crear tu cuenta, confirma que este correo es tuyo.');
      expect(correo.html).toContain('Confirmar mi correo');
      expect(correo.html).toContain(
        '<td align="center" style="border-radius:9999px;background-color:#0E3F4A;color:#FCFDFD;">',
      );
      expect(correo.html).toContain(
        '<span style="color:#FCFDFD;text-decoration:none;">Confirmar mi correo</span>',
      );
      expect(correo.html).toContain('Si el botón no funciona, copia este enlace en tu navegador:');
      expect(correo.html).toContain('El enlace vale durante 24 horas y solo se puede usar una vez.');
      expect(correo.html).toContain(
        'Si no has creado una cuenta en Punto Claro, ignora este correo: sin confirmar, la cuenta se borra sola en 7 días.',
      );
      expect(correo.html).toContain('Este correo se envía desde una dirección que no recibe respuestas.');
      expect(correo.html).toContain(`href="${urlVerificacion}"`);
      expect(correo.html).not.toMatch(/<img\b/i);

      const lineas = correo.texto.split('\n');
      expect(lineas).toContain('Hola, Lucía:');
      expect(lineas).toContain('Abre este enlace en tu navegador:');
      expect(lineas).toContain(urlVerificacion);
      expect(correo.texto).toContain('El enlace vale durante 24 horas y solo se puede usar una vez.');
      expect(correo.texto).toContain(
        'Si no has creado una cuenta en Punto Claro, ignora este correo: sin confirmar, la cuenta se borra sola en 7 días.',
      );
      expect(correo.texto).toContain('Este correo se envía desde una dirección que no recibe respuestas.');
    });

    it('escapa <, &, " y \' en el nombre dentro del HTML', () => {
      const correo = correoVerificacion('Ana <script>&"\'test', urlVerificacion);

      expect(correo.html).toContain('Hola, Ana &lt;script&gt;&amp;&quot;&#39;test:');
      expect(correo.html).not.toContain('<script>');
    });

    it('no recibe ni incluye ninguna contraseña en asunto, HTML ni texto plano', () => {
      const passwordEjemplo = 'MiClaveSecreta99!';
      expect(correoVerificacion.length).toBe(2);
      const correo = correoVerificacion('Lucía', urlVerificacion);

      expect(correo.asunto).not.toContain(passwordEjemplo);
      expect(correo.html).not.toContain(passwordEjemplo);
      expect(correo.texto).not.toContain(passwordEjemplo);
    });
  });

  describe('correoRecuperacion', () => {
    it('incluye los textos exactos de DESIGN.md §11.6 en asunto, HTML y texto plano', () => {
      const correo = correoRecuperacion('Carlos', urlRecuperacion);

      expect(correo.asunto).toBe('Pon una contraseña nueva en Punto Claro');

      expect(correo.html).toContain('Punto Claro');
      expect(correo.html).toContain('Hola, Carlos:');
      expect(correo.html).toContain('Has pedido poner una contraseña nueva en tu cuenta.');
      expect(correo.html).toContain('Poner una contraseña nueva');
      expect(correo.html).toContain(
        '<td align="center" style="border-radius:9999px;background-color:#0E3F4A;color:#FCFDFD;">',
      );
      expect(correo.html).toContain(
        '<span style="color:#FCFDFD;text-decoration:none;">Poner una contraseña nueva</span>',
      );
      expect(correo.html).toContain('Si el botón no funciona, copia este enlace en tu navegador:');
      expect(correo.html).toContain(
        'El enlace vale durante 1 hora y solo se puede usar una vez. Al guardar la contraseña nueva, se cerrará tu sesión en todos tus dispositivos.',
      );
      expect(correo.html).toContain('Si no lo has pedido tú, ignora este correo: tu contraseña no cambia.');
      expect(correo.html).toContain('Este correo se envía desde una dirección que no recibe respuestas.');
      expect(correo.html).toContain(`href="${urlRecuperacion}"`);
      expect(correo.html).not.toMatch(/<img\b/i);

      const lineas = correo.texto.split('\n');
      expect(lineas).toContain('Hola, Carlos:');
      expect(lineas).toContain('Abre este enlace en tu navegador:');
      expect(lineas).toContain(urlRecuperacion);
      expect(correo.texto).toContain(
        'El enlace vale durante 1 hora y solo se puede usar una vez. Al guardar la contraseña nueva, se cerrará tu sesión en todos tus dispositivos.',
      );
      expect(correo.texto).toContain('Si no lo has pedido tú, ignora este correo: tu contraseña no cambia.');
      expect(correo.texto).toContain('Este correo se envía desde una dirección que no recibe respuestas.');
    });

    it('escapa <, &, " y \' en el nombre dentro del HTML', () => {
      const correo = correoRecuperacion('<b>Pepe & "Lola" \'1\'</b>', urlRecuperacion);

      expect(correo.html).toContain(
        'Hola, &lt;b&gt;Pepe &amp; &quot;Lola&quot; &#39;1&#39;&lt;/b&gt;:',
      );
      expect(correo.html).not.toContain('<b>Pepe');
    });

    it('no recibe ni incluye ninguna contraseña en asunto, HTML ni texto plano', () => {
      const passwordEjemplo = 'MiClaveSecreta99!';
      expect(correoRecuperacion.length).toBe(2);
      const correo = correoRecuperacion('Carlos', urlRecuperacion);

      expect(correo.asunto).not.toContain(passwordEjemplo);
      expect(correo.html).not.toContain(passwordEjemplo);
      expect(correo.texto).not.toContain(passwordEjemplo);
    });
  });
});
