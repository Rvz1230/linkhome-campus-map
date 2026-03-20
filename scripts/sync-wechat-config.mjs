import { copyFile, mkdir, access, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const filesToCopy = ['project.config.json', 'project.private.config.json', 'project.miniapp.json', 'app.miniapp.json']
const modeArg = process.argv.find((arg) => arg.startsWith('--mode='))
const mode = modeArg ? modeArg.slice('--mode='.length) : process.argv[2] === '--mode' ? process.argv[3] : 'all'

const targetsByMode = {
  all: ['dist/dev/mp-weixin', 'dist/build/mp-weixin'],
  dev: ['dist/dev/mp-weixin'],
  build: ['dist/build/mp-weixin'],
}

const targets = targetsByMode[mode] ?? targetsByMode.all

async function exists(filePath) {
  try {
    await access(filePath)
    return true
  } catch {
    return false
  }
}

async function syncWechatConfig() {
  for (const target of targets) {
    const targetDir = path.resolve(root, target)

    if (!(await exists(targetDir))) {
      continue
    }

    await mkdir(targetDir, { recursive: true })

    for (const fileName of filesToCopy) {
      const source = path.resolve(root, fileName)

      if (!(await exists(source))) {
        continue
      }

      const destination = path.resolve(targetDir, fileName)
      await copyFile(source, destination)
    }

    for (const configName of ['project.config.json', 'project.miniapp.json']) {
      const configPath = path.resolve(targetDir, configName)

      if (!(await exists(configPath))) {
        continue
      }

      const content = await readFile(configPath, 'utf8')
      const config = JSON.parse(content)

      config.miniprogramRoot = './'
      delete config.projectArchitecture

      await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8')
    }

    const appJsonPath = path.resolve(targetDir, 'app.json')
    const appMiniappPath = path.resolve(targetDir, 'app.miniapp.json')

    if (await exists(appJsonPath)) {
      await copyFile(appJsonPath, appMiniappPath)
    }
  }
}

syncWechatConfig().catch((error) => {
  console.error('[sync:wechat] failed to copy project config files')
  console.error(error)
  process.exitCode = 1
})
