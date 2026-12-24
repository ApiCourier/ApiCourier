// Launch-day switch. Flip LAUNCHED to true when 1.0 ships and rebuild: copy that
// talks about "before 1.0" (the insider offer, the signup pitch, the hero eyebrow)
// switches to its post-launch wording. Isomorphic.

export const LAUNCHED = true;

export const RELEASE = Object.freeze({
  version: '1.0',
  postLaunchLabel: 'ApiCourier 1.0 is here'
});
