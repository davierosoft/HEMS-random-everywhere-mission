// Prototype: a crowd of people created outside the mission, by SimConnect. Test tool only.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

public static class CrowdPrototype
{
    [StructLayout(LayoutKind.Sequential, Pack = 1)]
    public struct InitPosition
    {
        public double Latitude, Longitude, Altitude, Pitch, Bank, Heading;
        public uint OnGround, Airspeed;
    }

    const string Dll = "SimConnect.dll";
    [DllImport(Dll, CharSet = CharSet.Ansi)] static extern int SimConnect_Open(out IntPtr h, string name, IntPtr hwnd, uint userEvent, IntPtr eventHandle, uint configIndex);
    [DllImport(Dll)] static extern int SimConnect_Close(IntPtr h);
    [DllImport(Dll)] static extern int SimConnect_GetNextDispatch(IntPtr h, out IntPtr data, out uint size);
    [DllImport(Dll)] static extern int SimConnect_GetLastSentPacketID(IntPtr h, out uint id);
    [DllImport(Dll, CharSet = CharSet.Ansi)] static extern int SimConnect_AddToDataDefinition(IntPtr h, uint define, string name, string units, uint type, float epsilon, uint datum);
    [DllImport(Dll)] static extern int SimConnect_RequestDataOnSimObject(IntPtr h, uint request, uint define, uint objectId, uint period, uint flags, uint origin, uint interval, uint limit);
    [DllImport(Dll)] static extern int SimConnect_RequestDataOnSimObjectType(IntPtr h, uint request, uint define, uint radiusMeters, uint type);
    [DllImport(Dll)] static extern int SimConnect_SetDataOnSimObject(IntPtr h, uint define, uint objectId, uint flags, uint count, uint unitSize, IntPtr data);
    [DllImport(Dll, CharSet = CharSet.Ansi)] static extern int SimConnect_SubscribeToSystemEvent(IntPtr h, uint eventId, string name);
    [DllImport(Dll, CharSet = CharSet.Ansi)] static extern int SimConnect_AICreateSimulatedObject(IntPtr h, string title, InitPosition position, uint request);
    [DllImport(Dll, CharSet = CharSet.Ansi)] static extern int SimConnect_AICreateNonATCAircraft(IntPtr h, string title, string tail, InitPosition position, uint request);
    [DllImport(Dll)] static extern int SimConnect_AIReleaseControl(IntPtr h, uint objectId, uint request);
    [DllImport(Dll)] static extern int SimConnect_AIRemoveObject(IntPtr h, uint objectId, uint request);

    const uint DefUser = 1, DefState = 2, DefTitle = 3, DefPosition = 4, DefLatLon = 5;
    const uint ReqUser = 1, ReqScan = 2, ReqCreate = 1000, ReqState = 100000, ReqOther = 200000;
    const double MetersPerDegree = 111320.0;

    class Person
    {
        public uint Request, ObjectId;
        public string Title;
        public double Lat, Lon, Heading, HomeLat, HomeLon, FarLat, FarLon;
        public double? HeightFeet, Drift;
        public bool? OnGround;
    }

    static IntPtr handle;
    static readonly List<Person> people = new List<Person>();
    static readonly Dictionary<uint, string> sent = new Dictionary<uint, string>();
    static readonly Queue<KeyValuePair<double, float>> frames = new Queue<KeyValuePair<double, float>>();
    static readonly Stopwatch clock = Stopwatch.StartNew();
    static readonly Random random = new Random();
    static StreamWriter log;
    static string[] titles;
    static double userLat, userLon, userHeading, centreDistance;
    static bool haveUser, connected, asAircraft, positionWrite = true;
    static int titleChoice = -1, walk, exceptions, scanCount;
    static double scanUntil, reportAt;
    static uint nextRequest = ReqCreate, nextOther = ReqOther;

    static void Log(string text)
    {
        string line = DateTime.Now.ToString("HH:mm:ss.fff") + "  " + text;
        Console.WriteLine(line);
        if (log != null) { log.WriteLine(line); log.Flush(); }
    }

    static void Track(string what, int result)
    {
        uint id;
        if (SimConnect_GetLastSentPacketID(handle, out id) == 0) sent[id] = what;
        if (result != 0) Log("CALL FAILED " + what + " hr=0x" + result.ToString("X8"));
    }

    // Point at a distance in metres along a true bearing in degrees.
    static void Offset(double lat, double lon, double bearing, double meters, out double outLat, out double outLon)
    {
        double rad = bearing * Math.PI / 180.0;
        outLat = lat + meters * Math.Cos(rad) / MetersPerDegree;
        outLon = lon + meters * Math.Sin(rad) / (MetersPerDegree * Math.Cos(lat * Math.PI / 180.0));
    }

    static double Distance(double lat1, double lon1, double lat2, double lon2)
    {
        double north = (lat2 - lat1) * MetersPerDegree;
        double east = (lon2 - lon1) * MetersPerDegree * Math.Cos(lat1 * Math.PI / 180.0);
        return Math.Sqrt(north * north + east * east);
    }

    static double Bearing(double lat1, double lon1, double lat2, double lon2)
    {
        double north = (lat2 - lat1) * MetersPerDegree;
        double east = (lon2 - lon1) * MetersPerDegree * Math.Cos(lat1 * Math.PI / 180.0);
        return (Math.Atan2(east, north) * 180.0 / Math.PI + 360.0) % 360.0;
    }

    public static string SelfTest(string dllPath)
    {
        var problems = new List<string>();
        if (Marshal.SizeOf(typeof(InitPosition)) != 56) problems.Add("InitPosition size " + Marshal.SizeOf(typeof(InitPosition)));
        double lat, lon;
        Offset(45.0, 8.0, 90.0, 100.0, out lat, out lon);
        if (Math.Abs(Distance(45.0, 8.0, lat, lon) - 100.0) > 0.01) problems.Add("distance");
        if (Math.Abs(Bearing(45.0, 8.0, lat, lon) - 90.0) > 0.01) problems.Add("bearing");
        IntPtr library = NativeLibrary.Load(dllPath);
        foreach (var method in typeof(CrowdPrototype).GetMethods(System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static)
            .Where(m => m.Name.StartsWith("SimConnect_")))
        {
            IntPtr address;
            if (!NativeLibrary.TryGetExport(library, method.Name, out address)) problems.Add("missing export " + method.Name);
        }
        return problems.Count == 0 ? "PASS" : "FAIL: " + string.Join("; ", problems);
    }

    public static int Run(string dllPath, string logPath, string[] modelTitles, double distanceMeters)
    {
        NativeLibrary.Load(dllPath);
        titles = modelTitles;
        centreDistance = distanceMeters;
        using (log = new StreamWriter(logPath, false, Encoding.UTF8))
        {
            if (SimConnect_Open(out handle, "RE crowd prototype", IntPtr.Zero, 0, IntPtr.Zero, 0) != 0)
            {
                Log("No simulator: start MSFS, load a flight on the ground, then run this again.");
                return 3;
            }
            connected = true;
            try
            {
                Define();
                Help();
                Loop();
            }
            finally { SimConnect_Close(handle); Log("Closed. Log: " + logPath); }
        }
        return 0;
    }

    static void Define()
    {
        foreach (var d in new[] { "PLANE LATITUDE|degrees", "PLANE LONGITUDE|degrees", "PLANE HEADING DEGREES TRUE|degrees" })
            Track("define user", SimConnect_AddToDataDefinition(handle, DefUser, d.Split('|')[0], d.Split('|')[1], 4, 0, uint.MaxValue));
        foreach (var d in new[] { "PLANE ALT ABOVE GROUND|feet", "SIM ON GROUND|bool", "PLANE LATITUDE|degrees", "PLANE LONGITUDE|degrees" })
            Track("define state", SimConnect_AddToDataDefinition(handle, DefState, d.Split('|')[0], d.Split('|')[1], 4, 0, uint.MaxValue));
        Track("define title", SimConnect_AddToDataDefinition(handle, DefTitle, "TITLE", null, 9, 0, uint.MaxValue));
        Track("define position", SimConnect_AddToDataDefinition(handle, DefPosition, "Initial Position", null, 12, 0, uint.MaxValue));
        foreach (var d in new[] { "PLANE LATITUDE", "PLANE LONGITUDE", "PLANE HEADING DEGREES TRUE" })
            Track("define latlon", SimConnect_AddToDataDefinition(handle, DefLatLon, d, "degrees", 4, 0, uint.MaxValue));
        Track("frame event", SimConnect_SubscribeToSystemEvent(handle, 1, "Frame"));
        Track("user position", SimConnect_RequestDataOnSimObject(handle, ReqUser, DefUser, 0, 4, 0, 0, 0, 0));
    }

    static void Help()
    {
        Log("KEYS  1 = add 10 people    5 = add 1    R = remove all");
        Log("      M = creation method (simulated object / non ATC aircraft)");
        Log("      T = model: mixed, then one title at a time");
        Log("      W = walk: away from the helicopter / back / stop");
        Log("      P = movement write: full position / latitude-longitude only");
        Log("      S = status (FPS, height above ground, nearby objects)    H = help");
        Log("      Q = remove all and quit    X = quit WITHOUT removing");
    }

    static void Loop()
    {
        double lastMove = clock.Elapsed.TotalSeconds;
        while (connected)
        {
            Pump();
            double now = clock.Elapsed.TotalSeconds;
            if (now - lastMove >= 0.05) { if (walk != 0) Move(now - lastMove); lastMove = now; }
            if (reportAt > 0 && now >= reportAt) { reportAt = 0; Report(); }
            if (scanUntil > 0 && now >= scanUntil) { scanUntil = 0; Log("Objects with one of these titles within 1 km (mission ones included): " + scanCount); }
            while (Console.KeyAvailable)
            {
                char key = char.ToUpperInvariant(Console.ReadKey(true).KeyChar);
                if (key == '1') Create(10);
                else if (key == '5') Create(1);
                else if (key == 'R') RemoveAll();
                else if (key == 'M') { asAircraft = !asAircraft; Log("Method for new people: " + (asAircraft ? "non ATC aircraft" : "simulated object")); }
                else if (key == 'T') { titleChoice = titleChoice + 1 >= titles.Length ? -1 : titleChoice + 1; Log("Model for new people: " + (titleChoice < 0 ? "mixed" : titles[titleChoice])); }
                else if (key == 'W') { walk = walk == 0 ? 1 : walk == 1 ? 2 : 0; Log("Walk: " + new[] { "stopped", "away", "back" }[walk]); }
                else if (key == 'P') { positionWrite = !positionWrite; Log("Movement write: " + (positionWrite ? "full position (snaps to ground)" : "latitude-longitude only")); }
                else if (key == 'S') Status();
                else if (key == 'H') Help();
                else if (key == 'Q') { RemoveAll(); Thread.Sleep(1500); Pump(); Status(); double end = clock.Elapsed.TotalSeconds + 2; while (clock.Elapsed.TotalSeconds < end) { Pump(); Thread.Sleep(20); } if (scanUntil > 0) Log("Objects with these titles still near: " + scanCount); return; }
                else if (key == 'X') { Log("Quit without removing " + people.Count + " people: check in the sim whether they disappear."); return; }
            }
            Thread.Sleep(10);
        }
    }

    static void Create(int count)
    {
        if (!haveUser) { Log("No aircraft position yet."); return; }
        if (people.Count + count > 100) { Log("Prototype cap: 100 people."); return; }
        Log("Creating " + count + " (average FPS before: " + Fps() + ")");
        double centreLat, centreLon;
        Offset(userLat, userLon, userHeading, centreDistance, out centreLat, out centreLon);
        for (int i = 0; i < count; i++)
        {
            var p = new Person { Request = nextRequest++, Title = titleChoice < 0 ? titles[random.Next(titles.Length)] : titles[titleChoice] };
            Offset(centreLat, centreLon, random.NextDouble() * 360.0, 1.0 + random.NextDouble() * (3.0 + Math.Sqrt(people.Count + count)), out p.Lat, out p.Lon);
            p.HomeLat = p.Lat; p.HomeLon = p.Lon;
            p.Heading = Bearing(p.Lat, p.Lon, userLat, userLon);
            Offset(p.Lat, p.Lon, Bearing(userLat, userLon, p.Lat, p.Lon), 20.0, out p.FarLat, out p.FarLon);
            people.Add(p);
            var position = Position(p);
            string what = "create " + p.Title + " #" + p.Request;
            Track(what, asAircraft
                ? SimConnect_AICreateNonATCAircraft(handle, p.Title, "CRW" + (p.Request - ReqCreate), position, p.Request)
                : SimConnect_AICreateSimulatedObject(handle, p.Title, position, p.Request));
        }
        reportAt = clock.Elapsed.TotalSeconds + 6;
    }

    static InitPosition Position(Person p)
    {
        return new InitPosition { Latitude = p.Lat, Longitude = p.Lon, Heading = p.Heading, OnGround = 1 };
    }

    static void Move(double seconds)
    {
        const double speed = 1.2; // metres per second, a normal walk
        foreach (var p in people.Where(x => x.ObjectId != 0))
        {
            double toLat = walk == 1 ? p.FarLat : p.HomeLat, toLon = walk == 1 ? p.FarLon : p.HomeLon;
            double left = Distance(p.Lat, p.Lon, toLat, toLon);
            if (left < 0.02) continue;
            double step = Math.Min(left, speed * Math.Min(seconds, 0.2));
            p.Heading = Bearing(p.Lat, p.Lon, toLat, toLon);
            Offset(p.Lat, p.Lon, p.Heading, step, out p.Lat, out p.Lon);
            if (positionWrite) Write(p.ObjectId, DefPosition, Position(p));
            else Write(p.ObjectId, DefLatLon, new[] { p.Lat, p.Lon, p.Heading });
        }
    }

    static void Write(uint objectId, uint define, object value)
    {
        var values = value as double[];
        int size = values != null ? values.Length * 8 : Marshal.SizeOf(value);
        IntPtr memory = Marshal.AllocHGlobal(size);
        try
        {
            if (values != null) Marshal.Copy(values, 0, memory, values.Length);
            else Marshal.StructureToPtr(value, memory, false);
            int result = SimConnect_SetDataOnSimObject(handle, define, objectId, 0, 0, (uint)size, memory);
            uint id;
            if (SimConnect_GetLastSentPacketID(handle, out id) == 0) sent[id] = "move object " + objectId;
            if (result != 0) Log("CALL FAILED move " + objectId);
        }
        finally { Marshal.FreeHGlobal(memory); }
    }

    static void RemoveAll()
    {
        walk = 0;
        int removed = 0;
        foreach (var p in people.Where(x => x.ObjectId != 0)) { Track("remove " + p.ObjectId, SimConnect_AIRemoveObject(handle, p.ObjectId, nextOther++)); removed++; }
        Log("Remove sent for " + removed + " of " + people.Count + ".");
        people.RemoveAll(x => x.ObjectId != 0);
        if (people.Count > 0) Log(people.Count + " without object id (creation failed or still pending).");
        people.Clear();
    }

    static void Status()
    {
        Log("People tracked " + people.Count + ", created " + people.Count(p => p.ObjectId != 0) + ", exceptions " + exceptions + ", average FPS (5 s) " + Fps()
            + ", method " + (asAircraft ? "aircraft" : "object"));
        for (int i = 0; i < people.Count; i++)
            if (people[i].ObjectId != 0) Track("state " + people[i].ObjectId, SimConnect_RequestDataOnSimObject(handle, ReqState + (uint)i, DefState, people[i].ObjectId, 1, 0, 0, 0, 0));
        scanCount = 0; scanUntil = clock.Elapsed.TotalSeconds + 1.5;
        Track("scan", SimConnect_RequestDataOnSimObjectType(handle, ReqScan, DefTitle, 1000, 1));
        if (people.Count > 0) reportAt = clock.Elapsed.TotalSeconds + 1.5;
    }

    static void Report()
    {
        var made = people.Where(p => p.ObjectId != 0).ToList();
        Log("Report: " + made.Count + "/" + people.Count + " created, average FPS " + Fps());
        var measured = made.Where(p => p.HeightFeet.HasValue).ToList();
        if (measured.Count == 0) return;
        Log(string.Format(CultureInfo.InvariantCulture, "  height above ground ft min {0:0.00} max {1:0.00}, on ground {2}/{3}, largest distance from the wanted point {4:0.00} m",
            measured.Min(p => p.HeightFeet.Value), measured.Max(p => p.HeightFeet.Value), measured.Count(p => p.OnGround == true), measured.Count, measured.Max(p => p.Drift ?? 0)));
    }

    static string Fps()
    {
        var recent = frames.Where(f => f.Key > clock.Elapsed.TotalSeconds - 5).Select(f => (double)f.Value).ToList();
        return recent.Count == 0 ? "n/a" : recent.Average().ToString("0.0", CultureInfo.InvariantCulture);
    }

    static double Number(IntPtr data, int offset) { return BitConverter.Int64BitsToDouble(Marshal.ReadInt64(data, offset)); }

    static void Pump()
    {
        IntPtr data; uint size;
        while (connected && SimConnect_GetNextDispatch(handle, out data, out size) == 0 && data != IntPtr.Zero && size >= 12)
        {
            int type = Marshal.ReadInt32(data, 8);
            if (type == 1)
            {
                uint code = (uint)Marshal.ReadInt32(data, 12), send = (uint)Marshal.ReadInt32(data, 16);
                string what; sent.TryGetValue(send, out what);
                exceptions++;
                if (exceptions <= 200) Log("EXCEPTION " + code + " on " + (what ?? "packet " + send));
            }
            else if (type == 3) { Log("The simulator closed."); connected = false; }
            else if (type == 7 && size >= 28)
            {
                double now = clock.Elapsed.TotalSeconds;
                frames.Enqueue(new KeyValuePair<double, float>(now, BitConverter.Int32BitsToSingle(Marshal.ReadInt32(data, 24))));
                while (frames.Count > 0 && frames.Peek().Key < now - 10) frames.Dequeue();
            }
            else if (type == 12 && size >= 20)
            {
                uint request = (uint)Marshal.ReadInt32(data, 12), objectId = (uint)Marshal.ReadInt32(data, 16);
                var p = people.FirstOrDefault(x => x.Request == request);
                if (p == null) { Track("remove late " + objectId, SimConnect_AIRemoveObject(handle, objectId, nextOther++)); continue; }
                p.ObjectId = objectId;
                Log("created #" + request + " object " + objectId + "  " + p.Title);
                Track("release " + objectId, SimConnect_AIReleaseControl(handle, objectId, nextOther++));
            }
            else if (type == 8 && size >= 64)
            {
                uint request = (uint)Marshal.ReadInt32(data, 12);
                if (request == ReqUser) { userLat = Number(data, 40); userLon = Number(data, 48); userHeading = Number(data, 56); haveUser = true; }
                else if (request >= ReqState && request - ReqState < people.Count && size >= 72)
                {
                    var p = people[(int)(request - ReqState)];
                    p.HeightFeet = Number(data, 40); p.OnGround = Number(data, 48) > 0.5;
                    p.Drift = Distance(Number(data, 56), Number(data, 64), p.Lat, p.Lon);
                }
            }
            else if (type == 9 && size >= 296)
            {
                if (titles.Contains(Marshal.PtrToStringAnsi(data + 40))) scanCount++;
            }
        }
    }
}
