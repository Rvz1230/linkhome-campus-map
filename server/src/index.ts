import { createApp } from './app.js'
import { serverConfig } from './config.js'

const app = createApp()

async function bootstrap() {
  try {
    await app.listen({
      host: serverConfig.host,
      port: serverConfig.port,
    })
  } catch (error) {
    app.log.error(error)
    process.exit(1)
  }
}

bootstrap()
