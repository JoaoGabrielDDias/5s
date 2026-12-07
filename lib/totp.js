const c=require('node:crypto');
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function secret(){let b=c.randomBytes(20),s='',v=0,n=0;for(let x of b){v=(v<<8)|x;n+=8;while(n>=5){s+=alphabet[(v>>>(n-=5))&31]}}return s}
function otp(s,t){let v=0,n=0,a=[];for(let x of s){v=(v<<5)|alphabet.indexOf(x);n+=5;if(n>=8)a.push((v>>>(n-=8))&255)}let b=Buffer.alloc(8);b.writeBigUInt64BE(BigInt(t));let h=c.createHmac('sha1',Buffer.from(a)).update(b).digest(),i=h[19]&15;return String((h.readUInt32BE(i)&0x7fffffff)%1000000).padStart(6,'0')}
function match(s,code,now=Date.now()){if(!/^\d{6}$/.test(String(code)))return null;let t=Math.floor(now/30000);for(let k of [t,t-1,t+1])if(c.timingSafeEqual(Buffer.from(otp(s,k)),Buffer.from(String(code))))return k;return null}
function key(){let k=process.env.MFA_ENCRYPTION_KEY;if(!/^[a-f0-9]{64}$/i.test(k||''))throw Error('Configure MFA_ENCRYPTION_KEY');return Buffer.from(k,'hex')}
function seal(s){let iv=c.randomBytes(12),a=c.createCipheriv('aes-256-gcm',key(),iv),b=Buffer.concat([a.update(s,'utf8'),a.final()]);return [iv,a.getAuthTag(),b].map(x=>x.toString('hex')).join(':')}
function open(s){let [iv,tag,b]=s.split(':').map(x=>Buffer.from(x,'hex')),a=c.createDecipheriv('aes-256-gcm',key(),iv);a.setAuthTag(tag);return Buffer.concat([a.update(b),a.final()]).toString()}
module.exports={secret,otp,match,seal,open};