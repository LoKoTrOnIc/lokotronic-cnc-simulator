# Lokotronic CNC Simulator

Dos simuladores en el mismo repositorio:

| Carpeta | Máquina | Estado |
| --- | --- | --- |
| `torno/` | Torno CNC, 2 ejes (X/Z) | En desarrollo. Se prueba con Expo Go. |
| `centro/` | Centro de mecanizado CNC | Pendiente. Se empieza cuando el torno esté usable. |

## Probar el torno en el celular

1. Instala Expo Go en el teléfono. Teléfono y PC en la misma Wi-Fi.
2. En PowerShell, entra a `torno/` y ejecuta:

   ```powershell
   npm install
   npx expo start --lan
   ```

   También puedes usar `start-expo-go.bat` en la raíz.

3. Abre en Expo Go la dirección que muestra la terminal.

Node portable de este equipo: `C:\Users\joaoh\AppData\Local\nodejs-portable\node-v22.23.5-win-x64`.

## Qué hay ahora en el torno

Vista de cabina, menú radial, editor de código G, ejemplos, pieza, herramientas, calculadora y desbaste 2D. Las capturas de referencia están en `torno/referencias/capturas`.

El motor cubre un subconjunto didáctico (G00, G01, G02, G03, G28, G73 simplificado). Aún no es un APK independiente.
