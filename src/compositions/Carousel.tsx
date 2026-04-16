import { AbsoluteFill, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";

type Slide = {
  tipo: "gancho" | "dor" | "solucao" | "prova" | "cta";
  titulo: string;
  subtitulo: string;
  cor_fundo: string;
};

const SlideFrame: React.FC<{ slide: Slide; index: number }> = ({ slide, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = spring({ frame, fps, config: { damping: 20, stiffness: 80 } });
  const translateY = spring({ frame, fps, config: { damping: 18, stiffness: 60 } });

  const badgeColors: Record<string, string> = {
    gancho: "#6366f1",
    dor: "#ef4444",
    solucao: "#22c55e",
    prova: "#f59e0b",
    cta: "#6366f1",
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: slide.cor_fundo,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "80px",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
      }}
    >
      {/* Badge slide */}
      <div
        style={{
          position: "absolute",
          top: 60,
          right: 60,
          background: "rgba(255,255,255,0.08)",
          borderRadius: 100,
          padding: "10px 24px",
          fontSize: 22,
          color: "rgba(255,255,255,0.5)",
          fontWeight: 600,
        }}
      >
        {index + 1} / 5
      </div>

      {/* Logo ONE ELEVEN */}
      <div
        style={{
          position: "absolute",
          top: 60,
          left: 60,
          fontSize: 28,
          fontWeight: 800,
          color: "#fff",
          letterSpacing: "-0.5px",
        }}
      >
        ONE <span style={{ color: badgeColors[slide.tipo] }}>ELEVEN</span>
      </div>

      {/* Tipo badge */}
      <div
        style={{
          opacity,
          transform: `translateY(${(1 - translateY) * 30}px)`,
          background: badgeColors[slide.tipo],
          borderRadius: 8,
          padding: "8px 20px",
          fontSize: 20,
          fontWeight: 700,
          color: "#fff",
          textTransform: "uppercase",
          letterSpacing: "2px",
          marginBottom: 40,
        }}
      >
        {slide.tipo}
      </div>

      {/* Título */}
      <div
        style={{
          opacity,
          transform: `translateY(${(1 - translateY) * 20}px)`,
          fontSize: 72,
          fontWeight: 900,
          color: "#ffffff",
          textAlign: "center",
          lineHeight: 1.1,
          marginBottom: 32,
          maxWidth: 900,
        }}
      >
        {slide.titulo}
      </div>

      {/* Subtítulo */}
      <div
        style={{
          opacity,
          fontSize: 36,
          color: "rgba(255,255,255,0.65)",
          textAlign: "center",
          lineHeight: 1.4,
          maxWidth: 800,
        }}
      >
        {slide.subtitulo}
      </div>

      {/* Linha decorativa */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 4,
          background: `linear-gradient(90deg, transparent, ${badgeColors[slide.tipo]}, transparent)`,
        }}
      />
    </AbsoluteFill>
  );
};

export const CarouselComp: React.FC<{ slides: Slide[] }> = ({ slides }) => {
  const framesPerSlide = 90;

  return (
    <AbsoluteFill>
      {slides.map((slide, i) => (
        <Sequence key={i} from={i * framesPerSlide} durationInFrames={framesPerSlide}>
          <SlideFrame slide={slide} index={i} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
