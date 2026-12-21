const CHARACTER_JSON_DESCRIPTOR={
  module:'character-sheet',
  system:'dnd-5e-2024',
  entity:'character',
  schemaVersion:1
};

const ABILITIES={str:['Fuerza',['Atletismo']],dex:['Destreza',['Acrobacias','Juego de manos','Sigilo']],con:['Constitución',[]],int:['Inteligencia',['Conocimiento arcano','Historia','Investigación','Naturaleza','Religión']],wis:['Sabiduría',['Medicina','Percepción','Perspicacia','Supervivencia','Trato con animales']],cha:['Carisma',['Engaño','Interpretación','Intimidación','Persuasión']]};
const CONDITIONS=['Agarrado','Asustado','Aturdido','Cegado','Derribado','Envenenado','Ensordecido','Hechizado','Incapacitado','Inconsciente','Invisible','Paralizado','Petrificado','Restringido'];
const WEAPON_CATEGORIES=['Simples','Marciales'];
const WEAPONS_2024={
  'Simples cuerpo a cuerpo':['Garrote','Daga','Gran garrote','Hacha de mano','Jabalina','Martillo ligero','Maza','Bastón','Hoz','Lanza'],
  'Simples a distancia':['Dardo','Ballesta ligera','Arco corto','Honda'],
  'Marciales cuerpo a cuerpo':['Hacha de batalla','Mangual','Guja','Hacha a dos manos','Espadón','Alabarda','Lanza de caballería','Espada larga','Maza a dos manos','Lucero del alba','Pica','Estoque','Cimitarra','Espada corta','Tridente','Martillo de guerra','Pico de guerra','Látigo'],
  'Marciales a distancia':['Cerbatana','Ballesta de mano','Ballesta pesada','Arco largo','Mosquete','Pistola']
};
const WEAPON_DATA_2024={
'Garrote':{category:'Simples',kind:'melee',damage:'1d4',type:'contundente',properties:['Ligera'],mastery:'Ralentizar',range:'1,5 m'},
'Daga':{category:'Simples',kind:'melee',damage:'1d4',type:'perforante',properties:['Sutil','Ligera','Arrojadiza (6/18 m)'],mastery:'Mellar',range:'1,5 m / 6/18 m',finesse:true},
'Gran garrote':{category:'Simples',kind:'melee',damage:'1d8',type:'contundente',properties:['A dos manos'],mastery:'Empujar',range:'1,5 m'},
'Hacha de mano':{category:'Simples',kind:'melee',damage:'1d6',type:'cortante',properties:['Ligera','Arrojadiza (6/18 m)'],mastery:'Molestar',range:'1,5 m / 6/18 m'},
'Jabalina':{category:'Simples',kind:'melee',damage:'1d6',type:'perforante',properties:['Arrojadiza (9/36 m)'],mastery:'Ralentizar',range:'1,5 m / 9/36 m'},
'Martillo ligero':{category:'Simples',kind:'melee',damage:'1d4',type:'contundente',properties:['Ligera','Arrojadiza (6/18 m)'],mastery:'Mellar',range:'1,5 m / 6/18 m'},
'Maza':{category:'Simples',kind:'melee',damage:'1d6',type:'contundente',properties:[],mastery:'Debilitar',range:'1,5 m'},
'Bastón':{category:'Simples',kind:'melee',damage:'1d6',versatile:'1d8',type:'contundente',properties:['Versátil (1d8)'],mastery:'Derribar',range:'1,5 m'},
'Hoz':{category:'Simples',kind:'melee',damage:'1d4',type:'cortante',properties:['Ligera'],mastery:'Mellar',range:'1,5 m'},
'Lanza':{category:'Simples',kind:'melee',damage:'1d6',versatile:'1d8',type:'perforante',properties:['Arrojadiza (6/18 m)','Versátil (1d8)'],mastery:'Debilitar',range:'1,5 m / 6/18 m'},
'Dardo':{category:'Simples',kind:'ranged',damage:'1d4',type:'perforante',properties:['Sutil','Arrojadiza (6/18 m)'],mastery:'Molestar',range:'6/18 m',finesse:true},
'Ballesta ligera':{category:'Simples',kind:'ranged',damage:'1d8',type:'perforante',properties:['Munición (24/96 m)','Recarga','A dos manos'],mastery:'Ralentizar',range:'24/96 m'},
'Arco corto':{category:'Simples',kind:'ranged',damage:'1d6',type:'perforante',properties:['Munición (24/96 m)','A dos manos'],mastery:'Molestar',range:'24/96 m'},
'Honda':{category:'Simples',kind:'ranged',damage:'1d4',type:'contundente',properties:['Munición (9/36 m)'],mastery:'Ralentizar',range:'9/36 m'},
'Hacha de batalla':{category:'Marciales',kind:'melee',damage:'1d8',versatile:'1d10',type:'cortante',properties:['Versátil (1d10)'],mastery:'Derribar',range:'1,5 m'},
'Mangual':{category:'Marciales',kind:'melee',damage:'1d8',type:'contundente',properties:[],mastery:'Debilitar',range:'1,5 m'},
'Guja':{category:'Marciales',kind:'melee',damage:'1d10',type:'cortante',properties:['Pesada','Alcance','A dos manos'],mastery:'Rozar',range:'3 m'},
'Hacha a dos manos':{category:'Marciales',kind:'melee',damage:'1d12',type:'cortante',properties:['Pesada','A dos manos'],mastery:'Hender',range:'1,5 m'},
'Espadón':{category:'Marciales',kind:'melee',damage:'2d6',type:'cortante',properties:['Pesada','A dos manos'],mastery:'Rozar',range:'1,5 m'},
'Alabarda':{category:'Marciales',kind:'melee',damage:'1d10',type:'cortante',properties:['Pesada','Alcance','A dos manos'],mastery:'Hender',range:'3 m'},
'Lanza de caballería':{category:'Marciales',kind:'melee',damage:'1d10',type:'perforante',properties:['Pesada','Alcance','A dos manos salvo si vas montado'],mastery:'Derribar',range:'3 m'},
'Espada larga':{category:'Marciales',kind:'melee',damage:'1d8',versatile:'1d10',type:'cortante',properties:['Versátil (1d10)'],mastery:'Debilitar',range:'1,5 m'},
'Maza a dos manos':{category:'Marciales',kind:'melee',damage:'2d6',type:'contundente',properties:['Pesada','A dos manos'],mastery:'Derribar',range:'1,5 m'},
'Lucero del alba':{category:'Marciales',kind:'melee',damage:'1d8',type:'perforante',properties:[],mastery:'Debilitar',range:'1,5 m'},
'Pica':{category:'Marciales',kind:'melee',damage:'1d10',type:'perforante',properties:['Pesada','Alcance','A dos manos'],mastery:'Empujar',range:'3 m'},
'Estoque':{category:'Marciales',kind:'melee',damage:'1d8',type:'perforante',properties:['Sutil'],mastery:'Molestar',range:'1,5 m',finesse:true},
'Cimitarra':{category:'Marciales',kind:'melee',damage:'1d6',type:'cortante',properties:['Sutil','Ligera'],mastery:'Mellar',range:'1,5 m',finesse:true},
'Espada corta':{category:'Marciales',kind:'melee',damage:'1d6',type:'perforante',properties:['Sutil','Ligera'],mastery:'Molestar',range:'1,5 m',finesse:true},
'Tridente':{category:'Marciales',kind:'melee',damage:'1d8',versatile:'1d10',type:'perforante',properties:['Arrojadiza (6/18 m)','Versátil (1d10)'],mastery:'Derribar',range:'1,5 m / 6/18 m'},
'Martillo de guerra':{category:'Marciales',kind:'melee',damage:'1d8',versatile:'1d10',type:'contundente',properties:['Versátil (1d10)'],mastery:'Empujar',range:'1,5 m'},
'Pico de guerra':{category:'Marciales',kind:'melee',damage:'1d8',versatile:'1d10',type:'perforante',properties:['Versátil (1d10)'],mastery:'Debilitar',range:'1,5 m'},
'Látigo':{category:'Marciales',kind:'melee',damage:'1d4',type:'cortante',properties:['Sutil','Alcance'],mastery:'Ralentizar',range:'3 m',finesse:true},
'Cerbatana':{category:'Marciales',kind:'ranged',damage:'1',type:'perforante',properties:['Munición (7,5/30 m)','Recarga'],mastery:'Molestar',range:'7,5/30 m'},
'Ballesta de mano':{category:'Marciales',kind:'ranged',damage:'1d6',type:'perforante',properties:['Munición (9/36 m)','Ligera','Recarga'],mastery:'Molestar',range:'9/36 m'},
'Ballesta pesada':{category:'Marciales',kind:'ranged',damage:'1d10',type:'perforante',properties:['Munición (30/120 m)','Pesada','Recarga','A dos manos'],mastery:'Empujar',range:'30/120 m'},
'Arco largo':{category:'Marciales',kind:'ranged',damage:'1d8',type:'perforante',properties:['Munición (45/180 m)','Pesada','A dos manos'],mastery:'Ralentizar',range:'45/180 m'},
'Mosquete':{category:'Marciales',kind:'ranged',damage:'1d12',type:'perforante',properties:['Munición (12/36 m)','Recarga','A dos manos'],mastery:'Ralentizar',range:'12/36 m'},
'Pistola':{category:'Marciales',kind:'ranged',damage:'1d10',type:'perforante',properties:['Munición (9/27 m)','Recarga'],mastery:'Molestar',range:'9/27 m'}
};
const TOOLS_2024={
  'Herramientas':['Suministros de alquimista','Suministros de cervecero','Suministros de calígrafo','Herramientas de carpintero','Herramientas de cartógrafo','Herramientas de zapatero','Utensilios de cocinero','Herramientas de soplador de vidrio','Herramientas de joyero','Herramientas de curtidor','Herramientas de albañil','Suministros de pintor','Herramientas de alfarero','Herramientas de herrero','Herramientas de hojalatero','Herramientas de tejedor','Herramientas de tallador de madera','Herramientas de ladrón','Herramientas de navegante'],
  'Kits':['Kit de disfraz','Kit de falsificación','Kit de herboristería','Kit de envenenador'],
  'Juegos':['Dados','Ajedrez de dragones','Naipes','Tres Dragones'],
  'Instrumentos':['Gaita','Tambor','Dulcémele','Flauta','Cuerno','Laúd','Lira','Flauta de pan','Chirimía','Viola']
};
const LANGUAGES_2024={
  'Idiomas estándar':['Común','Lengua de signos común','Dracónico','Enano','Élfico','Gigante','Gnómico','Goblin','Mediano','Orco'],
  'Idiomas raros':['Abisal','Celestial','Habla profunda','Druídico','Infernal','Primordial','Silvano','Jerga de ladrones','Infracomún']
};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
const attr=esc;
