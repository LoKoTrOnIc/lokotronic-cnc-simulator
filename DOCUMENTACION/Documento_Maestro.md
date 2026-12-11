# Lokotronic CNC Simulator — Documento maestro

**Versión del documento:** 0.1  
**Estado:** base inicial del proyecto  
**Producto:** simulador educativo de torno CNC para Android

## 1. Objetivo

Crear una aplicación Android instalable que permita estudiar programas ISO G-code de torno, visualizar los movimientos de los ejes X y Z, editar programas y ejecutarlos de forma continua o bloque a bloque. Se toma como guía visual el conjunto de capturas aportado por el usuario y se diseña una identidad propia para Lokotronic.

## 2. Decisiones confirmadas

- Android exclusivamente; compatibilidad mínima prevista: Android 10 (API 29).
- Distribución prevista: APK.
- La interfaz permanece en horizontal (landscape).
- Motor: Unity 6 LTS y C#; versión base documentada: 6000.7.0f1.
- Primera máquina: torno CNC de dos ejes X y Z.
- La app funcionará localmente y no controlará una máquina CNC real.
- El código, la documentación y los ejemplos NC forman una única fuente de continuidad del proyecto.
- Las capturas sirven como referencia de diseño y funciones. No se incorporan imágenes del simulador de referencia como recursos de la app.

## 3. Arquitectura

1. **Interfaz móvil horizontal:** visor, coordenadas, estados de máquina, editor y controles táctiles.
2. **Modelo de máquina:** límites, coordenadas, modo de avance y estado del husillo.
3. **Parser G-code:** lectura de bloques y parámetros con cultura numérica invariante.
4. **Intérprete:** estado modal y ejecución paso a paso, separado del renderizado.
5. **Visor 3D:** máquina, chuck, pieza, herramienta y trayectoria.
6. **Simulación de corte:** eliminación de material y comprobaciones geométricas, planificada para una etapa posterior.
7. **Archivos locales:** abrir y guardar programas NC/TXT/G-code.
8. **Configuración futura:** herramientas, correctores, pieza sólida/tubular y calculadora de mecanizado.

La lógica CNC no dependerá de los componentes visuales de Unity, para que el parser pueda ampliarse y validarse por separado.

## 4. Interfaz de referencia

La pantalla principal de referencia funciona en horizontal. Presenta un área de máquina a la izquierda, coordenadas X/Z y valores F/S, una columna de herramientas/acciones, el programa G-code en el lado derecho y botones de reproducción, pausa, parada y depuración en la parte superior. Algunas capturas muestran vista esquemática y otras una máquina 3D.

La primera versión propia conservará la jerarquía de trabajo —máquina, lectura de coordenadas, código y control de ejecución— con controles grandes para pantalla táctil. No se reutilizará el diseño exacto, la marca ni los recursos gráficos del producto de referencia.

## 5. Alcance funcional previsto

### Base inicial

- Orientación horizontal.
- Panel de visor y panel de código.
- Carga de un ejemplo y edición del texto.
- Parseo de bloques, coordenadas X/Z, avance F, velocidad S y modos G00/G01.
- Ejecución, pausa, reinicio y avance de un bloque.
- Representación inicial de la pieza, herramienta y trayectoria.

### Etapas posteriores

- Guardar y abrir NC, TXT, TAP y G-code mediante el selector de archivos Android.
- Interpolación de arcos G02/G03 y soporte configurable de ciclos.
- Herramientas, plaquitas, geometría, torreta y correctores.
- Pieza sólida o tubular con dimensiones editables.
- Ciclos de torno (por ejemplo G71–G76 y G90/G94) según el control CNC elegido.
- Cálculo de RPM, velocidad de corte y avance.
- Corte progresivo, colisiones, límites y vista de pieza final.

## 6. Compatibilidad G-code

El parser inicial reconoce G00/G0 y G01/G1, G20/G21, G90/G91, X, Z, F y S. Los códigos desconocidos no se ejecutarán como movimientos. La interpretación de ciclos y códigos auxiliares depende del control (Fanuc, Haas u otro); el dialecto de referencia debe confirmarse antes de declarar compatibilidad. Los ciclos G71–G76 no están implementados en esta base.

Las coordenadas X se almacenan como coordenadas programadas de diámetro típicas de torno. La representación visual usa el radio correspondiente. La convención se debe poder configurar si el control elegido trabaja distinto.

## 7. Versiones y continuidad

- **0.1:** estructura Unity, documento maestro, análisis de referencia y prototipo de interfaz/parser.
- **0.2:** interfaz horizontal revisada en teléfono y controles de archivos.
- **0.3:** máquina 3D y movimientos de torno.
- **0.4:** dialecto G-code definido y ciclos priorizados.
- **0.5:** herramientas, correctores y geometría de pieza.
- **0.6:** mecanizado visual y detección de errores.
- **1.0:** APK de prueba estable y documentación de usuario.

Antes de cada avance se revisan este documento y el historial. No se quitan funciones aprobadas sin registrar la decisión. Cada entrega identifica archivos, cambios, comprobaciones realizadas y pendientes.

## 8. Riesgos y límites

- Los ciclos fijos varían entre controles CNC. No se deben asumir equivalencias sin definir el dialecto.
- El prototipo visual no representa una máquina industrial ni valida colisiones reales.
- El resultado no debe utilizarse para controlar equipo CNC real ni como certificación de seguridad.
- Para publicar un APK se necesita Unity con los módulos Android y una validación en dispositivos Android 10 o superiores.
