using System;

namespace Lokotronic.Cnc
{
    public enum MotionMode
    {
        None,
        Rapid,
        Linear,
        ClockwiseArc,
        CounterClockwiseArc
    }

    [Serializable]
    public sealed class GCodeBlock
    {
        public int SourceLine;
        public string SourceText;
        public MotionMode Motion;
        public bool HasX;
        public bool HasZ;
        public bool HasFeed;
        public bool HasSpindle;
        public float X;
        public float Z;
        public float Feed;
        public float Spindle;
        public bool Absolute;
        public float UnitScale;
        public bool IsExecutable => HasX || HasZ;

        public override string ToString() => $"N{SourceLine}: {SourceText}";
    }

    [Serializable]
    public struct LathePosition
    {
        public float X;
        public float Z;

        public LathePosition(float x, float z)
        {
            X = x;
            Z = z;
        }
    }
}
