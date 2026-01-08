# PinForge V2 Front‑end

This repository contains the React front‑end for the PinForge V2
project.  The goal of the application is to provide a simple UI for
creating carousels from short prompts.  Users pick a brand (for
example, **ShortFormFactory** or **Plugged Finds**), select a
carousel format (5 or 9 slides) and supply a topic.  The
application then sends a request to the API and displays the
generated slides.

## Development

To run the application locally you will need [Node.js](https://nodejs.org/)
installed.  Then install the dependencies and start the development
server:

```sh
npm install
npm run dev
```

The app will be served at `http://localhost:5173` by default.  Any
changes you make to the components will trigger a hot reload.

## Environment variables

The front‑end reads the `VITE_API_URL` environment variable to know
where to send requests.  During local development you can create a
`.env` file in the project root with the following contents:

```
VITE_API_URL=http://localhost:3000
```

When deployed to Vercel the build will automatically pick up your
API URL from the environment variable defined in Vercel.

## Building for production

To build the application for production run:

```sh
npm run build
```

The compiled output will be written to the `dist/` directory.  This
folder can be served from any static host (for example, Vercel or
Netlify).  The provided `vercel.json` config ensures that all
client‑side routes are rewritten to `index.html` so that the React
router can handle them.