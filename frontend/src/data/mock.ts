import type { Athlete } from "@/types";
export const sports=["Boxing","MMA","Football","Basketball","Tennis","Wrestling","Judo","Swimming","Athletics","Volleyball","Gymnastics","Weightlifting"];
export const athletes:Athlete[]=[
 {id:"aziz-karimov",name:"Aziz Karimov",username:"aziz.k",sport:"Boxing",location:"Tashkent, UZ",age:24,weight:75,experience:"Professional",rating:4.9,initials:"AK",verified:true},
 {id:"malika-saidova",name:"Malika Saidova",username:"malika.s",sport:"Athletics",location:"Samarkand, UZ",age:21,weight:58,experience:"Professional",rating:4.8,initials:"MS",verified:true},
 {id:"timur-volkov",name:"Timur Volkov",username:"timur.v",sport:"MMA",location:"Almaty, KZ",age:27,weight:84,experience:"Professional",rating:4.7,initials:"TV"},
 {id:"sofia-petrova",name:"Sofia Petrova",username:"sofia.p",sport:"Tennis",location:"Moscow, RU",age:19,weight:61,experience:"Advanced",rating:4.8,initials:"SP",verified:true},
 {id:"bekzod-rakhimov",name:"Bekzod Rakhimov",username:"bek.r",sport:"Wrestling",location:"Bukhara, UZ",age:23,weight:86,experience:"Advanced",rating:4.6,initials:"BR"},
 {id:"anna-kim",name:"Anna Kim",username:"anna.k",sport:"Swimming",location:"Bishkek, KG",age:20,weight:57,experience:"Professional",rating:4.7,initials:"AK"}
];
export const competitions=[
 {id:"central-boxing",name:"Central Asia Boxing Open",sport:"Boxing",date:"2027-02-18",location:"Tashkent Sports Arena",participants:128,prize:"$25,000",status:"upcoming"},
 {id:"silk-road-run",name:"Silk Road Athletics Cup",sport:"Athletics",date:"2027-03-06",location:"Samarkand Olympic Complex",participants:240,prize:"$18,000",status:"upcoming"},
 {id:"eagle-mma",name:"Eagle MMA Championship",sport:"MMA",date:"2027-03-22",location:"Almaty Arena",participants:64,prize:"$40,000",status:"upcoming"},
 {id:"open-mat",name:"International Open Mat",sport:"Wrestling",date:"2026-09-14",location:"Bukhara Sport Hall",participants:96,prize:"$15,000",status:"completed"}
];
export const achievements=[
 {id:"1",title:"National Boxing Championship",event:"Uzbekistan National Games",date:"2026-10-12",medal:"gold"},
 {id:"2",title:"Central Asia Open",event:"Regional Boxing Series",date:"2026-06-04",medal:"silver"},
 {id:"3",title:"Tashkent City Cup",event:"City Championship",date:"2025-11-19",medal:"gold"},
 {id:"4",title:"Youth Sports Festival",event:"National Youth Games",date:"2024-08-08",medal:"bronze"}
];
