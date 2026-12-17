import { useEffect, useRef, useState } from 'react'
import { Map as MapLibreMap, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
// O MapLibre procura o worker num arquivo vizinho ao próprio módulo, que não existe
// depois do bundle. O Vite empacota o worker à parte e informa a URL final.
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { IconButton } from '@mui/material'
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded'
import PauseRoundedIcon from '@mui/icons-material/PauseRounded'
import RadarRoundedIcon from '@mui/icons-material/RadarRounded'
import { usePreferences } from '@/features/preferences/PreferencesContext'
import { Panel } from '@/components/ui/Panel'
import styles from './styles.module.css'

// Mapa base: OpenFreeMap (dados do OpenStreetMap), gratuito, sem chave e sem limite de uso.
// https://openfreemap.org
const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/dark'

// Radar: API pública e gratuita do RainViewer. https://www.rainviewer.com/api.html
const RAINVIEWER_URL = 'https://api.rainviewer.com/public/weather-maps.json'
/** Esquema de cores "Universal Blue", com suavização e neve destacada */
const RADAR_COLOR_SCHEME = 2
const RADAR_OPTIONS = '1_1'
/** Acima disso o RainViewer não gera tiles; o MapLibre amplia os do nível 7 */
const RADAR_MAX_NATIVE_ZOOM = 7
const FRAME_INTERVAL_MS = 600
const RADAR_OPACITY = 0.8

/** Cores do esquema 2 entre ~15 e 50 dBZ, da tabela oficial do RainViewer */
const LEGEND_GRADIENT = 'linear-gradient(90deg, #88ddee, #00a3e0, #0077aa, #005588, #ffee00, #ffaa00, #ff4400, #c10000)'

interface RadarFrame {
    /** Unix timestamp em segundos */
    time: number
    path: string
}

interface RainViewerResponse {
    host: string
    radar: {
        past: RadarFrame[]
        nowcast?: RadarFrame[]
    }
}

const radarLayerId = (index: number) => `radar-${index}`

void setWorkerUrl(maplibreWorkerUrl)

interface RadarMapProps {
    lat: number
    lon: number
    /** Fuso da cidade (IANA), para mostrar o horário de cada quadro no horário local */
    timeZone: string
    order?: number
}

export default function RadarMap({ lat, lon, timeZone, order }: RadarMapProps) {
    const { t, locale } = usePreferences()
    const containerRef = useRef<HTMLDivElement>(null)
    const mapRef = useRef<MapLibreMap | null>(null)
    const markerRef = useRef<Marker | null>(null)
    // Quadros que já viraram camada no mapa (criadas só quando exibidas pela primeira vez)
    const addedFramesRef = useRef(new Set<number>())

    const [isMapReady, setIsMapReady] = useState(false)
    const [radar, setRadar] = useState<{ host: string; frames: RadarFrame[] } | null>(null)
    const [frameIndex, setFrameIndex] = useState(0)
    const [isPlaying, setIsPlaying] = useState(false)
    const [hasError, setHasError] = useState(false)

    // Cria o mapa uma única vez
    useEffect(() => {
        const container = containerRef.current
        if (!container) return

        const map = new MapLibreMap({
            container,
            style: MAP_STYLE_URL,
            center: [lon, lat],
            zoom: 5.5,
            minZoom: 2,
            maxZoom: 10,
            attributionControl: {
                compact: true,
                customAttribution:
                    '<a href="https://www.rainviewer.com/" target="_blank" rel="noreferrer">RainViewer</a>',
            },
        })

        // Zoom com a roda do mouse quando o cursor está sobre o mapa
        map.scrollZoom.enable()
        map.addControl(new NavigationControl({ showCompass: false }), 'top-left')

        const markerElement = document.createElement('div')
        markerElement.className = styles.marker ?? ''
        markerRef.current = new Marker({ element: markerElement }).setLngLat([lon, lat]).addTo(map)

        map.on('load', () => setIsMapReady(true))
        // O estilo escuro do OpenFreeMap cita ícones que não existem no sprite dele;
        // uma imagem transparente evita o aviso no console
        map.setMissingStyleImageResolver((id) => {
            if (!map.hasImage(id)) map.addImage(id, { width: 1, height: 1, data: new Uint8Array(4) })
        })
        map.on('error', (event) => console.error('Erro no mapa:', event.error))

        mapRef.current = map
        const addedFrames = addedFramesRef.current

        return () => {
            map.remove()
            mapRef.current = null
            addedFrames.clear()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Recentraliza quando a cidade muda
    useEffect(() => {
        mapRef.current?.easeTo({ center: [lon, lat] })
        markerRef.current?.setLngLat([lon, lat])
    }, [lat, lon])

    // Busca a lista de quadros do radar (últimas ~2 horas, a cada 10 minutos)
    useEffect(() => {
        let ignore = false

        fetch(RAINVIEWER_URL)
            .then((response) => {
                if (!response.ok) throw new Error(`RainViewer respondeu ${response.status}`)
                return response.json() as Promise<RainViewerResponse>
            })
            .then((data) => {
                if (ignore) return
                const frames = [...data.radar.past, ...(data.radar.nowcast ?? [])]
                setRadar({ host: data.host, frames })
                // Começa no quadro mais recente já observado
                setFrameIndex(Math.max(data.radar.past.length - 1, 0))
            })
            .catch((error: unknown) => {
                console.error('Falha ao carregar o radar:', error)
                if (!ignore) setHasError(true)
            })

        return () => {
            ignore = true
        }
    }, [])

    // Mostra o quadro atual e esconde os demais
    useEffect(() => {
        const map = mapRef.current
        const frame = radar?.frames[frameIndex]
        if (!map || !isMapReady || !radar || !frame) return

        if (!addedFramesRef.current.has(frameIndex)) {
            const id = radarLayerId(frameIndex)
            map.addSource(id, {
                type: 'raster',
                tiles: [`${radar.host}${frame.path}/256/{z}/{x}/{y}/${RADAR_COLOR_SCHEME}/${RADAR_OPTIONS}.png`],
                tileSize: 256,
                maxzoom: RADAR_MAX_NATIVE_ZOOM,
            })

            // Entra abaixo da primeira camada de texto, para os nomes ficarem legíveis sobre a chuva
            const firstLabelLayer = map.getStyle().layers.find((layer) => layer.type === 'symbol')?.id
            map.addLayer(
                { id, type: 'raster', source: id, paint: { 'raster-opacity': 0, 'raster-fade-duration': 0 } },
                firstLabelLayer,
            )
            addedFramesRef.current.add(frameIndex)
        }

        addedFramesRef.current.forEach((index) => {
            map.setPaintProperty(radarLayerId(index), 'raster-opacity', index === frameIndex ? RADAR_OPACITY : 0)
        })
    }, [radar, frameIndex, isMapReady])

    // Animação: avança um quadro por vez, em loop
    useEffect(() => {
        if (!isPlaying || !radar) return
        const interval = setInterval(() => {
            setFrameIndex((index) => (index + 1) % radar.frames.length)
        }, FRAME_INTERVAL_MS)
        return () => clearInterval(interval)
    }, [isPlaying, radar])

    const frame = radar?.frames[frameIndex]
    const frameTime = frame
        ? new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone }).format(frame.time * 1000)
        : '--:--'

    const controls = radar && (
        <div className={styles.controls}>
            <IconButton
                size="small"
                className={styles.playButton}
                onClick={() => setIsPlaying((playing) => !playing)}
                aria-label={isPlaying ? t('radar.pause') : t('radar.play')}
            >
                {isPlaying ? <PauseRoundedIcon /> : <PlayArrowRoundedIcon />}
            </IconButton>
            <input
                type="range"
                className={styles.timeline}
                min={0}
                max={radar.frames.length - 1}
                value={frameIndex}
                onChange={(event) => {
                    setIsPlaying(false)
                    setFrameIndex(Number(event.target.value))
                }}
                aria-label={t('radar.timeline')}
                aria-valuetext={frameTime}
            />
            <time className={styles.time}>{frameTime}</time>
        </div>
    )

    return (
        <Panel title={t('radar.title')} icon={<RadarRoundedIcon />} action={controls} order={order}>
            <div className={styles.mapWrapper}>
                <div ref={containerRef} className={styles.map} />
                {hasError && <p className={styles.error}>{t('radar.error')}</p>}
                <div className={styles.legend} aria-hidden="true">
                    <span>{t('radar.light')}</span>
                    <span className={styles.legendBar} style={{ background: LEGEND_GRADIENT }} />
                    <span>{t('radar.heavy')}</span>
                </div>
            </div>
        </Panel>
    )
}
