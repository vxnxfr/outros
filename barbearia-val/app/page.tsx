import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ValHeroSpotlight from '@/components/ValHeroSpotlight';
import ValRitualSection from '@/components/ValRitualSection';
import ValGaleriaVitrineSection from '@/components/ValGaleriaVitrineSection';
import ValBancadasSection from '@/components/ValBancadasSection';
import ValCardapioSection from '@/components/ValCardapioSection';
import ValLocalizacaoFaqSection from '@/components/ValLocalizacaoFaqSection';
import ValAgendamentoFinalSection from '@/components/ValAgendamentoFinalSection';
import { getBarbeiros, getServicos } from '@/lib/repository';
import { BARBEIROS_PADRAO_VAL, SERVICOS_PADRAO_VAL } from '@/lib/serviceImages';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [servicosDb, barbeirosDb] = await Promise.all([getServicos(), getBarbeiros()]);

  const servicos = servicosDb && servicosDb.length > 0 ? servicosDb : SERVICOS_PADRAO_VAL;
  const barbeiros = barbeirosDb && barbeirosDb.length > 0 ? barbeirosDb : BARBEIROS_PADRAO_VAL;

  return (
    <>
      <Navbar />

      <main className="flex-grow">
        {/* Ato 1: Hero 3D (Noir -> Névoa Marfim) */}
        <ValHeroSpotlight />

        {/* Ato 2: A Essência da Casa (Marfim - continuidade da névoa) */}
        <ValRitualSection />

        {/* Ato 3: A Casa por Dentro - Espaço & Sinuca (Noir) */}
        <ValGaleriaVitrineSection />

        {/* Ato 4: Os Mestres da Bancada - Val & Heitor (Noir Elevado) */}
        <ValBancadasSection barbeiros={barbeiros} />

        {/* Ato 5: Tabela de Serviços & Ofício com Ferramentas (Marfim) */}
        <ValCardapioSection servicos={servicos} />

        {/* Ato 6: Localização, Horários & Dúvidas Frequentes (Noir) */}
        <ValLocalizacaoFaqSection />

        {/* Ato 7: Clímax - Reserva da Cadeira (Noir Elevado) */}
        <ValAgendamentoFinalSection barbeiros={barbeiros} />
      </main>

      <Footer />
    </>
  );
}
