import { marca } from './data/marca.js';
import { $ } from './dom.js';
import { andar, abrirFoco, fecharFoco, ler, fecharCheckout } from './estado.js';
import { iniciarLenis, ligarLenis } from './motion/lenis.js';
import { iniciarIntro } from './motion/intro.js';
import { ligarAutoplay } from './motion/autoplay.js';
import { ligarCursor } from './motion/cursor.js';
import { ligarRevela, ligarTemaNav } from './motion/revela.js';

import { montarNav } from './secoes/nav.js';
import { montarPalco } from './secoes/palco.js';
import { montarTrilho } from './secoes/trilho.js';
import { montarPainel } from './secoes/painel.js';
import { montarManifesto } from './secoes/manifesto.js';
import { montarArara } from './secoes/arara.js';
import { montarMovimento } from './secoes/movimento.js';
import { montarCategorias } from './secoes/categorias.js';
import { montarVitrine } from './secoes/vitrine.js';
import { montarRua } from './secoes/rua.js';
import { montarRodape } from './secoes/rodape.js';
import { montarCheckout } from './secoes/checkout.js';

iniciarLenis();

montarNav($('[data-secao="nav"]'));

const palcoEl = $('[data-secao="palco"]');
const autoplayCtrl = ligarAutoplay(palcoEl);

montarPalco(palcoEl, { aoPausar: () => autoplayCtrl.pausar() });
montarTrilho($('[data-secao="trilho"]'), { autoplayCtrl });
montarPainel($('[data-secao="painel"]'));

ligarCursor({ palco: palcoEl, rotulos: marca.cursor });

montarManifesto($('[data-secao="manifesto"]'));
montarArara($('[data-secao="arara"]'));
montarMovimento($('[data-secao="movimento"]'));
montarCategorias($('[data-secao="categorias"]'));
montarVitrine($('[data-secao="vitrine"]'));
montarRua($('[data-secao="rua"]'));
montarRodape($('[data-secao="rodape"]'));
montarCheckout($('[data-secao="checkout"]'));

window.addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea, select')) return;
  const s = ler();
  if (e.key === 'Escape') {
    if (s.checkoutAberto) fecharCheckout();
    else if (s.foco) fecharFoco();
    return;
  }
  if (s.checkoutAberto) return;
  if (e.key === 'ArrowRight') {
    autoplayCtrl.pausar();
    andar(1);
  } else if (e.key === 'ArrowLeft') {
    autoplayCtrl.pausar();
    andar(-1);
  } else if (e.key === 'Enter' && !s.foco && document.activeElement === document.body) {
    autoplayCtrl.pausar();
    abrirFoco();
  }
});

iniciarIntro(() => {
  ligarLenis();
  ligarRevela();
  ligarTemaNav();
});
