// Browser-side counterpart of the build's data-bake step: fills a placeholder only
// when the build hasn't already (i.e. `npm run dev` on un-built source).

export function fillBake(name, render) {
  const node = document.querySelector(`[data-bake="${name}"]`);
  if (node && !node.innerHTML.trim()) {
    node.innerHTML = render();
  }
  return node;
}
