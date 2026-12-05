# Nurture Hub

Imported website: https://nurturehub-sashi.in/

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e3fc1dc8-2ef1-40f9-b107-e107a01c5e7a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

The contact form sends enquiries to Pabbly from the server. Set `PABBLY_CONTACT_WEBHOOK_URL` in
`.env.local` for local development and in the production project's environment variables before deploying.
