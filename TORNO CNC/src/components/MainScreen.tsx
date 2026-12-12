import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { colors } from '../theme';
import type { SimApi } from '../state/useSimulator';
import { XzView } from './XzView';
import type { GfxStats } from './LatheGL';
import { settingLabel, ui } from '../i18n';
import { Glyph } from './Icons';
import {
  CalcPanel,
  FilePanel,
  HelpPanel,
  RadialMenu,
  SettingsPanel,
  ToolsPanel,
  WorkpiecePanel,
} from './Panels';

function Sq({
  name,
  onPress,
  active,
  tone,
  wide,
  led,
}: {
  name: string;
  onPress: () => void;
  active?: boolean;
  tone?: 'olive' | 'play';
  wide?: boolean;
  led?: 'on' | 'off';
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.sq,
        wide && styles.sqWide,
        active && styles.sqOn,
        tone === 'olive' && active && styles.sqOlive,
        tone === 'play' && active && styles.sqPlay,
      ]}
    >
      <Glyph name={name} size={wide ? 16 : 18} color={active ? '#f4fff8' : '#d5e6f0'} />
      {led ? <View style={[styles.led, led === 'on' ? styles.ledOn : styles.ledOff]} /> : null}
    </Pressable>
  );
}

function fmt(n: number) {
  return n.toFixed(3);
}

function clock(t: number) {
  const s = Math.floor(t);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${pad(h)}:${pad(m % 60)}:${pad(s % 60)}`;
}

export function MainScreen({ sim }: { sim: SimApi }) {
  const { machine } = sim;
  const t = ui(sim.settings.language);
  const inch = sim.settings.units === 'PULGADAS';
  const unit = inch ? 'in' : 'mm';
  const shown = (n: number) => (inch ? n / 25.4 : n);
  const [gfx, setGfx] = useState<GfxStats>({ fps: 0, poly: 0, vram: 0, img: 0, spt: 0 });
  const { width } = useWindowDimensions();
  const codeWidth = Math.max(250, Math.min(430, Math.round(width * 0.3)));
  return (
    <View style={styles.root}>
      <View style={styles.topBar}>
        <Sq name="menu" onPress={() => sim.setOverlay('menu')} />
        <View style={styles.clockBox}>
          <Text style={styles.timer}>{clock(machine.time)}</Text>
          <Text style={styles.gfx} numberOfLines={1}>
            OpenGLES | VRAM: {gfx.vram.toFixed(2)} | FPS: {gfx.fps.toFixed(1)}
          </Text>
          <Text style={styles.gfx} numberOfLines={1}>
            POLY: {gfx.poly} | IMG: {gfx.img} | SPT: {gfx.spt}
          </Text>
        </View>
        <View style={{ flex: 1 }} />
        <Sq name="gear" onPress={() => sim.setOverlay('settings')} />
        <Sq name="door" onPress={() => {}} />
        <Sq name="coolant" onPress={() => {}} />
        <Sq name="tools" onPress={() => sim.setOverlay('tools')} />
        <Pressable
          onPress={sim.fastRun}
          style={[styles.sq, styles.sqWide, sim.debug && styles.sqOn]}
        >
          <Text style={styles.debugLbl}>DEBUG</Text>
          <View style={[styles.led, sim.debug ? styles.ledOn : styles.ledOff]} />
        </Pressable>
        <Sq name={sim.playing ? 'pause' : 'play'} onPress={sim.playing ? sim.pause : sim.play} active={sim.playing} tone="play" />
        <Sq name="stop" onPress={sim.reset} />
        <Sq name="shot" onPress={sim.step} />
        <Sq name="speaker" onPress={() => sim.setSound(!sim.sound)} led={sim.sound ? 'on' : 'off'} />
      </View>

        <View style={styles.body}>
        <View style={styles.leftCol}>
          <View style={styles.leftRail}>
            <Sq name="xz" onPress={() => sim.setViewMode('xz')} active={sim.viewMode === 'xz'} tone="olive" />
            <Sq name="side" onPress={() => sim.setViewMode('close')} active={sim.viewMode === 'close'} tone="olive" />
            <Sq name="machine" onPress={() => sim.setViewMode('machine')} active={sim.viewMode === 'machine'} tone="olive" />
            <Sq name="cam" onPress={() => sim.setCodeOpen(!sim.codeOpen)} active={sim.codeOpen} />
            <Sq name="path" onPress={() => sim.setCamera((c) => ({ ...c, zoom: Math.min(5, c.zoom * 1.35) }))} />
            <Sq name="reset" onPress={sim.resetCamera} />
            <Sq name="axes" onPress={() => sim.setViewMode('xz')} />
            <Sq name="tools" onPress={() => sim.setOverlay('tools')} />
          </View>
          <View style={styles.hud}>
            <Text style={styles.file} numberOfLines={1}>{sim.fileName}</Text>
            <Text style={styles.f}>F = {fmt(shown(machine.f))} [{unit}/rev]</Text>
            <Text style={styles.s}>S = {fmt(machine.s)} [rpm]</Text>
            <Text style={styles.abs}>{t.absolute}</Text>
            <Text style={styles.x}>X = {fmt(shown(machine.x))} [{unit}]</Text>
            <Text style={styles.z}>Z = {fmt(shown(machine.z))} [{unit}]</Text>
            <Text style={styles.modals}>G28 | G00 | G97</Text>
            <Text style={styles.modals}>{inch ? 'G20' : 'G21'} | x{sim.settings.speed} | {settingLabel(sim.settings.language, 'quality', sim.settings.quality)}</Text>
            <Text style={styles.modals}>{t.system} {sim.settings.gcode} | G54 | T0101</Text>
            {machine.alarm ? <Text style={styles.alarm}>{machine.alarm}</Text> : null}
            {sim.debug ? <Text style={styles.debug}>bloque {machine.blockIndex}</Text> : null}
          </View>
        </View>

        <View style={styles.stage}>
          <XzView sim={sim} onStats={setGfx} />
        </View>

        {sim.codeOpen ? (
          <View style={[styles.code, { width: codeWidth }]}>
            <View style={styles.tabs}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Pressable
                  key={i}
                  onPress={() => sim.setActiveProg(i)}
                  style={[styles.tab, sim.activeProg === i && styles.tabOn]}
                >
                  <Text style={[styles.tabTxt, sim.activeProg === i && styles.tabTxtOn]}>O000{i + 1}</Text>
                </Pressable>
              ))}
            </View>
            <ScrollView style={styles.editor}>
              <ScrollView horizontal>
                <View>
                  {sim.highlighted.map((parts, i) => (
                    <View key={i} style={[styles.line, i === sim.currentBlock && styles.lineOn]}>
                      {parts.map((p, k) => (
                        <Text key={k} style={{ color: p.color, fontFamily: 'monospace', fontSize: 13 }}>
                          {p.text}
                        </Text>
                      ))}
                    </View>
                  ))}
                </View>
              </ScrollView>
            </ScrollView>
            <View style={styles.codeBar}>
              <Sq name="file" onPress={() => { sim.setSource(''); sim.setFileName('New Project'); }} />
              <Sq name="open" onPress={() => sim.setOverlay('open')} />
              <Sq name="save" onPress={() => sim.setOverlay('save')} />
              <Sq name="keyb" onPress={() => sim.setOverlay('editor')} />
              <Sq name="close" onPress={() => sim.setCodeOpen(false)} />
            </View>
          </View>
        ) : null}
      </View>

      {sim.overlay === 'menu' ? <RadialMenu sim={sim} /> : null}
      {sim.overlay === 'workpiece' ? <WorkpiecePanel sim={sim} /> : null}
      {sim.overlay === 'tools' ? <ToolsPanel sim={sim} /> : null}
      {sim.overlay === 'calc' ? <CalcPanel onEsc={() => sim.setOverlay(null)} /> : null}
      {sim.overlay === 'open' ? <FilePanel sim={sim} mode="open" /> : null}
      {sim.overlay === 'save' ? <FilePanel sim={sim} mode="save" /> : null}
      {sim.overlay === 'help' ? <HelpPanel onEsc={() => sim.setOverlay(null)} /> : null}
      {sim.overlay === 'settings' ? <SettingsPanel sim={sim} /> : null}
      {sim.overlay === 'editor' ? (
        <View style={styles.fullEditWrap}>
          <View style={styles.fullEditBar}>
            <Pressable onPress={() => sim.setOverlay(null)} style={styles.esc}>
              <Text style={styles.escTxt}>ESC</Text>
            </Pressable>
            <Text style={styles.escTxt}>EDITOR</Text>
          </View>
          <TextInput
            multiline
            value={sim.source}
            onChangeText={sim.setSource}
            style={styles.fullEdit}
            textAlignVertical="top"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#121820' },
  topBar: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    gap: 4,
    backgroundColor: '#141b24',
  },
  clockBox: { marginLeft: 6, width: 236 },
  timer: {
    color: '#f4f7fb',
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
    lineHeight: 20,
  },
  gfx: { color: '#9fb3c8', fontFamily: 'monospace', fontSize: 8, lineHeight: 11 },
  body: { flex: 1, flexDirection: 'row', paddingBottom: 6, paddingRight: 6 },
  leftCol: { width: 196, flexDirection: 'row' },
  leftRail: {
    width: 44,
    paddingTop: 2,
    gap: 4,
    alignItems: 'center',
  },
  stage: { flex: 1, backgroundColor: '#161d27', borderRadius: 2 },
  hud: { flex: 1, paddingTop: 2, paddingRight: 4 },
  file: { color: '#62f08a', fontFamily: 'monospace', fontSize: 12, lineHeight: 16 },
  f: { color: '#62f08a', fontFamily: 'monospace', fontSize: 12, lineHeight: 16 },
  s: { color: '#62f08a', fontFamily: 'monospace', fontSize: 12, lineHeight: 16 },
  abs: { color: '#3d7dff', marginTop: 6, fontFamily: 'monospace', fontSize: 12, lineHeight: 16, fontWeight: '700' },
  x: { color: '#3ec0ff', fontSize: 14, lineHeight: 18, fontFamily: 'monospace', fontWeight: '700' },
  z: { color: '#3ec0ff', fontSize: 14, lineHeight: 18, fontFamily: 'monospace', fontWeight: '700' },
  modals: { color: '#d5dde4', marginTop: 2, fontFamily: 'monospace', fontSize: 11, lineHeight: 15 },
  alarm: { color: colors.red, marginTop: 8, fontWeight: '700' },
  debug: { color: colors.yellow, marginTop: 6, fontFamily: 'monospace', fontSize: 11 },
  code: {
    backgroundColor: '#1b2129',
    borderWidth: 1,
    borderColor: '#7d8b98',
    borderRadius: 2,
    marginLeft: 6,
  },
  tabs: { flexDirection: 'row', backgroundColor: '#252c36', borderBottomWidth: 1, borderColor: '#3d4a58' },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 7 },
  tabOn: { backgroundColor: '#2f6f86' },
  tabTxt: { color: '#9eb0c0', fontSize: 11, fontFamily: 'monospace' },
  tabTxtOn: { color: '#f4fbff', fontWeight: '700' },
  editor: { flex: 1, paddingVertical: 6, paddingHorizontal: 8, backgroundColor: '#232830' },
  line: { flexDirection: 'row', minHeight: 20, alignItems: 'center' },
  lineOn: { backgroundColor: '#2a4454' },
  codeBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: 6,
    gap: 6,
    backgroundColor: '#1a2028',
    borderTopWidth: 1,
    borderColor: '#3a4654',
  },
  sq: {
    width: 36,
    height: 32,
    backgroundColor: '#1a3346',
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#6d8798',
  },
  sqWide: { width: 62 },
  sqOn: { backgroundColor: '#24586e', borderColor: '#8fd0e4' },
  sqOlive: { backgroundColor: '#6d7424', borderColor: '#c6d15a' },
  sqPlay: { backgroundColor: '#1f6a3a', borderColor: '#7dff9a' },
  debugLbl: { color: '#e7f3fb', fontSize: 9, fontWeight: '800', letterSpacing: 0.4 },
  led: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#0b1218',
  },
  ledOn: { backgroundColor: '#3dff6a' },
  ledOff: { backgroundColor: '#5a6874' },
  fullEditWrap: { ...StyleSheet.absoluteFill, backgroundColor: '#121820', zIndex: 30 },
  fullEditBar: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, backgroundColor: '#16324a' },
  fullEdit: { flex: 1, color: '#b6ff9a', fontFamily: 'monospace', padding: 12, fontSize: 15 },
  esc: { backgroundColor: '#0e2436', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 3, borderWidth: 1, borderColor: '#5d7586' },
  escTxt: { color: '#dff', fontWeight: '700' },
});
