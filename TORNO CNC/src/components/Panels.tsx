import { useMemo, useState, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { Glyph } from './Icons';
import { EXAMPLES, EXAMPLE_FOLDERS } from '../engine/examples';
import { colors } from '../theme';
import type { SimApi, SimSettings } from '../state/useSimulator';
import { settingLabel, ui } from '../i18n';
import type { ToolDef, Workpiece } from '../engine/latheSim';

function Shell({
  title,
  extra,
  onEsc,
  children,
}: {
  title: string;
  extra?: ReactNode;
  onEsc: () => void;
  children: ReactNode;
}) {
  return (
    <View style={styles.overlay}>
      <View style={styles.modal}>
        <View style={styles.bar}>
          <Pressable onPress={onEsc} style={styles.esc}>
            <Text style={styles.escTxt}>ESC</Text>
          </Pressable>
          <View style={styles.titleBox}>
            <Text style={styles.title}>{title}</Text>
          </View>
          {extra}
        </View>
        {children}
      </View>
    </View>
  );
}

function Stepper({
  label,
  value,
  onChange,
  step = 1,
  digits = 1,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
  digits?: number;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <TextInput
          value={value.toFixed(digits)}
          onChangeText={(t) => onChange(Number(t) || 0)}
          keyboardType="decimal-pad"
          style={styles.input}
        />
        <Pressable style={styles.pm} onPress={() => onChange(Math.max(0, value - step))}>
          <Text style={styles.pmTxt}>−</Text>
        </Pressable>
        <Pressable style={styles.pm} onPress={() => onChange(value + step)}>
          <Text style={styles.pmTxt}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function WorkpiecePanel({ sim }: { sim: SimApi }) {
  const [w, setW] = useState<Workpiece>(sim.wp);
  return (
    <Shell title="PARÁMETROS DE PIEZA" onEsc={() => sim.setOverlay(null)}>
      <View style={styles.split}>
        <ScrollView style={{ flex: 1, padding: 12 }}>
          <Text style={styles.label}>TIPO DE PIEZA</Text>
          <View style={styles.row}>
            <Text style={styles.input}>{w.type === 'solid' ? 'MACIZO' : 'TUBO'}</Text>
            <Pressable
              style={styles.pm}
              onPress={() => setW({ ...w, type: w.type === 'solid' ? 'tube' : 'solid' })}
            >
              <Text style={styles.pmTxt}>↔</Text>
            </Pressable>
          </View>
          <Stepper label="LONGITUD [mm]" value={w.length} onChange={(n) => setW({ ...w, length: n })} step={5} digits={0} />
          <Stepper label="DIÁMETRO [mm]" value={w.diameter} onChange={(n) => setW({ ...w, diameter: n })} step={1} digits={0} />
          <Stepper
            label="LONGITUD AMARRADA [mm]"
            value={w.clampedLength}
            onChange={(n) => setW({ ...w, clampedLength: n })}
            step={5}
            digits={0}
          />
          {w.type === 'tube' ? (
            <Stepper label="ESPESOR [mm]" value={w.wall} onChange={(n) => setW({ ...w, wall: n })} step={0.5} />
          ) : null}
          <Pressable
            style={styles.ok}
            onPress={() => {
              sim.setWp(w);
              sim.setOverlay(null);
            }}
          >
            <Text style={styles.okTxt}>APLICAR</Text>
          </Pressable>
        </ScrollView>
        <View style={styles.preview}>
          <Text style={styles.muted}>L1 = {w.length + w.clampedLength} mm</Text>
          <Text style={styles.muted}>L2 = {w.length} mm</Text>
          <Text style={styles.muted}>L4 = {w.clampedLength} mm</Text>
          <Text style={styles.muted}>D = {w.diameter} mm</Text>
          <Text style={[styles.muted, { marginTop: 12 }]}>
            Origen de pieza en la cara derecha. Z+ sale de la pieza. X es diámetro.
          </Text>
        </View>
      </View>
    </Shell>
  );
}

const TOOL_TYPES: ToolDef['type'][] = ['external', 'internal', 'na'];
const PROCESSES: ToolDef['process'][] = ['turning', 'facing', 'grooving', 'threading'];
const INSERTS = ['C 80°', 'D 55°', 'V 35°', 'S 90°'];
const ANGLES = [50, 75, 75.5, 95];

function cycle<T>(list: T[], current: T, dir: 1 | -1): T {
  const i = Math.max(0, list.indexOf(current));
  return list[(i + dir + list.length) % list.length];
}

function ChoiceRow({ label, value, onPrev, onNext }: { label: string; value: string; onPrev: () => void; onNext: () => void }) {
  return (
    <View style={styles.toolField}>
      <Text style={styles.toolLabel}>{label}</Text>
      <View style={styles.toolLine}>
        <View style={styles.toolInput}>
          <Text style={styles.toolVal} numberOfLines={1}>{value}</Text>
        </View>
        <Pressable style={styles.toolBtn} onPress={onPrev}><Text style={styles.toolBtnTxt}>‹</Text></Pressable>
        <Pressable style={styles.toolBtn} onPress={onNext}><Text style={styles.toolBtnTxt}>›</Text></Pressable>
      </View>
    </View>
  );
}

function NumRow({ label, value, digits, step, onChange }: { label: string; value: number; digits: number; step: number; onChange: (n: number) => void }) {
  return (
    <View style={styles.toolField}>
      <Text style={styles.toolLabel}>{label}</Text>
      <View style={styles.toolLine}>
        <View style={styles.toolInput}>
          <Text style={styles.toolVal}>{value.toFixed(digits)}</Text>
        </View>
        <Pressable style={styles.toolBtn} onPress={() => onChange(Math.max(0, +(value - step).toFixed(digits)))}><Text style={styles.toolBtnTxt}>−</Text></Pressable>
        <Pressable style={styles.toolBtn} onPress={() => onChange(+(value + step).toFixed(digits))}><Text style={styles.toolBtnTxt}>+</Text></Pressable>
      </View>
    </View>
  );
}

function ToolSketch({ tool }: { tool: ToolDef }) {
  const noseDeg = tool.insert.startsWith('D') ? 55 : tool.insert.startsWith('V') ? 35 : tool.insert.startsWith('S') ? 90 : 80;
  const d = 12 + Math.min(22, Math.max(0, tool.inscribed)) * 1.15;
  const rot = (((tool.angle || 50) - 50) * Math.PI) / 180;
  const included = (noseDeg * Math.PI) / 180;
  const hw = Math.sin(included / 2) * d;
  const hh = Math.cos(included / 2) * d;
  const tipX = 168;
  const tipY = 96;
  const raw: [number, number][] = [[0, hh * 0.9], [-hw, 0], [0, -hh], [hw, 0]];
  const poly = raw
    .map(([x, y], i) => {
      const xr = x * Math.cos(rot) - y * Math.sin(rot);
      const yr = x * Math.sin(rot) + y * Math.cos(rot);
      return `${i === 0 ? 'M' : 'L'} ${tipX + xr} ${tipY + yr}`;
    })
    .join(' ');
  const holderH = 34 + Math.min(80, Math.max(0, tool.lx)) * 0.55;
  const holderW = 14 + Math.min(36, Math.max(0, tool.lz)) * 0.28;
  const nose = Math.max(1.4, Math.min(9, tool.noseR * 7));
  return (
    <Svg width="100%" height="100%" viewBox="0 0 320 150">
      {Array.from({ length: 8 }).map((_, i) => (
        <Line key={`h${i}`} x1="8" y1={12 + i * 18} x2="312" y2={12 + i * 18} stroke="#243140" strokeWidth="0.6" />
      ))}
      {Array.from({ length: 16 }).map((_, i) => (
        <Line key={`v${i}`} x1={12 + i * 20} y1="8" x2={12 + i * 20} y2="142" stroke="#243140" strokeWidth="0.6" />
      ))}
      <Rect x={tipX - holderW / 2} y={tipY - holderH} width={holderW} height={holderH - 6} fill="#1c8a42" stroke="#c8ffd8" strokeWidth="1.2" />
      <Path d={`${poly} Z`} fill="none" stroke="#e6c84a" strokeWidth="1.8" />
      <Circle cx={tipX} cy={tipY} r={nose} fill="none" stroke="#e6c84a" strokeWidth="1.4" />
      <SvgText x="12" y="22" fill="#d5e8f5" fontSize="9">{`LZ ${tool.lz.toFixed(1)}   LX ${tool.lx.toFixed(1)}`}</SvgText>
      <SvgText x="12" y="34" fill="#d5e8f5" fontSize="9">{`D ${tool.inscribed.toFixed(2)}   r ${tool.noseR.toFixed(2)}`}</SvgText>
      <SvgText x="236" y="132" fill="#e6c84a" fontSize="11">D</SvgText>
    </Svg>
  );
}

export function ToolsPanel({ sim }: { sim: SimApi }) {
  const [idx, setIdx] = useState(0);
  const [tab, setTab] = useState<'geo' | 'corr'>('geo');
  const t = sim.tools[idx];
  const setT = (patch: Partial<ToolDef>) => {
    sim.setTools(sim.tools.map((x, i) => (i === idx ? { ...x, ...patch } : x)));
  };
  const typeLabel = t.type === 'external' ? 'EXTERNA' : t.type === 'internal' ? 'INTERNA' : 'N/A';
  const processLabel = { turning: 'CILINDRADO', facing: 'REFRENTADO', grooving: 'RANURADO', threading: 'ROSCADO' }[t.process];
  return (
    <View style={styles.overlay}>
      <View style={styles.modal}>
        <View style={styles.bar}>
          <Pressable onPress={() => sim.setOverlay(null)} style={styles.esc}>
            <Text style={styles.escTxt}>ESC</Text>
          </Pressable>
          <Pressable style={[styles.titleBox, tab === 'geo' && styles.titleOn]} onPress={() => setTab('geo')}>
            <Text style={styles.title}>PARÁMETROS DE HERRAMIENTA</Text>
          </Pressable>
          <Pressable style={[styles.titleBox, tab === 'corr' && styles.titleOn]} onPress={() => setTab('corr')}>
            <Text style={styles.title}>TABLA DE CORRECTORES</Text>
          </Pressable>
        </View>
        {tab === 'corr' ? (
          <ScrollView>
            <View style={styles.tableHead}>
              {['CORR. No', 'LZ [mm]', 'LX [mm]', 'R [mm]', 'ÁNGULO [°]', 'ORIENT.'].map((h) => (
                <Text key={h} style={styles.th}>{h}</Text>
              ))}
            </View>
            {sim.tools.map((tool, i) => (
              <Pressable key={tool.position} onPress={() => { setIdx(i); setTab('geo'); }} style={[styles.tr, i === idx && styles.itemOn]}>
                <Text style={styles.td}>{tool.position}</Text>
                <Text style={styles.td}>{tool.lz.toFixed(1)}</Text>
                <Text style={styles.td}>{tool.lx.toFixed(1)}</Text>
                <Text style={styles.td}>{tool.r.toFixed(1)}</Text>
                <Text style={styles.td}>{tool.angle.toFixed(1)}</Text>
                <Text style={styles.td}>{tool.orient}</Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.toolFrame}>
            <View style={styles.toolForm}>
              <ChoiceRow label="POSICIÓN" value={String(idx + 1)} onPrev={() => setIdx((idx + 11) % 12)} onNext={() => setIdx((idx + 1) % 12)} />
              <ChoiceRow label="TIPO" value={typeLabel} onPrev={() => setT({ type: cycle(TOOL_TYPES, t.type, -1) })} onNext={() => setT({ type: cycle(TOOL_TYPES, t.type, 1) })} />
              <ChoiceRow label="TRABAJO" value={processLabel} onPrev={() => setT({ process: cycle(PROCESSES, t.process, -1) })} onNext={() => setT({ process: cycle(PROCESSES, t.process, 1) })} />
              <ChoiceRow label="INSERTO" value={t.insert} onPrev={() => setT({ insert: cycle(INSERTS, t.insert, -1) })} onNext={() => setT({ insert: cycle(INSERTS, t.insert, 1) })} />
              <NumRow label="D INSCRITO [mm]" value={t.inscribed} digits={2} step={0.5} onChange={(n) => setT({ inscribed: n })} />
              <NumRow label="RADIO [mm]" value={t.noseR} digits={2} step={0.1} onChange={(n) => setT({ noseR: n, r: n })} />
              <NumRow label="LZ [mm]" value={t.lz} digits={1} step={0.5} onChange={(n) => setT({ lz: n })} />
              <NumRow label="LX [mm]" value={t.lx} digits={1} step={0.5} onChange={(n) => setT({ lx: n })} />
            </View>
            <View style={styles.toolDraw}>
              <View style={styles.toolCanvas}>
                <ToolSketch tool={t} />
              </View>
              <View style={styles.toolFoot}>
                <Text style={styles.toolFootTxt} numberOfLines={1}>INSERTO {t.insert}</Text>
                {ANGLES.map((a) => (
                  <Pressable key={a} onPress={() => setT({ angle: a })} style={[styles.angleBtn, t.angle === a && styles.angleOn]}>
                    <Text style={styles.angleTxt}>{a === 75.5 ? "75'" : `${a}°`}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

export function CalcPanel({ onEsc }: { onEsc: () => void }) {
  const [d, setD] = useState(40);
  const [vc, setVc] = useState(180);
  const [s, setS] = useState(0);
  const [fn, setFn] = useState(0.2);
  const rpm = useMemo(() => (s > 0 ? s : (vc * 1000) / Math.max(Math.PI * d, 0.01)), [d, vc, s]);
  const vf = rpm * fn;
  return (
    <Shell title="CALCULADORA VELOCIDAD Y AVANCE" onEsc={onEsc}>
      <ScrollView contentContainerStyle={{ padding: 14, gap: 8 }}>
        <Stepper label="DIÁMETRO [mm]" value={d} onChange={setD} step={1} digits={1} />
        <Stepper label="VELOCIDAD DE CORTE [m/min]" value={vc} onChange={setVc} step={5} digits={1} />
        <Stepper label="HUSILLO [rpm] (0 = calc.)" value={s} onChange={setS} step={50} digits={0} />
        <Stepper label="AVANCE POR REV [mm/rev]" value={fn} onChange={setFn} step={0.05} digits={2} />
        <View style={styles.result}>
          <Text style={styles.resTxt}>S = {rpm.toFixed(0)} rpm</Text>
          <Text style={styles.resTxt}>F = {vf.toFixed(0)} mm/min</Text>
          <Text style={styles.muted}>Vc = π · D · n / 1000</Text>
        </View>
      </ScrollView>
    </Shell>
  );
}

export function FilePanel({ sim, mode }: { sim: SimApi; mode: 'open' | 'save' }) {
  const [folder, setFolder] = useState<string | null>(null);
  const [name, setName] = useState(sim.fileName);
  const files = EXAMPLES.filter((e) => e.folder === folder);
  return (
    <Shell
      title={mode === 'open' ? 'ABRIR ARCHIVO' : 'GUARDAR ARCHIVO'}
      extra={
        <Pressable
          style={styles.esc}
          onPress={() => {
            if (mode === 'save') {
              sim.setFileName(name);
              sim.setOverlay(null);
            } else if (folder && files[0]) {
              sim.loadExample(files[0].code, files[0].name);
            }
          }}
        >
          <Text style={styles.escTxt}>{mode === 'open' ? 'OPEN' : 'SAVE'}</Text>
        </Pressable>
      }
      onEsc={() => sim.setOverlay(null)}
    >
      <View style={styles.split}>
        <ScrollView style={styles.list}>
          {EXAMPLE_FOLDERS.map((f) => (
            <Pressable key={f} onPress={() => setFolder(f)} style={[styles.item, folder === f && styles.itemOn]}>
              <Text style={styles.itemTxt}>📁  {f}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <ScrollView style={styles.list}>
          {files.map((e) => (
            <Pressable key={e.id} onPress={() => sim.loadExample(e.code, e.name)} style={styles.item}>
              <Text style={styles.itemTxt}>{e.name}</Text>
            </Pressable>
          ))}
          {mode === 'save' ? (
            <TextInput value={name} onChangeText={setName} placeholder="nombre.nc" placeholderTextColor="#6a7" style={styles.input} />
          ) : null}
        </ScrollView>
      </View>
      <Text style={[styles.muted, { padding: 8 }]}>*.txt | *.tap | *.nc | *.ngc | *.cnc</Text>
    </Shell>
  );
}

export function HelpPanel({ onEsc }: { onEsc: () => void }) {
  const [tab, setTab] = useState(0);
  const tabs = [
    'LA APP',
    'COMANDOS',
    'CÓDIGOS G',
    'CÓDIGOS M',
    'CICLOS',
  ];
  const body = [
    'Simulador CNC de torno para aprender programación ISO de 2 ejes (X/Z).\n\nParsea el programa, mueve la herramienta y desbasta la pieza en vista XZ. Pensado para practicar en el celular con Expo Go.\n\nFunciones: editor, archivos de ejemplo, geometría de herramienta, pieza, avance/velocidad, ejecución continua o paso a paso.',
    'G00 rápido  ·  G01 lineal  ·  G02/G03 arco\nG21 mm  ·  G90/G91 abs/inc  ·  G94/G95-G99 avance\nG96 CSS  ·  G97 rpm  ·  G28 origen  ·  G40 cancelar radio\nU/W incrementales  ·  T0101  ·  S  ·  F',
    'G00 posicionamiento rápido\nG01 interpolación lineal\nG02 arco horario (I K o R)\nG03 arco antihorario\nG28 retorno a referencia\nG73 repetición de patrón (simplificado)\nG90 absoluto  G91 incremental',
    'M03 husillo horario\nM04 husillo antihorario\nM05 para husillo\nM30 fin de programa\nM08/M09 refrigerante (indicador)',
    'G71 desbaste longitudinal (próxima versión)\nG72 desbaste frontal (próxima versión)\nG73 repetición de patrón: ejecuta el perfil P-Q en varias pasadas.\nG76 roscado (próxima versión)\nG90/G94 ciclos de torno Fanuc (próxima versión)',
  ];
  return (
    <Shell title="GUÍA RÁPIDA" onEsc={onEsc}>
      <View style={styles.helpRow}>
        <View style={styles.helpNav}>
          {tabs.map((t, i) => (
            <Pressable key={t} onPress={() => setTab(i)} style={[styles.sideBtn, tab === i && styles.sideOn]}>
              <Text style={styles.sideTxt}>{t}</Text>
            </Pressable>
          ))}
        </View>
        <ScrollView style={{ flex: 1, padding: 14 }}>
          <Text style={styles.help}>{body[tab]}</Text>
        </ScrollView>
      </View>
    </Shell>
  );
}

function cycleOpt<T>(list: readonly T[], current: T, dir: 1 | -1): T {
  const i = Math.max(0, list.indexOf(current));
  return list[(i + dir + list.length) % list.length];
}

function SettingOpt({
  label,
  value,
  onPrev,
  onNext,
}: {
  label: string;
  value: string;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <View style={styles.setField}>
      <Text style={styles.setLbl}>{label}</Text>
      <View style={styles.setLine}>
        <View style={styles.setVal}>
          <Text style={styles.setValTxt} numberOfLines={1}>{value}</Text>
        </View>
        <Pressable style={styles.setArrow} onPress={onPrev}><Text style={styles.setArrowTxt}>‹</Text></Pressable>
        <Pressable style={styles.setArrow} onPress={onNext}><Text style={styles.setArrowTxt}>›</Text></Pressable>
      </View>
    </View>
  );
}

export function SettingsPanel({ sim }: { sim: SimApi }) {
  const [s, setS] = useState<SimSettings>(sim.settings);
  const patch = (p: Partial<SimSettings>) => setS({ ...s, ...p });
  const speeds = [1, 2, 4, 8] as const;
  const t = ui(s.language);
  return (
    <View style={styles.overlay}>
      <View style={styles.setCard}>
        <View style={styles.setCols}>
          <View style={styles.setCol}>
            <SettingOpt label={t.language} value={s.language} onPrev={() => patch({ language: cycleOpt(['ESPAÑOL', 'ENGLISH'] as const, s.language, -1) })} onNext={() => patch({ language: cycleOpt(['ESPAÑOL', 'ENGLISH'] as const, s.language, 1) })} />
            <SettingOpt label={t.units} value={settingLabel(s.language, 'units', s.units)} onPrev={() => patch({ units: cycleOpt(['MÉTRICO', 'PULGADAS'] as const, s.units, -1) })} onNext={() => patch({ units: cycleOpt(['MÉTRICO', 'PULGADAS'] as const, s.units, 1) })} />
            <SettingOpt label={t.speed} value={`x${s.speed}`} onPrev={() => patch({ speed: cycleOpt(speeds, s.speed, -1) })} onNext={() => patch({ speed: cycleOpt(speeds, s.speed, 1) })} />
            <SettingOpt label={t.gcode} value={s.gcode} onPrev={() => patch({ gcode: cycleOpt(['A', 'B', 'C'] as const, s.gcode, -1) })} onNext={() => patch({ gcode: cycleOpt(['A', 'B', 'C'] as const, s.gcode, 1) })} />
          </View>
          <View style={styles.setCol}>
            <SettingOpt label={t.debugMode} value={settingLabel(s.language, 'debugMode', s.debugMode)} onPrev={() => patch({ debugMode: cycleOpt(['MODELO COMPLETO', 'SOLO TRAYECTORIA'] as const, s.debugMode, -1) })} onNext={() => patch({ debugMode: cycleOpt(['MODELO COMPLETO', 'SOLO TRAYECTORIA'] as const, s.debugMode, 1) })} />
            <SettingOpt label={t.update3d} value={settingLabel(s.language, 'update3d', s.update3d)} onPrev={() => patch({ update3d: cycleOpt(['CONTINUO', 'AL FINAL'] as const, s.update3d, -1) })} onNext={() => patch({ update3d: cycleOpt(['CONTINUO', 'AL FINAL'] as const, s.update3d, 1) })} />
            <SettingOpt label={t.quality} value={settingLabel(s.language, 'quality', s.quality)} onPrev={() => patch({ quality: cycleOpt(['BAJA', 'MEDIA', 'ALTA'] as const, s.quality, -1) })} onNext={() => patch({ quality: cycleOpt(['BAJA', 'MEDIA', 'ALTA'] as const, s.quality, 1) })} />
            <Pressable
              style={styles.setOk}
              onPress={() => {
                sim.setSettings(s);
                sim.setOverlay(null);
              }}
            >
              <Text style={styles.setOkTxt}>OK</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

export function RadialMenu({ sim }: { sim: SimApi }) {
  const items: { label: string; icon: string; act: () => void; color: string }[] = [
    { label: 'Pieza', icon: 'cyl', color: '#7a6420', act: () => sim.setOverlay('workpiece') },
    { label: 'Herramienta', icon: 'tools', color: '#2f5a28', act: () => sim.setOverlay('tools') },
    { label: 'Editor', icon: 'keyb', color: '#245a28', act: () => { sim.setCodeOpen(true); sim.setOverlay(null); } },
    { label: 'Cálculo', icon: 'calc', color: '#1d4a22', act: () => sim.setOverlay('calc') },
    { label: 'Ayuda', icon: 'book', color: '#163e3e', act: () => sim.setOverlay('help') },
    { label: 'Cerrar', icon: 'close', color: '#12343c', act: () => sim.setOverlay(null) },
    { label: 'Guardar', icon: 'save', color: '#1a3a5c', act: () => sim.setOverlay('save') },
    { label: 'Abrir', icon: 'open', color: '#1d4a72', act: () => sim.setOverlay('open') },
    { label: 'Nuevo', icon: 'file', color: '#1a5a88', act: () => { sim.setSource(''); sim.setFileName('New Project'); sim.setOverlay(null); } },
  ];
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.72, height * 0.9, 520);
  const center = size / 2;
  const outer = center * 0.96;
  const inner = center * 0.46;
  const buttonWidth = Math.min(82, size * 0.23);
  const buttonHeight = Math.min(62, size * 0.19);
  const radius = (outer + inner) / 2;
  const sectorPath = (index: number) => {
    const start = ((index / items.length) * Math.PI * 2 - Math.PI / 2) + 0.012;
    const end = (((index + 1) / items.length) * Math.PI * 2 - Math.PI / 2) - 0.012;
    const point = (r: number, a: number) => [center + Math.cos(a) * r, center + Math.sin(a) * r];
    const [sx, sy] = point(outer, start);
    const [ex, ey] = point(outer, end);
    const [ix, iy] = point(inner, end);
    const [isx, isy] = point(inner, start);
    return `M ${sx} ${sy} A ${outer} ${outer} 0 0 1 ${ex} ${ey} L ${ix} ${iy} A ${inner} ${inner} 0 0 0 ${isx} ${isy} Z`;
  };
  return (
    <View style={styles.overlay}>
      <Pressable style={styles.escAbs} onPress={() => sim.setOverlay(null)}>
        <Text style={styles.escTxt}>ESC</Text>
      </Pressable>
      <View style={[styles.wheel, { width: size, height: size }]}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={StyleSheet.absoluteFill}>
          {items.map((it, i) => (
            <Path key={it.label} d={sectorPath(i)} fill={it.color} stroke="#cfd8e0" strokeWidth={1.5} />
          ))}
          <Path
            d={`M ${center} ${center - inner} A ${inner} ${inner} 0 1 0 ${center} ${center + inner} A ${inner} ${inner} 0 1 0 ${center} ${center - inner} Z`}
            fill="#070b10"
            stroke="#e0e7eb"
            strokeWidth={5}
          />
          <Path
            d={`M ${center} ${center - outer} A ${outer} ${outer} 0 1 0 ${center} ${center + outer} A ${outer} ${outer} 0 1 0 ${center} ${center - outer} Z`}
            fill="none"
            stroke="#e0e7eb"
            strokeWidth={3}
          />
        </Svg>
        {items.map((it, i) => {
          const a = (((i + 0.5) / items.length) * Math.PI * 2) - Math.PI / 2;
          const x = center + Math.cos(a) * radius - buttonWidth / 2;
          const y = center + Math.sin(a) * radius - buttonHeight / 2;
          return (
            <Pressable
              key={it.label}
              accessibilityRole="button"
              accessibilityLabel={it.label}
              onPress={it.act}
              style={[styles.wedge, { left: x, top: y, width: buttonWidth, height: buttonHeight }]}
            >
              <Glyph name={it.icon} size={22} color="#f4fbff" />
              <Text style={styles.wedgeTxt}>{it.label}</Text>
            </Pressable>
          );
        })}
        <View pointerEvents="none" style={[styles.hub, { width: inner * 1.72, height: inner * 1.72, borderRadius: inner }]}>
          <Text style={styles.hubTitle}>LOKOTRONIC</Text>
          <Text style={styles.hubSub}>SIMULADOR CNC</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  modal: {
    width: '94%',
    height: '88%',
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    overflow: 'hidden',
  },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 6, backgroundColor: '#0e1620' },
  esc: { backgroundColor: '#16324a', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 4 },
  escAbs: { position: 'absolute', top: 16, left: 16, backgroundColor: '#16324a', padding: 10, borderRadius: 4 },
  escTxt: { color: colors.headerText, fontWeight: '700' },
  titleBox: { flex: 1, backgroundColor: colors.header, paddingVertical: 8, borderRadius: 4, alignItems: 'center' },
  titleOn: { backgroundColor: '#2f7ea8' },
  dim: { color: '#d5e8f5', fontFamily: 'monospace', fontSize: 12, marginBottom: 4 },
  angleRow: { flexDirection: 'row', gap: 6, marginTop: 8 },
  angleBtn: { backgroundColor: '#14524c', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 4 },
  angleOn: { backgroundColor: '#1e8a4a' },
  angleTxt: { color: '#f4fff8', fontWeight: '700', fontSize: 12 },
  title: { color: colors.headerText, fontWeight: '700', letterSpacing: 1 },
  split: { flex: 1, flexDirection: 'row' },
  field: { marginBottom: 8 },
  label: { color: colors.muted, fontSize: 11, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  input: {
    flex: 1,
    backgroundColor: '#0a0f14',
    color: colors.tealBright,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontFamily: 'monospace',
  },
  val: { color: colors.tealBright, fontFamily: 'monospace' },
  pm: { width: 36, height: 34, backgroundColor: '#14524c', alignItems: 'center', justifyContent: 'center', borderRadius: 4 },
  pmTxt: { color: '#dff', fontSize: 18, fontWeight: '700' },
  ok: { marginTop: 12, backgroundColor: '#1a6a6a', padding: 12, alignItems: 'center', borderRadius: 4 },
  okTxt: { color: '#fff', fontWeight: '700' },
  preview: { flex: 1.2, backgroundColor: '#0d141c', padding: 14, borderLeftWidth: 1, borderColor: colors.border },
  muted: { color: colors.muted, fontFamily: 'monospace', marginBottom: 4 },
  tableHead: { flexDirection: 'row', padding: 8, backgroundColor: '#101820' },
  th: { flex: 1, color: colors.muted, fontSize: 11 },
  tr: { flexDirection: 'row', padding: 8, borderBottomWidth: 1, borderColor: '#223' },
  td: { flex: 1, color: colors.text, fontFamily: 'monospace', fontSize: 12 },
  result: { marginTop: 12, padding: 12, backgroundColor: '#0a0f14', borderRadius: 4 },
  resTxt: { color: colors.green, fontFamily: 'monospace', fontSize: 18, marginBottom: 4 },
  list: { flex: 1, borderRightWidth: 1, borderColor: '#223' },
  item: { padding: 10, borderBottomWidth: 1, borderColor: '#223' },
  itemOn: { backgroundColor: '#1a3348' },
  itemTxt: { color: colors.text, fontFamily: 'monospace' },
  helpRow: { flex: 1, flexDirection: 'row' },
  helpNav: { alignItems: 'flex-start', padding: 8, borderRightWidth: 1, borderRightColor: '#2a3a48' },
  sideBtn: { alignSelf: 'flex-start', paddingVertical: 7, paddingHorizontal: 12, marginBottom: 6, backgroundColor: '#14504c', borderRadius: 3 },
  sideOn: { backgroundColor: '#1e8a84' },
  sideTxt: { color: '#e8ffff', fontWeight: '700', fontSize: 12 },
  toolFrame: { flex: 1, flexDirection: 'row', margin: 6, borderWidth: 1, borderColor: '#6d7c8a' },
  toolForm: { width: 232, paddingHorizontal: 8, paddingVertical: 6, borderRightWidth: 1, borderRightColor: '#3a4654' },
  toolField: { marginBottom: 5 },
  toolLabel: { color: '#8aa0b5', fontSize: 10, marginBottom: 2 },
  toolLine: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  toolInput: { flex: 1, height: 26, justifyContent: 'center', backgroundColor: '#0a0f14', borderWidth: 1, borderColor: '#3a4a5c', paddingHorizontal: 6 },
  toolVal: { color: '#2ad4d4', fontFamily: 'monospace', fontSize: 12 },
  toolBtn: { width: 26, height: 26, backgroundColor: '#14524c', alignItems: 'center', justifyContent: 'center', borderRadius: 2 },
  toolBtnTxt: { color: '#e8ffff', fontSize: 16, fontWeight: '700' },
  toolDraw: { flex: 1, padding: 6 },
  toolCanvas: { flex: 1, borderWidth: 1, borderColor: '#3a4654', backgroundColor: '#101820' },
  toolFoot: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  toolFootTxt: { color: '#d5e8f5', fontSize: 11, marginRight: 4 },
  help: { color: colors.text, lineHeight: 22, fontSize: 14 },
  wheel: { alignItems: 'center', justifyContent: 'center' },
  wedge: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  wedgeIcon: { color: '#fff', fontWeight: '700', fontSize: 20, textAlign: 'center' },
  wedgeTxt: { color: '#fff', fontWeight: '700', fontSize: 10, textAlign: 'center' },
  hub: { position: 'absolute', backgroundColor: '#070b10', borderWidth: 2, borderColor: '#9eacb5', alignItems: 'center', justifyContent: 'center' },
  hubTitle: { color: '#dff8ff', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  hubSub: { color: colors.muted, fontSize: 8, marginTop: 4, letterSpacing: 1 },
  setCard: {
    width: '86%',
    maxWidth: 760,
    backgroundColor: '#232a33',
    borderWidth: 1,
    borderColor: '#8ea0ae',
    borderRadius: 4,
    padding: 16,
  },
  setCols: { flexDirection: 'row', gap: 22 },
  setCol: { flex: 1, gap: 12 },
  setField: { gap: 4 },
  setLbl: { color: '#d5e2ec', fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
  setLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  setVal: { flex: 1, height: 36, justifyContent: 'center', backgroundColor: '#0c1218', borderWidth: 1, borderColor: '#5d6d7c', paddingHorizontal: 10 },
  setValTxt: { color: '#eef6fb', fontWeight: '700', fontSize: 13 },
  setArrow: { width: 34, height: 36, backgroundColor: '#1a6d66', alignItems: 'center', justifyContent: 'center', borderRadius: 2 },
  setArrowTxt: { color: '#f3fffd', fontSize: 22, fontWeight: '700', marginTop: -2 },
  setOk: { marginTop: 8, height: 40, backgroundColor: '#2f6f86', alignItems: 'center', justifyContent: 'center', borderRadius: 2 },
  setOkTxt: { color: '#f4fbff', fontWeight: '800', letterSpacing: 1 },
});
