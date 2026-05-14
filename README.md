# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/09a14ae7-bd4a-415b-b22e-66bbeb1a9240

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/09a14ae7-bd4a-415b-b22e-66bbeb1a9240) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## Security

This project implements strict security controls to protect against XSS and other web vulnerabilities:

### Content Security Policy (CSP)

A strict Content Security Policy is enforced to prevent XSS attacks by:
- Blocking all inline scripts
- Restricting script execution to same-origin only
- Preventing unsafe eval operations
- Protecting against clickjacking

**CSP is implemented at multiple levels:**
1. HTML meta tag in `index.html`
2. Development server headers in `vite.config.ts`
3. Production headers via `public/_headers` file

**Documentation**: See [docs/CSP-POLICY.md](docs/CSP-POLICY.md) for detailed information about the CSP configuration, troubleshooting, and maintenance.

**Validation**: CSP validation runs automatically before every build:
```sh
npm run validate-csp
```

### Configuring CSP in Production

For Lovable platform deployments, the `public/_headers` file will be automatically deployed with CSP headers. If you need to configure additional headers:

1. Navigate to Project > Settings in your Lovable dashboard
2. Look for Headers or Security configuration options
3. Ensure the Content-Security-Policy header is configured as documented in `docs/CSP-POLICY.md`

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/09a14ae7-bd4a-415b-b22e-66bbeb1a9240) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
