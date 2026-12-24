import chromium from '@sparticuz/chromium'; import {chromium as pw} from 'playwright-core'; import http from 'http'; import fs from 'fs';
const P='/mnt/project-files/hindi-letter-writer/public/';
http.createServer((q,r)=>{let u=q.url.split('?')[0]; if(u=='/')u='/index.html'; try{r.setHeader('content-type',u.endsWith('html')?'text/html':u.endsWith('js')?'text/javascript':u.endsWith('png')?'image/png':'application/json');r.end(fs.readFileSync(P+u))}catch{r.statusCode=404;r.end()}}).listen(8099);
const path=await chromium.executablePath();
const b=await pw.launch({executablePath:path,args:['--no-sandbox','--headless=shell'],headless:true});
export {b}; 
const long='दुकानदार तीन महीने से पूरा राशन नहीं दे रहा है। कहता है कि ऊपर से राशन कम आया है। '.repeat(25);
const S={
 rti_app:['rti',{gov:'up',office:'तहसील कार्यालय, रामपुर',officeAddr:'ज़िला रामपुर, उत्तर प्रदेश 244901',topic:'app',t_about:'राशन कार्ड',t_date:'2026-08-12',t_ref:'RC/2026/1184',period:'अगस्त 2026 से आज तक',own1:'आय प्रमाण पत्र की जाँच रिपोर्ट की कॉपी',mode:'post',bpl:'yes',name:'सुनीता देवी',parent:'रमेश कुमार',voice:'f',addr:'मकान 12, गाँव रामपुर, डाकघर रामपुर, ज़िला रामपुर 244901',phone:'9876543210',place:'रामपुर'}],
 rti_haryana:['rti',{gov:'haryana',office:'नगर पालिका कार्यालय',topic:'work',t_about:'वार्ड 4 की नाली',period:'2025 से आज तक',bpl:'no',pay:'ipo',payNo:'55H 123456',life:'yes',lifeWhy:'खुली नाली में बच्चे गिर चुके हैं',name:'मोहन लाल',voice:'m',addr:'वार्ड 4',place:'करनाल',mode:'hand'}],
 rti_blank:['rti',{gov:'mp',topic:'own',t_about:'अस्पताल',own1:'डॉक्टर की ड्यूटी सूची की कॉपी',bpl:'no'}],
 pen_pending:['pension',{ptype:'old',problem:'pending',p_applied:'2026-07-01',scheme:'central',p_ref:'OAP-778',prev:'yes',prevDate:'2026-10-05',pto:'dswo',ptoAddr:'विकास भवन, ज़िला रामपुर',pdocs:['receipt','id'],name:'शांति देवी',parent:'स्व. गोपाल',voice:'f',addr:'गाँव रामपुर, ज़िला रामपुर 244901',place:'रामपुर'}],
 pen_dead:['pension',{ptype:'dis',problem:'dead',p_last:'जून 2026',p_bank:'ग्रामीण बैंक, 4321',pto:'own',ptoOther:'ज़िला दिव्यांगजन अधिकारी',ptoAddr:'ज़िला रामपुर',name:'अब्दुल करीम',voice:'m',addr:'वार्ड 2, रामपुर',place:'रामपुर',p_more:'मैं 5 अक्टूबर को खुद दफ़्तर गया था।'}],
 pen_blank:['pension',{ptype:'widow',problem:'stopped',pto:'bdo'}],
 com_ration:['complaint',{ckind:'ration',cwhat:'दुकानदार दो महीने से राशन नहीं दे रहा है। घर में छोटे बच्चे हैं और खाने की परेशानी हो रही है।',cwhere:'राशन दुकान नंबर 12, रामपुर',csince:'अक्टूबर 2026 से',cref:'2210045',cto:'ज़िला आपूर्ति अधिकारी',ctoAddr:'ज़िला रामपुर',cdocs:['card'],name:'राजू प्रसाद',voice:'m',addr:'गाँव रामपुर 244901',phone:'9876543210',place:'रामपुर'}],
 com_long:['complaint',{ckind:'other',csub:'स्कूल में खाना न मिलना',cwhat:long,cwhere:'क'.repeat(90),csince:'3 महीने से',caskOwn:long.slice(0,400),cto:'प्रधानाध्यापक',ctoAddr:'रामपुर',name:'सीता',addr:'रामपुर',place:'रामपुर'}],
 com_blank:['complaint',{ckind:'water',cwhat:'नल में पानी नहीं आता'}],
};
for(const k of ['pen_notstart','pen_less','pen_rejected']) S[k]=['pension',{ptype:'other',ptypeOther:'राज्य सम्मान पेंशन',problem:k.slice(4),p_applied:'2026-05-02',p_less:'500 मिलता है, 1000 मिलना चाहिए',pto:'town',ptoAddr:'रामपुर',name:'किरण',addr:'रामपुर',place:'रामपुर'}];
for(const g of ['central','bihar','jharkhand','uttarakhand','rajasthan','cg','hp','delhi','other']) S['rti_'+g]=['rti',{...S.rti_app[1],gov:g,topic:g=='bihar'?'money':'ration',bpl:'no'}];
const only=process.argv[2]; let fail=0; const out={};
for(const [n,[kind,a]] of Object.entries(S)){ if(only&&!n.includes(only))continue;
 const c=await b.newContext({viewport:{width:360,height:740},deviceScaleFactor:2}); const p=await c.newPage(); const ext=[];
 p.on('pageerror',e=>{fail++;console.log(n,'ERR',e.message)}); p.on('console',m=>m.type()=='error'&&console.log(n,'CONS',m.text())); p.on('request',r=>{if(!r.url().startsWith('http://localhost')&&!r.url().startsWith('data:'))ext.push(r.url())});
 await p.goto('http://localhost:8099/'); await p.click('.card >> nth='+['pension','complaint','rti'].indexOf(kind));
 let steps=0; while(!(await p.$('#paper'))&&steps++<14){
  let done=new Set(); for(let r=0;r<4;r++){ const ids=await p.$$eval('.field',x=>x.map(e=>e.id.slice(2))); for(const id of ids){ if(done.has(id)||!(id in a))continue; done.add(id); const v=a[id];
    if(Array.isArray(v)){for(const q of v)await p.check(`[name="f-${id}"][value="${q}"]`)} else if(await p.$(`[name="f-${id}"][value="${v}"]`))await p.check(`[name="f-${id}"][value="${v}"]`); else {if(await p.$('#f-'+id)) await p.fill('#f-'+id,v); else {console.log(n,'no option',id,v)}} } }
  const w=await p.evaluate(()=>document.documentElement.scrollWidth); if(w>360){fail++;console.log(n,'OVERFLOW',w,await p.textContent('h1'))}
  if(['rti_app','com_ration'].includes(n)) await p.screenshot({path:`/tmp/shots/${n}_${String(steps).padStart(2,'0')}.png`,fullPage:true});
  await p.click('button[type=submit]'); const e=await p.$('.err'); if(e){fail++;console.log(n,'BLOCKED',await p.textContent('h1'),await e.textContent());break}
 }
 const w=await p.evaluate(()=>document.documentElement.scrollWidth); if(w>360){fail++;console.log(n,'OVERFLOW letter',w)}
 out[n]=await p.$eval('#paper',e=>e.innerText); const txt=out[n]; if(/undefined|null|NaN|\[object/.test(txt)){fail++;console.log(n,'BAD TEXT')}
 const f=await p.evaluate(()=>[...document.fonts].filter(f=>f.status=='loaded').length);
 await p.screenshot({path:`/tmp/shots/L_${n}.png`,fullPage:true}); await p.pdf({path:`/tmp/shots/${n}.pdf`,preferCSSPageSize:true,printBackground:true});
 const bl=await p.$$eval('.blank li',x=>x.map(e=>e.textContent)); console.log(n,'fonts',f,'ext',ext.length,'blanks',bl.join('; ')); await c.close(); }
fs.writeFileSync('/tmp/shots/letters.json',JSON.stringify(out,null,1)); console.log('fail',fail); await b.close(); process.exit();
