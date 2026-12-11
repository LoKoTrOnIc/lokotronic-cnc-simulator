using System.Collections.Generic;

namespace Lokotronic.Cnc
{
    public sealed class LatheProgramRunner
    {
        public IReadOnlyList<GCodeBlock> Blocks { get; private set; }
        public int CurrentIndex { get; private set; } = -1;
        public LathePosition Position { get; private set; }
        public float Feed { get; private set; }
        public float Spindle { get; private set; }
        public bool IsComplete => Blocks == null || CurrentIndex >= Blocks.Count - 1;

        public void Load(string source)
        {
            Blocks = GCodeParser.Parse(source);
            CurrentIndex = -1;
            Position = new LathePosition(0, 0);
            Feed = 0;
            Spindle = 0;
        }

        public GCodeBlock Step()
        {
            if (Blocks == null || IsComplete) return null;
            var block = Blocks[++CurrentIndex];
            if (block.HasFeed) Feed = block.Feed;
            if (block.HasSpindle) Spindle = block.Spindle;

            var x = Position.X;
            var z = Position.Z;
            if (block.HasX) x = block.Absolute ? block.X : x + block.X;
            if (block.HasZ) z = block.Absolute ? block.Z : z + block.Z;
            Position = new LathePosition(x, z);
            return block;
        }

        public void Reset()
        {
            if (Blocks == null) return;
            CurrentIndex = -1;
            Position = new LathePosition(0, 0);
            Feed = 0;
            Spindle = 0;
        }
    }
}
