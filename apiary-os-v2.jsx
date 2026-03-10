import { useState, useEffect, useRef, useCallback } from "react";

// ━━━ ICON SYSTEM ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const I = {
  Hive: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>,
  Queen: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z"/></svg>,
  Heart: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0016.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 002 8.5c0 2.3 1.5 4.05 3 5.5l7 7 7-7z"/></svg>,
  Sun: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>,
  Mic: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>,
  Users: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
  Plus: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Check: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Alert: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
  Right: ({s=16})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>,
  Left: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>,
  Drop: ({s=18})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z"/></svg>,
  Cal: ({s=18})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  Flower: ({s=18})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 2a4 4 0 014 4c0 1.95-1.4 3.57-3.24 3.92"/><path d="M17.5 6.5a4 4 0 011.12 5.52c-1 1.68-2.9 2.37-4.62 1.98"/><path d="M19 13a4 4 0 01-2.88 4.84c-1.94.5-3.9-.4-4.72-2.04"/></svg>,
  Note: ({s=18})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  Cam: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>,
  Map: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  Trophy: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 9H4.5a2.5 2.5 0 010-5H6"/><path d="M18 9h1.5a2.5 2.5 0 000-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20 17 22"/><path d="M18 2H6v7a6 6 0 0012 0V2z"/></svg>,
  Tag: ({s=18})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>,
  Jar: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="6" y="7" width="12" height="14" rx="2"/><path d="M8 7V5a1 1 0 011-1h6a1 1 0 011 1v2"/><path d="M6 12h12"/></svg>,
  Zap: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  Thermometer: ({s=18})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 14.76V3.5a2.5 2.5 0 00-5 0v11.26a4.5 4.5 0 105 0z"/></svg>,
  Scale: ({s=18})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15h18"/><path d="M8 15v6"/><path d="M16 15v6"/></svg>,
  Book: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>,
  Moon: ({s=18})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>,
  SunIcon: ({s=18})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg>,
  Flame: ({s=18})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 2.5z"/></svg>,
  Share: ({s=18})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>,
  Bell: ({s=18})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>,
  QR: ({s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="2" width="8" height="8" rx="1"/><rect x="14" y="2" width="8" height="8" rx="1"/><rect x="2" y="14" width="8" height="8" rx="1"/><rect x="14" y="14" width="4" height="4" rx="0.5"/><line x1="22" y1="14" x2="22" y2="22"/><line x1="14" y1="22" x2="22" y2="22"/></svg>,
  Bee: ({s=24})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><ellipse cx="12" cy="14" rx="6" ry="7"/><line x1="6" y1="11" x2="18" y2="11"/><line x1="6" y1="14.5" x2="18" y2="14.5"/><line x1="6.5" y1="17.5" x2="17.5" y2="17.5"/><path d="M9 7c-2-3-5-2-5-2"/><path d="M15 7c2-3 5-2 5-2"/><circle cx="10" cy="9" r="0.8" fill="currentColor"/><circle cx="14" cy="9" r="0.8" fill="currentColor"/></svg>,
  Leaf: ({s=18})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M11 20A7 7 0 019.8 6.9C15.5 4.9 17 3.5 19 2c1 2 2 4.5 2 8 0 5.5-3.8 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>,
};

// ━━━ DATA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const HIVES_INIT = [
  { id:"h1", name:"Linde", num:1, loc:"Dachterrasse Altona", color:"#F59E0B",
    qYear:2023, qColor:"rot", qName:"Maja I", frames:10, supers:2, strength:"stark",
    lastInsp:"2026-03-01", qr:"APIARY-H1-2024",
    notes:[{id:"n1",date:"2026-03-01",text:"Guter Futterstand, Volk aktiv bei 12°C. Brutnest auf 5 Waben.",type:"inspection"},{id:"n2",date:"2026-02-15",text:"Oxalsäure-Behandlung durchgeführt",type:"treatment"}],
    treatments:[{id:"t1",date:"2026-02-15",type:"Oxalsäure",method:"Träufeln",dose:"3.5ml/Wabengasse",notes:"Brutfrei, 2°C",status:"done"},{id:"t2",date:"2026-07-15",type:"Ameisensäure",method:"Langzeit",dose:"200ml 60%",notes:"Nach Honigernte",status:"planned"}],
    queenHist:[{year:2023,name:"Maja I",color:"rot",origin:"Eigennachzucht",notes:"Sanftmütig, gute Legeleistung"},{year:2021,name:"Sumsi",color:"weiß",origin:"Imkerverein",notes:"Geschwärmt 2023"}],
    voice:[{id:"v1",date:"2026-03-01",dur:"0:42",label:"Durchsicht",text:"Volk sitzt auf 8 Waben, 3 Brutwaben, Futter reicht..."}],
    honey:[{year:2025,spring:18.5,summer:22.3,total:40.8}],
    photos:[{id:"p1",date:"2026-03-01",label:"Brutwabe Rahmen 4",analysis:{health:"gut",brood:"geschlossen, kompakt",issues:null,confidence:92}}],
    sensor:{weight:[38.2,38.5,38.8,39.1,38.9,39.3,39.7],temp:[18,19,21,20,22,21,23],humidity:[62,58,55,60,52,54,50]},
  },
  { id:"h2", name:"Kastanie", num:2, loc:"Hinterhof Schanze", color:"#8B5CF6",
    qYear:2024, qColor:"grün", qName:"Bella", frames:10, supers:1, strength:"mittel",
    lastInsp:"2026-02-28", qr:"APIARY-H2-2024",
    notes:[{id:"n3",date:"2026-02-28",text:"Schwaches Brutnest, Futterkontrolle nötig",type:"inspection"}],
    treatments:[{id:"t3",date:"2026-02-15",type:"Oxalsäure",method:"Träufeln",dose:"3.5ml/Wabengasse",status:"done"},{id:"t4",date:"2026-07-20",type:"Ameisensäure",method:"Langzeit",dose:"200ml 60%",status:"planned"}],
    queenHist:[{year:2024,name:"Bella",color:"grün",origin:"Imkerverein Hamm",notes:"Standbegattet"}],
    voice:[], honey:[{year:2025,spring:12.0,summer:15.7,total:27.7}],
    photos:[], sensor:{weight:[32.1,32.3,32.0,31.8,31.9,32.2,32.4],temp:[17,18,20,19,21,20,22],humidity:[65,62,58,63,56,58,54]},
  },
  { id:"h3", name:"Akazie", num:3, loc:"Dachterrasse Altona", color:"#10B981",
    qYear:2024, qColor:"grün", qName:"Flora", frames:12, supers:3, strength:"stark",
    lastInsp:"2026-03-05", qr:"APIARY-H3-2024",
    notes:[{id:"n4",date:"2026-03-05",text:"Sehr starkes Volk, Schwarmstimmung beobachten!",type:"inspection"},{id:"n5",date:"2026-03-05",text:"Drohnenrahmen eingehängt",type:"management"}],
    treatments:[{id:"t5",date:"2026-02-15",type:"Oxalsäure",method:"Träufeln",dose:"3.5ml/Wabengasse",status:"done"}],
    queenHist:[{year:2024,name:"Flora",color:"grün",origin:"Eigennachzucht",notes:"Schwarmträge Linie"}],
    voice:[], honey:[{year:2025,spring:24.2,summer:28.1,total:52.3}],
    photos:[{id:"p2",date:"2026-03-05",label:"Weiselzellen?",analysis:{health:"Achtung",brood:"Weiselzellen sichtbar",issues:"Schwarmstimmung",confidence:87}}],
    sensor:{weight:[44.1,44.5,45.0,45.3,45.8,46.2,46.5],temp:[19,20,22,21,23,22,24],humidity:[58,55,52,56,50,52,48]},
  },
];

const NECTAR = [
  {m:"Jan",plants:[],i:0},{m:"Feb",plants:["Hasel","Erle"],i:1},{m:"Mär",plants:["Weide","Krokus","Löwenzahn"],i:2},
  {m:"Apr",plants:["Kirsche","Raps","Obst"],i:4},{m:"Mai",plants:["Raps","Akazie","Kastanie"],i:5},
  {m:"Jun",plants:["Linde","Klee","Phacelia"],i:5},{m:"Jul",plants:["Linde","Sonnenblume"],i:4},
  {m:"Aug",plants:["Heide","Sonnenblume"],i:3},{m:"Sep",plants:["Efeu"],i:2},
  {m:"Okt",plants:["Efeu"],i:1},{m:"Nov",plants:[],i:0},{m:"Dez",plants:[],i:0},
];

const QCOLORS = {"weiß":"#E5E7EB","gelb":"#FCD34D","rot":"#EF4444","grün":"#34D399","blau":"#60A5FA"};
const MONTHS_DE = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const cm = new Date().getMonth();

const ONBOARDING_STEPS = [
  {title:"Willkommen bei\nApiary OS",sub:"Das smarteste Stockbuch für urbane Imker*innen.",icon:"bee",color:"#F59E0B"},
  {title:"Dein erstes\nBienenjahr",sub:"Interaktiver Kalender führt dich Monat für Monat durch alle Aufgaben.",icon:"cal",color:"#10B981"},
  {title:"Kamera-Analyse",sub:"Fotografiere deine Brutwaben — unsere KI erkennt Krankheiten und Schwarmzellen.",icon:"cam",color:"#8B5CF6"},
  {title:"Sensoren & Daten",sub:"Verbinde Stockwaage und Temperatur-Sensoren für Echtzeit-Monitoring.",icon:"sensor",color:"#3B82F6"},
  {title:"Kiez-Imkerei",sub:"Finde Imker*innen in deiner Nähe, tausche Ableger und teile Schwarmfänge.",icon:"community",color:"#EC4899"},
];

const URBAN_CHECKLIST = [
  {id:"u1",text:"Veterinäramt-Registrierung",done:true,info:"Bienenvölker müssen beim zuständigen Veterinäramt gemeldet werden."},
  {id:"u2",text:"Nachbarschafts-Information",done:true,info:"Informiere Nachbar*innen. Kein Rechtsanspruch, aber gute Praxis."},
  {id:"u3",text:"Flugraum-Check",done:false,info:"Hauptflugrichtung darf nicht auf Nachbar-Terrassen/Gehwege zeigen."},
  {id:"u4",text:"Wasserquelle eingerichtet",done:false,info:"Bienen brauchen Wasser. Schale mit Moos/Korken aufstellen."},
  {id:"u5",text:"Schwarmfang-Material bereit",done:false,info:"In der Stadt ist schnelles Schwarmfangen besonders wichtig."},
  {id:"u6",text:"Imker-Haftpflicht abgeschlossen",done:true,info:"Unbedingt notwendig — ab ca. 50€/Jahr."},
];

const TIPS = {
  2: {title:"März-Tipp",text:"Erster Reinigungsflug! Beobachte die Flugfront: fliegen alle Völker gleichmäßig? Schwache Völker ggf. vereinigen. Futterstand prüfen — jetzt wird viel verbraucht.",action:"Futterstand prüfen →"},
  3: {title:"April-Tipp",text:"Raps beginnt zu blühen — Honigräume aufsetzen! Ab jetzt wöchentlich auf Schwarmzellen kontrollieren. Drohnenrahmen als Varroa-Falle einsetzen.",action:"Schwarmkontrolle starten →"},
  4: {title:"Mai-Tipp",text:"Schwarmzeit! Alle 7 Tage kontrollieren. Weiselzellen brechen oder Ableger bilden. Mai-Honig schleudern wenn Raps verblüht.",action:"Ableger-Guide öffnen →"},
};

const COMMUNITY_FEED = [
  {id:"f1",user:"Lena K.",loc:"Ottensen",time:"vor 2h",text:"Erster Schwarmfang der Saison! 🐝 Wer noch eine Beute frei hat — meldet euch.",type:"swarm",likes:14,img:null},
  {id:"f2",user:"Marc B.",loc:"Barmbek",time:"vor 5h",text:"Lindentracht in Stadtpark extrem stark dieses Jahr. Meine Waage zeigt +3,2kg gestern!",type:"report",likes:8,img:null},
  {id:"f3",user:"Imkerverein HH-Nord",loc:"Winterhude",time:"vor 1d",text:"Nächster Stammtisch: 15. März, 19 Uhr bei Café Luise. Thema: Varroa-Konzepte 2026.",type:"event",likes:22,img:null},
  {id:"f4",user:"David",loc:"Altona",time:"vor 2d",text:"Akazie zeigt Schwarmstimmung — Weiselzellen auf Rahmen 7 und 9. Ableger gebildet.",type:"report",likes:5,img:null},
];

const HONEY_CUSTOMERS = [
  {id:"c1",name:"Café Luise",jars:24,price:8.5,last:"2025-09-15",type:"Gastro"},
  {id:"c2",name:"Bio-Markt Schanze",jars:48,price:7.5,last:"2025-10-01",type:"Einzelhandel"},
  {id:"c3",name:"Nachbar*innen",jars:30,price:6.0,last:"2025-08-20",type:"Direktverkauf"},
];

const ACHIEVEMENTS = [
  {id:"a1",title:"Erste Durchsicht",desc:"Erste Völker-Inspektion durchgeführt",done:true,icon:"🔍"},
  {id:"a2",title:"Behandlungs-Profi",desc:"Alle Varroa-Behandlungen planmäßig",done:true,icon:"💊"},
  {id:"a3",title:"12-Wochen-Streak",desc:"12 Wochen regelmäßige Durchsicht",done:false,progress:8,total:12,icon:"🔥"},
  {id:"a4",title:"Honig-Champion",desc:"Über 100kg Jahresernte",done:false,progress:120.8,total:100,icon:"🍯"},
  {id:"a5",title:"Community Hero",desc:"10 hilfreiche Beiträge geteilt",done:false,progress:4,total:10,icon:"⭐"},
  {id:"a6",title:"Urban Pioneer",desc:"Alle Stadt-Checklisten erledigt",done:false,progress:3,total:6,icon:"🏙️"},
  {id:"a7",title:"Foto-Analyst",desc:"20 Brutwaben-Fotos analysiert",done:false,progress:2,total:20,icon:"📸"},
  {id:"a8",title:"Schwarm-Flüsterer",desc:"Ersten Schwarm erfolgreich gefangen",done:true,icon:"🌀"},
];

// ━━━ HELPERS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const ds = d => Math.floor((new Date()-new Date(d))/(864e5));
const fd = d => new Date(d).toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit",year:"numeric"});
const rnd = (a,b) => Math.floor(Math.random()*(b-a+1))+a;

// ━━━ CSS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Fraunces:opsz,wght@9..144,400;9..144,700&display=swap');

:root {
  --amber: #F59E0B; --amber-light: #FDE68A; --amber-pale: #FFFBEB; --amber-dark: #B45309;
  --bg: #0C0A09; --bg2: #1C1917; --bg3: #292524; --bg4: #44403C;
  --fg: #FAFAF9; --fg2: #D6D3D1; --fg3: #A8A29E; --fg4: #78716C;
  --green: #34D399; --green-d: #065F46; --red: #F87171; --red-d: #7F1D1D;
  --purple: #A78BFA; --blue: #60A5FA; --pink: #F472B6;
  --r: 16px; --rs: 10px; --rxs: 6px;
  --font: 'Outfit', -apple-system, sans-serif;
  --fontd: 'Fraunces', Georgia, serif;
}

.light {
  --bg: #FAFAF9; --bg2: #FFFFFF; --bg3: #F5F5F4; --bg4: #E7E5E4;
  --fg: #1C1917; --fg2: #44403C; --fg3: #78716C; --fg4: #A8A29E;
}

* { margin:0; padding:0; box-sizing:border-box; }
body { font-family:var(--font); background:var(--bg); color:var(--fg); -webkit-font-smoothing:antialiased; }

.app { max-width:430px; margin:0 auto; min-height:100vh; background:var(--bg); position:relative; overflow-x:hidden; transition:background 0.3s; }

/* HEADER */
.hdr { position:sticky; top:0; z-index:100; padding:14px 18px 12px; background:var(--bg); border-bottom:1px solid var(--bg3);
  backdrop-filter:blur(20px); -webkit-backdrop-filter:blur(20px); }
.hdr-top { display:flex; align-items:center; justify-content:space-between; }
.hdr h1 { font-family:var(--fontd); font-size:20px; font-weight:700; display:flex; align-items:center; gap:8px; color:var(--amber); }
.hdr-sub { font-size:11px; color:var(--fg4); margin-top:2px; margin-left:32px; }
.hdr-actions { display:flex; gap:8px; align-items:center; }
.hdr-btn { width:32px; height:32px; border-radius:50%; border:1px solid var(--bg3); background:var(--bg2); color:var(--fg3);
  display:flex; align-items:center; justify-content:center; cursor:pointer; transition:all 0.2s; }
.hdr-btn:hover { border-color:var(--amber); color:var(--amber); }

/* NAV */
.nav { position:fixed; bottom:0; left:50%; transform:translateX(-50%); width:430px; z-index:100;
  background:var(--bg); border-top:1px solid var(--bg3); display:flex; padding:4px 4px 22px;
  backdrop-filter:blur(20px); }
.nav-i { flex:1; display:flex; flex-direction:column; align-items:center; gap:2px; padding:8px 2px;
  font-size:9px; font-weight:600; color:var(--fg4); letter-spacing:0.3px; border:none; background:none; cursor:pointer; transition:all 0.2s; }
.nav-i.a { color:var(--amber); }
.nav-i.a svg { color:var(--amber); }
.nav-dot { width:4px; height:4px; border-radius:50%; background:var(--amber); margin-top:2px; opacity:0; transition:opacity 0.2s; }
.nav-i.a .nav-dot { opacity:1; }

/* CONTENT */
.cnt { position:relative; z-index:1; padding:14px 14px 100px; }

/* CARDS */
.cd { background:var(--bg2); border-radius:var(--r); padding:14px; margin-bottom:10px; border:1px solid var(--bg3); transition:all 0.15s; }
.cd:active { transform:scale(0.985); }
.cd-h { display:flex; align-items:center; justify-content:space-between; margin-bottom:10px; }
.cd-t { font-family:var(--fontd); font-size:16px; color:var(--fg); }

.st { font-family:var(--fontd); font-size:18px; color:var(--fg); margin:18px 0 10px; display:flex; align-items:center; gap:8px; }
.st:first-child { margin-top:2px; }

/* STATS */
.stats { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-bottom:14px; }
.stat { background:var(--bg2); border-radius:var(--r); padding:12px 8px; text-align:center; border:1px solid var(--bg3); }
.stat-v { font-family:var(--fontd); font-size:22px; color:var(--fg); }
.stat-l { font-size:9px; font-weight:700; color:var(--fg4); text-transform:uppercase; letter-spacing:0.5px; margin-top:1px; }
.stat-sub { font-size:9px; color:var(--green); margin-top:2px; }

/* HIVE CARDS */
.hc { display:flex; gap:12px; cursor:pointer; }
.hc-icon { width:48px; height:48px; border-radius:12px; display:flex; align-items:center; justify-content:center;
  font-size:18px; font-weight:800; color:white; flex-shrink:0; position:relative; }
.hc-icon .qd { position:absolute; bottom:-2px; right:-2px; width:12px; height:12px; border-radius:50%; border:2px solid var(--bg2); }
.hc-info { flex:1; min-width:0; }
.hc-name { font-weight:700; font-size:15px; display:flex; align-items:center; gap:6px; }
.hc-loc { font-size:11px; color:var(--fg4); margin-top:1px; }
.hc-tags { display:flex; gap:6px; margin-top:6px; flex-wrap:wrap; }
.tag { font-size:10px; font-weight:700; padding:3px 8px; border-radius:20px; display:flex; align-items:center; gap:3px; }
.tag-s { background:rgba(52,211,153,0.15); color:var(--green); }
.tag-m { background:rgba(245,158,11,0.15); color:var(--amber); }
.tag-w { background:rgba(248,113,113,0.15); color:var(--red); }
.tag-i { background:var(--bg3); color:var(--fg3); }
.tag-p { background:rgba(139,92,246,0.15); color:var(--purple); }
.tag-alert { background:rgba(248,113,113,0.15); color:var(--red); }

/* SENSOR MINI CHART */
.spark { display:flex; align-items:end; gap:1px; height:24px; }
.spark-b { width:4px; border-radius:2px 2px 0 0; transition:height 0.3s; }

/* ONBOARDING */
.onb { position:fixed; inset:0; z-index:999; display:flex; flex-direction:column; align-items:center; justify-content:center;
  background:var(--bg); }
.onb-content { text-align:center; padding:40px 32px; max-width:380px; }
.onb-icon { width:100px; height:100px; border-radius:28px; margin:0 auto 28px; display:flex; align-items:center; justify-content:center; }
.onb h2 { font-family:var(--fontd); font-size:28px; font-weight:700; line-height:1.2; white-space:pre-line; margin-bottom:12px; }
.onb p { font-size:15px; color:var(--fg3); line-height:1.6; }
.onb-dots { display:flex; gap:8px; margin-top:32px; justify-content:center; }
.onb-dot { width:8px; height:8px; border-radius:50%; background:var(--bg4); transition:all 0.3s; }
.onb-dot.a { width:24px; background:var(--amber); }
.onb-btns { display:flex; gap:10px; margin-top:28px; justify-content:center; }

/* BUTTONS */
.btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; padding:10px 20px; border:none;
  border-radius:var(--rs); font-family:var(--font); font-size:13px; font-weight:700; cursor:pointer; transition:all 0.2s; }
.btn-p { background:var(--amber); color:#000; }
.btn-p:hover { background:var(--amber-dark); color:#fff; }
.btn-s { background:var(--bg3); color:var(--fg2); }
.btn-s:hover { background:var(--bg4); }
.btn-g { background:var(--green); color:#000; }
.btn-d { background:rgba(248,113,113,0.15); color:var(--red); }
.btn-bl { width:100%; }
.btn-sm { padding:7px 14px; font-size:11px; }

/* MODAL */
.modal-o { position:fixed; inset:0; background:rgba(0,0,0,0.6); z-index:200; display:flex; align-items:flex-end; justify-content:center; animation:fi 0.2s; }
.modal-c { width:430px; max-height:85vh; background:var(--bg); border-radius:20px 20px 0 0; padding:20px 18px 36px; overflow-y:auto; animation:su 0.3s; border:1px solid var(--bg3); border-bottom:none; }
@keyframes fi { from{opacity:0}to{opacity:1} }
@keyframes su { from{transform:translateY(100%)}to{transform:translateY(0)} }
.modal-h { width:36px; height:4px; background:var(--bg4); border-radius:2px; margin:0 auto 14px; }
.modal-t { font-family:var(--fontd); font-size:20px; margin-bottom:14px; }

/* FORMS */
.fg { margin-bottom:12px; }
.fl { display:block; font-size:10px; font-weight:700; color:var(--fg4); text-transform:uppercase; letter-spacing:0.5px; margin-bottom:4px; }
.fi, .fsel, .fta { width:100%; padding:10px 12px; border:1.5px solid var(--bg3); border-radius:var(--rs);
  font-family:var(--font); font-size:13px; background:var(--bg2); color:var(--fg); transition:border-color 0.2s; }
.fi:focus, .fsel:focus, .fta:focus { outline:none; border-color:var(--amber); }
.fta { min-height:70px; resize:vertical; }
.fr { display:flex; gap:8px; }
.fr>* { flex:1; }

/* TIMELINE */
.tl-i { display:flex; gap:10px; padding:10px 0; border-bottom:1px solid var(--bg3); }
.tl-i:last-child { border-bottom:none; }
.tl-d { width:8px; height:8px; border-radius:50%; margin-top:5px; flex-shrink:0; }
.tl-d.inspection { background:var(--amber); } .tl-d.treatment { background:var(--red); }
.tl-d.management { background:var(--green); } .tl-d.voice { background:var(--purple); }
.tl-date { font-size:10px; color:var(--fg4); }
.tl-text { font-size:12px; margin-top:2px; line-height:1.5; color:var(--fg2); }

/* TREATMENT */
.tx { display:flex; align-items:flex-start; gap:10px; padding:10px; border-radius:var(--rs); margin-bottom:6px; }
.tx.done { background:rgba(52,211,153,0.06); border:1px solid rgba(52,211,153,0.1); }
.tx.planned { background:rgba(245,158,11,0.06); border:1px solid rgba(245,158,11,0.1); }
.tx-s { width:24px; height:24px; border-radius:50%; display:flex; align-items:center; justify-content:center; flex-shrink:0; margin-top:2px; }
.tx-s.done { background:var(--green); color:#000; } .tx-s.planned { background:var(--amber); color:#000; }
.tx-type { font-weight:700; font-size:13px; } .tx-detail { font-size:11px; color:var(--fg4); margin-top:1px; }

/* WEATHER */
.wx-strip { display:flex; gap:6px; overflow-x:auto; -webkit-overflow-scrolling:touch; padding:2px 0; }
.wx-day { flex-shrink:0; width:68px; padding:10px 6px; border-radius:var(--rs); background:var(--bg2); text-align:center; border:1px solid var(--bg3); }
.wx-day.today { border-color:var(--amber); background:rgba(245,158,11,0.08); }
.wx-name { font-size:9px; font-weight:700; color:var(--fg4); text-transform:uppercase; }
.wx-temp { font-family:var(--fontd); font-size:20px; margin:4px 0; }
.wx-icon { font-size:18px; }
.wx-det { font-size:8px; color:var(--fg4); }

/* NECTAR BAR */
.nb { display:flex; gap:2px; align-items:end; height:70px; }
.nb-c { flex:1; display:flex; flex-direction:column; align-items:center; gap:3px; }
.nb-f { width:100%; border-radius:3px 3px 1px 1px; }
.nb-l { font-size:8px; font-weight:700; color:var(--fg4); }
.nb-c.cur .nb-l { color:var(--amber); }

/* QUEEN */
.qc { display:flex; align-items:center; gap:10px; padding:10px; border-radius:var(--rs); background:var(--bg2); margin-bottom:6px; border:1px solid var(--bg3); }
.qd-lg { width:28px; height:28px; border-radius:50%; display:flex; align-items:center; justify-content:center; flex-shrink:0; border:2px solid var(--bg4); }

/* VOICE */
.vc { display:flex; align-items:center; gap:10px; padding:10px; border-radius:var(--rs); background:rgba(167,139,250,0.06); margin-bottom:6px; border:1px solid rgba(167,139,250,0.1); }
.vc-icon { width:36px; height:36px; border-radius:50%; background:var(--purple); display:flex; align-items:center; justify-content:center; color:white; flex-shrink:0; }
.waveform { display:flex; align-items:center; gap:1.5px; height:16px; }
.waveform span { display:block; width:2.5px; background:var(--purple); border-radius:2px; opacity:0.4; }

/* CAMERA */
.cam-box { border:2px dashed var(--bg4); border-radius:var(--r); padding:32px; text-align:center; cursor:pointer; transition:all 0.2s; }
.cam-box:hover { border-color:var(--amber); background:rgba(245,158,11,0.04); }
.analysis { background:var(--bg2); border-radius:var(--rs); padding:12px; margin-top:8px; border:1px solid var(--bg3); }
.analysis-row { display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px solid var(--bg3); font-size:12px; }
.analysis-row:last-child { border:none; }

/* SENSOR */
.sensor-g { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
.sensor-cd { background:var(--bg2); border-radius:var(--rs); padding:12px; border:1px solid var(--bg3); text-align:center; }
.sensor-v { font-family:var(--fontd); font-size:24px; }
.sensor-chart { height:40px; display:flex; align-items:end; gap:2px; justify-content:center; margin-top:6px; }
.sensor-bar { width:5px; border-radius:2px 2px 0 0; }

/* GAMIFICATION */
.ach { display:flex; align-items:center; gap:10px; padding:10px; border-radius:var(--rs); margin-bottom:6px; background:var(--bg2); border:1px solid var(--bg3); }
.ach.done { border-color:rgba(245,158,11,0.3); }
.ach-icon { font-size:24px; width:40px; text-align:center; }
.ach-info { flex:1; }
.ach-title { font-weight:700; font-size:13px; }
.ach-desc { font-size:11px; color:var(--fg4); }
.ach-bar { height:4px; background:var(--bg3); border-radius:2px; margin-top:4px; overflow:hidden; }
.ach-fill { height:100%; background:var(--amber); border-radius:2px; transition:width 0.4s; }

/* STREAK */
.streak { display:flex; align-items:center; gap:10px; padding:14px; border-radius:var(--r); background:linear-gradient(135deg, rgba(245,158,11,0.12), rgba(239,68,68,0.08)); border:1px solid rgba(245,158,11,0.2); margin-bottom:12px; }
.streak-fire { font-size:32px; }
.streak-num { font-family:var(--fontd); font-size:28px; font-weight:700; color:var(--amber); }
.streak-label { font-size:11px; color:var(--fg3); }

/* HONEY BIZ */
.cust { display:flex; align-items:center; gap:10px; padding:10px; border-radius:var(--rs); margin-bottom:6px; background:var(--bg2); border:1px solid var(--bg3); }
.cust-info { flex:1; }
.cust-name { font-weight:700; font-size:13px; }
.cust-detail { font-size:11px; color:var(--fg4); }
.label-preview { border:2px solid var(--amber); border-radius:var(--rs); padding:16px; text-align:center; background:var(--bg2); }

/* COMMUNITY */
.feed-cd { background:var(--bg2); border-radius:var(--r); padding:14px; margin-bottom:10px; border:1px solid var(--bg3); }
.feed-top { display:flex; align-items:center; gap:10px; margin-bottom:8px; }
.feed-av { width:36px; height:36px; border-radius:50%; background:var(--bg4); display:flex; align-items:center; justify-content:center; font-weight:700; font-size:14px; color:var(--fg2); }
.feed-user { font-weight:700; font-size:13px; }
.feed-meta { font-size:10px; color:var(--fg4); }
.feed-text { font-size:13px; line-height:1.5; color:var(--fg2); }
.feed-actions { display:flex; gap:16px; margin-top:10px; }
.feed-act { display:flex; align-items:center; gap:4px; font-size:11px; color:var(--fg4); cursor:pointer; background:none; border:none; font-family:var(--font); }
.feed-act:hover { color:var(--amber); }
.feed-type { font-size:9px; font-weight:700; padding:2px 6px; border-radius:8px; }
.feed-type.swarm { background:rgba(248,113,113,0.15); color:var(--red); }
.feed-type.report { background:rgba(52,211,153,0.15); color:var(--green); }
.feed-type.event { background:rgba(139,92,246,0.15); color:var(--purple); }

/* URBAN */
.check-item { display:flex; align-items:flex-start; gap:10px; padding:10px 0; border-bottom:1px solid var(--bg3); }
.check-item:last-child { border:none; }
.check-box { width:22px; height:22px; border-radius:6px; border:2px solid var(--bg4); display:flex; align-items:center; justify-content:center;
  flex-shrink:0; margin-top:1px; cursor:pointer; transition:all 0.2s; }
.check-box.done { background:var(--green); border-color:var(--green); color:#000; }
.check-text { font-size:13px; font-weight:600; }
.check-info { font-size:11px; color:var(--fg4); margin-top:2px; line-height:1.4; }

/* FLIGHT RADIUS */
.radius-map { height:180px; border-radius:var(--r); background:var(--bg3); position:relative; overflow:hidden; display:flex; align-items:center; justify-content:center; }
.radius-circles { position:relative; }
.radius-circle { border-radius:50%; border:1.5px dashed; position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); }
.radius-dot { width:10px; height:10px; border-radius:50%; background:var(--amber); position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); z-index:2; }
.radius-label { position:absolute; font-size:9px; font-weight:700; color:var(--fg4); }

/* QR */
.qr-box { display:flex; flex-direction:column; align-items:center; padding:20px; gap:10px; }
.qr-grid { width:110px; height:110px; display:grid; grid-template-columns:repeat(8,1fr); gap:1.5px; padding:8px; background:white; border-radius:8px; }
.qr-c { border-radius:1px; }
.qr-c.on { background:#1C1917; } .qr-c.off { background:white; }

/* DETAIL */
.det-h { display:flex; align-items:center; gap:10px; margin-bottom:16px; }
.back { width:34px; height:34px; border-radius:50%; border:1px solid var(--bg3); background:var(--bg2); display:flex; align-items:center; justify-content:center; cursor:pointer; color:var(--fg3); }
.det-t { font-family:var(--fontd); font-size:22px; }
.det-sub { font-size:12px; color:var(--fg4); }
.tabs { display:flex; gap:4px; margin-bottom:14px; overflow-x:auto; -webkit-overflow-scrolling:touch; padding-bottom:2px; }
.tab { padding:6px 12px; border-radius:20px; border:1.5px solid var(--bg3); background:var(--bg2); font-family:var(--font);
  font-size:11px; font-weight:700; color:var(--fg4); cursor:pointer; white-space:nowrap; transition:all 0.2s; }
.tab.a { background:var(--amber); color:#000; border-color:var(--amber); }

/* LEARNING */
.tip-cd { background:linear-gradient(135deg, rgba(52,211,153,0.08), rgba(52,211,153,0.02)); border:1px solid rgba(52,211,153,0.15);
  border-radius:var(--r); padding:14px; margin-bottom:12px; }
.tip-title { font-weight:700; font-size:14px; color:var(--green); margin-bottom:4px; display:flex; align-items:center; gap:6px; }
.tip-text { font-size:12px; color:var(--fg2); line-height:1.6; }
.tip-action { font-size:12px; font-weight:700; color:var(--green); margin-top:8px; cursor:pointer; }

/* BEE YEAR TIMELINE */
.year-tl { display:flex; gap:4px; margin-bottom:12px; overflow-x:auto; }
.year-m { width:44px; flex-shrink:0; text-align:center; padding:8px 4px; border-radius:var(--rs); cursor:pointer; transition:all 0.2s; }
.year-m.active { background:var(--amber); color:#000; }
.year-m.past { opacity:0.4; }
.year-m .ym-l { font-size:9px; font-weight:700; }
.year-m .ym-icon { font-size:14px; margin-top:2px; }

/* FAB */
.fab { position:fixed; bottom:86px; right:calc(50% - 195px); width:48px; height:48px; border-radius:50%;
  background:var(--amber); color:#000; border:none; cursor:pointer; box-shadow:0 4px 20px rgba(245,158,11,0.4);
  display:flex; align-items:center; justify-content:center; transition:all 0.3s; z-index:50; }
.fab:hover { transform:scale(1.08); }

/* ANIMATIONS */
.fin { animation:fi 0.3s ease; }
.sin { animation:si 0.3s ease; }
@keyframes si { from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:translateX(0)} }

/* RECORDING */
.rec-pulse { animation:rp 1.5s infinite; }
@keyframes rp { 0%,100%{opacity:1}50%{opacity:0.3} }

/* EMPTY */
.empty { text-align:center; padding:28px 14px; color:var(--fg4); }
.empty svg { opacity:0.2; margin-bottom:6px; }
.empty p { font-size:12px; }

/* SCROLLBAR */
::-webkit-scrollbar { width:3px; height:3px; }
::-webkit-scrollbar-track { background:transparent; }
::-webkit-scrollbar-thumb { background:var(--bg4); border-radius:2px; }

/* COMPARISON BAR */
.cmp-bar { height:6px; background:var(--bg3); border-radius:3px; overflow:hidden; margin-top:4px; }
.cmp-fill { height:100%; border-radius:3px; }
`;

// ━━━ MAIN APP ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export default function ApiaryOS() {
  const [hives, setHives] = useState(HIVES_INIT);
  const [view, setView] = useState("dashboard");
  const [aHive, setAHive] = useState(null);
  const [dTab, setDTab] = useState("log");
  const [dark, setDark] = useState(true);
  const [modal, setModal] = useState(null);
  const [onb, setOnb] = useState(true);
  const [onbStep, setOnbStep] = useState(0);
  const [rec, setRec] = useState(false);
  const [recTime, setRecTime] = useState(0);
  const [urbanChecks, setUrbanChecks] = useState(URBAN_CHECKLIST);
  const [communityTab, setCommunityTab] = useState("feed");
  const [learnMonth, setLearnMonth] = useState(cm);
  const [honeyTab, setHoneyTab] = useState("overview");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const recIv = useRef(null);
  const qrCells = useRef(Array.from({length:64},(_,i)=>{const r=Math.floor(i/8),c=i%8;return(r<3&&c<3)||(r<3&&c>4)||(r>4&&c<3)||Math.random()>0.5;}));

  const wx = [
    {day:"Mo",temp:8,icon:"⛅",wind:"12",rain:"20%"},{day:"Di",temp:11,icon:"☀️",wind:"8",rain:"5%"},
    {day:"Mi",temp:13,icon:"☀️",wind:"6",rain:"0%"},{day:"Do",temp:10,icon:"🌧️",wind:"18",rain:"75%"},
    {day:"Fr",temp:7,icon:"🌧️",wind:"22",rain:"80%"},{day:"Sa",temp:9,icon:"⛅",wind:"14",rain:"30%"},
    {day:"So",temp:12,icon:"☀️",wind:"10",rain:"10%"},
  ];

  const totalHoney = hives.reduce((s,h)=>s+(h.honey[0]?.total||0),0);
  const pendingTx = hives.reduce((s,h)=>s+h.treatments.filter(t=>t.status==="planned").length,0);
  const avgWeight = (hives.reduce((s,h)=>s+(h.sensor?.weight?.slice(-1)[0]||0),0)/hives.length).toFixed(1);

  const openHive = h => { setAHive(h); setDTab("log"); setView("detail"); };

  const startRec = () => { setRec(true); setRecTime(0); recIv.current = setInterval(()=>setRecTime(t=>t+1),1000); };
  const stopRec = () => {
    setRec(false); clearInterval(recIv.current);
    if(aHive){
      const nv = {id:`v${Date.now()}`,date:new Date().toISOString().split("T")[0],dur:`0:${String(recTime).padStart(2,"0")}`,label:"Neue Sprachnotiz",text:"Transkription wird verarbeitet..."};
      setHives(p=>p.map(h=>h.id===aHive.id?{...h,voice:[nv,...h.voice]}:h));
      setAHive(p=>({...p,voice:[nv,...p.voice]}));
    }
    setRecTime(0); setModal(null);
  };

  const simulateAnalysis = () => {
    setAnalyzing(true);
    setTimeout(()=>{
      setAnalyzing(false);
      setAnalysisResult({health:"Gut",brood:"Geschlossene Brut, kompaktes Muster",varroa:"Niedrig (< 2%)",queen:"Stiftend — frische Stifte sichtbar",issues:"Keine auffälligen Probleme erkannt",confidence:94,tips:["Brutnest sieht gesund aus","Keine Anzeichen von Kalkbrut","Weiselzellen nicht erkannt"]});
    },2500);
  };

  const toggleCheck = id => setUrbanChecks(p=>p.map(c=>c.id===id?{...c,done:!c.done}:c));

  const addHiveFromModal = (data) => {
    const nh = {
      id:`h${Date.now()}`,name:data.name||"Neues Volk",num:hives.length+1,loc:data.loc||"",color:["#F59E0B","#8B5CF6","#10B981","#3B82F6","#EC4899"][hives.length%5],
      qYear:parseInt(data.qYear)||2026,qColor:data.qColor||"grün",qName:data.qName||"Neue Königin",frames:parseInt(data.frames)||10,supers:0,strength:data.strength||"mittel",
      lastInsp:new Date().toISOString().split("T")[0],qr:`APIARY-H${hives.length+1}-2026`,
      notes:[],treatments:[],queenHist:[{year:parseInt(data.qYear)||2026,name:data.qName||"Neue Königin",color:data.qColor||"grün",origin:data.qOrigin||"",notes:""}],
      voice:[],honey:[],photos:[],sensor:{weight:Array(7).fill(0).map(()=>30+Math.random()*10),temp:Array(7).fill(0).map(()=>17+Math.random()*6),humidity:Array(7).fill(0).map(()=>48+Math.random()*18)},
    };
    setHives(p=>[...p,nh]); setModal(null);
  };

  const addNoteFromModal = (type,text) => {
    if(!text||!aHive) return;
    const nn = {id:`n${Date.now()}`,date:new Date().toISOString().split("T")[0],text,type};
    setHives(p=>p.map(h=>h.id===aHive.id?{...h,notes:[nn,...h.notes],lastInsp:new Date().toISOString().split("T")[0]}:h));
    setAHive(p=>({...p,notes:[nn,...p.notes]})); setModal(null);
  };

  const addTxFromModal = (data) => {
    if(!aHive) return;
    const nt = {id:`t${Date.now()}`,date:data.date,type:data.type,method:data.method,dose:data.dose,notes:data.notes,status:"planned"};
    setHives(p=>p.map(h=>h.id===aHive.id?{...h,treatments:[...h.treatments,nt]}:h));
    setAHive(p=>({...p,treatments:[...p.treatments,nt]})); setModal(null);
  };

  // ━━━ ONBOARDING ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  if(onb) {
    const s = ONBOARDING_STEPS[onbStep];
    const icons = [<I.Bee s={48}/>,<I.Cal s={48}/>,<I.Cam s={48}/>,<I.Thermometer s={48}/>,<I.Users s={48}/>];
    return (
      <><style>{CSS}</style>
      <div className={`app ${dark?"":"light"}`}>
        <div className="onb">
          <div className="onb-content">
            <div className="onb-icon" style={{background:`${s.color}22`,color:s.color}}>{icons[onbStep]}</div>
            <h2 style={{color:s.color}}>{s.title}</h2>
            <p>{s.sub}</p>
            <div className="onb-dots">{ONBOARDING_STEPS.map((_,i)=><div key={i} className={`onb-dot ${i===onbStep?"a":""}`}/>)}</div>
            <div className="onb-btns">
              {onbStep>0 && <button className="btn btn-s" onClick={()=>setOnbStep(p=>p-1)}>Zurück</button>}
              {onbStep<ONBOARDING_STEPS.length-1 ? (
                <button className="btn btn-p" onClick={()=>setOnbStep(p=>p+1)}>Weiter</button>
              ) : (
                <button className="btn btn-p" onClick={()=>setOnb(false)}>Los geht's! 🐝</button>
              )}
            </div>
            <button style={{background:"none",border:"none",color:"var(--fg4)",fontSize:12,marginTop:16,cursor:"pointer",fontFamily:"var(--font)"}} onClick={()=>setOnb(false)}>Überspringen</button>
          </div>
        </div>
      </div></>
    );
  }

  // ━━━ RENDERERS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const SparkChart = ({data,color,h=24}) => (
    <div className="spark">{data.map((v,i)=><div key={i} className="spark-b" style={{height:`${(v/Math.max(...data))*h}px`,background:i===data.length-1?color:`${color}44`}}/>)}</div>
  );

  const renderDashboard = () => {
    const h = aHive ? hives.find(x=>x.id===aHive.id)||aHive : null;
    return (
    <div className="fin">
      {/* Streak */}
      <div className="streak">
        <div className="streak-fire">🔥</div>
        <div>
          <div className="streak-num">8 Wochen</div>
          <div className="streak-label">Durchsicht-Streak · Noch 4 bis zum Achievement!</div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats">
        <div className="stat"><div className="stat-v">{hives.length}</div><div className="stat-l">Völker</div></div>
        <div className="stat"><div className="stat-v" style={{fontSize:18}}>{totalHoney.toFixed(0)}<span style={{fontSize:11,fontFamily:"var(--font)"}}>kg</span></div><div className="stat-l">Honig '25</div><div className="stat-sub">↑ 12%</div></div>
        <div className="stat"><div className="stat-v" style={{color:pendingTx?"var(--amber)":"var(--green)"}}>{pendingTx}</div><div className="stat-l">Geplant</div></div>
        <div className="stat"><div className="stat-v" style={{fontSize:18}}>{avgWeight}<span style={{fontSize:11,fontFamily:"var(--font)"}}>kg</span></div><div className="stat-l">⌀ Gewicht</div><div className="stat-sub">↑ 0.4kg</div></div>
      </div>

      {/* Tip of the month */}
      {TIPS[cm] && (
        <div className="tip-cd">
          <div className="tip-title"><I.Leaf s={14}/> {TIPS[cm].title}</div>
          <div className="tip-text">{TIPS[cm].text}</div>
          <div className="tip-action">{TIPS[cm].action}</div>
        </div>
      )}

      {/* Weather Quick */}
      <div className="cd" onClick={()=>setView("weather")} style={{cursor:"pointer"}}>
        <div className="cd-h">
          <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:700,color:"var(--fg3)"}}><I.Sun s={14}/> Flugwetter</span>
          <I.Right/>
        </div>
        <div style={{display:"flex",gap:6,justifyContent:"space-between"}}>
          {wx.slice(0,5).map((w,i)=>(
            <div key={i} style={{textAlign:"center",flex:1}}>
              <div style={{fontSize:9,fontWeight:700,color:"var(--fg4)"}}>{i===0?"Heute":w.day}</div>
              <div style={{fontSize:16,margin:"2px 0"}}>{w.icon}</div>
              <div style={{fontSize:12,fontWeight:700}}>{w.temp}°</div>
            </div>
          ))}
        </div>
        <div style={{marginTop:8,padding:"6px 10px",background:wx[0].temp>=10?"rgba(52,211,153,0.1)":"rgba(245,158,11,0.1)",borderRadius:"var(--rxs)",textAlign:"center"}}>
          <span style={{fontSize:11,fontWeight:700,color:wx[0].temp>=10?"var(--green)":"var(--amber)"}}>{wx[0].temp>=10?"✓ Flugwetter — Durchsicht möglich":"⚠ Zu kalt für Durchsicht"}</span>
        </div>
      </div>

      {/* Nectar Calendar */}
      <div className="cd">
        <div className="cd-h">
          <span style={{display:"flex",alignItems:"center",gap:5,fontSize:12,fontWeight:700,color:"var(--fg3)"}}><I.Flower s={14}/> Trachtkalender</span>
        </div>
        <div className="nb">
          {NECTAR.map((m,i)=>(
            <div key={i} className={`nb-c ${i===cm?"cur":""}`}>
              <div className="nb-f" style={{height:`${m.i*12}px`,background:i===cm?"linear-gradient(to top, var(--amber), #FCD34D)":`rgba(245,158,11,${0.1+m.i*0.1})`}}/>
              <span className="nb-l">{m.m}</span>
            </div>
          ))}
        </div>
        {NECTAR[cm].plants.length>0 && (
          <div style={{display:"flex",gap:4,marginTop:6,flexWrap:"wrap"}}>
            {NECTAR[cm].plants.map((p,i)=><span key={i} className="tag tag-m" style={{fontSize:9}}><I.Flower s={9}/> {p}</span>)}
          </div>
        )}
      </div>

      {/* Alerts */}
      {hives.some(h=>ds(h.lastInsp)>14||h.notes.some(n=>n.text.toLowerCase().includes("schwarm"))) && (
        <>
          <div className="st"><I.Alert s={16}/> Hinweise</div>
          {hives.filter(h=>ds(h.lastInsp)>14).map(h=>(
            <div key={h.id} className="cd" style={{borderLeft:"3px solid var(--amber)",cursor:"pointer"}} onClick={()=>openHive(h)}>
              <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12}}><I.Cal s={13}/><span><strong>{h.name}</strong> — letzte Durchsicht vor {ds(h.lastInsp)} Tagen</span></div>
            </div>
          ))}
          {hives.filter(h=>h.notes.some(n=>n.text.toLowerCase().includes("schwarm"))).map(h=>(
            <div key={h.id+"s"} className="cd" style={{borderLeft:"3px solid var(--red)",cursor:"pointer"}} onClick={()=>openHive(h)}>
              <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12}}><I.Alert s={13}/><span style={{color:"var(--red)"}}><strong>{h.name}</strong> — Schwarmstimmung!</span></div>
            </div>
          ))}
        </>
      )}

      {/* Sensor Overview */}
      <div className="st"><I.Zap s={16}/> Sensoren Live</div>
      <div style={{display:"flex",gap:8,marginBottom:14,overflowX:"auto"}}>
        {hives.map(h=>(
          <div key={h.id} className="cd" style={{minWidth:130,flex:"none",padding:10,cursor:"pointer"}} onClick={()=>openHive(h)}>
            <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>
              <div style={{width:20,height:20,borderRadius:6,background:h.color,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:10,fontWeight:800}}>{h.num}</div>
              <span style={{fontSize:12,fontWeight:700}}>{h.name}</span>
            </div>
            <div style={{display:"flex",gap:10}}>
              <div><div style={{fontSize:9,color:"var(--fg4)"}}>Gewicht</div><div style={{fontSize:14,fontWeight:700}}>{h.sensor.weight.slice(-1)[0].toFixed(1)}kg</div></div>
              <div><div style={{fontSize:9,color:"var(--fg4)"}}>Temp</div><div style={{fontSize:14,fontWeight:700}}>{h.sensor.temp.slice(-1)[0]}°</div></div>
            </div>
            <SparkChart data={h.sensor.weight} color={h.color} h={20}/>
          </div>
        ))}
      </div>

      {/* Hive List */}
      <div className="st"><I.Hive s={16}/> Meine Völker</div>
      {hives.map(hive=>(
        <div key={hive.id} className="cd" onClick={()=>openHive(hive)} style={{cursor:"pointer"}}>
          <div className="hc">
            <div className="hc-icon" style={{background:hive.color}}>
              {hive.num}
              <div className="qd" style={{background:QCOLORS[hive.qColor]||"#ccc"}}/>
            </div>
            <div className="hc-info">
              <div className="hc-name">
                {hive.name}
                {hive.notes.some(n=>n.text.toLowerCase().includes("schwarm")) && <span className="tag tag-alert">⚠ Schwarm</span>}
              </div>
              <div className="hc-loc">{hive.loc} · {hive.qName} ({hive.qYear})</div>
              <div className="hc-tags">
                <span className={`tag tag-${hive.strength==="stark"?"s":hive.strength==="mittel"?"m":"w"}`}>{hive.strength}</span>
                <span className="tag tag-p">{hive.supers} Zargen</span>
                <span className="tag tag-i">{ds(hive.lastInsp)}d</span>
              </div>
            </div>
            <div style={{display:"flex",alignItems:"center",color:"var(--bg4)"}}><I.Right/></div>
          </div>
        </div>
      ))}
    </div>
  );};

  // ━━━ DETAIL VIEW ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const renderDetail = () => {
    if(!aHive) return null;
    const h = hives.find(x=>x.id===aHive.id)||aHive;
    return (
    <div className="sin">
      <div className="det-h">
        <button className="back" onClick={()=>{setView("dashboard");setAHive(null);}}><I.Left/></button>
        <div>
          <div className="det-t" style={{display:"flex",alignItems:"center",gap:8}}>
            <span style={{width:26,height:26,borderRadius:8,background:h.color,display:"inline-flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:12,fontWeight:800}}>{h.num}</span>
            {h.name}
          </div>
          <div className="det-sub">{h.loc} · {h.frames} Rähmchen · {h.supers} Zargen</div>
        </div>
      </div>

      <div className="tabs">
        {[{k:"log",l:"Logbuch"},{k:"tx",l:"Behandlung"},{k:"queen",l:"Königin"},{k:"cam",l:"📸 Analyse"},{k:"sensor",l:"📊 Sensoren"},{k:"voice",l:"Sprache"},{k:"honey",l:"Honig"},{k:"qr",l:"QR/NFC"}].map(t=>(
          <button key={t.k} className={`tab ${dTab===t.k?"a":""}`} onClick={()=>setDTab(t.k)}>{t.l}</button>
        ))}
      </div>

      {dTab==="log" && <>
        <button className="btn btn-p btn-bl" style={{marginBottom:12}} onClick={()=>setModal("addNote")}><I.Plus s={14}/> Neuer Eintrag</button>
        {h.notes.length===0?<div className="empty"><I.Note s={36}/><p>Noch keine Einträge</p></div>:
          h.notes.map(n=><div key={n.id} className="tl-i"><div className={`tl-d ${n.type}`}/><div><div className="tl-date">{fd(n.date)} · {n.type==="inspection"?"Durchsicht":n.type==="treatment"?"Behandlung":"Pflege"}</div><div className="tl-text">{n.text}</div></div></div>)
        }
      </>}

      {dTab==="tx" && <>
        <button className="btn btn-p btn-bl" style={{marginBottom:12}} onClick={()=>setModal("addTx")}><I.Plus s={14}/> Behandlung planen</button>
        {h.treatments.map(t=>(
          <div key={t.id} className={`tx ${t.status}`}>
            <div className={`tx-s ${t.status}`}>{t.status==="done"?<I.Check s={12}/>:<I.Cal s={12}/>}</div>
            <div style={{flex:1}}><div className="tx-type">{t.type}</div><div className="tx-detail">{t.method} · {fd(t.date)}</div><div className="tx-detail">{t.dose}</div>{t.notes&&<div className="tx-detail" style={{fontStyle:"italic"}}>{t.notes}</div>}</div>
          </div>
        ))}
      </>}

      {dTab==="queen" && <>
        <div style={{marginBottom:10,padding:12,background:"rgba(245,158,11,0.08)",borderRadius:"var(--rs)",display:"flex",alignItems:"center",gap:10,border:"1px solid rgba(245,158,11,0.15)"}}>
          <I.Queen s={18}/><div><div style={{fontWeight:700,fontSize:13}}>Aktuelle Königin: {h.qName}</div><div style={{fontSize:11,color:"var(--amber)"}}>Gezeichnet {h.qColor} · seit {h.qYear}</div></div>
        </div>
        <div style={{fontSize:10,fontWeight:700,color:"var(--fg4)",textTransform:"uppercase",letterSpacing:0.5,marginBottom:6}}>Historie</div>
        {h.queenHist.map((q,i)=>(
          <div key={i} className="qc">
            <div className="qd-lg" style={{background:QCOLORS[q.color]||"#ccc"}}><I.Queen s={12}/></div>
            <div style={{flex:1}}><div style={{fontWeight:700,fontSize:13,display:"flex",gap:6,alignItems:"center"}}>{q.name} <span style={{fontSize:9,fontWeight:700,background:"rgba(245,158,11,0.15)",color:"var(--amber)",padding:"1px 5px",borderRadius:6}}>{q.year}</span>{i===0&&<span style={{fontSize:8,fontWeight:800,color:"var(--green)",textTransform:"uppercase"}}>aktiv</span>}</div><div style={{fontSize:11,color:"var(--fg4)"}}>{q.origin}</div>{q.notes&&<div style={{fontSize:11,color:"var(--fg4)",fontStyle:"italic"}}>{q.notes}</div>}</div>
          </div>
        ))}
      </>}

      {dTab==="cam" && <>
        <div className="cam-box" onClick={simulateAnalysis}>
          {analyzing ? (
            <div style={{padding:20}}>
              <div className="rec-pulse" style={{fontSize:36,marginBottom:8}}>🔬</div>
              <div style={{fontWeight:700,fontSize:14}}>Analysiere Brutwabe...</div>
              <div style={{fontSize:12,color:"var(--fg4)",marginTop:4}}>KI wertet Bild aus</div>
            </div>
          ) : (
            <>
              <I.Cam s={36}/><div style={{fontWeight:700,fontSize:14,marginTop:8}}>Brutwabe fotografieren</div>
              <div style={{fontSize:12,color:"var(--fg4)",marginTop:4}}>KI erkennt Krankheiten, Schwarmzellen & Brutmuster</div>
            </>
          )}
        </div>
        {analysisResult && (
          <div className="analysis" style={{marginTop:10}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <span style={{fontWeight:700,fontSize:14}}>🔬 Analyse-Ergebnis</span>
              <span className="tag tag-s">{analysisResult.confidence}% Konfidenz</span>
            </div>
            <div className="analysis-row"><span style={{color:"var(--fg4)"}}>Gesundheit</span><span style={{fontWeight:700,color:"var(--green)"}}>{analysisResult.health}</span></div>
            <div className="analysis-row"><span style={{color:"var(--fg4)"}}>Brut</span><span style={{fontWeight:600}}>{analysisResult.brood}</span></div>
            <div className="analysis-row"><span style={{color:"var(--fg4)"}}>Varroa-Schätzung</span><span style={{fontWeight:600}}>{analysisResult.varroa}</span></div>
            <div className="analysis-row"><span style={{color:"var(--fg4)"}}>Königin</span><span style={{fontWeight:600}}>{analysisResult.queen}</span></div>
            <div className="analysis-row"><span style={{color:"var(--fg4)"}}>Auffälligkeiten</span><span style={{fontWeight:600,color:"var(--green)"}}>{analysisResult.issues}</span></div>
            <div style={{marginTop:8}}>{analysisResult.tips.map((t,i)=><div key={i} style={{fontSize:11,color:"var(--fg3)",padding:"3px 0"}}>💡 {t}</div>)}</div>
          </div>
        )}
        {h.photos.length>0 && <>
          <div style={{fontSize:10,fontWeight:700,color:"var(--fg4)",textTransform:"uppercase",letterSpacing:0.5,margin:"12px 0 6px"}}>Bisherige Analysen</div>
          {h.photos.map(p=>(
            <div key={p.id} className="cd" style={{padding:10}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontWeight:700,fontSize:12}}>{p.label}</span><span style={{fontSize:10,color:"var(--fg4)"}}>{fd(p.date)}</span></div>
              <div style={{fontSize:11,color:"var(--fg3)"}}>Gesundheit: <strong style={{color:p.analysis.health==="gut"?"var(--green)":"var(--amber)"}}>{p.analysis.health}</strong> · {p.analysis.brood}{p.analysis.issues&&<> · <span style={{color:"var(--red)"}}>{p.analysis.issues}</span></>}</div>
            </div>
          ))}
        </>}
      </>}

      {dTab==="sensor" && <>
        <div className="sensor-g">
          <div className="sensor-cd">
            <div style={{fontSize:9,fontWeight:700,color:"var(--fg4)"}}>⚖️ GEWICHT</div>
            <div className="sensor-v" style={{color:"var(--amber)"}}>{h.sensor.weight.slice(-1)[0].toFixed(1)}<span style={{fontSize:12}}>kg</span></div>
            <div className="sensor-chart">{h.sensor.weight.map((v,i)=><div key={i} className="sensor-bar" style={{height:`${((v-Math.min(...h.sensor.weight))/(Math.max(...h.sensor.weight)-Math.min(...h.sensor.weight)+1))*30+5}px`,background:i===h.sensor.weight.length-1?"var(--amber)":"rgba(245,158,11,0.25)"}}/>)}</div>
            <div style={{fontSize:9,color:"var(--green)",marginTop:4}}>↑ {(h.sensor.weight.slice(-1)[0]-h.sensor.weight[0]).toFixed(1)}kg / 7d</div>
          </div>
          <div className="sensor-cd">
            <div style={{fontSize:9,fontWeight:700,color:"var(--fg4)"}}>🌡️ TEMP</div>
            <div className="sensor-v" style={{color:"var(--red)"}}>{h.sensor.temp.slice(-1)[0]}<span style={{fontSize:12}}>°C</span></div>
            <div className="sensor-chart">{h.sensor.temp.map((v,i)=><div key={i} className="sensor-bar" style={{height:`${((v-Math.min(...h.sensor.temp))/(Math.max(...h.sensor.temp)-Math.min(...h.sensor.temp)+1))*30+5}px`,background:i===h.sensor.temp.length-1?"var(--red)":"rgba(248,113,113,0.25)"}}/>)}</div>
          </div>
          <div className="sensor-cd">
            <div style={{fontSize:9,fontWeight:700,color:"var(--fg4)"}}>💧 FEUCHTE</div>
            <div className="sensor-v" style={{color:"var(--blue)"}}>{h.sensor.humidity.slice(-1)[0]}<span style={{fontSize:12}}>%</span></div>
            <div className="sensor-chart">{h.sensor.humidity.map((v,i)=><div key={i} className="sensor-bar" style={{height:`${((v-Math.min(...h.sensor.humidity))/(Math.max(...h.sensor.humidity)-Math.min(...h.sensor.humidity)+1))*30+5}px`,background:i===h.sensor.humidity.length-1?"var(--blue)":"rgba(96,165,250,0.25)"}}/>)}</div>
          </div>
        </div>
        <div className="cd" style={{marginTop:10}}>
          <div style={{fontSize:12,fontWeight:700,marginBottom:6}}>📈 7-Tage-Gewichtsverlauf</div>
          <div style={{display:"flex",alignItems:"end",gap:4,height:80}}>
            {h.sensor.weight.map((v,i)=>(
              <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
                <span style={{fontSize:9,fontWeight:700,color:"var(--fg3)"}}>{v.toFixed(1)}</span>
                <div style={{width:"100%",background:i===h.sensor.weight.length-1?"var(--amber)":"rgba(245,158,11,0.2)",borderRadius:"3px 3px 0 0",height:`${((v-Math.min(...h.sensor.weight))/(Math.max(...h.sensor.weight)-Math.min(...h.sensor.weight)+0.1))*50+10}px`}}/>
                <span style={{fontSize:8,color:"var(--fg4)"}}>{["Mo","Di","Mi","Do","Fr","Sa","So"][i]}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="tip-cd" style={{marginTop:10}}>
          <div className="tip-title"><I.Zap s={14}/> Sensor-Tipp</div>
          <div className="tip-text">Gewichtszunahme von {(h.sensor.weight.slice(-1)[0]-h.sensor.weight[0]).toFixed(1)}kg in 7 Tagen deutet auf gute Tracht hin. Bei &gt;2kg/Tag Honigräume kontrollieren!</div>
        </div>
      </>}

      {dTab==="voice" && <>
        <button className="btn btn-p btn-bl" style={{marginBottom:12}} onClick={()=>setModal("voice")}><I.Mic s={14}/> Sprachnotiz aufnehmen</button>
        {h.voice.length===0?<div className="empty"><I.Mic s={36}/><p>Keine Sprachnotizen</p></div>:
          h.voice.map(v=>(
            <div key={v.id} className="vc">
              <div className="vc-icon"><I.Mic s={16}/></div>
              <div style={{flex:1}}><div style={{fontWeight:700,fontSize:12}}>{v.label}</div><div style={{fontSize:10,color:"var(--fg4)"}}>{fd(v.date)} · {v.dur}</div>
              <div className="waveform">{Array.from({length:24}).map((_,i)=><span key={i} style={{height:`${3+Math.random()*11}px`}}/>)}</div>
              {v.text&&<div style={{fontSize:11,color:"var(--fg4)",marginTop:4,fontStyle:"italic",lineHeight:1.4}}>„{v.text}"</div>}
              </div>
            </div>
          ))
        }
      </>}

      {dTab==="honey" && <>
        {h.honey.length===0?<div className="empty"><I.Drop s={36}/><p>Noch keine Erntedaten</p></div>:
          h.honey.map((hy,i)=>(
            <div key={i} className="cd">
              <div className="cd-h"><span className="cd-t">Ernte {hy.year}</span><span style={{fontFamily:"var(--fontd)",fontSize:22,color:"var(--amber)"}}>{hy.total}kg</span></div>
              <div style={{display:"flex",gap:12,alignItems:"end",height:70}}>
                {[{l:"Frühtracht",v:hy.spring,c:"var(--amber-light)"},{l:"Sommertracht",v:hy.summer,c:"var(--amber)"},{l:"Gesamt",v:hy.total,c:"var(--amber-dark)"}].map((b,j)=>(
                  <div key={j} style={{flex:1,textAlign:"center"}}>
                    <div style={{fontSize:12,fontWeight:700}}>{b.v}kg</div>
                    <div style={{height:`${b.v*1.2}px`,background:b.c,borderRadius:"4px 4px 0 0",marginTop:4}}/>
                    <div style={{fontSize:9,color:"var(--fg4)",marginTop:4}}>{b.l}</div>
                  </div>
                ))}
              </div>
            </div>
          ))
        }
      </>}

      {dTab==="qr" && (
        <div className="cd">
          <div className="qr-box">
            <div className="qr-grid">{qrCells.current.map((on,i)=><div key={i} className={`qr-c ${on?"on":"off"}`}/>)}</div>
            <div style={{fontSize:11,fontWeight:700,color:"var(--fg4)",letterSpacing:1}}>{h.qr}</div>
            <p style={{fontSize:11,color:"var(--fg4)",textAlign:"center",lineHeight:1.5}}>QR-Code am Beutendeckel scannen oder NFC-Tag nutzen.</p>
            <div style={{display:"flex",gap:6,marginTop:6}}>
              <button className="btn btn-s btn-sm"><I.QR s={12}/> QR drucken</button>
              <button className="btn btn-s btn-sm">NFC schreiben</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );};

  // ━━━ TREATMENTS OVERVIEW ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const renderTreatments = () => {
    const all = hives.flatMap(h=>h.treatments.map(t=>({...t,hName:h.name,hId:h.id,hColor:h.color,hNum:h.num}))).sort((a,b)=>new Date(a.date)-new Date(b.date));
    const planned = all.filter(t=>t.status==="planned"), done = all.filter(t=>t.status==="done");
    return (
    <div className="fin">
      <div className="st" style={{marginTop:2}}><I.Heart s={16}/> Behandlungsplan</div>
      {planned.length>0 && <>
        <div style={{fontSize:10,fontWeight:700,color:"var(--amber)",textTransform:"uppercase",letterSpacing:0.5,marginBottom:6}}>Geplant ({planned.length})</div>
        {planned.map(t=>(
          <div key={t.id} className="tx planned">
            <div className="tx-s planned"><I.Cal s={12}/></div>
            <div style={{flex:1}}><div className="tx-type" style={{display:"flex",alignItems:"center",gap:5}}><span style={{width:14,height:14,borderRadius:4,background:t.hColor,display:"inline-flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:7,fontWeight:800}}>{t.hNum}</span>{t.hName} — {t.type}</div><div className="tx-detail">{t.method} · {fd(t.date)}</div><div className="tx-detail">{t.dose}</div></div>
          </div>
        ))}
      </>}
      {done.length>0 && <>
        <div style={{fontSize:10,fontWeight:700,color:"var(--green)",textTransform:"uppercase",letterSpacing:0.5,margin:"12px 0 6px"}}>Erledigt ({done.length})</div>
        {done.map(t=>(
          <div key={t.id} className="tx done">
            <div className="tx-s done"><I.Check s={12}/></div>
            <div style={{flex:1}}><div className="tx-type" style={{display:"flex",alignItems:"center",gap:5}}><span style={{width:14,height:14,borderRadius:4,background:t.hColor,display:"inline-flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:7,fontWeight:800}}>{t.hNum}</span>{t.hName} — {t.type}</div><div className="tx-detail">{t.method} · {fd(t.date)}</div></div>
          </div>
        ))}
      </>}
    </div>
  );};

  // ━━━ WEATHER ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const renderWeather = () => (
    <div className="fin">
      <div className="st" style={{marginTop:2}}><I.Sun s={16}/> Flugwetter</div>
      <div className="cd" style={{textAlign:"center",marginBottom:10}}>
        <div style={{fontSize:42}}>☀️</div>
        <div style={{fontFamily:"var(--fontd)",fontSize:34}}>{wx[0].temp}°C</div>
        <div style={{fontSize:12,color:"var(--fg3)"}}>Hamburg · Sonnig</div>
        <div style={{display:"flex",justifyContent:"center",gap:14,marginTop:6}}>
          <span style={{fontSize:11,color:"var(--fg4)"}}>💨 {wx[0].wind} km/h</span>
          <span style={{fontSize:11,color:"var(--fg4)"}}>💧 45%</span>
          <span style={{fontSize:11,color:"var(--fg4)"}}>🌡 5°–13°</span>
        </div>
        <div style={{marginTop:8,padding:"6px 10px",background:"rgba(52,211,153,0.1)",borderRadius:"var(--rxs)"}}>
          <span style={{fontSize:11,fontWeight:700,color:"var(--green)"}}>✓ Gutes Flugwetter ab 10°C</span>
        </div>
      </div>
      <div className="wx-strip">
        {wx.map((w,i)=>(
          <div key={i} className={`wx-day ${i===0?"today":""}`}>
            <div className="wx-name">{i===0?"Heute":w.day}</div>
            <div className="wx-icon">{w.icon}</div>
            <div className="wx-temp">{w.temp}°</div>
            <div className="wx-det">💨 {w.wind}</div>
            <div className="wx-det">🌧 {w.rain}</div>
          </div>
        ))}
      </div>

      <div className="st"><I.Flower s={16}/> Trachtprognose</div>
      <div className="cd">
        <div className="nb">{NECTAR.map((m,i)=><div key={i} className={`nb-c ${i===cm?"cur":""}`}><div className="nb-f" style={{height:`${m.i*12}px`,background:i===cm?"linear-gradient(to top, var(--amber), #FCD34D)":`rgba(245,158,11,${0.1+m.i*0.1})`}}/><span className="nb-l">{m.m}</span></div>)}</div>
        <div style={{marginTop:10,fontSize:12,color:"var(--fg3)",lineHeight:1.6}}>
          <strong style={{color:"var(--fg)"}}>Aktuelle Tracht (März):</strong> Weide, Krokus und Löwenzahn. Erste Pollenquellen aktiv. Futterstand prüfen!
        </div>
      </div>

      {/* Flight Radius */}
      <div className="st"><I.Map s={16}/> Flugradiuskarte</div>
      <div className="radius-map">
        <div className="radius-circles">
          <div className="radius-dot"/>
          {[{r:30,l:"500m",c:"var(--green)"},{r:60,l:"1km",c:"var(--amber)"},{r:100,l:"3km",c:"var(--fg4)"}].map((c,i)=>(
            <div key={i} className="radius-circle" style={{width:c.r*2,height:c.r*2,borderColor:c.c,opacity:0.5}}>
              <span className="radius-label" style={{top:-14,left:"50%",transform:"translateX(-50%)"}}>{c.l}</span>
            </div>
          ))}
        </div>
        <div style={{position:"absolute",bottom:8,left:8,right:8,display:"flex",gap:4}}>
          {["🌳 Stadtpark","🌿 Altonaer Volkspark","🌸 Schrebergärten"].map((p,i)=><span key={i} style={{fontSize:8,background:"rgba(0,0,0,0.6)",color:"white",padding:"2px 6px",borderRadius:8}}>{p}</span>)}
        </div>
      </div>
    </div>
  );

  // ━━━ LEARN ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const YEAR_TASKS = [
    {m:0,icon:"❄️",tasks:["Flugloch beobachten","Futterstand schätzen","Mäusegitter prüfen"]},
    {m:1,icon:"🌱",tasks:["Reinigungsflug beobachten","Totenfall kontrollieren","Oxalsäure (wenn brutfrei)"]},
    {m:2,icon:"🌸",tasks:["Erste Durchsicht","Futterstand prüfen","Drohnenrahmen einsetzen"]},
    {m:3,icon:"🌼",tasks:["Honigräume aufsetzen","Schwarmkontrolle starten","Wöchentlich kontrollieren"]},
    {m:4,icon:"🐝",tasks:["Schwarmkontrolle!","Ableger bilden","Mai-Honig schleudern"]},
    {m:5,icon:"🌿",tasks:["Honig schleudern","Schwarmkontrolle","Ameisensäure vorbereiten"]},
    {m:6,icon:"☀️",tasks:["Letzte Schleuderung","Ameisensäure-Behandlung","Auffüttern beginnen"]},
    {m:7,icon:"🍂",tasks:["Auffüttern abschließen","Varroakontrolle","Weiselrichtigkeit prüfen"]},
    {m:8,icon:"🍁",tasks:["Mäusegitter anbringen","Flugloch einengen","Gewicht kontrollieren"]},
    {m:9,icon:"🌧️",tasks:["Sturmschutz prüfen","Futterstand schätzen","Winterruhe beginnt"]},
    {m:10,icon:"🌫️",tasks:["Oxalsäure planen","Flugloch frei halten","Nicht stören!"]},
    {m:11,icon:"❄️",tasks:["Oxalsäure (brutfrei)","Jahresrückblick","Nächstes Jahr planen"]},
  ];

  const renderLearn = () => (
    <div className="fin">
      <div className="st" style={{marginTop:2}}><I.Book s={16}/> Dein Bienenjahr</div>

      <div className="year-tl">
        {YEAR_TASKS.map((m,i)=>(
          <div key={i} className={`year-m ${i===learnMonth?"active":""} ${i<cm?"past":""}`} onClick={()=>setLearnMonth(i)}>
            <div className="ym-icon">{m.icon}</div>
            <div className="ym-l">{NECTAR[i].m}</div>
          </div>
        ))}
      </div>

      <div className="cd">
        <div style={{fontFamily:"var(--fontd)",fontSize:18,marginBottom:8}}>{YEAR_TASKS[learnMonth].icon} {MONTHS_DE[learnMonth]}</div>
        {YEAR_TASKS[learnMonth].tasks.map((t,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 0",borderBottom:i<YEAR_TASKS[learnMonth].tasks.length-1?"1px solid var(--bg3)":"none"}}>
            <div style={{width:22,height:22,borderRadius:6,border:"2px solid var(--bg4)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              {learnMonth<cm&&<I.Check s={12}/>}
            </div>
            <span style={{fontSize:13,fontWeight:600,color:learnMonth<cm?"var(--fg4)":"var(--fg)"}}>{t}</span>
          </div>
        ))}
      </div>

      {TIPS[learnMonth] && (
        <div className="tip-cd">
          <div className="tip-title"><I.Leaf s={14}/> {TIPS[learnMonth].title}</div>
          <div className="tip-text">{TIPS[learnMonth].text}</div>
        </div>
      )}

      {/* Mentor Matching */}
      <div className="st"><I.Users s={16}/> Imkerpate finden</div>
      <div className="cd">
        <div style={{fontSize:12,color:"var(--fg3)",marginBottom:10}}>Erfahrene Imker*innen in deiner Nähe, die Neulinge begleiten.</div>
        {[{name:"Margarete S.",exp:"12 Jahre",dist:"0.8km",spec:"Stadtimkerei, Buckfast"},{name:"Thomas R.",exp:"25 Jahre",dist:"2.1km",spec:"Demeter, Wesensgemäße Bienenhaltung"}].map((m,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:i===0?"1px solid var(--bg3)":"none"}}>
            <div style={{width:36,height:36,borderRadius:"50%",background:"var(--bg4)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:14}}>{m.name[0]}</div>
            <div style={{flex:1}}><div style={{fontWeight:700,fontSize:13}}>{m.name}</div><div style={{fontSize:10,color:"var(--fg4)"}}>{m.exp} · {m.dist} · {m.spec}</div></div>
            <button className="btn btn-p btn-sm">Anfragen</button>
          </div>
        ))}
      </div>

      {/* Urban Checklist */}
      <div className="st"><I.Map s={16}/> Stadt-Checkliste</div>
      <div className="cd">
        <div style={{marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontSize:11,color:"var(--fg4)"}}>{urbanChecks.filter(c=>c.done).length}/{urbanChecks.length} erledigt</span>
          <div className="cmp-bar" style={{width:80}}><div className="cmp-fill" style={{width:`${(urbanChecks.filter(c=>c.done).length/urbanChecks.length)*100}%`,background:"var(--green)"}}/></div>
        </div>
        {urbanChecks.map(c=>(
          <div key={c.id} className="check-item">
            <div className={`check-box ${c.done?"done":""}`} onClick={()=>toggleCheck(c.id)}>{c.done&&<I.Check s={12}/>}</div>
            <div><div className="check-text" style={{textDecoration:c.done?"line-through":"none",opacity:c.done?0.5:1}}>{c.text}</div><div className="check-info">{c.info}</div></div>
          </div>
        ))}
      </div>
    </div>
  );

  // ━━━ COMMUNITY ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const renderCommunity = () => (
    <div className="fin">
      <div className="st" style={{marginTop:2}}><I.Users s={16}/> Kiez-Imkerei</div>

      <div className="tabs" style={{marginBottom:12}}>
        {[{k:"feed",l:"🗞️ Feed"},{k:"swarm",l:"🌀 Schwarmfang"},{k:"exchange",l:"🔄 Tausch"},{k:"members",l:"👥 Verein"}].map(t=>(
          <button key={t.k} className={`tab ${communityTab===t.k?"a":""}`} onClick={()=>setCommunityTab(t.k)}>{t.l}</button>
        ))}
      </div>

      {communityTab==="feed" && <>
        <button className="btn btn-p btn-bl" style={{marginBottom:10}}><I.Plus s={14}/> Beitrag teilen</button>
        {COMMUNITY_FEED.map(f=>(
          <div key={f.id} className="feed-cd">
            <div className="feed-top">
              <div className="feed-av">{f.user[0]}</div>
              <div style={{flex:1}}><div className="feed-user">{f.user} <span className={`feed-type ${f.type}`}>{f.type==="swarm"?"Schwarm":f.type==="report"?"Bericht":"Event"}</span></div><div className="feed-meta">{f.loc} · {f.time}</div></div>
            </div>
            <div className="feed-text">{f.text}</div>
            <div className="feed-actions">
              <button className="feed-act">❤️ {f.likes}</button>
              <button className="feed-act">💬 Kommentar</button>
              <button className="feed-act"><I.Share s={12}/> Teilen</button>
            </div>
          </div>
        ))}
      </>}

      {communityTab==="swarm" && <>
        <div className="cd" style={{borderLeft:"3px solid var(--red)"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}><I.Bell s={16}/><span style={{fontWeight:700,fontSize:14,color:"var(--red)"}}>Schwarm-Alerts</span></div>
          <div style={{fontSize:12,color:"var(--fg3)",marginBottom:10}}>Erhalte Push-Benachrichtigungen wenn Schwärme in deiner Nähe gemeldet werden.</div>
          <button className="btn btn-d btn-sm">🔔 Alerts aktivieren</button>
        </div>
        <div className="cd" style={{marginTop:6}}>
          <div style={{fontWeight:700,fontSize:13,marginBottom:6}}>📍 Aktuelle Schwarm-Meldungen</div>
          {[{loc:"Ottensen, Am Fischmarkt",time:"vor 2h",status:"offen"},{loc:"Eimsbüttel, Eppendorfer Weg",time:"vor 6h",status:"gefangen"}].map((s,i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:i===0?"1px solid var(--bg3)":"none",fontSize:12}}>
              <div><div style={{fontWeight:600}}>{s.loc}</div><div style={{color:"var(--fg4)"}}>{s.time}</div></div>
              <span className={`tag ${s.status==="offen"?"tag-alert":"tag-s"}`}>{s.status}</span>
            </div>
          ))}
        </div>
      </>}

      {communityTab==="exchange" && <>
        <div className="cd">
          <div style={{fontWeight:700,fontSize:13,marginBottom:8}}>🔄 Tauschbörse</div>
          {[{user:"Lena K.",type:"Biete",item:"2 Ableger (Carnica, 2026)",loc:"Ottensen"},{user:"Thomas R.",type:"Suche",item:"Buckfast-Königin, standbegattet",loc:"Eppendorf"},{user:"Marc B.",type:"Biete",item:"Leere Zargen Dadant, 5 Stück",loc:"Barmbek"}].map((x,i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",padding:"8px 0",borderBottom:i<2?"1px solid var(--bg3)":"none"}}>
              <div><span className={`tag ${x.type==="Biete"?"tag-s":"tag-m"}`} style={{marginRight:6}}>{x.type}</span><span style={{fontSize:12,fontWeight:600}}>{x.item}</span><div style={{fontSize:10,color:"var(--fg4)",marginTop:2}}>{x.user} · {x.loc}</div></div>
              <button className="btn btn-s btn-sm">Kontakt</button>
            </div>
          ))}
        </div>
      </>}

      {communityTab==="members" && <>
        <div className="cd">
          <div style={{fontSize:12,color:"var(--fg3)",marginBottom:10}}>Teile dein Stockbuch mit Familie, Imkerpaten oder Vereinsmitgliedern.</div>
          <div style={{display:"flex",gap:6}}><button className="btn btn-p btn-sm"><I.Plus s={12}/> Einladen</button><button className="btn btn-s btn-sm">Link teilen</button></div>
        </div>
        {[{name:"David",role:"Imker",av:"D",active:true},{name:"Jonas",role:"Helfer",av:"J",active:true},{name:"Maria",role:"Vereinsmitglied",av:"M",active:false}].map((m,i)=>(
          <div key={i} className="cd" style={{display:"flex",alignItems:"center",gap:10,padding:10}}>
            <div style={{width:36,height:36,borderRadius:"50%",background:"var(--bg4)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700}}>{m.av}</div>
            <div style={{flex:1}}><div style={{fontWeight:700,fontSize:13}}>{m.name}</div><div style={{fontSize:10,color:"var(--fg4)"}}>{m.role}</div></div>
            <div style={{width:8,height:8,borderRadius:"50%",background:m.active?"var(--green)":"var(--bg4)"}}/>
          </div>
        ))}
      </>}
    </div>
  );

  // ━━━ GAMIFICATION & HONEY BIZ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const renderHoneyBiz = () => (
    <div className="fin">
      <div className="tabs" style={{marginBottom:12}}>
        {[{k:"overview",l:"📊 Übersicht"},{k:"customers",l:"🤝 Kunden"},{k:"labels",l:"🏷️ Etiketten"},{k:"achievements",l:"🏆 Erfolge"}].map(t=>(
          <button key={t.k} className={`tab ${honeyTab===t.k?"a":""}`} onClick={()=>setHoneyTab(t.k)}>{t.l}</button>
        ))}
      </div>

      {honeyTab==="overview" && <>
        <div className="st" style={{marginTop:2}}><I.Jar s={16}/> Honig-Business</div>
        <div className="stats" style={{gridTemplateColumns:"repeat(3,1fr)"}}>
          <div className="stat"><div className="stat-v" style={{fontSize:20}}>{totalHoney.toFixed(0)}<span style={{fontSize:10}}>kg</span></div><div className="stat-l">Gesamt</div></div>
          <div className="stat"><div className="stat-v" style={{fontSize:20}}>102</div><div className="stat-l">Gläser</div></div>
          <div className="stat"><div className="stat-v" style={{fontSize:20}}>726<span style={{fontSize:10}}>€</span></div><div className="stat-l">Umsatz</div></div>
        </div>

        <div className="cd">
          <div style={{fontSize:12,fontWeight:700,marginBottom:8}}>Vergleich mit Region Hamburg</div>
          {[{l:"Dein Ertrag",v:totalHoney,max:150,c:"var(--amber)"},{l:"⌀ Hamburg",v:95,max:150,c:"var(--fg4)"},{l:"Top 10%",v:140,max:150,c:"var(--green)"}].map((b,i)=>(
            <div key={i} style={{marginBottom:8}}>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:11,marginBottom:2}}><span style={{color:"var(--fg3)"}}>{b.l}</span><span style={{fontWeight:700}}>{b.v.toFixed?b.v.toFixed(0):b.v}kg</span></div>
              <div className="cmp-bar"><div className="cmp-fill" style={{width:`${(b.v/b.max)*100}%`,background:b.c}}/></div>
            </div>
          ))}
          <div style={{fontSize:10,color:"var(--fg4)",marginTop:6}}>Deine Völker liegen 28% über dem Hamburger Durchschnitt! 🎉</div>
        </div>

        <div className="cd">
          <div style={{fontSize:12,fontWeight:700,marginBottom:8}}>📦 Lagerbestand</div>
          <div style={{display:"flex",gap:8}}>
            {[{l:"500g Gläser",v:42,c:"var(--amber)"},{l:"250g Gläser",v:36,c:"var(--amber-light)"},{l:"Deckel",v:80,c:"var(--fg4)"}].map((x,i)=>(
              <div key={i} style={{flex:1,textAlign:"center"}}>
                <div style={{fontFamily:"var(--fontd)",fontSize:20}}>{x.v}</div>
                <div style={{fontSize:9,color:"var(--fg4)"}}>{x.l}</div>
              </div>
            ))}
          </div>
        </div>
      </>}

      {honeyTab==="customers" && <>
        <div className="st" style={{marginTop:2}}>🤝 Kunden</div>
        <button className="btn btn-p btn-bl" style={{marginBottom:10}}><I.Plus s={14}/> Kunde hinzufügen</button>
        {HONEY_CUSTOMERS.map(c=>(
          <div key={c.id} className="cust">
            <div style={{width:36,height:36,borderRadius:8,background:"rgba(245,158,11,0.15)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,color:"var(--amber)"}}>
              {c.name[0]}
            </div>
            <div className="cust-info">
              <div className="cust-name">{c.name} <span className="tag tag-i" style={{fontSize:8}}>{c.type}</span></div>
              <div className="cust-detail">{c.jars} Gläser · {c.price}€/Glas · zuletzt {fd(c.last)}</div>
            </div>
            <div style={{fontFamily:"var(--fontd)",fontSize:14,color:"var(--amber)"}}>{(c.jars*c.price).toFixed(0)}€</div>
          </div>
        ))}
      </>}

      {honeyTab==="labels" && <>
        <div className="st" style={{marginTop:2}}>🏷️ Etiketten-Generator</div>
        <div className="label-preview">
          <div style={{fontSize:8,fontWeight:700,color:"var(--fg4)",letterSpacing:2,textTransform:"uppercase"}}>Deutscher Honig</div>
          <div style={{fontFamily:"var(--fontd)",fontSize:24,margin:"6px 0",color:"var(--amber)"}}>Stadtgold</div>
          <div style={{fontSize:10,color:"var(--fg3)"}}>Frühtracht 2026 · Hamburg-Altona</div>
          <div style={{width:60,height:1,background:"var(--amber)",margin:"8px auto"}}/>
          <div style={{fontSize:9,color:"var(--fg4)"}}>Imkerei David · Los-Nr. F2026-001</div>
          <div style={{fontSize:8,color:"var(--fg4)",marginTop:4}}>500g · Mindestens haltbar bis: 03/2028</div>
        </div>
        <div style={{display:"flex",gap:6,marginTop:10}}>
          <button className="btn btn-p btn-sm btn-bl">🖨️ Etiketten drucken</button>
          <button className="btn btn-s btn-sm btn-bl">✏️ Anpassen</button>
        </div>
        <div className="tip-cd" style={{marginTop:10}}>
          <div className="tip-title"><I.Alert s={14}/> Pflichtangaben</div>
          <div className="tip-text">Los-Nummer, Gewicht, MHD, Name/Anschrift des Imkers, Ursprungsland und Honigsorte sind gesetzlich vorgeschrieben.</div>
        </div>
      </>}

      {honeyTab==="achievements" && <>
        <div className="st" style={{marginTop:2}}><I.Trophy s={16}/> Achievements</div>
        <div className="streak" style={{marginBottom:12}}>
          <div className="streak-fire">🔥</div>
          <div><div className="streak-num">8 Wochen</div><div className="streak-label">Durchsicht-Streak</div></div>
        </div>
        {ACHIEVEMENTS.map(a=>(
          <div key={a.id} className={`ach ${a.done?"done":""}`}>
            <div className="ach-icon" style={{opacity:a.done?1:0.4}}>{a.icon}</div>
            <div className="ach-info">
              <div className="ach-title" style={{color:a.done?"var(--amber)":"var(--fg)"}}>{a.title}</div>
              <div className="ach-desc">{a.desc}</div>
              {!a.done && a.progress!==undefined && (
                <div className="ach-bar"><div className="ach-fill" style={{width:`${Math.min((a.progress/a.total)*100,100)}%`}}/></div>
              )}
              {!a.done && a.progress!==undefined && <div style={{fontSize:9,color:"var(--fg4)",marginTop:2}}>{a.progress}/{a.total}</div>}
            </div>
            {a.done && <span style={{color:"var(--green)"}}><I.Check s={16}/></span>}
          </div>
        ))}

        <div className="st">📊 Saison-Rückblick 2025</div>
        <div className="cd">
          {[{l:"Durchsichten",v:"47",c:"var(--amber)"},{l:"Behandlungen",v:"6",c:"var(--red)"},{l:"Honigernten",v:"4",c:"var(--amber-dark)"},{l:"Sprachnotizen",v:"23",c:"var(--purple)"}].map((s,i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:i<3?"1px solid var(--bg3)":"none",fontSize:12}}>
              <span style={{color:"var(--fg3)"}}>{s.l}</span><span style={{fontWeight:700,color:s.c}}>{s.v}</span>
            </div>
          ))}
        </div>
      </>}
    </div>
  );

  // ━━━ MODALS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const renderModal = () => {
    if(!modal) return null;
    return (
      <div className="modal-o" onClick={e=>{if(e.target===e.currentTarget)setModal(null);}}>
        <div className="modal-c">
          <div className="modal-h"/>

          {modal==="addHive" && <>
            <div className="modal-t">Neues Volk</div>
            <div className="fg"><label className="fl">Name</label><input id="mhn" className="fi" placeholder="z.B. Linde, Kastanie..."/></div>
            <div className="fg"><label className="fl">Standort</label><input id="mhl" className="fi" placeholder="z.B. Dachterrasse, Hinterhof..."/></div>
            <div className="fr"><div className="fg"><label className="fl">Rähmchen</label><input id="mhf" type="number" className="fi" defaultValue="10"/></div><div className="fg"><label className="fl">Stärke</label><select id="mhs" className="fsel"><option value="stark">Stark</option><option value="mittel">Mittel</option><option value="schwach">Schwach</option></select></div></div>
            <div style={{fontSize:10,fontWeight:700,color:"var(--fg4)",textTransform:"uppercase",letterSpacing:0.5,margin:"8px 0 6px"}}>Königin</div>
            <div className="fr"><div className="fg"><label className="fl">Name</label><input id="mqn" className="fi" placeholder="Name"/></div><div className="fg"><label className="fl">Jahr</label><input id="mqy" type="number" className="fi" defaultValue="2026"/></div></div>
            <div className="fr"><div className="fg"><label className="fl">Farbe</label><select id="mqc" className="fsel">{Object.keys(QCOLORS).map(c=><option key={c} value={c}>{c}</option>)}</select></div><div className="fg"><label className="fl">Herkunft</label><input id="mqo" className="fi" placeholder="Herkunft"/></div></div>
            <button className="btn btn-p btn-bl" style={{marginTop:6}} onClick={()=>{
              const g=id=>document.getElementById(id)?.value||"";
              addHiveFromModal({name:g("mhn"),loc:g("mhl"),frames:g("mhf"),strength:g("mhs"),qName:g("mqn"),qYear:g("mqy"),qColor:g("mqc"),qOrigin:g("mqo")});
            }}><I.Plus s={14}/> Volk anlegen</button>
          </>}

          {modal==="addNote" && <>
            <div className="modal-t">Neuer Eintrag</div>
            <div className="fg"><label className="fl">Typ</label><select id="mnt" className="fsel"><option value="inspection">Durchsicht</option><option value="treatment">Behandlung</option><option value="management">Pflege / Sonstiges</option></select></div>
            <div className="fg"><label className="fl">Notiz</label><textarea id="mnx" className="fta" placeholder="Was hast du beobachtet?"/></div>
            <button className="btn btn-p btn-bl" onClick={()=>{const t=document.getElementById("mnt")?.value,x=document.getElementById("mnx")?.value;addNoteFromModal(t,x);}}><I.Check s={14}/> Speichern</button>
          </>}

          {modal==="addTx" && <>
            <div className="modal-t">Behandlung planen</div>
            <div className="fg"><label className="fl">Behandlung</label><select id="txt" className="fsel"><option>Ameisensäure</option><option>Oxalsäure</option><option>Milchsäure</option><option>Thymol</option><option>Drohnenbrut schneiden</option></select></div>
            <div className="fr"><div className="fg"><label className="fl">Methode</label><input id="txm" className="fi" placeholder="z.B. Langzeit"/></div><div className="fg"><label className="fl">Datum</label><input id="txd" type="date" className="fi" defaultValue={new Date().toISOString().split("T")[0]}/></div></div>
            <div className="fg"><label className="fl">Dosis</label><input id="txo" className="fi" placeholder="z.B. 200ml 60%"/></div>
            <div className="fg"><label className="fl">Notizen</label><textarea id="txn" className="fta" placeholder="Weitere Hinweise..."/></div>
            <button className="btn btn-p btn-bl" onClick={()=>{const g=id=>document.getElementById(id)?.value||"";addTxFromModal({type:g("txt"),method:g("txm"),date:g("txd"),dose:g("txo"),notes:g("txn")});}}><I.Check s={14}/> Speichern</button>
          </>}

          {modal==="voice" && <>
            <div className="modal-t">Sprachnotiz</div>
            <div style={{textAlign:"center",padding:"20px 0"}}>
              {rec ? <>
                <div className="rec-pulse" style={{width:72,height:72,borderRadius:"50%",background:"var(--red)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px",color:"white"}}><I.Mic s={28}/></div>
                <div style={{fontFamily:"var(--fontd)",fontSize:26}}>{Math.floor(recTime/60)}:{String(recTime%60).padStart(2,"0")}</div>
                <div style={{fontSize:12,color:"var(--red)",fontWeight:700,margin:"4px 0 14px"}}>Aufnahme läuft...</div>
                <button className="btn btn-d" onClick={stopRec}>■ Stopp & Speichern</button>
              </> : <>
                <div style={{width:72,height:72,borderRadius:"50%",background:"var(--purple)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px",color:"white",cursor:"pointer"}} onClick={startRec}><I.Mic s={28}/></div>
                <div style={{fontSize:13,color:"var(--fg4)"}}>Antippen zum Aufnehmen</div>
                <div style={{fontSize:11,color:"var(--fg4)",marginTop:8,lineHeight:1.5}}>Automatische Transkription und Zuordnung zu „{aHive?.name}".</div>
              </>}
            </div>
          </>}
        </div>
      </div>
    );
  };

  // ━━━ MAIN RENDER ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const navItems = [
    {k:"dashboard",icon:<I.Hive s={18}/>,l:"Völker"},
    {k:"treatments",icon:<I.Heart s={18}/>,l:"Behandlung"},
    {k:"weather",icon:<I.Sun s={18}/>,l:"Wetter"},
    {k:"learn",icon:<I.Book s={18}/>,l:"Lernen"},
    {k:"community",icon:<I.Users s={18}/>,l:"Kiez"},
    {k:"honey",icon:<I.Jar s={18}/>,l:"Honig"},
  ];

  return (
    <><style>{CSS}</style>
    <div className={`app ${dark?"":"light"}`}>
      <div className="hdr">
        <div className="hdr-top">
          <h1><I.Bee s={24}/> Apiary OS</h1>
          <div className="hdr-actions">
            <button className="hdr-btn" onClick={()=>setDark(d=>!d)}>{dark?<I.SunIcon s={14}/>:<I.Moon s={14}/>}</button>
            <button className="hdr-btn"><I.Bell s={14}/></button>
          </div>
        </div>
        <div className="hdr-sub">{hives.length} Völker · {pendingTx} Behandlungen geplant · 🔥 8 Wochen Streak</div>
      </div>

      <div className="cnt">
        {view==="dashboard" && renderDashboard()}
        {view==="detail" && renderDetail()}
        {view==="treatments" && renderTreatments()}
        {view==="weather" && renderWeather()}
        {view==="learn" && renderLearn()}
        {view==="community" && renderCommunity()}
        {view==="honey" && renderHoneyBiz()}
      </div>

      {view==="dashboard" && <button className="fab" onClick={()=>setModal("addHive")}><I.Plus s={22}/></button>}

      <div className="nav">
        {navItems.map(n=>(
          <button key={n.k} className={`nav-i ${view===n.k||(view==="detail"&&n.k==="dashboard")?"a":""}`} onClick={()=>{setView(n.k);setAHive(null);}}>
            {n.icon}{n.l}<div className="nav-dot"/>
          </button>
        ))}
      </div>

      {renderModal()}
    </div></>
  );
}
