// Pequenas visualizações usadas pelos cards de detalhes.
// O significado sempre vem também em texto no card; a cor nunca é o único canal.
import styles from './styles.module.css'

// ---------------------------------------------------------------------------
// Medidor: trilho com gradiente de severidade e um marcador na posição atual
// ---------------------------------------------------------------------------

interface MeterProps {
    /** De 0 a 1 */
    position: number
    gradient: string
    label: string
}

export function Meter({ position, gradient, label }: MeterProps) {
    const clamped = Math.min(Math.max(position, 0), 1)

    return (
        <div className={styles.meter} style={{ background: gradient }} role="img" aria-label={label}>
            <span className={styles.meterMarker} style={{ left: `${clamped * 100}%` }} />
        </div>
    )
}

export const UV_GRADIENT = 'linear-gradient(90deg, #6ad36a, #f2d544 30%, #f59a3c 55%, #e8553b 78%, #a46ad6)'

export const AIR_QUALITY_GRADIENT =
    'linear-gradient(90deg, #6ad36a 0 16.66%, #f2d544 16.66% 33.33%, #f59a3c 33.33% 50%, #e8553b 50% 66.66%, #a46ad6 66.66% 83.33%, #8c3b52 83.33%)'

// ---------------------------------------------------------------------------
// Barra de preenchimento simples (umidade, chance de chuva)
// ---------------------------------------------------------------------------

interface FillBarProps {
    /** De 0 a 100 */
    percent: number
    label: string
}

export function FillBar({ percent, label }: FillBarProps) {
    return (
        <div className={styles.fillTrack} role="img" aria-label={label}>
            <span className={styles.fill} style={{ width: `${Math.min(Math.max(percent, 0), 100)}%` }} />
        </div>
    )
}

// ---------------------------------------------------------------------------
// Bússola do vento
// ---------------------------------------------------------------------------

interface CompassProps {
    /** Direção de onde o vento vem, em graus (0 = norte) */
    degree: number
    /** Norte, leste, sul e oeste no idioma atual */
    letters: readonly [string, string, string, string]
}

export function Compass({ degree, letters }: CompassProps) {
    // A seta aponta para onde o vento vai, por isso soma 180°
    const rotation = (degree + 180) % 360

    return (
        <svg className={styles.compass} viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
            {Array.from({ length: 36 }, (_, i) => (
                <line
                    key={i}
                    x1="50"
                    y1="8"
                    x2="50"
                    y2={i % 9 === 0 ? 14 : 11}
                    stroke="rgba(255,255,255,0.35)"
                    strokeWidth="1"
                    transform={`rotate(${i * 10} 50 50)`}
                />
            ))}
            {letters.map((letter, i) => {
                const angle = (i * Math.PI) / 2
                const isNorth = i === 0
                return (
                    <text
                        key={i}
                        x={50 + Math.sin(angle) * 28}
                        y={50 - Math.cos(angle) * 28 + 4}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight={isNorth ? 700 : 500}
                        fill={isNorth ? '#ffffff' : 'rgba(255,255,255,0.7)'}
                    >
                        {letter}
                    </text>
                )
            })}
            <g transform={`rotate(${rotation} 50 50)`}>
                <line x1="50" y1="70" x2="50" y2="30" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M50 22 L56 34 L44 34 Z" fill="#ffffff" />
                <circle cx="50" cy="72" r="3" fill="#ffffff" />
            </g>
        </svg>
    )
}

// ---------------------------------------------------------------------------
// Arco do sol: caminho do nascer ao pôr do sol, com a posição atual
// ---------------------------------------------------------------------------

interface SunArcProps {
    /** Fração do dia solar já percorrida, de 0 a 1 (fora disso, o sol está abaixo do horizonte) */
    progress: number
}

const ARC = { cx: 100, cy: 78, rx: 86, ry: 62 }

function arcPoint(t: number) {
    return {
        x: ARC.cx - ARC.rx * Math.cos(Math.PI * t),
        y: ARC.cy - ARC.ry * Math.sin(Math.PI * t),
    }
}

function arcPath(from: number, to: number) {
    const steps = 40
    return Array.from({ length: steps + 1 }, (_, i) => {
        const { x, y } = arcPoint(from + ((to - from) * i) / steps)
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
    }).join(' ')
}

export function SunArc({ progress }: SunArcProps) {
    const isUp = progress > 0 && progress < 1
    const clamped = Math.min(Math.max(progress, 0), 1)
    const sun = arcPoint(clamped)

    return (
        <svg className={styles.sunArc} viewBox="0 0 200 90" aria-hidden="true">
            <path
                d={arcPath(0, 1)}
                fill="none"
                stroke="rgba(255,255,255,0.3)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
            />
            {clamped > 0 && (
                <path d={arcPath(0, clamped)} fill="none" stroke="#ffd36e" strokeWidth="2" strokeLinecap="round" />
            )}
            <line x1="4" y1={ARC.cy} x2="196" y2={ARC.cy} stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
            <circle
                cx={sun.x}
                cy={sun.y}
                r="6"
                fill={isUp ? '#ffd36e' : 'rgba(255,255,255,0.5)'}
                stroke="rgba(8,16,32,0.5)"
                strokeWidth="2"
            />
        </svg>
    )
}

// ---------------------------------------------------------------------------
// Fase da lua
// ---------------------------------------------------------------------------

interface MoonPhaseProps {
    /** Iluminação de 0 a 100 */
    illumination: number
    phase: string
}

export function MoonPhase({ illumination, phase }: MoonPhaseProps) {
    const r = 30
    const lit = Math.min(Math.max(illumination / 100, 0), 1)
    // Largura do terminador (a curva entre a parte clara e a escura)
    const terminator = r * Math.abs(1 - 2 * lit)
    const isGibbous = lit > 0.5
    const isWaning = /waning|last/i.test(phase)

    return (
        <svg className={styles.moon} viewBox="0 0 80 80" aria-hidden="true">
            <circle cx="40" cy="40" r={r} fill="rgba(255,255,255,0.12)" />
            {lit > 0.01 && (
                <path
                    d={`M40 ${40 - r} A${r} ${r} 0 0 1 40 ${40 + r} A${terminator} ${r} 0 0 ${isGibbous ? 1 : 0} 40 ${40 - r} Z`}
                    fill="#f4f1e6"
                    transform={isWaning ? 'translate(80 0) scale(-1 1)' : undefined}
                />
            )}
        </svg>
    )
}
