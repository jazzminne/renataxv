// ============================================================
//  XV AÑOS DE RENATA · El jardín de Renata
//  Todo lo personalizable está aquí: textos, fecha, lugar,
//  programa, fotos e invitados. El diseño no se toca.
// ============================================================
window.EVENTO = {
  id: "xv-renata",                      // igual que el nombre de la carpeta
  nombre: "Renata",
  novios: ["Renata"],                   // lo usa el panel

  // Fecha con zona horaria (Puebla: -06:00)
  inicio: "2027-06-05T18:00:00-06:00",
  fin: "2027-06-06T01:00:00-06:00",
  fechaTexto: "Sábado 5 de junio de 2027",
  horaTexto: "6:00 PM",
  confirmarAntesDe: "10 de mayo",

  portadaPre: "Te invito a celebrar",
  portadaTitulo: "Mis XV años",
  carta: {
    titulo: "Con mucha ilusión",
    texto: "Hay días que se sueñan desde niña, y el mío por fin llegó. Quiero celebrar mis quince años con las personas que me han visto crecer, y ese día no estaría completo sin ti.",
  },
  // Para quitar la sección, deja la lista vacía
  familia: [
    { titulo: "Mis papás", nombres: "Laura Mendoza y Ricardo Salas" },
    { titulo: "Mis padrinos", nombres: "Patricia Salas y Jorge Luna" },
  ],


  // Lugar de ejemplo
  lugar: {
    nombre: "Jardín Las Violetas",
    direccion: "Av. de los Fresnos 210, San Pedro Cholula, Puebla",
    mapa: "San Pedro Cholula, Puebla",
  },

  programa: [
    { hora: "6:00 PM", titulo: "Misa de acción de gracias", texto: "En la capilla del jardín" },
    { hora: "7:30 PM", titulo: "Recepción", texto: "Bienvenida en la terraza" },
    { hora: "8:30 PM", titulo: "Vals", texto: "Con mi papá y mis chambelanes" },
    { hora: "9:00 PM", titulo: "Cena y baile", texto: "¡Trae zapatos cómodos!" },
  ],

  vestimenta: {
    tipo: "Formal",
    texto: "Ven con tus mejores galas. Solo te pido un favor: el lila déjamelo a mí, porque es el color de mi vestido.",
    colores: ["#e79ab0", "#f3e2b8", "#efb69e", "#8a9a68", "#7a1f40"],
  },

  // Mesa de regalos. Para quitar la sección, borra este bloque.
  regalos: {
    texto: "Que me acompañes es mi mejor regalo. Si además quieres tener un detalle conmigo, aquí te dejo algunas ideas.",
    mesas: [
      // Número de ejemplo: cámbialo por el número de evento real de Liverpool
      { tienda: "Liverpool", numero: "51234567", url: "https://mesaderegalos.liverpool.com.mx/milistaderegalo/51234567" },
    ],
    sobres: "En la recepción habrá un cofre para tu sobre.",
  },

  // Pregunta extra en la confirmación
  menu: ["Pollo en salsa de nuez", "Pasta vegetariana", "Menú infantil"],

  despedida: "Gracias por ser parte de mi historia. ¡Te espero para bailar toda la noche!",

  // Fotos (Unsplash o archivos propios)
  fotos: {
    portada: "photo-1721069103952-27b2b388f2a3",
    galeria: [
      "photo-1721069104514-41c7726fafc9",
      "photo-1721069104032-040e2a1e14d8",
      "photo-1721069119518-19dd1e570256",
    ],
  },

  // Sin link personal, ¿cuántos acompañantes puede poner alguien?
  maxAcompanantesGeneral: 3,
  rsvpEndpoint: "",   // vacío = demo (se guarda solo en el navegador)

  // ----------------------------------------------------------
  //  INVITADOS · su link: .../xv-renata/?i=CODIGO
  // ----------------------------------------------------------
  // A quién saluda el link sin código (vacío = "Para: ti")
  invitadoInicial: "l5r9",
  invitados: [
    { codigo: "l5r9", nombre: "Familia López Reyes", lugares: 4, telefono: "" },
    { codigo: "f8p3", nombre: "Familia Pérez",  lugares: 4, telefono: "" },
    { codigo: "t2r6", nombre: "Tía Rosa",       lugares: 1, telefono: "" },
    { codigo: "k9m4", nombre: "Carlos y Ana",   lugares: 2, telefono: "" },
    { codigo: "s3v7", nombre: "Sofía Ramírez",  lugares: 2, telefono: "" },
  ],
};
