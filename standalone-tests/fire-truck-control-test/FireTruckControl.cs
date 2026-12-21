// Test tool (not a mission): does SimConnect control a truck created by the MISSION? Writes heading, speed, pitch/bank and a full
// position on the nearest fire engine and reads it back for four seconds, so a mission drive that undoes it shows up.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Net.Http;
using System.Text.Json;
using System.Linq;
using System.Runtime.InteropServices;
using System.Threading;

public static class FireTruckControl
{
    [StructLayout(LayoutKind.Sequential, Pack = 1)]
    public struct InitPosition { public double Latitude, Longitude, Altitude, Pitch, Bank, Heading; public uint OnGround, Airspeed; }

    const string Dll = "SimConnect.dll";
    [DllImport(Dll, CharSet = CharSet.Ansi)] static extern int SimConnect_Open(out IntPtr h, string name, IntPtr hwnd, uint userEvent, IntPtr eventHandle, uint configIndex);
    [DllImport(Dll)] static extern int SimConnect_Close(IntPtr h);
    [DllImport(Dll)] static extern int SimConnect_GetNextDispatch(IntPtr h, out IntPtr data, out uint size);
    [DllImport(Dll, CharSet = CharSet.Ansi)] static extern int SimConnect_AddToDataDefinition(IntPtr h, uint define, string name, string units, uint type, float epsilon, uint datum);
    [DllImport(Dll)] static extern int SimConnect_RequestDataOnSimObjectType(IntPtr h, uint request, uint define, uint radiusMeters, uint type);
    [DllImport(Dll)] static extern int SimConnect_SetDataOnSimObject(IntPtr h, uint define, uint objectId, uint flags, uint count, uint unitSize, IntPtr data);
    [DllImport(Dll)] static extern int SimConnect_AIReleaseControl(IntPtr h, uint objectId, uint request);

    const uint DefUser = 1, DefObject = 2, DefHeading = 3, DefSpeed = 4, DefPitch = 5, DefBank = 6, DefPosition = 7, ReqScan = 1;
    const double Metres = 111320.0;

    class Seen { public uint Id; public string Title; public double Lat, Lon, Heading, Pitch, Bank, Speed, Seconds; public bool User; }

    static IntPtr handle;
    static readonly Dictionary<uint, Seen> objects = new Dictionary<uint, Seen>();
    static readonly Stopwatch clock = Stopwatch.StartNew();
    static StreamWriter log;
    static uint target;
    static string filter = "fire";
    static Seen start;
    static string watching; static double watchUntil, watchNext;
    static double userLat, userLon;
    static string keysFile;

    static void Log(string text)
    {
        var line = DateTime.Now.ToString("HH:mm:ss.fff", CultureInfo.InvariantCulture) + "  " + text;
        Console.WriteLine(line);
        if (log != null) { log.WriteLine(line); log.Flush(); }
    }

    static double Distance(double la1, double lo1, double la2, double lo2)
    {
        var n = (la2 - la1) * Metres; var e = (lo2 - lo1) * Metres * Math.Cos(la1 * Math.PI / 180.0);
        return Math.Sqrt(n * n + e * e);
    }

    public static string SelfTest(string dll)
    {
        var problems = new List<string>();
        if (Marshal.SizeOf(typeof(InitPosition)) != 56) problems.Add("InitPosition size");
        var library = NativeLibrary.Load(dll);
        foreach (var method in typeof(FireTruckControl).GetMethods(System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static).Where(m => m.Name.StartsWith("SimConnect_")))
        {
            IntPtr address;
            if (!NativeLibrary.TryGetExport(library, method.Name, out address)) problems.Add("missing export " + method.Name);
        }
        return problems.Count == 0 ? "PASS" : "FAIL: " + string.Join("; ", problems);
    }

    static bool Define(uint define, string name, string units) { return SimConnect_AddToDataDefinition(handle, define, name, units, 4, 0, uint.MaxValue) == 0; }

    static void Write(uint define, double value)
    {
        var memory = Marshal.AllocHGlobal(8);
        try { Marshal.WriteInt64(memory, BitConverter.DoubleToInt64Bits(value)); Result("write", SimConnect_SetDataOnSimObject(handle, define, target, 0, 0, 8, memory)); }
        finally { Marshal.FreeHGlobal(memory); }
    }

    static void WritePosition(InitPosition position)
    {
        var memory = Marshal.AllocHGlobal(Marshal.SizeOf(typeof(InitPosition)));
        try { Marshal.StructureToPtr(position, memory, false); Result("write position", SimConnect_SetDataOnSimObject(handle, DefPosition, target, 0, 0, (uint)Marshal.SizeOf(typeof(InitPosition)), memory)); }
        finally { Marshal.FreeHGlobal(memory); }
    }

    static void Result(string what, int hr) { if (hr == 0 && (driving || pushSpeed != 0)) return; Log(what + (hr == 0 ? " accepted by SimConnect (this does NOT yet mean the object moved)" : " REFUSED hr=0x" + hr.ToString("X8", CultureInfo.InvariantCulture))); }

    static Seen Target() { Seen found; return target != 0 && objects.TryGetValue(target, out found) ? found : null; }

    static void Choose()
    {
        var best = objects.Values.Where(o => !o.User && o.Title != null && o.Title.IndexOf(filter, StringComparison.OrdinalIgnoreCase) >= 0 && clock.Elapsed.TotalSeconds - o.Seconds < 3)
            .OrderBy(o => Distance(userLat, userLon, o.Lat, o.Lon)).FirstOrDefault();
        if (best == null) { Log("No object with '" + filter + "' in its title near you. Press F to change the filter, L to list."); return; }
        target = best.Id; start = new Seen { Id = best.Id, Title = best.Title, Lat = best.Lat, Lon = best.Lon, Heading = best.Heading, Pitch = best.Pitch, Bank = best.Bank };
        Log("TARGET " + best.Title + " id=" + best.Id + " " + Distance(userLat, userLon, best.Lat, best.Lon).ToString("0") + " m from you, heading " + best.Heading.ToString("0.0", CultureInfo.InvariantCulture));
    }

    static double pushSpeed, pushNext;
    // TEST B2: the Companion drives the whole route with SimConnect (heading + speed every 0.1 s), the mission only created the truck
    const double EndLat = 42.429604, EndLon = 14.186402, CruiseFtS = 45.0;
    static List<double[]> route; static int routeIdx; static bool driving; static double driveNext, driveLog, driveHeading;

    static double Bearing(double la1, double lo1, double la2, double lo2)
    {
        var dy = (la2 - la1) * Metres; var dx = (lo2 - lo1) * Metres * Math.Cos(la1 * Math.PI / 180.0);
        return (Math.Atan2(dx, dy) * 180.0 / Math.PI + 360.0) % 360.0;
    }

    static void StartDrive(Seen o)
    {
        try
        {
            var url = "http://router.project-osrm.org/route/v1/driving/" + o.Lon.ToString("0.000000", CultureInfo.InvariantCulture) + "," + o.Lat.ToString("0.000000", CultureInfo.InvariantCulture)
                + ";" + EndLon.ToString("0.000000", CultureInfo.InvariantCulture) + "," + EndLat.ToString("0.000000", CultureInfo.InvariantCulture) + "?overview=full&geometries=geojson";
            using (var http = new HttpClient { Timeout = TimeSpan.FromSeconds(25) })
            {
                http.DefaultRequestHeaders.UserAgent.ParseAdd("FireTruckControlTest/1");
                var doc = JsonDocument.Parse(http.GetStringAsync(url).Result);
                var coords = doc.RootElement.GetProperty("routes")[0].GetProperty("geometry").GetProperty("coordinates");
                route = new List<double[]>();
                foreach (var c in coords.EnumerateArray()) route.Add(new[] { c[1].GetDouble(), c[0].GetDouble() });
                Log("ROUTE from OpenStreetMap (OSRM car): " + route.Count + " points, " + doc.RootElement.GetProperty("routes")[0].GetProperty("distance").GetDouble().ToString("0") + " m");
            }
        }
        catch (Exception e) { Log("Route request failed: " + e.Message); return; }
        routeIdx = 1; driving = true; driveNext = 0; driveLog = 0; driveHeading = o.Heading;
        Log("DRIVE started: SimConnect writes heading and speed every 0.1 s toward the end point. Key X stops it.");
    }

    static void DriveStep(Seen o, double now)
    {
        if (!driving || o == null || route == null) return;
        if (now < driveNext) return; driveNext = now + 0.1;
        while (routeIdx < route.Count - 1 && Distance(o.Lat, o.Lon, route[routeIdx][0], route[routeIdx][1]) < 8) routeIdx++;
        var aim = route[routeIdx];
        var last = route[route.Count - 1]; var toEnd = Math.Min(Distance(o.Lat, o.Lon, EndLat, EndLon), Distance(o.Lat, o.Lon, last[0], last[1]));
        var wanted = Bearing(o.Lat, o.Lon, aim[0], aim[1]);
        var delta = ((wanted - driveHeading + 540.0) % 360.0) - 180.0;
        driveHeading = (driveHeading + Math.Max(-3, Math.Min(3, delta)) + 360.0) % 360.0;
        var speed = Math.Min(CruiseFtS, Math.Sqrt(2 * 3.0 * Math.Max(0, toEnd - 2)) * 3.281);
        if (Math.Abs(delta) > 25) speed = Math.Min(speed, 12);
        if (toEnd < 3) { Write(DefSpeed, 0); driving = false; Log("DRIVE END: " + toEnd.ToString("0.0", CultureInfo.InvariantCulture) + " m from the end point"); return; }
        Write(DefHeading, driveHeading); Write(DefSpeed, speed);
        if (now >= driveLog) { driveLog = now + 1.0; Log("  drive: " + toEnd.ToString("0") + " m to the end, point " + routeIdx + "/" + route.Count + ", speed " + speed.ToString("0") + " ft/s, heading " + driveHeading.ToString("0") + " (truck " + o.Heading.ToString("0") + ")"); }
    }

    static void Watch(string label)
    {
        watching = label; watchUntil = clock.Elapsed.TotalSeconds + 4.2; watchNext = 0;
        Log("WATCH " + label + ": state every 0.5 s for 4 s; if the values return to the old ones, the mission or the simulator undid the write");
    }

    static void Show(Seen o)
    {
        Log("  heading=" + o.Heading.ToString("0.0", CultureInfo.InvariantCulture) + " pitch=" + o.Pitch.ToString("0.0", CultureInfo.InvariantCulture) + " bank=" + o.Bank.ToString("0.0", CultureInfo.InvariantCulture)
            + " speedBodyZ(ft/s)=" + o.Speed.ToString("0.00", CultureInfo.InvariantCulture) + " lat=" + o.Lat.ToString("0.000000", CultureInfo.InvariantCulture) + " lon=" + o.Lon.ToString("0.000000", CultureInfo.InvariantCulture));
    }

    public static int Run(string dll, string logPath, string filterText, string keys)
    {
        NativeLibrary.Load(dll);
        filter = filterText; keysFile = keys; log = new StreamWriter(logPath, false);
        if (SimConnect_Open(out handle, "FireTruckControlTest", IntPtr.Zero, 0, IntPtr.Zero, 0) != 0) { Log("Cannot open SimConnect: is MSFS running with a flight loaded?"); return 3; }
        try
        {
            if (!Define(DefUser, "PLANE LATITUDE", "degrees") || !Define(DefUser, "PLANE LONGITUDE", "degrees")) return 3;
            if (!Define(DefObject, "PLANE LATITUDE", "degrees") || !Define(DefObject, "PLANE LONGITUDE", "degrees") || !Define(DefObject, "PLANE HEADING DEGREES TRUE", "degrees")
                || !Define(DefObject, "PLANE PITCH DEGREES", "degrees") || !Define(DefObject, "PLANE BANK DEGREES", "degrees") || !Define(DefObject, "VELOCITY BODY Z", "feet per second")
                || SimConnect_AddToDataDefinition(handle, DefObject, "TITLE", null, 9, 0, uint.MaxValue) != 0) { Log("Definition failed"); return 3; }
            if (!Define(DefHeading, "PLANE HEADING DEGREES TRUE", "degrees") || !Define(DefSpeed, "VELOCITY BODY Z", "feet per second")
                || !Define(DefPitch, "PLANE PITCH DEGREES", "degrees") || !Define(DefBank, "PLANE BANK DEGREES", "degrees")
                || SimConnect_AddToDataDefinition(handle, DefPosition, "Initial Position", null, 12, 0, uint.MaxValue) != 0) { Log("Write definition failed"); return 3; }
            Log("Fire truck control test. Start the mission, let a FIRE ENGINE arrive and park, then use the keys (focus on this window).");
            Log("L list nearby objects | F change the title filter | T pick the nearest match | R AIReleaseControl on it");
            Log("1 heading +30 | 2 speed 3 ft/s forward | 3 pitch +5 and bank +3 | 4 full position write (heading +30, pitch 5, bank 3) | 5 move 3 m forward | 0 put it back | Q quit");
            Log("Run each key twice: once while the mission still drives that truck (it is arriving), once after it has stopped.");
            double nextScan = 0;
            while (true)
            {
                var now = clock.Elapsed.TotalSeconds;
                Pump();
                if (now >= nextScan) { SimConnect_RequestDataOnSimObjectType(handle, ReqScan, DefObject, 20000, 1); nextScan = now + 0.5; }
                var o = Target();
                DriveStep(o, now);
                if (watching != null && now >= watchNext && o != null) { watchNext = now + 0.5; Show(o); }
                if (watching != null && pushSpeed != 0 && now >= pushNext && o != null) { pushNext = now + 0.1; Write(DefSpeed, pushSpeed); }
                if (watching != null && now > watchUntil) { Log("WATCH END " + watching); watching = null; pushSpeed = 0; }
                // keys come from the console or, for a run driven by a script, from a file that is read and emptied: one character per key, F then a new filter on the next line
                var typed = new Queue<char>();
                if (keysFile != null && File.Exists(keysFile)) { string text; try { text = File.ReadAllText(keysFile); File.Delete(keysFile); } catch (IOException) { text = string.Empty; } foreach (var ch in text) if (!char.IsWhiteSpace(ch)) typed.Enqueue(char.ToUpperInvariant(ch)); }
                while (typed.Count > 0 || (keysFile == null && Console.KeyAvailable))
                {
                    var key = typed.Count > 0 ? typed.Dequeue() : char.ToUpperInvariant(Console.ReadKey(true).KeyChar);
                    if (key == 'Q') return 0;
                    if (key == 'L') foreach (var seen in objects.Values.Where(s => now - s.Seconds < 3 && !s.User).OrderBy(s => Distance(userLat, userLon, s.Lat, s.Lon)).Take(45)) Log("  id=" + seen.Id + " " + Distance(userLat, userLon, seen.Lat, seen.Lon).ToString("0") + " m  " + seen.Title);
                    else if (key == 'F') Log("The filter is changed with -Filter when the tool starts (file mode has no prompt); it is " + filter);
                    else if (key == 'T') Choose();
                    else if (key == 'S' && Target() != null) Show(Target());
                    else if (target == 0 || Target() == null) Log("No target yet: press T first.");
                    else Act(key, Target());
                }
                Thread.Sleep(10);
            }
        }
        finally { log.Dispose(); SimConnect_Close(handle); }
    }

    static void Act(char key, Seen o)
    {
        Log("BEFORE key " + key + ":"); Show(o);
        switch (key)
        {
            case 'R': Result("AIReleaseControl", SimConnect_AIReleaseControl(handle, target, 9001)); break;
            case '1': Write(DefHeading, (o.Heading + 30) % 360); Watch("heading +30"); break;
            case '2': Write(DefSpeed, 3); Watch("speed 3 ft/s"); break;
            case '6': pushSpeed = 10; pushNext = 0; Watch("speed 10 ft/s written every 0.1 s (about 11 km/h); run it after the mission test A button RELEASE (WP INDEX 0)"); break;
            case '7': pushSpeed = 0.001; pushNext = 0; Watch("HOLD the truck still (speed 0.001 ft/s every 0.1 s) for 60 s"); watchUntil = clock.Elapsed.TotalSeconds + 60; break;
            case 'H': WritePosition(new InitPosition { Latitude = 42.432182, Longitude = 14.179264, Heading = 25, OnGround = 1 }); Watch("teleport to the Pescara start point"); break;
            case 'G': StartDrive(o); break;
            case 'X': driving = false; Write(DefSpeed, 0); Log("DRIVE stopped by key X"); break;
            case '3': Write(DefPitch, 5); Write(DefBank, 3); Watch("pitch 5 bank 3"); break;
            case '4': WritePosition(new InitPosition { Latitude = o.Lat, Longitude = o.Lon, Altitude = 0, Pitch = 5, Bank = 3, Heading = (o.Heading + 30) % 360, OnGround = 1 }); Watch("full position write"); break;
            case '5':
                var rad = o.Heading * Math.PI / 180.0;
                WritePosition(new InitPosition { Latitude = o.Lat + 3 * Math.Cos(rad) / Metres, Longitude = o.Lon + 3 * Math.Sin(rad) / (Metres * Math.Cos(o.Lat * Math.PI / 180.0)), Pitch = o.Pitch, Bank = o.Bank, Heading = o.Heading, OnGround = 1 });
                Watch("3 m forward"); break;
            case '0': WritePosition(new InitPosition { Latitude = start.Lat, Longitude = start.Lon, Pitch = start.Pitch, Bank = start.Bank, Heading = start.Heading, OnGround = 1 }); Watch("back to the start"); break;
        }
    }

    static double Real(IntPtr data, int offset) { return BitConverter.Int64BitsToDouble(Marshal.ReadInt64(data, offset)); }

    static void Pump()
    {
        IntPtr data; uint size;
        while (SimConnect_GetNextDispatch(handle, out data, out size) == 0 && data != IntPtr.Zero && size >= 12)
        {
            var type = Marshal.ReadInt32(data, 8);
            if (type == 9 && size >= 88 && Marshal.ReadInt32(data, 12) == ReqScan)
            {
                var id = (uint)Marshal.ReadInt32(data, 16);
                Seen s; if (!objects.TryGetValue(id, out s)) objects[id] = s = new Seen { Id = id };
                s.User = Marshal.ReadInt32(data, 28) == 1; // the first object returned is the user, as in the Companion
                s.Lat = Real(data, 40); s.Lon = Real(data, 48); s.Heading = Real(data, 56); s.Pitch = Real(data, 64); s.Bank = Real(data, 72); s.Speed = Real(data, 80);
                if (size >= 88 + 8) s.Title = Marshal.PtrToStringAnsi(IntPtr.Add(data, 88));
                s.Seconds = clock.Elapsed.TotalSeconds;
                if (s.User) { userLat = s.Lat; userLon = s.Lon; }
            }
            else if (type == 3) { Log("The simulator closed."); Environment.Exit(0); }
        }
    }
}
