# Lokotronic CNC Simulator

Un solo proyecto, dos simuladores separados:

| Carpeta | Máquina | Estado |
| --- | --- | --- |
| `TORNO CNC/` | Torno, 2 ejes (X/Z) | En desarrollo. Se prueba con Expo Go. |
| `FRESADORA CNC/` | Fresadora / centro de mecanizado | Reservada. Se empieza cuando el torno esté usable. |

## Probar el torno en el celular

1. Instala Expo Go. El teléfono y la PC deben estar en la misma Wi-Fi.
2. Entra a `TORNO CNC` y ejecuta:

   ```powershell
   npm install
   npx expo start --lan
   ```

   O usa `start-expo-go.bat` en esta carpeta principal.

3. Abre en Expo Go la dirección que muestra la terminal.

## Qué hay ahora

El torno tiene la cabina, el menú, el editor de código G, ejemplos, pieza, herramientas y el desbaste 2D. Las capturas de referencia están en `TORNO CNC/referencias/capturas`.
