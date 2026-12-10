// A dedicated identity, never user impersonation or domain-wide delegation.
const encoder=new TextEncoder();
const b64=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export const serviceMode=env=>env.GOOGLE_AUTH_MODE==='service-account';
export function serviceCredentials(env){
 try{const c=JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON||'null');
 if(c?.type!=='service_account'||typeof c.client_email!=='string'||!/^[-a-z0-9]+@[-a-z0-9]+\.iam\.gserviceaccount\.com$/.test(c.client_email)||typeof c.private_key!=='string'||!c.private_key.startsWith('-----BEGIN PRIVATE KEY-----'))return null;
 return {email:c.client_email,privateKey:c.private_key};}catch{return null;}
}
export function serviceCalendarId(env){const id=env.GOOGLE_CALENDAR_ID;return typeof id==='string'&&id.length>0&&id.length<=512&&!/[\s\x00-\x1f]/.test(id)&&id!=='primary'?id:null;}
export const serviceConfigured=env=>!!serviceCredentials(env)&&!!serviceCalendarId(env);
let cached;
export async function serviceAccess(env,fetcher=fetch){
 const c=serviceCredentials(env);if(!c)throw new Error('Dienstkonto ist noch nicht eingerichtet.');
 const readOnly=env.GOOGLE_CALENDAR_READ_ONLY!=='false';
 const scope='https://www.googleapis.com/auth/'+(readOnly?'calendar.events.readonly':'calendar.events')+' https://www.googleapis.com/auth/calendar.calendars.readonly';
 if(cached&&cached.email===c.email&&cached.privateKey===c.privateKey&&cached.scope===scope&&cached.until>Date.now()+60000)return cached.token;
 const now=Math.floor(Date.now()/1000),head=b64(encoder.encode(JSON.stringify({alg:'RS256',typ:'JWT'}))),payload=b64(encoder.encode(JSON.stringify({iss:c.email,scope,aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600})));
 const raw=Uint8Array.from(atob(c.privateKey.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g,'')),x=>x.charCodeAt(0));
 const key=await crypto.subtle.importKey('pkcs8',raw,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
 const signature=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,encoder.encode(head+'.'+payload));
 const response=await fetcher('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:head+'.'+payload+'.'+b64(new Uint8Array(signature))}),signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw new Error('Dienstkonto-Verbindung fehlgeschlagen.');const token=await response.json();if(typeof token.access_token!=='string'||!token.access_token)throw new Error('Dienstkonto-Verbindung fehlgeschlagen.');
 cached={email:c.email,privateKey:c.privateKey,scope,token:token.access_token,until:Date.now()+Math.min(Number(token.expires_in)||3600,3600)*1000};return cached.token;
}
export function clearServiceAccess(){cached=null;}
