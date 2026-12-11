using System.IO;
using UnityEngine;

namespace Lokotronic.Cnc
{
    public sealed class LatheSimulatorUI : MonoBehaviour
    {
        private const string DemoProgram = "G21 G40 G99\nG50 S3000\nT0101\nG97 S800 M03\nG00 X40 Z2\nG01 Z-25 F0.20\nG01 X30\nG01 Z-50\nG00 X50 Z10\nM05\nM30";
        private readonly LatheProgramRunner runner = new LatheProgramRunner();
        private LatheSceneView sceneView;
        private string program = DemoProgram;
        private string activeBlock = "Listo";
        private Vector2 codeScroll;
        private bool playing;
        private float stepDelay = 0.6f;
        private float elapsed;
        private GUIStyle titleStyle;
        private GUIStyle labelStyle;
        private GUIStyle codeStyle;

        private void Start()
        {
            sceneView = GetComponent<LatheSceneView>();
            runner.Load(program);
        }

        private void Update()
        {
            if (!playing) return;
            elapsed += Time.deltaTime;
            if (elapsed < stepDelay) return;
            elapsed = 0;
            StepProgram();
        }

        private void OnGUI()
        {
            EnsureStyles();
            var scale = Mathf.Min(Screen.width / 1920f, Screen.height / 1080f);
            GUI.matrix = Matrix4x4.TRS(Vector3.zero, Quaternion.identity, new Vector3(scale, scale, 1));
            var width = Screen.width / scale;
            var height = Screen.height / scale;
            var panelWidth = Mathf.Clamp(width * 0.34f, 500, 720);

            GUI.color = new Color(0.025f, 0.035f, 0.05f, 0.94f);
            GUI.Box(new Rect(width - panelWidth, 0, panelWidth, height), GUIContent.none);
            GUI.color = Color.white;

            GUI.Label(new Rect(32, 20, 420, 50), "LOKOTRONIC  /  CNC LATHE", titleStyle);
            GUI.Label(new Rect(34, 80, 420, 34), activeBlock, labelStyle);
            var p = runner.Position;
            GUI.Label(new Rect(34, 130, 440, 38), $"X  {p.X:0.000} mm", labelStyle);
            GUI.Label(new Rect(34, 172, 440, 38), $"Z  {p.Z:0.000} mm", labelStyle);
            GUI.Label(new Rect(34, 214, 440, 34), $"F  {runner.Feed:0.###}   |   S  {runner.Spindle:0}", labelStyle);

            var left = width - panelWidth + 28;
            var panelTop = 24f;
            GUI.Label(new Rect(left, panelTop, panelWidth - 56, 44), "PROGRAMA G-CODE", titleStyle);
            codeScroll = GUI.BeginScrollView(new Rect(left, 78, panelWidth - 56, height - 238), codeScroll,
                new Rect(0, 0, panelWidth - 86, Mathf.Max(height - 250, 720)));
            program = GUI.TextArea(new Rect(0, 0, panelWidth - 88, Mathf.Max(height - 250, 720)), program, codeStyle);
            GUI.EndScrollView();

            var buttonY = height - 126;
            if (GUI.Button(new Rect(left, buttonY, 128, 68), "CARGAR")) LoadProgram();
            if (GUI.Button(new Rect(left + 140, buttonY, 138, 68), playing ? "PAUSA" : "INICIAR"))
            {
                if (runner.Blocks == null || runner.Blocks.Count == 0) LoadProgram();
                playing = !playing;
            }
            if (GUI.Button(new Rect(left + 290, buttonY, 120, 68), "PASO")) StepProgram();
            if (GUI.Button(new Rect(left + 422, buttonY, 130, 68), "REINICIAR")) ResetProgram();

            GUI.Label(new Rect(left, height - 45, panelWidth - 56, 30), "Prototipo educativo · no controla máquinas reales", labelStyle);
            GUI.matrix = Matrix4x4.identity;
        }

        private void EnsureStyles()
        {
            if (titleStyle != null) return;
            titleStyle = new GUIStyle(GUI.skin.label) { fontSize = 28, fontStyle = FontStyle.Bold, normal = { textColor = new Color(0.35f, 0.9f, 0.85f) } };
            labelStyle = new GUIStyle(GUI.skin.label) { fontSize = 24, normal = { textColor = new Color(0.82f, 0.88f, 0.93f) } };
            codeStyle = new GUIStyle(GUI.skin.textArea) { fontSize = 22, wordWrap = false, richText = false, normal = { textColor = new Color(0.75f, 0.9f, 0.9f), background = MakeTexture(new Color(0.07f, 0.09f, 0.12f)) } };
        }

        private static Texture2D MakeTexture(Color color)
        {
            var texture = new Texture2D(1, 1);
            texture.SetPixel(0, 0, color);
            texture.Apply();
            return texture;
        }

        private void LoadProgram()
        {
            runner.Load(program);
            activeBlock = $"{runner.Blocks.Count} bloques cargados";
            playing = false;
            sceneView.ClearPath();
            sceneView.SetPosition(runner.Position, false);
        }

        private void StepProgram()
        {
            if (runner.Blocks == null || runner.Blocks.Count == 0) runner.Load(program);
            var block = runner.Step();
            if (block == null)
            {
                playing = false;
                activeBlock = "Programa finalizado";
                return;
            }

            activeBlock = $"L{block.SourceLine:000}  {block.SourceText}";
            sceneView.SetPosition(runner.Position, block.IsExecutable && block.Motion == MotionMode.Linear);
            if (block.Motion == MotionMode.ClockwiseArc || block.Motion == MotionMode.CounterClockwiseArc)
                activeBlock += "  · arco pendiente de interpolación";
            if (runner.IsComplete) playing = false;
        }

        private void ResetProgram()
        {
            playing = false;
            runner.Load(program);
            activeBlock = "Listo";
            sceneView.ClearPath();
            sceneView.SetPosition(runner.Position, false);
        }
    }
}
