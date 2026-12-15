import { DurableObject } from "cloudflare:workers";
import html from "./dashboard.html";
const cutoff = () => Date.now()-30*86400000;
export class Visits extends DurableObject {
  constructor(ctx, env) {
    super(ctx,env);
    this.sql=ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS visits(t INTEGER, ip TEXT, country TEXT, city TEXT, lat REAL, lon REAL, src TEXT)");
    this.sql.exec("CREATE INDEX IF NOT EXISTS by_time ON visits(t)");
  }
  clearOld(){ this.sql.exec("DELETE FROM visits WHERE t < ?",cutoff()) }
  add(row){ this.sql.exec("INSERT INTO visits VALUES(?,?,?,?,?,?,?)",...row) }
  list(){ return this.sql.exec("SELECT * FROM visits WHERE t >= ? ORDER BY t DESC LIMIT 10001",cutoff()).toArray() }
}
const log=e=>e.LOG.getByName("home");
export default {
  scheduled(_,env){return log(env).clearOld()},
  async fetch(r,e){
    const path=new URL(r.url).pathname;
    const headers={"Cache-Control":"private, no-store","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'"};
    if(!e.PASSWORD || e.PASSWORD.length<20) return new Response(null,{status:503});
    if(path==="/visit"){
      const ip=r.headers.get("CF-Connecting-IP");
      if(!ip || r.method!=="POST" || r.headers.get("Origin")!==e.SITE || r.headers.has("CF-Worker")) return new Response(null,{status:403});
      const c=r.cf||{};
      let src="";
      try { src=new URL(new URL(r.url).searchParams.get("ref")).hostname.slice(0,120) } catch {}
      await log(e).add([Date.now(),ip,c.country||"",c.city||"",c.latitude?+c.latitude:null,c.longitude?+c.longitude:null,src]);
      return new Response(null,{status:204});
    }
    const digest=s=>crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));
    if(!crypto.subtle.timingSafeEqual(await digest(r.headers.get("Authorization")||""),await digest("Basic "+btoa("admin:"+e.PASSWORD))))
      return new Response(null,{status:401,headers:{...headers,"WWW-Authenticate":'Basic realm="Private"'}});
    if(path==="/data") return Response.json(await log(e).list(),{headers});
    return new Response(html,{headers:{...headers,"Content-Type":"text/html;charset=utf-8"}});
  }
}
