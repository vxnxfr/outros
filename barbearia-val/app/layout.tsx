import type { Metadata, Viewport } from 'next';
import './globals.css';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import ValLogo3DPreloader from '@/components/ValLogo3DPreloader';

export const metadata: Metadata = {
  title: 'Barbearia Val | Atelier Clássico Anos 50 em Poá - SP',
  description:
    'Barbearia clássica estilo anos 50 em Poá/SP. Cortes na tesoura e degradê, barboterapia na navalha, química masculina, mesa de sinuca e cerveja gelada. Agende online com Val ou Heitor.',
  keywords: [
    'barbearia em poá',
    'barbearia val',
    'corte masculino poá',
    'barba poá',
    'platinado masculino poá',
    'agendamento barbearia poá',
  ],
  authors: [{ name: 'Barbearia Val' }],
  openGraph: {
    title: 'Barbearia Val | Atelier Clássico Anos 50 em Poá - SP',
    description:
      'Ambiente clássico anos 50 com sala de espera, mesa de sinuca, cerveja gelada e agendamento online sem fila com Val ou Heitor.',
    url: 'https://www.valbarbearia.com',
    siteName: 'Barbearia Val',
    locale: 'pt_BR',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..800;1,9..144,300..600&family=JetBrains+Mono:wght@400;500;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#090807] text-[#F4F1EA] font-sans flex flex-col antialiased">
        <ValLogo3DPreloader />
        {children}
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
