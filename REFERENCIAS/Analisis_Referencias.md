# Análisis de referencias aportadas

## Producto observado

Las capturas corresponden a un simulador de torno CNC orientado a aprendizaje de programación ISO. La vista principal utiliza orientación horizontal y combina un visor del torno con un editor de programas.

## Elementos de interfaz que guían el diseño

- Vista esquemática del torno desde el frente, con eje X vertical y Z longitudinal.
- Vista 3D alternativa de chuck, pieza, torreta/herramienta y máquina.
- Coordenadas absolutas X/Z, avance F y husillo S visibles durante la ejecución.
- Editor G-code con bloques destacados y acceso a editar/depurar.
- Controles persistentes para reproducir, pausar, detener y avanzar paso a paso.
- Accesos a parámetros de herramienta, configuración de máquina y guía de códigos.
- Ejemplos de programas con G21, G40, G99, G50, T0101, G96/G97, G00/G01 y ciclos de torno.

## Decisiones de producto derivadas

- Primera máquina: torno CNC de dos ejes X/Z.
- Mantener el uso en horizontal para respetar el espacio de edición y visualización.
- Dar prioridad a coordenadas, bloque activo y avance del programa.
- Construir gráficos y controles propios de Lokotronic. Las capturas no se copian ni se incluyen como assets.
- Tratar la compatibilidad de ciclos como una configuración por dialecto CNC, no como una promesa genérica.
