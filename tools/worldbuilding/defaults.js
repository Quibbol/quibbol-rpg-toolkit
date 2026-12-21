const CALENDAR_MAX_MONTHS = 12;
const CALENDAR_MAX_DAYS = 31;
const CALENDAR_DEFAULT_MONTHS = 12;
const CALENDAR_DEFAULT_MONTH_DAYS = [31,28,31,30,31,30,31,31,30,31,30,31];
const CALENDAR_SEASONS = ["Invierno","Primavera","Verano","Otoño"];
const CALENDAR_WEEKDAYS = ["L","M","X","J","V","S","D"];

function clampCalendarValue(value,min,max,fallback){
  const number=Number(value);
  return Number.isInteger(number)
    ? Math.min(max,Math.max(min,number))
    : fallback;
}

function createCalendarMonth(index){
  return {
    name:`Mes ${index + 1}`,
    season:CALENDAR_SEASONS[Math.floor(index / 3) % CALENDAR_SEASONS.length],
    days:CALENDAR_DEFAULT_MONTH_DAYS[index] ?? 31
  };
}

function createDefaultCalendar(){
  return {
    monthCount:CALENDAR_DEFAULT_MONTHS,
    months:Array.from({length:CALENDAR_DEFAULT_MONTHS},(_,index)=>createCalendarMonth(index)),
    selectedDay:null
  };
}

const DEFAULT_STATE = {
  settings:{
    worldName:"Mundo",
    theme:"dark",
    language:"es",
    editingWorldName:false
  },
  events:[],
  regions:[],
  playerCharacters:[],
  importantNpcs:[],
  relations:{},
  calendar:createDefaultCalendar(),
  log:[]
};
