const STATUS = ["Dormido","Latente","Gestándose","En curso","Escalada","Resuelto"];
const REGION_STATUS = ["Estable","Inestable","Crisis","Colapsando","Caído"];
const MILITARY = ["Paz","Movilización","Guerra","Invasión","Ocupación"];
const RELATION_STATES = [
  "Desconocida","Neutral","Cordial","Amistosa","Aliada",
  "Tensa","Rival","Hostil","En guerra"
];
const POLITICAL_FIELDS = [
  ["government","Gobierno"],
  ["legitimacy","Legitimidad"],
  ["corruption","Corrupción"],
  ["religion","Influencia religiosa"],
  ["magic","Influencia mágica"]
];
const CITY_STATES = [
  "Próspera","Estable","Inquieta","Tensionada","En crisis",
  "Asediada","Ocupada","Devastada","Abandonada"
];
const NARRATIVE_SEEDS = [
  {
    premise:"Un fragmento de una estrella caída está alterando la tierra, la magia y las ambiciones de quienes viven a su alrededor.",
    regions:[
      {names:["La Marca de Ceniza","Los Páramos del Ascua"],cities:["Brasalba","Cenizal"],diagnoses:["Movilizada","Corrompida"],stability:["Inestable","Crisis"],military:["Movilización","Guerra"],cityStates:["Tensionada","En crisis"],populations:["18.000 habitantes","27.000 habitantes"],notes:"Los campos se agrietan mientras caravanas armadas convergen en {city0}."},
      {names:["El Valle de las Campanas","La Vega Resonante"],cities:["Claravela","Campaluz"],diagnoses:["Expectante","Vigilante"],stability:["Estable","Inestable"],military:["Paz","Movilización"],cityStates:["Estable","Inquieta"],populations:["12.000 habitantes","21.000 habitantes"],notes:"Cada noche las campanas de {city1} responden a un sonido que llega desde el cielo."},
      {names:["La Costa de Vidrio","Los Acantilados Esquirlados"],cities:["Puerto Espejo","Salcristal"],diagnoses:["Floreciente","Tensionada"],stability:["Estable","Inestable"],military:["Paz","Ocupación"],cityStates:["Próspera","Tensionada"],populations:["34.000 habitantes","16.000 habitantes"],notes:"La arena convertida en cristal ha enriquecido a {city2}, pero también atrae criaturas luminosas."},
      {names:["El Bosque del Eclipse","La Arboleda Umbría"],cities:["Lindesombra","Raíz Alta"],diagnoses:["Aislada","Necrótica"],stability:["Crisis","Colapsando"],military:["Invasión","Ocupación"],cityStates:["Asediada","Devastada"],populations:["7.000 habitantes","9.500 habitantes"],notes:"Los senderos alrededor de {city3} cambian cuando el fragmento estelar oscurece la luna."}
    ],
    events:[
      {names:["La caída de la segunda estrella","El fulgor bajo la tierra"],phase:"Presagios visibles",trigger:"Una columna de luz surge entre {region0} y {region1}.",notes:"El fragmento parece llamar a algo que permanece fuera del mundo.",milestones:["Los animales abandonan {region0}","Los pozos de {city1} comienzan a emitir luz","Una expedición desaparece cerca del cráter","Las facciones movilizan tropas hacia {region2}","La segunda estrella aparece en el firmamento"]},
      {names:["La fiebre del cristal","La guerra de las esquirlas"],phase:"Rivalidades abiertas",trigger:"Un cargamento procedente de {city2} transforma a quienes lo custodian.",notes:"El cristal concede poder a cambio de recuerdos y vínculos personales.",milestones:["Se descubre el primer yacimiento estable","Los mercaderes cierran las rutas de {region2}","Un gobernante exige el monopolio del cristal","Estalla una revuelta en {city2}","El yacimiento revela una cámara consciente"]},
      {names:["El despertar del bosque negro","Las raíces que recuerdan"],phase:"Expansión silenciosa",trigger:"Las raíces alcanzan las murallas de {city3} durante una sola noche.",notes:"El bosque conserva los recuerdos de quienes mueren bajo sus ramas.",milestones:["Desaparecen los primeros leñadores","Los caminos de {region3} cambian de lugar","Voces conocidas llaman desde los árboles","La guarnición abandona un distrito de {city3}","El corazón del bosque pronuncia el nombre del mundo"]}
    ]
  },
  {
    premise:"La muerte de una soberana sin heredero ha dejado un trono vacío y cuatro territorios que necesitan decidir entre la alianza y la guerra.",
    regions:[
      {names:["Las Tierras de la Corona","La Meseta Real"],cities:["Altacorte","Corona Vieja"],diagnoses:["Convulsa","Influyente"],stability:["Inestable","Crisis"],military:["Movilización","Ocupación"],cityStates:["Tensionada","Ocupada"],populations:["46.000 habitantes","61.000 habitantes"],notes:"En {city0}, cada casa noble presenta una versión distinta del testamento real."},
      {names:["La Frontera del Hierro","Las Marcas Septentrionales"],cities:["Bastión Frío","Puerta de Hierro"],diagnoses:["Fortificada","Rebelde"],stability:["Estable","Inestable"],military:["Movilización","Guerra"],cityStates:["Estable","Asediada"],populations:["22.000 habitantes","14.000 habitantes"],notes:"Los veteranos de {city1} se niegan a reconocer órdenes procedentes de la capital."},
      {names:["Los Viñedos del Sur","La Campiña Dorada"],cities:["Vendimia","Sol de Arán"],diagnoses:["Próspera","Expectante"],stability:["Estable","Inestable"],military:["Paz","Movilización"],cityStates:["Próspera","Inquieta"],populations:["31.000 habitantes","25.000 habitantes"],notes:"{city2} alimenta al reino y utiliza sus graneros como arma diplomática."},
      {names:["El Delta de las Siete Casas","Las Marismas Nobles"],cities:["Sietepuentes","Dorsalba"],diagnoses:["Tensionada","Corrompida"],stability:["Inestable","Crisis"],military:["Paz","Ocupación"],cityStates:["Inquieta","En crisis"],populations:["38.000 habitantes","29.000 habitantes"],notes:"Espías y contrabandistas convierten {city3} en el verdadero centro de la sucesión."}
    ],
    events:[
      {names:["La sucesión de la corona vacía","El testamento de la última reina"],phase:"Reclamaciones enfrentadas",trigger:"Aparece un segundo testamento sellado en {city0}.",notes:"Ningún aspirante puede imponerse sin controlar al menos dos regiones.",milestones:["Las casas nobles presentan a sus candidatos","El ejército de {region1} declara su neutralidad","Los graneros de {region2} cierran sus puertas","Un testigo del testamento desaparece en {city3}","Se convoca una coronación sin consenso"]},
      {names:["La rebelión de los estandartes grises","La marcha del norte"],phase:"Lealtades quebradas",trigger:"Los comandantes de {city1} arrestan al enviado de la capital.",notes:"La frontera exige autonomía a cambio de seguir defendiendo el reino.",milestones:["Las fortalezas retiran los símbolos reales","Una legión abandona su puesto","Los clanes fronterizos eligen portavoz","Las tropas avanzan hacia {region0}","El norte proclama un nuevo pacto"]},
      {names:["El hambre de los siete mercados","La guerra de los graneros"],phase:"Escasez provocada",trigger:"Arden tres almacenes en {city2} la misma noche.",notes:"Alguien intenta convertir una crisis de abastecimiento en una victoria política.",milestones:["Sube el precio del grano","Las rutas hacia {region3} quedan bloqueadas","Comienzan los saqueos en {city0}","Se descubre cereal oculto bajo un templo","La población exige que el trono sea ocupado"]}
    ]
  },
  {
    premise:"El mar interior está retrocediendo y deja al descubierto ruinas, rutas antiguas y una amenaza que llevaba siglos bajo el agua.",
    regions:[
      {names:["La Ribera Menguante","Las Orillas Blancas"],cities:["Puerto Seco","Salmuera"],diagnoses:["Tensionada","Movilizada"],stability:["Inestable","Crisis"],military:["Paz","Movilización"],cityStates:["Inquieta","En crisis"],populations:["28.000 habitantes","19.000 habitantes"],notes:"Los muelles de {city0} quedan cada semana más lejos del agua."},
      {names:["Las Islas Unidas","El Archipiélago Varado"],cities:["Nácar","Tres Faros"],diagnoses:["Aislada","Rebelde"],stability:["Estable","Inestable"],military:["Paz","Guerra"],cityStates:["Estable","Tensionada"],populations:["13.000 habitantes","17.000 habitantes"],notes:"Antiguas islas forman ahora una península disputada alrededor de {city1}."},
      {names:["La Cuenca de Sal","El Fondo Expuesto"],cities:["Costra","Pozo Azul"],diagnoses:["Floreciente","Corrompida"],stability:["Inestable","Crisis"],military:["Ocupación","Invasión"],cityStates:["Próspera","Ocupada"],populations:["24.000 habitantes","11.000 habitantes"],notes:"{city2} prospera excavando ruinas que nunca debieron recibir luz."},
      {names:["Los Montes de la Lluvia","La Sierra de las Nubes"],cities:["Aguaclara","Cumbre Gris"],diagnoses:["Vigilante","Fortificada"],stability:["Estable","Inestable"],military:["Movilización","Paz"],cityStates:["Estable","Asediada"],populations:["15.000 habitantes","20.000 habitantes"],notes:"Los embalses de {city3} controlan el agua que todavía alcanza al resto del territorio."}
    ],
    events:[
      {names:["El retroceso del mar","La última marea"],phase:"Descenso acelerado",trigger:"El agua retrocede diez kilómetros frente a {city0}.",notes:"La causa parece relacionada con una estructura descubierta en el centro de la cuenca.",milestones:["Los barcos quedan varados","Aparece una calzada hacia {region1}","Se abren las primeras ruinas en {region2}","Los pozos de {city3} pierden caudal","Una marea negra comienza a avanzar tierra adentro"]},
      {names:["La carrera por las ciudades hundidas","Los tesoros de la cuenca"],phase:"Expediciones rivales",trigger:"Una tablilla hallada en {city2} promete una fuente inagotable.",notes:"Cada hallazgo altera el equilibrio entre las regiones costeras.",milestones:["Se cartografía la primera ciudad sumergida","Desaparece una expedición de {region0}","Mercenarios ocupan el acceso principal","Un artefacto provoca lluvia sobre {region3}","Las ruinas despiertan a sus antiguos guardianes"]},
      {names:["La guerra del agua","El pacto de las cisternas"],phase:"Negociaciones rotas",trigger:"{city3} cierra los canales que abastecen a {region0}.",notes:"El agua dulce se convierte en moneda, frontera y arma.",milestones:["Se imponen cuotas de agua","Los refugiados llegan a {city1}","Un canal es saboteado durante la noche","Las regiones movilizan sus ejércitos","Se descubre quién está drenando el mar"]}
    ]
  }
];
const CHARACTER_STATES = [
  "Activo","Ausente","Herido","Prisionero","Desaparecido",
  "Exiliado","Fallecido","Desconocido"
];
const DIAGNOSIS_OPTIONS = [
  {label:"Próspera",tone:"positive"},
  {label:"Floreciente",tone:"positive"},
  {label:"Estable",tone:"positive"},
  {label:"Recuperándose",tone:"positive"},
  {label:"Vigilante",tone:"alert"},
  {label:"Expectante",tone:"alert"},
  {label:"Tensionada",tone:"alert"},
  {label:"Movilizada",tone:"war"},
  {label:"Fortificada",tone:"war"},
  {label:"Asediada",tone:"war"},
  {label:"Convulsa",tone:"danger"},
  {label:"Devastada",tone:"danger"},
  {label:"Colapsada",tone:"danger"},
  {label:"Ocupada",tone:"danger"},
  {label:"Aislada",tone:"alert"},
  {label:"Rebelde",tone:"danger"},
  {label:"Necrótica",tone:"dark"},
  {label:"Profanada",tone:"dark"},
  {label:"Corrompida",tone:"dark"},
  {label:"Santificada",tone:"special"},
  {label:"Bajo la mirada de Las Gemelas",tone:"special"},
  {label:"Influyente",tone:"positive"}
];
const CITY_RATING_FIELDS = [
  ["security","Seguridad"],
  ["economy","Economía"],
  ["corruption","Corrupción"],
  ["legitimacy","Legitimidad"]
];
