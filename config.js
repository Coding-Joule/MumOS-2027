'use strict';
// Customize these defaults if you prefer editing source. The settings app can override them.
const DEFAULT={name:'Mum',memories:[{title:'A year of adventures',body:'Thank you for all the places we explored together this year.'},{title:'The little things',body:'Thank you for listening to my ideas, even the very long mathematical ones.'},{title:'My favourite teammate',body:'I’m glad we get to figure things out together.'}],future:['Hi Mum! I’m 15 now. I probably have even more projects than I did at nine. Thanks for letting me be curious.','Hi Mum! I’m 25. Whatever I’m doing, I hope you know how much your support shaped me.','Hi Mum! I’m 40. I still remember all the little things you did for me. Thank you.'],password:'evan',clue:'The name of the developer of this operating system.',ending:'Happy New Year, Mum! Thank you for everything you do for me. I hope 2027 brings you lots of happiness, rest, and adventures. I love you!',jokes:['Math module: permanently installed.','Curiosity: consuming 104% of system resources.','Bedtime negotiations: service unavailable.','Chores: pending… developer has been notified.','Love for Mum: overflow error.']};
let cfg;try{cfg={...DEFAULT,...JSON.parse(localStorage.getItem('mumos-config')||'{}')}}catch{cfg={...DEFAULT}};
if(window.MUMOS_IMPORTED)cfg={...cfg,...window.MUMOS_IMPORTED};


