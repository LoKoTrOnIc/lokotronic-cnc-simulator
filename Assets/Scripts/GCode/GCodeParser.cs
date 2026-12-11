using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text.RegularExpressions;

namespace Lokotronic.Cnc
{
    public static class GCodeParser
    {
        private static readonly Regex Words = new Regex(
            @"([A-Z])\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+))",
            RegexOptions.Compiled | RegexOptions.IgnoreCase);

        public static List<GCodeBlock> Parse(string program)
        {
            var result = new List<GCodeBlock>();
            var absolute = true;
            var unitScale = 1f;
            var modalMotion = MotionMode.None;
            var lines = (program ?? string.Empty).Replace("\r", string.Empty).Split('\n');

            for (var i = 0; i < lines.Length; i++)
            {
                var source = StripComments(lines[i]).Trim();
                if (source.Length == 0) continue;

                var block = new GCodeBlock
                {
                    SourceLine = i + 1,
                    SourceText = source,
                    Absolute = absolute,
                    UnitScale = unitScale
                };

                foreach (Match match in Words.Matches(source.ToUpperInvariant()))
                {
                    var letter = char.ToUpperInvariant(match.Groups[1].Value[0]);
                    if (!float.TryParse(match.Groups[2].Value, NumberStyles.Float,
                            CultureInfo.InvariantCulture, out var value)) continue;

                    switch (letter)
                    {
                        case 'G':
                            var g = (int)Math.Round(value);
                            if (g == 20) unitScale = 25.4f;
                            else if (g == 21) unitScale = 1f;
                            else if (g == 90) absolute = true;
                            else if (g == 91) absolute = false;
                            else if (g == 0) modalMotion = MotionMode.Rapid;
                            else if (g == 1) modalMotion = MotionMode.Linear;
                            else if (g == 2) modalMotion = MotionMode.ClockwiseArc;
                            else if (g == 3) modalMotion = MotionMode.CounterClockwiseArc;
                            break;
                        case 'X': block.HasX = true; block.X = value * unitScale; break;
                        case 'Z': block.HasZ = true; block.Z = value * unitScale; break;
                        case 'F': block.HasFeed = true; block.Feed = value * unitScale; break;
                        case 'S': block.HasSpindle = true; block.Spindle = value; break;
                    }
                }

                block.Absolute = absolute;
                block.UnitScale = unitScale;
                block.Motion = modalMotion;
                result.Add(block);
            }

            return result;
        }

        private static string StripComments(string line)
        {
            var semicolon = line.IndexOf(';');
            if (semicolon >= 0) line = line.Substring(0, semicolon);

            var depth = 0;
            var clean = new System.Text.StringBuilder(line.Length);
            foreach (var c in line)
            {
                if (c == '(') { depth++; continue; }
                if (c == ')' && depth > 0) { depth--; continue; }
                if (depth == 0) clean.Append(c);
            }
            return clean.ToString();
        }
    }
}
