import chromium from '@sparticuz/chromium'; import {chromium as pw} from 'playwright-core'; import http from 'http'; import fs from 'fs';
const P='/mnt/project-files/hindi-letter-writer/public/';
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0]; if(u=='/')u='/index.html'; try{r.setHeader('content-type',u.endsWith('html')?'text/html':u.endsWith('js')?'text/javascript':u.endsWith('png')?'image/png':'application/json');r.end(fs.readFileSync(P+u))}catch{r.statusCode=404;r.end()}}).listen(8101);
const b=await pw.launch({executablePath:await chromium.executablePath(),args:['--no-sandbox','--headless=shell']});
const ok=(n,c)=>console.log(c?'ok  ':'FAIL',n);
const c=await b.newContext({viewport:{width:360,height:740},deviceScaleFactor:2}); const p=await c.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8101/'); await p.screenshot({path:'/tmp/shots/home.png',fullPage:true});
const N=()=>p.click('button[type=submit]'), pick=(n,v)=>p.check(`[name="f-${n}"][value="${v}"]`);
await p.click('.card.blue'); await N(); ok('must state',await p.$('.err')); await pick('gov','central'); await N(); await N();
await pick('topic','work'); await N(); await p.fill('#f-t_about','नाली'); await N(); await p.uncheck('#f-points-0'); await p.uncheck('#f-points-1');
await p.click('text=पीछे');await p.click('text=पीछे'); await pick('topic','money'); await N(); ok('about reset',await p.inputValue('#f-t_about')==''); await p.fill('#f-t_about','छात्रवृत्ति'); await N(); ok('points reset',await p.isChecked('#f-points-0'));
for(let i=0;i<4;i++)await p.uncheck('#f-points-'+i); await N(); ok('needs one question',await p.$('.err')); await p.check('#f-points-2'); await N(); await N();
await pick('bpl','no'); await pick('pay','ipo'); await N(); await p.fill('#f-name','राम <b>x</b> 1234 5678 9012'); ok('aadhaar warning',(await p.textContent('#f-name-w')).includes('आधार')); await N(); await p.fill('#f-phone','98765'); ok('phone warning',(await p.textContent('#f-phone-w')).length>5); await N(); await N();
let t=await p.textContent('#paper'); ok('fee 10 central',t.includes('₹10')); ok('central pio',t.includes('केंद्रीय लोक')); ok('html escaped',t.includes('<b>x</b>')); ok('only one point',t.includes('(क)')&&!t.includes('(ख)')); ok('warn list',(await p.textContent('.blank ~ .blank')).includes('आधार'));
await p.click('.blank .link'); ok('jump to blank',await p.$('#f-office')); await p.fill('#f-office','मंडल रेल कार्यालय'); await N(); ok('back to letter',(await p.textContent('#paper')).includes('मंडल रेल'));
await p.click('text=जवाब बदलें'); await pick('gov','hp'); for(let i=0;i<9;i++){await N()} await N(); t=await p.textContent('#paper'); ok('state change resets payment',!t.includes('पोस्टल ऑर्डर')&&t.includes('₹…')); 
await c.grantPermissions(['clipboard-read','clipboard-write']); await p.click('text=पत्र कॉपी करें'); await p.waitForTimeout(200); ok('copy',(await p.evaluate(()=>navigator.clipboard.readText())).startsWith('सेवा में,')); 
ok('nothing stored',await p.evaluate(()=>localStorage.length+sessionStorage.length)==0&&(await c.cookies()).length==0);
ok('network blocked by policy',await p.evaluate(()=>fetch('https://example.com').then(()=>0,()=>1))===1);
await p.click('#homeBtn'); ok('confirm leave',await p.isVisible('#stay')); await p.click('#stay'); ok('stay',await p.$('#paper')); await p.click('.wipe'); await p.click('.card.blue'); ok('wiped',!(await p.$(':checked')));
// future date and full account number
await p.click('#homeBtn'); if(await p.isVisible('#go'))await p.click('#go'); await p.click('.card.gold'); await pick('ptype','old'); await N(); await pick('problem','notstart'); await N(); await p.fill('#f-p_applied','2027-05-05'); ok('future date',(await p.textContent('#f-p_applied-w')).length>5); await p.fill('#f-p_bank','ग्रामीण बैंक 12345678901'); ok('account warning',(await p.textContent('#f-p_bank-w')).includes('4 अंक'));
// 60 day rule limits
const f=s=>p.evaluate(s=>letterText(LETTERS.pension.build({ptype:'old',problem:'pending',date:'2026-12-22',...s})).includes('3.2.2'),s);
ok('60: state none',!(await f({scheme:'state',p_applied:'2026-01-01'}))); ok('60: unknown none',!(await f({scheme:'dk',p_applied:'2026-01-01'}))); ok('60: 60 days none',!(await f({scheme:'central',p_applied:'2026-10-23'}))); ok('60: 61 days',await f({scheme:'central',p_applied:'2026-10-22'})); ok('60: no date',!(await f({scheme:'central'})));
// offline
await p.reload(); await p.evaluate(()=>navigator.serviceWorker?.register('sw.js').then(()=>navigator.serviceWorker.ready)); await p.waitForTimeout(500); srv.closeAllConnections(); srv.close(); await c.setOffline(true); await p.goto('http://localhost:8101/').catch(e=>console.log(e.message.slice(0,80))); ok('works offline',await p.$('.card.blue'));
const d=await b.newContext({viewport:{width:360,height:740},deviceScaleFactor:2,colorScheme:'dark'}); const q=await d.newPage(); await q.goto('file://'+P+'index.html'); await q.screenshot({path:'/tmp/shots/dark1.png'}); await q.click('.card.gold'); await q.check('[value=widow]'); await q.screenshot({path:'/tmp/shots/dark2.png'}); ok('opens as a plain file',true);
await q.setViewportSize({width:320,height:640}); ok('320px',await q.evaluate(()=>document.documentElement.scrollWidth)<=320);
await b.close(); process.exit();
