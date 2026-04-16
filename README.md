# Formant Custom Module Boilerplate

A starter template for building custom modules that embed in [Formant](https://formant.io) views. Built with Next.js, TypeScript, Tailwind CSS, and the `@formant/data-sdk`.

Out of the box, this module connects to Formant, retrieves the current device from the view context, and displays its ID and name. Use it as a starting point for your own custom module.

## How It Works

When embedded in a Formant view, the dashboard passes authentication and device context to the module via `postMessage`. The module uses:

- `Authentication.waitTilAuthenticated()` — receives auth from the Formant dashboard
- `Fleet.getCurrentDevice()` — gets the device selected in the view

For local development, it falls back to credential-based login via environment variables.

## Prerequisites

- Node.js 18+
- npm
- A Formant account

## Local Development

1. **Clone the repo**

   ```bash
   git clone https://github.com/FormantIO/custom-module-boilerplate.git
   cd custom-module-boilerplate
   npm install
   ```

2. **Set up environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Fill in your Formant email and password in `.env.local`. These are only used for local development — in production, the Formant dashboard handles auth automatically.

3. **Start the dev server**

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000). You should see a device picker and the selected device's ID and name.

## Deploy to Vercel

1. Push your repo to GitHub
2. Import the repo in [Vercel](https://vercel.com/new)
3. Deploy with default settings (Vercel auto-detects Next.js)
4. No environment variables needed — auth is handled by the Formant dashboard when embedded

## Add to Formant

1. Go to your Formant organization settings
2. Navigate to **Custom modules**
3. Create a new module:
   - **Name**: Your module name
   - **URL**: `https://your-app.vercel.app` (include `https://`)
   - **Embedded**: Enabled
4. Go to a view, add your custom module, and it will load inside the view with the device context

> **Important**: The URL must include `https://` — without it, Formant won't be able to load the module.

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout with fonts and metadata
│   ├── page.tsx            # Entry point — dynamically imports DeviceInfo
│   └── globals.css         # Tailwind + global styles
├── components/
│   └── DeviceInfo.tsx      # Main module component — start customizing here
├── next.config.mjs         # Configured with iframe-friendly headers
├── .env.example            # Template for local dev credentials
└── package.json
```

## Customizing

The main file to edit is `components/DeviceInfo.tsx`. It gives you:

- `device.id` — the Formant device ID from the view context
- `device.name` — the device name

From there, use the `@formant/data-sdk` to fetch telemetry, send commands, query events, or anything else your module needs. See the [data-sdk docs](https://github.com/FormantIO/toolkit/tree/master/packages/data-sdk) for the full API.

## Key Details

- **SSR is disabled** for the module component (`dynamic` import with `ssr: false`) because `@formant/data-sdk` requires the browser
- **iframe headers** are configured in `next.config.mjs` (`X-Frame-Options` and `Content-Security-Policy`) so Formant can embed the module
- **Two auth modes**: credential login (local dev via env vars) and embedded auth (production via Formant dashboard `postMessage`)
