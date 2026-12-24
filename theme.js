// Toutes les fiches sont visibles : plus d'onglets, donc plus de rôles d'onglets.
document.querySelector('#onglets').remove();
document.querySelectorAll('.fiche').forEach(f => { f.hidden = false; f.removeAttribute('role'); f.removeAttribute('aria-labelledby'); });
{
const t = document.querySelector('#taux'), z = document.querySelector('#sites');
if (t && z) {
  const cases = [...z.querySelectorAll('i')];
  const dire = () => { t.textContent = Math.round(z.querySelectorAll('.fait').length / cases.length * 100) + ' % du parc migré'; };
  let im = 0;
  new MutationObserver(() => { im ||= requestAnimationFrame(() => { im = 0; dire(); }); }).observe(z, { subtree: true, attributes: true, attributeFilter: ['class'] });
  dire();
  // L'animation part quand le parc arrive à l'écran
  const b = document.querySelector('#rejouer');
  if (b && !b.hidden) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { b.click(); o.disconnect(); } }, { threshold: .35 }).observe(z);
}
}
