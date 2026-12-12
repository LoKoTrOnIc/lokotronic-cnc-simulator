# Bitácora — Simulador CNC

## 2026-12-10
- Referencia de UI: CNC Lathe Simulator (Sunspire). Capturas en `ejemplos fotos/Torno`.
- Decisión de stack: **Expo + React Native** para probar en el celular con **Expo Go** mientras se desarrolla.
- Proyecto en `app/`.
- MVP torno: pantalla principal tipo cabina, menú radial, pieza, herramientas, calculadora, archivos de ejemplo, editor, motor G00/G01/G02/G03/G28/G73 simplificado, vista XZ con desbaste 2D.
- Interfaz de cabina acercada a las capturas: iconos de línea, barra superior (DEBUG / play / stop), riel izquierdo, HUD X/Z y panel de código con pestañas O0001–O0005.

## 2026-12-11
- El repositorio GitHub es https://github.com/LoKoTrOnIc/lokotronic-cnc-simulator/
- Dos carpetas dentro del proyecto: `TORNO CNC` (se desarrolla ahora) y `FRESADORA CNC` (reservada).
- Las capturas de referencia del torno quedaron en `TORNO CNC/referencias/capturas`.
- Cabina del torno reordenada como en las fotos: columna de iconos, lecturas X/Z al lado, vista al centro y programa en un panel con marco a la derecha.
