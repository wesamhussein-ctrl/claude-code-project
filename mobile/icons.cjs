// يرسم أيقونات وشاشات البداية للأندرويد والآيفون: node mobile/icons.cjs
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const APP=path.resolve(__dirname,'../app'),A=__dirname+'/android/app/src/main/res/',I=__dirname+'/ios/App/App/Assets.xcassets/';
const font=fs.readFileSync(APP+'/fonts/lalezar-arabic-400-normal.woff2').toString('base64');
const plate='<circle cx="50" cy="50" r="38" fill="#1fc95f" stroke="#7fe6a3" stroke-width="1.6"/><circle cx="50" cy="50" r="33.5" fill="none" stroke="#0f8a3d" stroke-width="1"/><circle cx="50" cy="50" r="25" fill="#e3e2df" stroke="#fff" stroke-width="1.5"/><text x="50" y="58" text-anchor="middle" font-family="L" font-size="36" fill="#191919">ع</text>';
const jobs=[];const add=(f,w,h,d,bg)=>jobs.push({f,w,h,d,bg}); // d = قطر القرص بالبكسل
for(const [k,s] of [['mdpi',48],['hdpi',72],['xhdpi',96],['xxhdpi',144],['xxxhdpi',192]]){add(A+`mipmap-${k}/ic_launcher.png`,s,s,s*.8,'round');add(A+`mipmap-${k}/ic_launcher_round.png`,s,s,s*.8,'round');add(A+`mipmap-${k}/ic_launcher_foreground.png`,s*2.25,s*2.25,s*2.25*.56,'none');}
for(const [k,w,h] of [['mdpi',320,480],['hdpi',480,800],['xhdpi',720,1280],['xxhdpi',960,1600],['xxxhdpi',1280,1920]]){add(A+`drawable-port-${k}/splash.png`,w,h,w*.42,'fill');add(A+`drawable-land-${k}/splash.png`,h,w,w*.42,'fill');}
add(A+'drawable/splash.png',480,320,134,'fill');add(I+'AppIcon.appiconset/AppIcon-512@2x.png',1024,1024,790,'fill');for(const x of ['','-1','-2'])add(I+`Splash.imageset/splash-2732x2732${x}.png`,2732,2732,620,'fill');
(async()=>{const b=await chromium.launch();for(const j of jobs){const p=await b.newPage({viewport:{width:j.w,height:j.h}}),k=j.d/77.6;
await p.setContent(`<style>@font-face{font-family:L;src:url(data:font/woff2;base64,${font})}*{margin:0}html,body{background:transparent}svg{display:block}</style><svg width="${j.w}" height="${j.h}">${j.bg==='fill'?'<rect width="100%" height="100%" fill="#000"/>':j.bg==='round'?`<circle cx="${j.w/2}" cy="${j.h/2}" r="${j.w/2}" fill="#000"/>`:''}<g transform="translate(${j.w/2} ${j.h/2}) scale(${k}) translate(-50 -50)">${plate}</g></svg>`);
await p.evaluate(()=>document.fonts.load('30px L','ع'));await p.waitForTimeout(80);await p.screenshot({path:j.f,omitBackground:j.bg!=='fill'});await p.close();}await b.close();console.log(jobs.length+' images');})();
