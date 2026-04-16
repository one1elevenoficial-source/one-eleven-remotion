import { Composition } from "remotion";
import { CarouselComp } from "./compositions/Carousel";
import { ReelComp } from "./compositions/Reel";

export const Root: React.FC = () => {
  return (
    <>
      {/* Carousel: 5 slides, formato quadrado para Instagram */}
      <Composition
        id="CarouselComp"
        component={CarouselComp}
        durationInFrames={5 * 90}
        fps={30}
        width={1080}
        height={1080}
        defaultProps={{
          slides: [
            {
              tipo: "gancho",
              titulo: "Você perde leads enquanto dorme?",
              subtitulo: "Seu concorrente está respondendo agora.",
              cor_fundo: "#0a0a0a",
            },
            {
              tipo: "dor",
              titulo: "Lead respondido em 5 min",
              subtitulo: "9x mais chance de fechar do que em 1 hora.",
              cor_fundo: "#111111",
            },
            {
              tipo: "solucao",
              titulo: "ONE ELEVEN responde 24h",
              subtitulo: "IA que atende, qualifica e agenda sozinha.",
              cor_fundo: "#0d0d0d",
            },
            {
              tipo: "prova",
              titulo: "Imobiliária em SP",
              subtitulo: "+40% de negócios fechados em 30 dias.",
              cor_fundo: "#0a0a0a",
            },
            {
              tipo: "cta",
              titulo: "Teste grátis por 7 dias",
              subtitulo: "Sem cartão. Sem burocracia. Começa hoje.",
              cor_fundo: "#111111",
            },
          ],
        }}
      />

      {/* Reel: 30 segundos, formato vertical para Reels/TikTok */}
      <Composition
        id="ReelComp"
        component={ReelComp}
        durationInFrames={30 * 30}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          gancho: "Você perde leads enquanto dorme?",
          dor: "Cada minuto sem resposta é comissão perdida.",
          solucao: "O ONE ELEVEN responde, qualifica e agenda 24h por dia — sem você tocar em nada.",
          cta: "Teste grátis. Link na bio.",
          cor_primaria: "#6366f1",
        }}
      />
    </>
  );
};
