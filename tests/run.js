const puppeteer=require('puppeteer-core'),chromium=require('@sparticuz/chromium').default||require('@sparticuz/chromium'),fs=require('fs');
const FILE=process.argv[2]||require('path').resolve(__dirname,'../dist/earth.html'),OUT=require('path').resolve(__dirname,'shots');fs.mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const res=[];const T=(n,ok,d='')=>{res.push((ok?'PASS ':'FAIL ')+n+(d?'  '+d:''));console.log((ok?'PASS ':'FAIL ')+n+(d?'  '+d:''))};
(async()=>{
  const br=await puppeteer.launch({executablePath:await chromium.executablePath(),headless:'shell',args:[...chromium.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--disable-dev-shm-usage'],defaultViewport:{width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true}});
  br.on('disconnected',()=>console.log('BROWSER DISCONNECTED'));
  const pg=await br.newPage(),errs=[];
  pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.text())});pg.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
  await pg.setRequestInterception(true);
  pg.on('request',r=>{const u=r.url();if(u.includes('three.min.js'))return r.respond({status:200,contentType:'application/javascript',body:fs.readFileSync(require.resolve('three/build/three.min.js'))});
    if(u.startsWith('file:')||u.startsWith('data:')||u.startsWith('about:'))return r.continue();r.abort()});
  const t0=Date.now();await pg.goto('file://'+FILE,{waitUntil:'load',timeout:120000});
  try{await pg.waitForFunction(()=>!document.getElementById('load')&&window.__dbg,{timeout:240000});T('页面初始化完成',true,(Date.now()-t0)+'ms(软件渲染)')}catch(e){T('页面初始化完成',false)}
  const D=()=>pg.evaluate(()=>window.__dbg()),snap=n=>pg.screenshot({path:OUT+'/'+n+'.png'}),cdp=await pg.createCDPSession();
  const touch=(p,t)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:p});
  await sleep(1500);await snap('01_initial');
  const png=await pg.evaluate(()=>window.__test.tex());fs.writeFileSync(OUT+'/00_texture.png',Buffer.from(png.split(',')[1],'base64'));
  let d0=await D();
  // 拖动
  await touch([{x:200,y:400}],'touchStart');for(let i=1;i<=10;i++){await touch([{x:200-i*12,y:400+i*3}],'touchMove');await sleep(30)}await touch([],'touchEnd');await sleep(800);
  let d1=await D();T('触屏拖动旋转',Math.abs(d1.ry-d0.ry)>.05,`ry ${d0.ry.toFixed(2)}→${d1.ry.toFixed(2)}`);await snap('02_drag');
  // 双指缩放
  await touch([{x:150,y:400},{x:250,y:400}],'touchStart');for(let i=1;i<=12;i++){await touch([{x:150-i*3,y:400},{x:250+i*3,y:400}],'touchMove');await sleep(30)}await touch([],'touchEnd');await sleep(800);
  let d2=await D();T('双指缩放',d2.dist<d1.dist-.2,`dist ${d1.dist.toFixed(2)}→${d2.dist.toFixed(2)}`);
  await pg.evaluate(()=>window.__test.dist(3.2));
  // 轻点唤醒鸟群
  await touch([{x:195,y:420}],'touchStart');await sleep(60);await touch([],'touchEnd');await sleep(600);
  let d3=await D();T('轻点唤醒鸟群',d3.flying===true&&d3.ripples>0,JSON.stringify({f:d3.flying,r:d3.ripples,pts:d3.pts}));await sleep(1500);await snap('03_flying');
  // 季节
  const seasons=[];for(const s of['春','夏','冬','秋']){await pg.click(`#seasons button[data-s="${s}"]`);await sleep(600);seasons.push((await D()).season===s)}
  T('四季切换',seasons.every(Boolean),seasons.join());
  // 鸟特写
  await pg.click('#seasons button[data-s="秋"]');await pg.evaluate(()=>{window.__test.fly(false)});await sleep(2500);
  await pg.evaluate(()=>{window.__test.rot(.56,-(Math.PI/2+118*Math.PI/180));window.__test.dist(1.32)});await sleep(1500);await snap('04_birds_frozen');
  await pg.evaluate(()=>window.__test.fly(true));await sleep(1800);await snap('05_birds_flap');
  // 近景 LOD
  await pg.evaluate(()=>{window.__test.fly(false);window.__test.rot(.55,-(Math.PI/2+104*Math.PI/180));window.__test.dist(1.9)});
  for(const[n,dist]of[['06_lod1',1.9],['07_lod2',1.12]]){await pg.evaluate(d=>window.__test.dist(d),dist);
    try{await pg.waitForFunction(s=>{const x=window.__dbg();return x.pm&&x.patch&&!x.gen&&(s===24?x.patch.span===24:x.patch.span===9)},{timeout:200000,polling:1000},dist>1.5?24:9);T('LOD 细节块生成 '+n,true,JSON.stringify((await D()).patch))}catch(e){T('LOD 细节块生成 '+n,false)}
    await sleep(2500);await snap(n)}
  const mem=await pg.evaluate(()=>performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):-1);T('JS 堆内存',mem<500,mem+'MB');
  const fps=await pg.evaluate(()=>new Promise(r=>{let n=0,s=performance.now();const f=()=>{n++;performance.now()-s>2000?r(n/2):requestAnimationFrame(f)};requestAnimationFrame(f)}));console.log('fps(软件渲染，仅供参考)',fps);
  T('无 JS 错误/警告',errs.length===0,errs.slice(0,5).join(' | '));
  await br.close();
})().catch(e=>{console.error('HARNESS FAIL',e.message)});
