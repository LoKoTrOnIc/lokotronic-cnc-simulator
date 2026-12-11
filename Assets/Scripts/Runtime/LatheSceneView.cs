using System.Collections.Generic;
using UnityEngine;

namespace Lokotronic.Cnc
{
    public sealed class LatheSceneView : MonoBehaviour
    {
        private readonly List<Vector3> pathPoints = new List<Vector3>();
        private Transform stock;
        private Transform tool;
        private LineRenderer path;
        private Camera viewCamera;

        private void Start()
        {
            BuildScene();
            SetPosition(new LathePosition(40, 2), false);
        }

        public void SetPosition(LathePosition position, bool drawPath)
        {
            if (tool == null) return;
            var point = ToWorld(position);
            tool.position = new Vector3(point.x, point.y + 0.5f, 0);
            if (!drawPath) return;
            pathPoints.Add(point);
            path.positionCount = pathPoints.Count;
            path.SetPositions(pathPoints.ToArray());
        }

        public void ClearPath()
        {
            pathPoints.Clear();
            if (path != null) path.positionCount = 0;
        }

        private void BuildScene()
        {
            viewCamera = Camera.main;
            if (viewCamera == null)
            {
                var cameraObject = new GameObject("Lathe Camera");
                viewCamera = cameraObject.AddComponent<Camera>();
                cameraObject.tag = "MainCamera";
            }
            viewCamera.orthographic = true;
            viewCamera.orthographicSize = 3.6f;
            viewCamera.transform.position = new Vector3(0, 0, -12);
            viewCamera.transform.rotation = Quaternion.identity;
            viewCamera.backgroundColor = new Color(0.055f, 0.07f, 0.09f);

            if (FindObjectOfType<Light>() == null)
            {
                var lightObject = new GameObject("Key Light");
                var light = lightObject.AddComponent<Light>();
                light.type = LightType.Directional;
                light.intensity = 1.2f;
                lightObject.transform.rotation = Quaternion.Euler(35, -30, 0);
            }

            var chuck = CreatePrimitive("Chuck", PrimitiveType.Cylinder,
                new Vector3(-1.7f, 0, 0), new Vector3(0.8f, 2.4f, 0.8f), new Color(0.32f, 0.38f, 0.43f));
            chuck.rotation = Quaternion.Euler(0, 0, 90);

            stock = CreatePrimitive("Workpiece", PrimitiveType.Cylinder,
                new Vector3(0.6f, 0, 0), new Vector3(0.56f, 3.6f, 0.56f), new Color(0.04f, 0.66f, 0.72f));
            stock.rotation = Quaternion.Euler(0, 0, 90);

            CreatePrimitive("Machine Bed", PrimitiveType.Cube,
                new Vector3(0.3f, -1.45f, 0.3f), new Vector3(6.4f, 0.35f, 0.5f), new Color(0.18f, 0.23f, 0.28f));

            tool = CreatePrimitive("Cutting Tool", PrimitiveType.Cube,
                new Vector3(0, 1.2f, -0.1f), new Vector3(0.24f, 0.8f, 0.28f), new Color(1f, 0.58f, 0.16f));

            var axes = new GameObject("Coordinate Axes").AddComponent<LineRenderer>();
            axes.positionCount = 4;
            axes.useWorldSpace = true;
            axes.startWidth = axes.endWidth = 0.025f;
            axes.material = new Material(Shader.Find("Sprites/Default"));
            axes.startColor = axes.endColor = new Color(0.35f, 0.43f, 0.5f, 0.45f);
            axes.SetPositions(new[] { new Vector3(-4, 0, 0), new Vector3(4, 0, 0), new Vector3(0, -2, 0), new Vector3(0, 2, 0) });

            path = new GameObject("Toolpath").AddComponent<LineRenderer>();
            path.useWorldSpace = true;
            path.positionCount = 0;
            path.startWidth = path.endWidth = 0.035f;
            path.material = new Material(Shader.Find("Sprites/Default"));
            path.startColor = path.endColor = new Color(0.12f, 0.9f, 0.82f);
        }

        private static Transform CreatePrimitive(string name, PrimitiveType type, Vector3 position, Vector3 scale, Color color)
        {
            var obj = GameObject.CreatePrimitive(type);
            obj.name = name;
            obj.transform.position = position;
            obj.transform.localScale = scale;
            var renderer = obj.GetComponent<Renderer>();
            var material = new Material(Shader.Find("Standard"));
            material.color = color;
            renderer.material = material;
            return obj.transform;
        }

        private static Vector3 ToWorld(LathePosition p)
        {
            // CNC Z is horizontal; X is programmed in diameter and shown as radius.
            return new Vector3(p.Z * 0.04f, p.X * 0.02f, -0.05f);
        }
    }
}
