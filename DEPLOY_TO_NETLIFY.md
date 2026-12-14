# Deploy BuildWrapped to Netlify

## Recommended: GitHub import

1. Create a new empty GitHub repository named `buildwrapped`.
2. From this folder, run:

```bash
git init
git add .
git commit -m "Deploy BuildWrapped"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/buildwrapped.git
git push -u origin main
```

3. Open https://app.netlify.com/.
4. Choose **Add new project** → **Import an existing project**.
5. Select **GitHub**, then choose the `buildwrapped` repository.
6. Confirm these settings:

- Build command: `pnpm build`
- Publish directory: `dist`
- Functions directory: `netlify/functions`

7. Click **Deploy**.

The included `netlify.toml` already contains the build, publish, functions, and API redirect configuration.

## Netlify AI Gateway

After the first production deployment, confirm that Netlify AI Gateway is enabled for the project/team. The function reads the Gateway-provided variables:

- `OPENAI_API_KEY`
- `OPENAI_BASE_URL`

`NETLIFY_AI_MODEL` is optional. If it is not set, the function uses `gpt-4o-mini`.

Do not commit API keys or `.env` files. Netlify provides the AI Gateway credentials in the deployed function environment.

## Optional CLI deployment

```bash
npm install -g netlify-cli
netlify login
netlify deploy --build
```

The command creates a draft deploy for testing. When ready for production:

```bash
netlify deploy --build --prod
```

## Files not to upload

The package excludes generated and private folders such as:

- `node_modules/`
- `dist/`
- `.git/`
- `.netlify/`
- `.manus-webdev/`

The source, Netlify Function, configuration, public assets, package manifests, and build scripts are included.
