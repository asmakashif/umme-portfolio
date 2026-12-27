import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function localWhatsAppApi(env) {
  const handler = (req, res, next) => {
    if (req.url?.split('?')[0] !== '/api/contact') return next()
    res.setHeader('Content-Type', 'application/json')

    const hostname = (req.headers.host ?? '').split(':')[0].replace(/^\[|\]$/g, '')
    if (!['localhost', '127.0.0.1', '::1'].includes(hostname)) {
      res.statusCode = 403
      res.end(JSON.stringify({ error: 'This contact endpoint is available only on this computer.' }))
      return
    }
    if (req.method !== 'POST') {
      res.statusCode = 405
      res.end(JSON.stringify({ error: 'Use POST to send a contact message.' }))
      return
    }

    let body = ''
    req.on('data', (chunk) => {
      body += chunk
      if (body.length > 12000) {
        res.statusCode = 413
        res.end(JSON.stringify({ error: 'This message is too large.' }))
        req.destroy()
      }
    })
    req.on('end', async () => {
      if (res.writableEnded) return
      try {
        const data = JSON.parse(body)
        const name = typeof data.name === 'string' ? data.name.trim() : ''
        const email = typeof data.email === 'string' ? data.email.trim() : ''
        const phone = typeof data.phone === 'string' ? data.phone.trim() : ''
        const subject = typeof data.subject === 'string' ? data.subject.trim() : ''
        const message = typeof data.message === 'string' ? data.message.trim() : ''
        if (!data.consent || !name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || phone.length > 30 || !subject || subject.length > 160 || message.length < 10 || message.length > 3000) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'Please check the form fields and consent, then try again.' }))
          return
        }

        const required = ['WHATSAPP_ACCESS_TOKEN', 'WHATSAPP_PHONE_NUMBER_ID', 'WHATSAPP_TEMPLATE_NAME']
        const missing = required.filter((key) => !env[key])
        if (missing.length) {
          res.statusCode = 503
          res.end(JSON.stringify({ error: 'WhatsApp Business API is not configured. Add the required values to .env.local.' }))
          return
        }

        const version = env.WHATSAPP_GRAPH_API_VERSION || 'v27.0'
        const templateText = [
          `Name: ${name}`,
          `Email: ${email}`,
          `Phone: ${phone || 'Not provided'}`,
          `Subject: ${subject}`,
          `Message: ${message}`,
        ].join('\n')
        if (templateText.length > 1000) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'Please shorten the message so it fits in the WhatsApp notification.' }))
          return
        }
        const template = {
          name: env.WHATSAPP_TEMPLATE_NAME,
          language: { code: env.WHATSAPP_TEMPLATE_LANGUAGE || 'en_US' },
          components: [{
            type: 'body',
            parameters: [{ type: 'text', text: templateText }],
          }],
        }
        const apiResponse = await fetch(`https://graph.facebook.com/${version}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ messaging_product: 'whatsapp', to: env.WHATSAPP_TO || '919164690169', type: 'template', template }),
        })
        if (!apiResponse.ok) {
          res.statusCode = 502
          res.end(JSON.stringify({ error: 'Meta could not send the WhatsApp message. Check the local API credentials and approved template.' }))
          return
        }
        res.statusCode = 200
        res.end(JSON.stringify({ ok: true }))
      } catch {
        if (!res.writableEnded) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'Please send a valid contact message.' }))
        }
      }
    })
  }

  return {
    name: 'local-whatsapp-contact-api',
    configureServer(server) { server.middlewares.use(handler) },
    configurePreviewServer(server) { server.middlewares.use(handler) },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss(), localWhatsAppApi(env)],
    base: '/umme-portfolio/',
    build: {
      rollupOptions: {
        input: {
          main: 'index.html',
          projects: 'projects.html',
        },
      },
    },
  }
})
