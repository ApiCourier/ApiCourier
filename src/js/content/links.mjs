// Every external URL the site links to, in one place. Isomorphic: imported by
// the browser and by scripts/build.mjs, so keep it free of browser globals.

export const LINKS = Object.freeze({
  github: 'https://github.com/ApiCourier/ApiCourier',
  issues: 'https://github.com/ApiCourier/ApiCourier/issues',
  discussions: 'https://github.com/ApiCourier/ApiCourier/discussions',
  releases: 'https://github.com/ApiCourier/ApiCourier/releases',
  discord: 'https://discord.gg/PCAjVpaJGu',
  docs: 'https://docs.apicourier.dev',
  linuxGuide: 'https://docs.apicourier.dev/getting-started/linux',
  supportEmail: 'support@apicourier.dev'
});
