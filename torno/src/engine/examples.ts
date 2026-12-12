export type ExampleFile = {
  id: string;
  name: string;
  folder: string;
  code: string;
};

export const EXAMPLE_FOLDERS = [
  'ejemplos_G00_G01',
  'ejemplos_G02_G03',
  'ejemplos_G71',
  'ejemplos_G73',
];

export const EXAMPLES: ExampleFile[] = [
  {
    id: 'desbaste_basico',
    folder: 'ejemplos_G00_G01',
    name: 'desbaste_basico.nc',
    code: `O0001 (DESBASTE BASICO TORNO)
G21 G40 G99
G28 U0 W0
T0101
G96 S180 M03
G00 X45 Z2
G01 Z0 F0.25
G01 X40
G01 Z-35
G01 X30 Z-45
G01 Z-70
G01 X42
G00 X80 Z20
G28 U0 W0
M05
M30
`,
  },
  {
    id: 'contorno_radio',
    folder: 'ejemplos_G02_G03',
    name: 'contorno_radio.nc',
    code: `O0002 (CONTORNO CON RADIO)
G21 G40 G99
T0101
G96 S200 M03
G00 X42 Z2
G01 Z0 F0.2
G01 X36
G01 Z-20
G03 X24 Z-26 R6
G01 Z-50
G01 X42
G00 Z20
M05
M30
`,
  },
  {
    id: 'example_g73',
    folder: 'ejemplos_G73',
    name: 'example_G73_01.txt',
    code: `G21 G40 G99 ;
G50 S3000 ;
T0101 ;
G96 S200 M03 ;
G00 X80 Z10 ;
G73 U15 W15 R5 ;
G73 P100 Q200 U1.5 W0.5 F0.2 ;
N100 G00 X20 Z2 F2.35 ;
G01 W-2 ;
G01 W-7 ;
G01 U15 W-8 ;
G01 W-15 ;
N200 G00 X80 Z10 ;
M05 ;
M30 ;
`,
  },
];
