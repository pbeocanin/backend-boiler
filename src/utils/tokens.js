import { randomBytes } from "node:crypto";

export function randomToken(len = 32) {
    return randomBytes(len).toString("hex"); // 64-char hex
}
