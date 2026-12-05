import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto"

function toKey(secret: string) {
  const key = Buffer.from(secret, "base64")
  if (key.length !== 32) throw new Error("TRACKER_KEY must be 32 random bytes in base64")
  return key
}

export function seal(text: string, secret: string) {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", toKey(secret), iv)
  const body = Buffer.concat([cipher.update(text, "utf8"), cipher.final()])
  return [iv, cipher.getAuthTag(), body].map((part) => part.toString("base64")).join(".")
}

// Throws if the key is wrong or the stored text was altered
export function unseal(sealed: string, secret: string) {
  const [iv, tag, body] = sealed.split(".").map((part) => Buffer.from(part, "base64"))
  const decipher = createDecipheriv("aes-256-gcm", toKey(secret), iv, { authTagLength: 16 })
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8")
}
