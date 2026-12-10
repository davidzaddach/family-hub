let keyCache;
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
function jsonPart(s){return JSON.parse(new TextDecoder().decode(decode(s)));}
export function configured(env){return /^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(env.ACCESS_ISSUER||'')&&!!env.ACCESS_AUD&&!!env.ALLOWED_EMAILS&&!!env.DB&&!!env.ASSETS;}
export async function authenticate(request,env,fetcher=fetch){
  try {
    const token=request.headers.get('Cf-Access-Jwt-Assertion');
    if(!token||token.length>16000)return null;
    const parts=token.split('.');if(parts.length!==3)return null;
    const header=jsonPart(parts[0]),claims=jsonPart(parts[1]),now=Date.now()/1000;
    if(header.alg!=='RS256'||typeof header.kid!=='string')return null;
    if(claims.iss!==env.ACCESS_ISSUER||!Array.isArray(claims.aud)||!claims.aud.includes(env.ACCESS_AUD)||typeof claims.exp!=='number'||claims.exp<=now||typeof claims.iat!=='number'||claims.iat>now+30||(claims.nbf!=null&&(typeof claims.nbf!=='number'||claims.nbf>now+30)))return null;
    if(typeof claims.email!=='string'||!env.ALLOWED_EMAILS.split(',').map(s=>s.trim().toLowerCase()).includes(claims.email.toLowerCase()))return null;
    if(!keyCache||keyCache.issuer!==env.ACCESS_ISSUER||keyCache.until<Date.now()||!keyCache.keys.some(k=>k.kid===header.kid)){
      const response=await fetcher(env.ACCESS_ISSUER+'/cdn-cgi/access/certs',{signal:AbortSignal.timeout(5000)});
      if(!response.ok)return null;const data=await response.json();
      if(!Array.isArray(data.keys))return null;
      keyCache={issuer:env.ACCESS_ISSUER,keys:data.keys,until:Date.now()+3600000};
    }
    const jwk=keyCache.keys.find(k=>k.kid===header.kid&&k.kty==='RSA'&&(!k.alg||k.alg==='RS256'));
    if(!jwk)return null;
    const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(parts[2]),new TextEncoder().encode(parts[0]+'.'+parts[1])))return null;
    return {email:claims.email};
  } catch{return null;}
}
