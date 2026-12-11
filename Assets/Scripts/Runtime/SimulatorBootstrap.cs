using UnityEngine;

namespace Lokotronic.Cnc
{
    public static class SimulatorBootstrap
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        private static void CreateApplication()
        {
            if (Object.FindObjectOfType<LatheSimulatorUI>() != null) return;

            Screen.orientation = ScreenOrientation.LandscapeLeft;
            Screen.autorotateToPortrait = false;
            Screen.autorotateToPortraitUpsideDown = false;
            Screen.autorotateToLandscapeLeft = true;
            Screen.autorotateToLandscapeRight = true;

            var root = new GameObject("Lokotronic CNC Simulator");
            Object.DontDestroyOnLoad(root);
            root.AddComponent<LatheSceneView>();
            root.AddComponent<LatheSimulatorUI>();
        }
    }
}
