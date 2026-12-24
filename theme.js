// Toutes les fiches sont visibles : plus d'onglets, donc plus de rôles d'onglets.
document.querySelector('#onglets').remove();
document.querySelectorAll('.fiche').forEach(f => { f.hidden = false; f.removeAttribute('role'); f.removeAttribute('aria-labelledby'); });
{
const r = document.querySelector('#reseau'), l = document.querySelector('#legende');
const T = ['Tout circule normalement.', 'Le Wi-Fi invité se comporte de façon inhabituelle.', 'Je l\'isole : le reste du réseau continue de fonctionner.', 'Cause trouvée et corrigée, il est remis en service.'];
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let k = 0; const dire = () => { r.dataset.temps = k; l.textContent = T[k]; };
  dire(); setInterval(() => { if (document.hidden) return; k = (k + 1) % 4; dire(); }, 3400);
} else r.dataset.temps = 1;
}
