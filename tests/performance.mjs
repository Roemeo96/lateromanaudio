import { chromium } from "@playwright/test";
import { preview } from "vite";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const builds = process.env.COMPARE_BUILD ? [process.env.COMPARE_BUILD,process.argv[2]] : [process.argv[2] || "dist"];
const servers = await Promise.all(builds.map((dir,i)=>preview({ build: {outDir: resolve(dir)},
  preview: {host:"127.0.0.1", port:4299+i, strictPort:true} })));
const urls = servers.map(server=>server.resolvedUrls.local[0]);
const browser = await chromium.launch({args:["--remote-debugging-port=9307","--remote-debugging-address=127.0.0.1"]});
try {
  for (const mobile of [false,true]) {
    for (let i=0;i<3*urls.length;i++) {
      const url = urls[i%urls.length];
      const page = await browser.newPage({isMobile:mobile, hasTouch:mobile, deviceScaleFactor:mobile?2:1,
        viewport:mobile?{width:390,height:844}:{width:1440,height:900}});
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Performance.enable");
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions",{offline:false,latency:80,downloadThroughput:625000,uploadThroughput:125000});
      await cdp.send("Emulation.setCPUThrottlingRate",{rate:3});
      const metrics = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map(m=>[m.name,m.value]));
      const delta = (a,b) => ["TaskDuration","ScriptDuration","LayoutDuration","RecalcStyleDuration","LayoutCount"].map(
        k=>Math.round((b[k]-a[k])*(k.endsWith("Duration")?1000:1)));
      await page.addInitScript(()=>{
        window.lab={cls:0,long:0,rect:0};
        const canvas = OffscreenCanvasRenderingContext2D.prototype;
        const arc = canvas.arc;
        canvas.arc = function(...args) {
          lab.firstCircle = Math.round(performance.now());
          canvas.arc = arc;
          return arc.apply(this,args);
        };
        for(const type of ["largest-contentful-paint","layout-shift","longtask"]) {
          new PerformanceObserver(list=>{
            for(const e of list.getEntries()){
              if(type==="longtask") { lab.long++; lab.maxTask=Math.max(lab.maxTask||0,e.duration); }
              else if(type==="layout-shift"){if(!e.hadRecentInput) lab.cls+=e.value;}
              else lab.lcp=e.startTime;
            }
          }).observe({type,buffered:true});
        }
        const rect=Element.prototype.getBoundingClientRect;
        Element.prototype.getBoundingClientRect=function(){
          if(this.matches("section[id],#demos")) lab.rect++;
          return rect.call(this);
        };
      });
      const start=await metrics();
      await page.goto(url,{waitUntil:"commit"});
      await page.waitForTimeout(5000);
      const loaded=await metrics();
      const data=await page.evaluate(()=>{
        const entries=["navigation","resource"].flatMap(t=>performance.getEntriesByType(t));
        const info={...lab,requests:entries.length,bytes:entries.reduce((s,e)=>s+e.transferSize,0),
          fcp:performance.getEntriesByName("first-contentful-paint")[0]?.startTime,
          hero:document.querySelector(".landing-photo").clientWidth};
        lab.rect=lab.long=0;
        return info;
      });
      await page.mouse.move(160,280);
      const scroll=await page.evaluate(async()=>{
        let last=performance.now();
        const frames=[];
        for(let i=0;i<120;i++){
          await new Promise(requestAnimationFrame);
          const now=performance.now();
          frames.push(now-last);
          last=now;
          scrollTo({top:Math.min(i,120-i)*10,behavior:"instant"});
        }
        frames.sort((a,b)=>a-b);
        return {rect:lab.rect,long:lab.long,p50:frames[60],p95:frames[113]};
      });
      console.log(JSON.stringify({url,mobile,...data,initial:delta(start,loaded),scroll,work:delta(loaded,await metrics())}));
      await page.close();
    }
  }
  for (const url of urls) {
    for (const path of ["","imprint.html","privacy.html","weltgeist-manual.html"]) {
      const page = await browser.newPage();
      for (let visit=1;visit<=2;visit++) {
        await page.goto(url+path,{waitUntil:"networkidle"});
        const resources = await page.evaluate(()=>["navigation","resource"].flatMap(type=>
          performance.getEntriesByType(type).map(e=>[e.name.split("/").pop(),e.transferSize])));
        console.log("visit",url+path,visit,resources.length,resources.reduce((n,[,bytes])=>n+bytes,0));
      }
      await page.close();
    }
  }
  if(process.argv[3]){
    const {default:lighthouse}=await import(pathToFileURL(resolve(process.argv[3])));
    for (let i=0;i<3*urls.length;i++){
      const url = urls[i%urls.length];
      const {lhr}=await lighthouse(url,{port:9307,onlyCategories:["performance"],logLevel:"error"});
      console.log("LH",url,lhr.categories.performance.score,...["first-contentful-paint","largest-contentful-paint","total-blocking-time","cumulative-layout-shift"].map(k=>lhr.audits[k].numericValue));
    }
  }
} finally {
  await browser.close();
  await Promise.all(servers.map(server=>server.close()));
}
