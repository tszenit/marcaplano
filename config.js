/*
 * Configuración del sitio. Al vender la web, cambia estos datos por los del arquitecto.
 * (Los textos de index.html, privacidad.html y terminos.html se cambian buscando "MarcaPlano",
 *  "José Antonio Schulz Montero" y "56974345004": ver README.md.)
 */
window.APP_CONFIG = {
  name: 'MarcaPlano',                                // Nombre del estudio (panel, portal, láminas)
  tagline: 'Planos y anteproyectos de casas',
  company: 'MarcaPlano',                             // Aparece en el cajetín de las láminas
  owner: 'José Antonio Schulz Montero',              // Responsable del sitio
  whatsapp: '56974345004',                           // WhatsApp del arquitecto, sin + ni espacios
  accent: '#0f5257',                                 // Color de acento del panel y el portal
  storagePrefix: 'marcaplano',                       // Prefijo de los datos guardados en el navegador
  siteUrl: '',                                       // Vacío = se detecta solo. Con dominio: 'https://tudominio.cl/'
  defaultLot: { w: 30, d: 50 },
  locale: 'es-CL',
  github: { owner: 'tszenit', repo: 'marcaplano', branch: 'main', folder: 'proyectos' },  // para publicar con un clic
  // Contraseña del panel: solo su huella (PBKDF2). Se cambia desde el panel → botón del candado.
  panel: { salt: '4a575f98ed3fd2684c38ffbeacce83ef', hash: 'd6a9ab7913628e2c3029c13a6cec42b5e35c1c7e68b1745933055b0f0f421a40' }
};
