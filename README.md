# AgroScan independiente
React + Vite. Biblioteca pública y administración con Supabase Auth y RLS. El diagnóstico original utiliza reglas y análisis de color, no IA.

## Configuración
1. Crea un proyecto en https://supabase.com/dashboard.
2. En Authentication > Users crea tu usuario con correo y contraseña nueva; copia su UID. Deshabilita el registro público en Authentication.
3. Abre `supabase/setup.sql`, reemplaza el UUID de ceros por tu UID y ejecuta el SQL en SQL Editor. No ejecutes el archivo sin sustituirlo.
4. Copia `.env.example` a `.env.local` para desarrollo y completa URL, clave pública anon/publishable y UID. Nunca uses la clave service_role ni una contraseña en el frontend.
5. Ejecuta `npm ci` y `npm run dev`; para producción `npm run build`.
6. En GitHub sube el contenido de este directorio (no el ZIP ni .env.local). En Render Static Site configura Build Command `npm ci && npm run build`, Publish Directory `dist`, y las tres variables VITE_ del ejemplo en Environment. Activa Auto-Deploy si lo deseas. Node 22 recomendado.
7. Abre `/#/admin`, inicia sesión con tu correo y contraseña. Crea una ficha de prueba, comprueba que aparece en una ventana privada, edítala y ocúltala. Verifica que una cuenta diferente no pueda escribir. No publiques hasta completar las pruebas.

El catálogo original se conserva en JSON; los cambios se almacenan en dos tablas y se combinan con el catálogo base. Ocultar es reversible, no elimina físicamente. Las imágenes se configuran mediante URL como en el editor original; puedes usar una URL pública de Supabase Storage, pero no se incluye un cargador de archivos. Una imagen alojada en el proveedor anterior no estaba disponible en los archivos y se sustituyó por el estado sin imagen. Las demás fotos conservan sus URLs externas. El historial sigue siendo local al navegador. Si falla la lectura remota se muestra el catálogo base. No se incluyen credenciales ni configuración privada del proveedor anterior. El export solo contenía una colección de configuración, no modificaciones de fichas o síntomas.

No se ha validado la compilación ni la conexión real a Supabase en este entorno: faltan dependencias npm en caché y un proyecto Supabase configurado.
