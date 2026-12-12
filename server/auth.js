import {randomBytes,createHash,scryptSync,timingSafeEqual} from 'node:crypto';
export const hashToken=value=>createHash('sha256').update(value).digest('hex');
export function passwordHash(value){const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(value,salt,64).toString('hex')}
export function verifyPassword(value,stored){if(!stored||typeof value!=='string'||value.length>256)return false;const [salt,hash]=stored.split(':');const result=scryptSync(value,salt,64);const expected=Buffer.from(hash,'hex');return expected.length===result.length&&timingSafeEqual(result,expected)}
export const randomToken=()=>randomBytes(32).toString('base64url');
export const accessCode=()=>randomBytes(8).toString('hex').toUpperCase();
