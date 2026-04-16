import { AbsoluteFill, Sequence, spring, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

type ReelProps = {
  gancho: string;
  dor: string;
  solucao: string;
  cta: string;
  cor_primaria: string;
};

const TextBlock: React.FC<{ text: string; size: number; color: string; bold?: boolean }> = ({
  text, size, color, bold
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({ frame, fps, config: { damping: 20, stiffness: 80 } });

  return (
    <div
      style={{
        opacity: progress,
        transform: `translateY(${(1 - progress) * 40}px)`,
        fontSize: size,
        color,
        fontWeight: bold ? 900 : 500,
        textAlign: "center",
        lineHeight: 1.2,
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        maxWidth: 900,
        padding: "0 60px",
      }}
    >
      {text}
    </div>
  );
};

export const ReelComp: React.FC<ReelProps> = ({ gancho, dor, solucao, cta, cor_primaria }) => {
  const frame = useCurrentFrame();

  const bgPulse = interpolate(frame, [0, 30, 60], [0, 0.03, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 30%, ${cor_primaria}22 0%, #000000 60%)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 48,
      }}
    >
      {/* Logo */}
      <div
        style={{
          position: "absolute",
          top: 80,
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 36,
          fontWeight: 800,
          color: "#fff",
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
          letterSpacing: "-0.5px",
        }}
      >
        ONE <span style={{ color: cor_primaria }}>ELEVEN</span>
      </div>

      {/* GANCHO — 0 a 5s */}
      <Sequence from={0} durationInFrames={150}>
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <TextBlock text={gancho} size={88} color="#ffffff" bold />
        </AbsoluteFill>
      </Sequence>

      {/* DOR — 5s a 13s */}
      <Sequence from={150} durationInFrames={240}>
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 32 }}>
          <div style={{ fontSize: 28, color: cor_primaria, fontWeight: 700, fontFamily: "sans-serif", letterSpacing: "3px", textTransform: "uppercase" }}>
            A REALIDADE
          </div>
          <TextBlock text={dor} size={60} color="rgba(255,255,255,0.9)" bold />
        </AbsoluteFill>
      </Sequence>

      {/* SOLUÇÃO — 13s a 23s */}
      <Sequence from={390} durationInFrames={300}>
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 32,
            background: `linear-gradient(180deg, transparent, ${cor_primaria}15, transparent)`,
          }}
        >
          <div style={{ fontSize: 28, color: "#22c55e", fontWeight: 700, fontFamily: "sans-serif", letterSpacing: "3px", textTransform: "uppercase" }}>
            A SOLUÇÃO
          </div>
          <TextBlock text={solucao} size={52} color="#ffffff" bold />
        </AbsoluteFill>
      </Sequence>

      {/* CTA — 23s a 30s */}
      <Sequence from={690} durationInFrames={210}>
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 32 }}>
          <TextBlock text={cta} size={72} color="#ffffff" bold />
          <div
            style={{
              background: cor_primaria,
              borderRadius: 16,
              padding: "24px 60px",
              fontSize: 40,
              fontWeight: 800,
              color: "#fff",
              fontFamily: "sans-serif",
            }}
          >
            one11.com.br
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* Barra inferior */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 6,
          background: `linear-gradient(90deg, transparent, ${cor_primaria}, transparent)`,
        }}
      />
    </AbsoluteFill>
  );
};
