import CryptoJS from "crypto-js";
import fs from "fs"; import path from "path";
const ROOT = path.join(process.cwd(), "audio-cache");
if (!fs.existsSync(ROOT)) fs.mkdirSync(ROOT);
export const makeKey = o => CryptoJS.SHA256(JSON.stringify(o)).toString().slice(0,40);
export const pathFor = (k,e="mp3") => path.join(ROOT, `${k}.${e}`);
export const has = (k,e="mp3") => fs.existsSync(pathFor(k,e));
export const read = (k,e="mp3") => fs.readFileSync(pathFor(k,e));
export const write = (k,buf,e="mp3") => fs.writeFileSync(pathFor(k,e), buf);