import type { SimSettings } from './state/useSimulator';

export function ui(lang: SimSettings['language']) {
  const en = lang === 'ENGLISH';
  return {
    language: en ? 'GUI LANGUAGE:' : 'IDIOMA:',
    units: en ? 'MEASURES SYSTEM:' : 'SISTEMA DE MEDIDAS:',
    speed: en ? 'SIMULATION SPEED:' : 'VELOCIDAD DE SIMULACIÓN:',
    gcode: en ? 'G-CODE SYSTEM:' : 'SISTEMA DE CÓDIGO:',
    debugMode: en ? 'SIMULATION IN DEBUG MODE:' : 'SIMULACIÓN EN MODO DEBUG:',
    update3d: en ? '3D MODEL UPDATE:' : 'ACTUALIZACIÓN DEL MODELO 3D:',
    quality: en ? 'MODELING QUALITY:' : 'CALIDAD DEL MODELO:',
    absolute: en ? 'ABSOLUTE :' : 'ABSOLUTO :',
    system: en ? 'SYSTEM' : 'SISTEMA',
    metric: en ? 'METRIC' : 'MÉTRICO',
    inch: en ? 'INCH' : 'PULGADAS',
    full: en ? 'FULL MODEL' : 'MODELO COMPLETO',
    pathOnly: en ? 'TOOLPATH ONLY' : 'SOLO TRAYECTORIA',
    continuous: en ? 'CONTINUOUS' : 'CONTINUO',
    atEnd: en ? 'AT END' : 'AL FINAL',
    low: en ? 'LOW' : 'BAJA',
    medium: en ? 'MEDIUM' : 'MEDIA',
    high: en ? 'HIGH' : 'ALTA',
  };
}

export function settingLabel(lang: SimSettings['language'], kind: string, value: string) {
  const t = ui(lang);
  if (kind === 'units') return value === 'PULGADAS' ? t.inch : t.metric;
  if (kind === 'debugMode') return value === 'SOLO TRAYECTORIA' ? t.pathOnly : t.full;
  if (kind === 'update3d') return value === 'AL FINAL' ? t.atEnd : t.continuous;
  if (kind === 'quality') return value === 'BAJA' ? t.low : value === 'ALTA' ? t.high : t.medium;
  return value;
}
