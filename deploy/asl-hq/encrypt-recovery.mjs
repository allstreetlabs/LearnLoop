// Operator-only export of a VERIFIED cloud-retrieved LearnLoop subtree.
import {readFileSync,writeFileSync} from 'node:fs';
import {randomBytes,createCipheriv,publicEncrypt,constants} from 'node:crypto';
const [publicKeyPath,destination]=process.argv.slice(2);
const key=randomBytes(32),iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);
const ciphertext=Buffer.concat([cipher.update(readFileSync(0)),cipher.final()]);
const envelope={schema:'learnloop.encrypted-recovery-export/1',algorithm:'RSA-OAEP-SHA256+AES-256-GCM',key:publicEncrypt({key:readFileSync(publicKeyPath),oaepHash:'sha256',padding:constants.RSA_PKCS1_OAEP_PADDING},key).toString('base64'),iv:iv.toString('base64'),tag:cipher.getAuthTag().toString('base64'),ciphertext:ciphertext.toString('base64')};
writeFileSync(destination,JSON.stringify(envelope),{flag:'wx',mode:0o600});key.fill(0);
