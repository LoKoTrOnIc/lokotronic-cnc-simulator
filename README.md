# Lokotronic CNC Simulator

Proyecto base de un simulador educativo de **torno CNC** para Android.

## Decisiones del proyecto

- Plataforma: Android exclusivamente, Android 10 o superior.
- Entrega: APK instalable.
- Orientación: horizontal obligatoria.
- Motor: Unity 6 LTS, usando Unity 6.7 LTS (6000.7.0f1) como base actual.
- Lenguaje: C#.
- Primera máquina: torno CNC de dos ejes, X y Z.
- Referencia de interfaz: visor de torno a la izquierda, coordenadas y estados visibles, editor G-code a la derecha y controles de ejecución accesibles en horizontal.

## Estado de esta base

Incluye documento maestro, análisis de las capturas, programa de ejemplo, intérprete inicial de movimientos lineales y una escena de demostración procedural para abrir en Unity. La base no contiene todavía un modelo industrial, ciclos fijos de torno ni eliminación realista de material. Esos módulos se construirán y validarán en etapas.

## Abrir y ejecutar

1. Instala Unity 6.7 LTS con Android Build Support, Android SDK & NDK Tools y OpenJDK.
2. Abre esta carpeta desde Unity Hub.
3. Abre `Assets/Scenes/Main.unity` y pulsa Play.
4. Para generar un APK, cambia a Android en Build Profiles, comprueba el identificador del paquete y el nivel mínimo Android 10 (API 29), y ejecuta Build.

El proyecto solicita orientación horizontal al iniciar. Antes de distribuir un APK habrá que completar la identidad visual, revisar permisos, validar la compatibilidad en dispositivos y probar los programas G-code objetivo.

## Estructura

- `Assets/Scripts`: arranque, escena, interfaz, parser y ejecución.
- `Assets/Scenes`: escena inicial.
- `Assets/StreamingAssets`: programa de demostración.
- `DOCUMENTACION`: decisiones y registro de versiones.
- `REFERENCIAS`: análisis de la interfaz y funciones observadas.

La app es educativa: no controla una máquina real y no certifica la seguridad de un programa de mecanizado.
