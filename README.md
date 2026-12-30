# Solar System Explorer

An interactive introduction to the eight planets and the dwarf planet Pluto, with a local Node.js API. No external services or packages are required.

## Run locally

Requires Node.js 18 or newer.

```powershell
npm start
```

Open `http://127.0.0.1:3000`. To use another port in PowerShell, set `$env:PORT` before starting the server.

Run the automated checks with `npm test`.

## API

- `GET /api/planets` returns `{ "planets": [...] }` in order from the Sun.
- `GET /api/planets/:id` returns `{ "planet": {...} }`, or a 404 with `{ "error": "Planet not found" }`.

Distances, diameters, and orbital and rotation periods are approximate. Planet illustrations and relative spacing are not to scale.
