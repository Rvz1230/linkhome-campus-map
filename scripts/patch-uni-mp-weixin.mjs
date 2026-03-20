import { access, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const targets = [
  'node_modules/@dcloudio/uni-mp-weixin/dist/uni.api.esm.js',
  'node_modules/@dcloudio/uni-mp-weixin/dist-x/uni.api.esm.js',
]

const replacementSnippet = `const fallbackShareVideoMessage = (...args) => {
    console.warn('[linkhome patch] wx.shareVideoMessage is unavailable in current WeChat runtime', args);
};
const shareVideoMessage = host && host.env === 'SAAASDK'
    ? ((wx$2.miniapp && wx$2.miniapp.shareVideoMessage) || fallbackShareVideoMessage)
    : (wx$2.shareVideoMessage || (wx$2.miniapp && wx$2.miniapp.shareVideoMessage) || fallbackShareVideoMessage);`

const shareVideoPattern =
  /const shareVideoMessage = host && host\.env === ['"]SAAASDK['"]\s*\n\s*\? wx\$2\.miniapp\.shareVideoMessage\s*\n\s*: wx\$2\.shareVideoMessage;/

async function exists(filePath) {
  try {
    await access(filePath)
    return true
  } catch {
    return false
  }
}

async function patchFile(filePath) {
  const absolutePath = path.resolve(root, filePath)

  if (!(await exists(absolutePath))) {
    return
  }

  const content = await readFile(absolutePath, 'utf8')

  if (content.includes(replacementSnippet)) {
    return
  }

  if (!shareVideoPattern.test(content)) {
    console.warn(`[patch-uni-mp-weixin] snippet not found in ${filePath}`)
    return
  }

  const nextContent = content.replace(shareVideoPattern, replacementSnippet)
  await writeFile(absolutePath, nextContent, 'utf8')
}

await Promise.all(targets.map(patchFile))
