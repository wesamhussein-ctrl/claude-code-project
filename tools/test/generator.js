const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>console.log('GENERR',e.message));
await p.goto(require('url').pathToFileURL(process.env.GEN).href); // GEN: مسار المولّد، خارج المستودع
await p.fill('#dev','ABCD-2345');await p.selectOption('#len','31');await p.click('#mk');const plain=await p.inputValue('#out');
await p.selectOption('#type','c');await p.selectOption('#goal','cut');await p.selectOption('#f1','side_delt');await p.selectOption('#f2','abs');await p.selectOption('#days','3');
await p.locator('#plan .day').first().locator('select').first().selectOption('bench_press');await p.locator('#plan .day').nth(1).locator('[data-del]').first().click();await p.locator('#plan .day').nth(2).locator('[data-add]').click();
await p.fill('#note','كتفك الأيمن أنزل من الأيسر | ابدأ به "دائماً"\nنم 8 ساعات <b>');await p.click('#mk');const course=await p.inputValue('#out');
const ids=await p.evaluate(()=>[...document.querySelectorAll('#plan .day')].map(d=>[...d.querySelectorAll('select')].map(s=>s.value)));
const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);console.log('gen',await p.innerText('#msg'),'len',course.length,'overflow',ov,JSON.stringify(ids));
await p.screenshot({path:'gen.png',fullPage:true});fs.writeFileSync('codes.json',JSON.stringify({plain,course,ids}));await b.close()})()
