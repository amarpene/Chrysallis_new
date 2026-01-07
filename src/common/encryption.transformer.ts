import * as crypto from 'crypto';

const ALGO = 'aes-256-gcm';
const IV_LEN = 12;

function getKey(): Buffer {
    const secret = process.env.ENCRYPTION_KEY || 'dev-default-key-32-bytes-long!!!!';
    return crypto.createHash('sha256').update(secret).digest();
}

export const encryptedTransformer = {
    to: (value?: string | null): string | null | undefined => {
        if (value === null || value === undefined) return value;
        const key = getKey();
        const iv = crypto.randomBytes(IV_LEN);
        const cipher = crypto.createCipheriv(ALGO, key, iv);
        const enc = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
        const tag = cipher.getAuthTag();
        return `${iv.toString('base64')}:${tag.toString('base64')}:${enc.toString('base64')}`;
    },
    from: (value?: string | null): string | null | undefined => {
        if (value === null || value === undefined) return value;
        const [ivB64, tagB64, dataB64] = value.split(':');
        if (!ivB64 || !tagB64 || !dataB64) return value;
        const key = getKey();
        const iv = Buffer.from(ivB64, 'base64');
        const tag = Buffer.from(tagB64, 'base64');
        const data = Buffer.from(dataB64, 'base64');
        const decipher = crypto.createDecipheriv(ALGO, key, iv);
        decipher.setAuthTag(tag);
        const dec = Buffer.concat([decipher.update(data), decipher.final()]);
        return dec.toString('utf8');
    },
};
