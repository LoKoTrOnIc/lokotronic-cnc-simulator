import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EXAMPLES } from '../engine/examples';
import { highlightLine, parseProgram } from '../engine/gcode';
import {
  compileProgram,
  defaultTools,
  defaultWorkpiece,
  HOME,
  interpolate,
  MachineState,
  Segment,
  ToolDef,
  WorkOffset,
  Workpiece,
} from '../engine/latheSim';
import { cutSegment, makeStock } from '../engine/material';

export type Overlay =
  | null
  | 'menu'
  | 'open'
  | 'save'
  | 'workpiece'
  | 'tools'
  | 'calc'
  | 'help'
  | 'editor'
  | 'settings';

export type SimSettings = {
  language: 'ESPAÑOL' | 'ENGLISH';
  units: 'MÉTRICO' | 'PULGADAS';
  speed: 1 | 2 | 4 | 8;
  gcode: 'A' | 'B' | 'C';
  debugMode: 'MODELO COMPLETO' | 'SOLO TRAYECTORIA';
  update3d: 'CONTINUO' | 'AL FINAL';
  quality: 'BAJA' | 'MEDIA' | 'ALTA';
};

const defaultSettings = (): SimSettings => ({
  language: 'ESPAÑOL',
  units: 'MÉTRICO',
  speed: 1,
  gcode: 'A',
  debugMode: 'MODELO COMPLETO',
  update3d: 'CONTINUO',
  quality: 'MEDIA',
});

const emptyPrograms = () => ['', '', '', '', ''];

export function useSimulator() {
  const [programs, setPrograms] = useState<string[]>(() => {
    const p = emptyPrograms();
    p[0] = EXAMPLES[0].code;
    return p;
  });
  const [activeProg, setActiveProg] = useState(0);
  const [fileName, setFileName] = useState('desbaste_basico.nc');
  const [wp, setWp] = useState<Workpiece>(defaultWorkpiece);
  const [g54] = useState<WorkOffset>({ x: 0, z: 0 });
  const [tools, setTools] = useState<ToolDef[]>(defaultTools);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [settings, setSettingsState] = useState<SimSettings>(defaultSettings);
  const [debug, setDebug] = useState(false);
  const [codeOpen, setCodeOpen] = useState(true);
  const [sound, setSound] = useState(true);
  const [viewMode, setViewMode] = useState<'xz' | 'close' | 'machine'>('xz');
  const [camera, setCamera] = useState({ zoom: 1, x: 0, y: 0 });
  const [playing, setPlaying] = useState(false);
  const [speedMul, setSpeedMul] = useState(1);
  const [clock, setClock] = useState(0);
  const [pos, setPos] = useState({ x: HOME.x, z: HOME.z });
  const [segIndex, setSegIndex] = useState(0);
  const [segT, setSegT] = useState(0);
  const [trail, setTrail] = useState<{ x: number; z: number; rapid: boolean }[]>([]);
  const [stock, setStock] = useState(() => makeStock(defaultWorkpiece()));
  const [alarm, setAlarm] = useState<string | undefined>();
  const [currentBlock, setCurrentBlock] = useState(0);
  const [modals, setModals] = useState({
    f: 0,
    s: 0,
    g: ['G28', 'G00', 'G97', 'G99', 'G21', 'G40', 'G80', 'G54', 'G18', 'T0101'],
  });

  const segmentsRef = useRef<Segment[]>([]);
  const lastTs = useRef<number | null>(null);
  const accTime = useRef(0);
  const stockRef = useRef(stock);
  const segIndexRef = useRef(0);
  const segTRef = useRef(0);
  const playingRef = useRef(false);
  stockRef.current = stock;
  playingRef.current = playing;

  useEffect(() => {
    AsyncStorage.getItem('lokotronic-lathe-settings')
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as Partial<SimSettings>;
        const next = { ...defaultSettings(), ...saved };
        setSettingsState(next);
        if (next.speed) setSpeedMul(next.speed);
      })
      .catch(() => {});
  }, []);

  const source = programs[activeProg];
  const blocks = useMemo(() => parseProgram(source), [source]);
  const highlighted = useMemo(
    () => source.split('\n').map((l) => highlightLine(l)),
    [source]
  );

  const resetMotion = useCallback(
    (nextWp?: Workpiece) => {
      const w = nextWp ?? wp;
      setPos({ x: HOME.x, z: HOME.z });
      setSegIndex(0);
      setSegT(0);
      segIndexRef.current = 0;
      segTRef.current = 0;
      setTrail([]);
      setClock(0);
      setPlaying(false);
      accTime.current = 0;
      lastTs.current = null;
      setStock(makeStock(w));
      setAlarm(undefined);
      setDebug(false);
      setCurrentBlock(0);
      setModals({
        f: 0,
        s: 0,
        g: ['G28', 'G00', 'G97', 'G99', 'G21', 'G40', 'G80', 'G54', 'G18', 'T0101'],
      });
    },
    [wp]
  );

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const compile = useCallback(() => {
    const { segments, alarm: a } = compileProgram(source, wp, {
      system: settings.gcode,
      inch: settings.units === 'PULGADAS',
    });
    segmentsRef.current = segments;
    setAlarm(a);
    return segments;
  }, [source, wp, settings.gcode, settings.units]);

  const play = useCallback(() => {
    compile();
    if (!segmentsRef.current.length) {
      setAlarm('No hay movimientos en el programa');
      return;
    }
    setPlaying(true);
    lastTs.current = null;
  }, [compile]);

  const pause = useCallback(() => setPlaying(false), []);

  const reset = useCallback(() => {
    compile();
    resetMotion();
  }, [compile, resetMotion]);

  const fastRun = useCallback(() => {
    const segs = compile();
    if (!segs.length) {
      setAlarm('No hay movimientos en el programa');
      return;
    }
    setPlaying(false);
    const next = makeStock(wp);
    const trail: { x: number; z: number; rapid: boolean }[] = [];
    let last = { x: HOME.x, z: HOME.z };
    let block = 0;
    let feed = 0;
    let speed = 0;
    let time = 0;
    for (const seg of segs) {
      cutSegment(next, seg, -g54.z);
      trail.push({ x: seg.to.x, z: seg.to.z, rapid: seg.kind === 'rapid' });
      last = seg.to;
      block = seg.blockIndex;
      feed = seg.feed;
      speed = seg.speed;
      time += seg.duration;
    }
    stockRef.current = next;
    setStock(next);
    setTrail(trail.slice(-400));
    setPos(last);
    setCurrentBlock(block);
    setSegIndex(segs.length);
    setSegT(1);
    segIndexRef.current = segs.length;
    segTRef.current = 1;
    setClock(time);
    setModals({ f: feed, s: speed, g: ['G01'] });
    setDebug(true);
    setAlarm(undefined);
  }, [compile, g54.z, wp]);

  const step = useCallback(() => {
    const segs = segmentsRef.current.length ? segmentsRef.current : compile();
    if (!segs.length) return;
    const i = Math.min(segIndex, segs.length - 1);
    const seg = segs[i];
    setPos(seg.to);
    setCurrentBlock(seg.blockIndex);
    setModals({ f: seg.feed, s: seg.speed, g: ['G01'] });
    if (seg.spindleOn && seg.kind !== 'rapid') {
      const next = { ...stockRef.current, radii: [...stockRef.current.radii] };
      cutSegment(next, seg);
      setStock(next);
    }
    setTrail((t) => [...t, { x: seg.to.x, z: seg.to.z, rapid: seg.kind === 'rapid' }]);
    setSegIndex(i + 1);
    setSegT(0);
    segIndexRef.current = i + 1;
    segTRef.current = 0;
    if (i + 1 >= segs.length) setPlaying(false);
  }, [compile, segIndex]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const loop = (ts: number) => {
      if (!playingRef.current) return;
      if (lastTs.current == null) lastTs.current = ts;
      const dt = Math.min(0.05, (ts - lastTs.current) / 1000) * speedMul;
      lastTs.current = ts;
      accTime.current += dt;
      setClock(accTime.current);

      const segs = segmentsRef.current;
      if (!segs.length) {
        setPlaying(false);
        return;
      }
      let i = segIndexRef.current;
      let localT = segTRef.current;
      let remain = dt;
      while (i < segs.length && remain > 0) {
        const seg = segs[i];
        const dur = Math.max(seg.duration, 0.04);
        const left = (1 - localT) * dur;
        if (remain >= left) {
          remain -= left;
          const nextStock = { ...stockRef.current, radii: [...stockRef.current.radii] };
          cutSegment(nextStock, seg);
          stockRef.current = nextStock;
          if (settingsRef.current.update3d === 'CONTINUO') setStock(nextStock);
          setPos(seg.to);
          setCurrentBlock(seg.blockIndex);
          setModals({ f: seg.feed, s: seg.speed, g: [] });
          setTrail((t) => [...t.slice(-400), { x: seg.to.x, z: seg.to.z, rapid: seg.kind === 'rapid' }]);
          i += 1;
          localT = 0;
        } else {
          localT += remain / dur;
          remain = 0;
          const p = interpolate(seg, localT);
          setPos(p);
          setCurrentBlock(seg.blockIndex);
          setModals({ f: seg.feed, s: seg.speed, g: [] });
          setTrail((t) => [...t.slice(-400), { x: p.x, z: p.z, rapid: seg.kind === 'rapid' }]);
        }
      }
      segIndexRef.current = i;
      segTRef.current = localT;
      setSegIndex(i);
      setSegT(localT);
      if (i >= segs.length) {
        setStock(stockRef.current);
        setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, speedMul]);

  const machine: MachineState = {
    x: pos.x,
    z: pos.z,
    f: modals.f,
    s: modals.s,
    abs: true,
    diameterMode: true,
    feedPerRev: true,
    css: false,
    spindleDir: playing ? 1 : 0,
    tool: tools[0]?.position ?? 1,
    offset: 1,
    modal: modals.g,
    running: playing,
    finished: !playing && segIndex > 0 && segIndex >= segmentsRef.current.length,
    blockIndex: currentBlock,
    time: clock,
    alarm,
  };

  const setSource = (text: string) => {
    setPrograms((p) => {
      const n = [...p];
      n[activeProg] = text;
      return n;
    });
  };

  const loadExample = (code: string, name: string) => {
    setSource(code);
    setFileName(name);
    setOverlay(null);
    setTimeout(() => resetMotion(), 0);
  };

  return {
    programs,
    activeProg,
    setActiveProg,
    source,
    setSource,
    fileName,
    setFileName,
    wp,
    g54,
    setWp: (w: Workpiece) => {
      setWp(w);
      resetMotion(w);
    },
    tools,
    setTools,
    overlay,
    setOverlay,
    debug,
    setDebug,
    settings,
    setSettings: (next: SimSettings) => {
      setSettingsState(next);
      setSpeedMul(next.speed);
      segmentsRef.current = [];
      AsyncStorage.setItem('lokotronic-lathe-settings', JSON.stringify(next)).catch(() => {});
    },
    fastRun,
    codeOpen,
    setCodeOpen,
    sound,
    setSound,
    viewMode,
    setViewMode: (mode: 'xz' | 'close' | 'machine') => {
      setViewMode(mode);
      setCamera({ zoom: 1, x: 0, y: 0 });
    },
    camera,
    setCamera,
    resetCamera: () => setCamera({ zoom: 1, x: 0, y: 0 }),
    playing,
    play,
    pause,
    reset,
    step,
    speedMul,
    setSpeedMul,
    machine,
    highlighted,
    blocks,
    trail,
    stock,
    loadExample,
    pos,
    currentBlock,
  };
}

export type SimApi = ReturnType<typeof useSimulator>;
