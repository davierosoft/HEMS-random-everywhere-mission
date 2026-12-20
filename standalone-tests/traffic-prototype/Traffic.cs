// Prototype: road traffic and medical props created outside the mission, by SimConnect. Test tool only.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

public static class TrafficPrototype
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

    const uint DefUser = 1, DefState = 2, DefTitle = 3, DefPosition = 4, DefLatLon = 5, DefThrottle = 6, DefSpoilers = 7, DefHandle = 8, DefRead = 9;
    const uint ReqUser = 1, ReqScan = 2, ReqCreate = 1000, ReqState = 100000, ReqOther = 200000;
    const double MetersPerDegree = 111320.0;
    public const int MaxCars = 50;
    const double Cruise = 9.0, Brake = 2.5, Pull = 1.8;

    class Thing
    {
        public uint Request, ObjectId;
        public string Title;
        public bool Car;
        public double Lat, Lon, Heading, Length, Gap, Along, Speed;
        public double? HeightFeet, Throttle, Spoilers;
        public bool? OnGround;
        public int Var1, Var2;
    }

    // Title and length in metres. Wrecks are left out: they are not traffic.
    static readonly string[][] Models = {
        new[]{"4.29","RANDE VW Golf R","RANDE VW Golf R Black","RANDE VW Golf R Red","RANDE VW Golf R White"},
        new[]{"4.05","RANDE Nissan Note Aura","RANDE Nissan Note Aura Blue","RANDE Nissan Note Aura Red","RANDE Nissan Note Aura White"},
        new[]{"4.43","RANDE Nissan Qashqai","RANDE Nissan Qashqai Blue","RANDE Nissan Qashqai Red","RANDE Nissan Qashqai White"},
        new[]{"4.23","RANDE Renault Captur","RANDE Renault Captur Blue","RANDE Renault Captur Red","RANDE Renault Captur White"},
        new[]{"4.05","RANDE Renault Clio RS","RANDE Renault Clio RS Blue","RANDE Renault Clio RS Red","RANDE Renault Clio RS White"},
        new[]{"4.30","RANDE Suzuki S-Cross 2024","RANDE Suzuki S-Cross 2024 Black","RANDE Suzuki S-Cross 2024 Blue","RANDE Suzuki S-Cross 2024 Red","RANDE Suzuki S-Cross 2024 White"},
        new[]{"4.63","RANDE Toyota Corolla 2020","RANDE Toyota Corolla 2020 Black","RANDE Toyota Corolla 2020 Blue","RANDE Toyota Corolla 2020 Red"},
        new[]{"4.65","RANDE Toyota Corolla Wagon","RANDE Toyota Corolla Wagon Blue","RANDE Toyota Corolla Wagon Red","RANDE Toyota Corolla Wagon Silver"}
    };
    static readonly string[] Medical = { "RANDE Medical Glove Box", "RANDE Used Medical Litter", "RANDE Medical Instruments", "RANDE Bag Valve Mask" };

    static IntPtr handle;
    static readonly List<Thing> things = new List<Thing>();
    static readonly Dictionary<uint, string> sent = new Dictionary<uint, string>();
    static readonly Queue<KeyValuePair<double, float>> frames = new Queue<KeyValuePair<double, float>>();
    static readonly Stopwatch clock = Stopwatch.StartNew();
    static readonly Random random = new Random();
    static StreamWriter log;
    static double userLat, userLon, userHeading, startLat, startLon, stopLat, stopLon;
    static bool haveUser, connected, asAircraft = true, positionWrite = true, driving = true, haveStart, haveStop;
    static int exceptions, scanCount, lastModel = -1;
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

    // Distance along the road (metres from the start) at which each car has to stop: first car at the stop point,
    // every next one behind the length of the car ahead plus its own random gap.
    public static double[] StopPoints(double road, double[] lengths, double[] gaps)
    {
        var stops = new double[lengths.Length];
        for (int i = 0; i < lengths.Length; i++)
            stops[i] = i == 0 ? road : stops[i - 1] - lengths[i - 1] / 2 - gaps[i] - lengths[i] / 2;
        return stops;
    }

    // One step of a car towards its stop point: accelerate, cruise, brake in time, never overshoot.
    public static double[] Advance(double along, double speed, double target, double seconds)
    {
        double left = target - along;
        if (left <= 0.02) return new[] { left > 0 ? target : along, 0.0 };
        double wanted = Math.Min(Cruise, Math.Sqrt(2 * Brake * left));
        speed = speed < wanted ? Math.Min(wanted, speed + Pull * seconds) : wanted;
        double step = Math.Min(left, Math.Max(speed, 0.3) * seconds);
        return new[] { along + step, speed };
    }

    public static string SelfTest(string dllPath)
    {
        var problems = new List<string>();
        if (Marshal.SizeOf(typeof(InitPosition)) != 56) problems.Add("InitPosition size");
        double lat, lon;
        Offset(45.0, 8.0, 90.0, 100.0, out lat, out lon);
        if (Math.Abs(Distance(45.0, 8.0, lat, lon) - 100.0) > 0.01) problems.Add("distance");
        var rng = new Random(7);
        var lengths = Enumerable.Range(0, MaxCars).Select(i => double.Parse(Models[rng.Next(Models.Length)][0], CultureInfo.InvariantCulture)).ToArray();
        var gaps = Enumerable.Range(0, MaxCars).Select(i => 1.5 + rng.NextDouble() * 1.5).ToArray();
        var stops = StopPoints(400, lengths, gaps);
        // as in the sim: every car starts 12 m behind the one ahead; 200 s of driving
        var along = new double[MaxCars]; var speed = new double[MaxCars]; double smallest = 1e9;
        for (int i = 0; i < MaxCars; i++) along[i] = -12 * i;
        for (double t = 0; t < 200; t += 0.05)
            for (int i = 0; i < MaxCars; i++)
            {
                double target = stops[i];
                if (i > 0) target = Math.Min(target, along[i - 1] - (lengths[i - 1] + lengths[i]) / 2 - gaps[i]);
                var next = Advance(along[i], speed[i], target, 0.05); along[i] = next[0]; speed[i] = next[1];
                if (i > 0) smallest = Math.Min(smallest, along[i - 1] - along[i] - (lengths[i - 1] + lengths[i]) / 2);
            }
        if (smallest < 1.0) problems.Add("cars closer than 1 m: " + smallest.ToString("0.00", CultureInfo.InvariantCulture));
        for (int i = 0; i < MaxCars; i++) if (stops[i] >= 0 && Math.Abs(along[i] - stops[i]) > 0.1) problems.Add("car " + i + " not at its stop point");
        IntPtr library = NativeLibrary.Load(dllPath);
        foreach (var method in typeof(TrafficPrototype).GetMethods(System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static)
            .Where(m => m.Name.StartsWith("SimConnect_")))
        {
            IntPtr address;
            if (!NativeLibrary.TryGetExport(library, method.Name, out address)) problems.Add("missing export " + method.Name);
        }
        return problems.Count == 0 ? "PASS (smallest gap " + smallest.ToString("0.00", CultureInfo.InvariantCulture) + " m)" : "FAIL: " + string.Join("; ", problems);
    }

    public static int Run(string dllPath, string logPath)
    {
        NativeLibrary.Load(dllPath);
        using (log = new StreamWriter(logPath, false, Encoding.UTF8))
        {
            if (SimConnect_Open(out handle, "RE traffic prototype", IntPtr.Zero, 0, IntPtr.Zero, 0) != 0)
            {
                Log("No simulator: start MSFS, load a flight on the ground, then run this again.");
                return 3;
            }
            connected = true;
            try { Define(); Help(); Loop(); }
            finally { SimConnect_Close(handle); Log("Closed. Log: " + logPath); }
        }
        return 0;
    }

    static void Add(uint define, string name, string units, uint type)
    {
        Track("define " + name, SimConnect_AddToDataDefinition(handle, define, name, units, type, 0, uint.MaxValue));
    }

    static void Define()
    {
        Add(DefUser, "PLANE LATITUDE", "degrees", 4); Add(DefUser, "PLANE LONGITUDE", "degrees", 4); Add(DefUser, "PLANE HEADING DEGREES TRUE", "degrees", 4);
        Add(DefState, "PLANE ALT ABOVE GROUND", "feet", 4); Add(DefState, "SIM ON GROUND", "bool", 4);
        Add(DefState, "GENERAL ENG THROTTLE LEVER POSITION:1", "percent", 4); Add(DefState, "SPOILERS LEFT POSITION", "percent", 4);
        Add(DefTitle, "TITLE", null, 9);
        Add(DefPosition, "Initial Position", null, 12);
        Add(DefLatLon, "PLANE LATITUDE", "degrees", 4); Add(DefLatLon, "PLANE LONGITUDE", "degrees", 4); Add(DefLatLon, "PLANE HEADING DEGREES TRUE", "degrees", 4);
        Add(DefThrottle, "GENERAL ENG THROTTLE LEVER POSITION:1", "percent", 4);
        Add(DefSpoilers, "SPOILERS LEFT POSITION", "percent", 4);
        Add(DefHandle, "SPOILERS HANDLE POSITION", "percent", 4);
        Track("frame event", SimConnect_SubscribeToSystemEvent(handle, 1, "Frame"));
        Track("user position", SimConnect_RequestDataOnSimObject(handle, ReqUser, DefUser, 0, 4, 0, 0, 0, 0));
    }

    static void Help()
    {
        Log("ROAD  A = road start = helicopter position    B = stop point (the scene side)");
        Log("      without A and B: a straight road ahead, from 300 m back to 30 m in front of the helicopter");
        Log("CARS  1 = add 10    5 = add 1    G = drive / freeze    R = remove all");
        Log("      V = VAR1 of all cars (0 intact, 1 damaged)    N = VAR2 of all cars (0..3, doors)");
        Log("      L = VAR1 of the LAST car only");
        Log("MED   D = medical set beside the helicopter    U = VAR1 of the medical objects (0..3)");
        Log("TEST  M = creation method    P = movement write    S = status    H = help");
        Log("      Q = remove all and quit    X = quit WITHOUT removing");
    }

    static void Loop()
    {
        double lastMove = clock.Elapsed.TotalSeconds;
        while (connected)
        {
            Pump();
            double now = clock.Elapsed.TotalSeconds;
            if (now - lastMove >= 0.033) { if (driving) Move(Math.Min(0.2, now - lastMove)); lastMove = now; }
            if (reportAt > 0 && now >= reportAt) { reportAt = 0; Report(); }
            if (scanUntil > 0 && now >= scanUntil) { scanUntil = 0; Log("Objects with these titles within 1 km: " + scanCount); }
            while (Console.KeyAvailable)
            {
                char key = char.ToUpperInvariant(Console.ReadKey(true).KeyChar);
                if (key == 'A' && haveUser) { startLat = userLat; startLon = userLon; haveStart = true; Log("Road start set."); }
                else if (key == 'B' && haveUser) { stopLat = userLat; stopLon = userLon; haveStop = true; Log("Stop point set."); }
                else if (key == '1') CreateCars(10);
                else if (key == '5') CreateCars(1);
                else if (key == 'G') { driving = !driving; Log(driving ? "Driving" : "Frozen"); }
                else if (key == 'R') RemoveAll();
                else if (key == 'V') SetVar(things.Where(t => t.Car), 1, 2);
                else if (key == 'N') SetVar(things.Where(t => t.Car), 2, 4);
                else if (key == 'L') SetVar(things.Where(t => t.Car).Reverse().Take(1), 1, 2);
                else if (key == 'D') CreateMedical();
                else if (key == 'U') SetVar(things.Where(t => !t.Car), 1, 4);
                else if (key == 'M') { asAircraft = !asAircraft; Log("Method for new objects: " + (asAircraft ? "non ATC aircraft" : "simulated object")); }
                else if (key == 'P') { positionWrite = !positionWrite; Log("Movement write: " + (positionWrite ? "full position (on ground)" : "latitude-longitude-heading")); }
                else if (key == 'S') Status();
                else if (key == 'H') Help();
                else if (key == 'Q') { RemoveAll(); Wait(1.5); Status(); Wait(2); return; }
                else if (key == 'X') { Log("Quit without removing " + things.Count + " objects: check in the sim whether they disappear."); return; }
            }
            Thread.Sleep(5);
        }
    }

    static void Wait(double seconds)
    {
        double end = clock.Elapsed.TotalSeconds + seconds;
        while (connected && clock.Elapsed.TotalSeconds < end) { Pump(); Thread.Sleep(20); }
        if (scanUntil > 0) { scanUntil = 0; Log("Objects with these titles within 1 km: " + scanCount); }
    }

    static void Road(out double aLat, out double aLon, out double bLat, out double bLon)
    {
        if (!(haveStart && haveStop))
        {
            Offset(userLat, userLon, userHeading + 180, 300, out startLat, out startLon);
            Offset(userLat, userLon, userHeading, 30, out stopLat, out stopLon);
            haveStart = haveStop = true;
            Log("Road taken from the helicopter: 330 m, stop point 30 m ahead.");
        }
        aLat = startLat; aLon = startLon; bLat = stopLat; bLon = stopLon;
    }

    static void CreateCars(int count)
    {
        if (!haveUser) { Log("No aircraft position yet."); return; }
        count = Math.Min(count, MaxCars - things.Count(t => t.Car));
        if (count <= 0) { Log("Cap: " + MaxCars + " cars."); return; }
        Log("Creating " + count + " cars (average FPS before: " + Fps() + ")");
        double aLat, aLon, bLat, bLon; Road(out aLat, out aLon, out bLat, out bLon);
        double heading = Bearing(aLat, aLon, bLat, bLon);
        for (int i = 0; i < count; i++)
        {
            int model; do model = random.Next(Models.Length); while (model == lastModel);
            lastModel = model;
            int ahead = things.Count(t => t.Car);
            var car = new Thing { Request = nextRequest++, Car = true, Title = Models[model][1 + random.Next(Models[model].Length - 1)],
                Length = double.Parse(Models[model][0], CultureInfo.InvariantCulture), Gap = 1.5 + random.NextDouble() * 1.5, Heading = heading };
            var last = things.LastOrDefault(t => t.Car);
            // new cars enter behind the road start or behind the last car still near it
            car.Along = Math.Min(0, last == null ? 0 : last.Along - 12);
            Offset(aLat, aLon, heading, car.Along, out car.Lat, out car.Lon);
            Spawn(car, ahead);
        }
        reportAt = clock.Elapsed.TotalSeconds + 6;
    }

    static void CreateMedical()
    {
        if (!haveUser) return;
        for (int i = 0; i < Medical.Length; i++)
        {
            var t = new Thing { Request = nextRequest++, Title = Medical[i], Heading = userHeading };
            double lat, lon;
            Offset(userLat, userLon, userHeading + 90, 5, out lat, out lon);
            Offset(lat, lon, userHeading, (i - 1.5) * 0.8, out t.Lat, out t.Lon);
            Spawn(t, i);
        }
        reportAt = clock.Elapsed.TotalSeconds + 6;
    }

    static void Spawn(Thing t, int number)
    {
        things.Add(t);
        var position = Position(t);
        Track("create " + t.Title + " #" + t.Request, asAircraft
            ? SimConnect_AICreateNonATCAircraft(handle, t.Title, "TRF" + (t.Request - ReqCreate), position, t.Request)
            : SimConnect_AICreateSimulatedObject(handle, t.Title, position, t.Request));
    }

    static InitPosition Position(Thing t) { return new InitPosition { Latitude = t.Lat, Longitude = t.Lon, Heading = t.Heading, OnGround = 1 }; }

    static void Move(double seconds)
    {
        if (!(haveStart && haveStop)) return;
        var cars = things.Where(t => t.Car).ToList();
        if (cars.Count == 0) return;
        double road = Distance(startLat, startLon, stopLat, stopLon), heading = Bearing(startLat, startLon, stopLat, stopLon);
        var stops = StopPoints(road, cars.Select(c => c.Length).ToArray(), cars.Select(c => c.Gap).ToArray());
        for (int i = 0; i < cars.Count; i++)
        {
            var c = cars[i];
            double target = stops[i];
            if (i > 0) target = Math.Min(target, cars[i - 1].Along - (cars[i - 1].Length + c.Length) / 2 - c.Gap);
            if (c.ObjectId == 0 || target - c.Along <= 0.02) { c.Speed = 0; continue; }
            var next = Advance(c.Along, c.Speed, target, seconds); c.Along = next[0]; c.Speed = next[1];
            c.Heading = heading;
            Offset(startLat, startLon, heading, c.Along, out c.Lat, out c.Lon);
            if (positionWrite) Write(c.ObjectId, DefPosition, Position(c));
            else Write(c.ObjectId, DefLatLon, new[] { c.Lat, c.Lon, c.Heading });
        }
    }

    static void SetVar(IEnumerable<Thing> targets, int which, int values)
    {
        var list = targets.Where(t => t.ObjectId != 0).ToList();
        if (list.Count == 0) { Log("Nothing to change."); return; }
        int value = ((which == 1 ? list[0].Var1 : list[0].Var2) + 1) % values;
        foreach (var t in list)
        {
            if (which == 1) { t.Var1 = value; Write(t.ObjectId, DefThrottle, new[] { (double)value }); }
            else { t.Var2 = value; double percent = value * 100.0 / 3; Write(t.ObjectId, DefSpoilers, new[] { percent }); Write(t.ObjectId, DefHandle, new[] { percent }); }
        }
        Log("VAR" + which + " = " + value + " on " + list.Count + " objects");
        reportAt = clock.Elapsed.TotalSeconds + 1.5;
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
        foreach (var t in things.Where(x => x.ObjectId != 0)) Track("remove " + t.ObjectId, SimConnect_AIRemoveObject(handle, t.ObjectId, nextOther++));
        Log("Remove sent for " + things.Count(x => x.ObjectId != 0) + " of " + things.Count + ".");
        things.Clear(); haveStart = haveStop = false;
    }

    static void RequestState()
    {
        for (int i = 0; i < things.Count; i++)
            if (things[i].ObjectId != 0) Track("state " + things[i].ObjectId, SimConnect_RequestDataOnSimObject(handle, ReqState + (uint)i, DefState, things[i].ObjectId, 1, 0, 0, 0, 0));
    }

    static void Status()
    {
        Log("Cars " + things.Count(t => t.Car) + ", medical " + things.Count(t => !t.Car) + ", created " + things.Count(t => t.ObjectId != 0) + ", stopped cars " + things.Count(t => t.Car && t.Speed == 0)
            + ", exceptions " + exceptions + ", average FPS (5 s) " + Fps() + ", method " + (asAircraft ? "aircraft" : "object"));
        RequestState();
        scanCount = 0; scanUntil = clock.Elapsed.TotalSeconds + 1.5;
        Track("scan", SimConnect_RequestDataOnSimObjectType(handle, ReqScan, DefTitle, 1000, 1));
        if (things.Count > 0) reportAt = clock.Elapsed.TotalSeconds + 1.5;
    }

    static void Report()
    {
        RequestState(); Wait(0.5);
        var measured = things.Where(t => t.ObjectId != 0 && t.HeightFeet.HasValue).ToList();
        Log("Report: " + things.Count(t => t.ObjectId != 0) + "/" + things.Count + " created, average FPS " + Fps());
        if (measured.Count == 0) return;
        Log(string.Format(CultureInfo.InvariantCulture, "  height ft min {0:0.00} max {1:0.00}, on ground {2}/{3}", measured.Min(t => t.HeightFeet.Value), measured.Max(t => t.HeightFeet.Value), measured.Count(t => t.OnGround == true), measured.Count));
        foreach (var group in measured.GroupBy(t => (t.Car ? "cars" : "medical") + " VAR1 wanted " + t.Var1 + " read " + t.Throttle.Value.ToString("0.0", CultureInfo.InvariantCulture)
            + ", VAR2 wanted " + t.Var2 + " read " + t.Spoilers.Value.ToString("0.0", CultureInfo.InvariantCulture) + "%"))
            Log("  " + group.Count() + " x " + group.Key);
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
                var p = things.FirstOrDefault(x => x.Request == request);
                if (p == null) { Track("remove late " + objectId, SimConnect_AIRemoveObject(handle, objectId, nextOther++)); continue; }
                p.ObjectId = objectId;
                Log("created #" + request + " object " + objectId + "  " + p.Title);
                Track("release " + objectId, SimConnect_AIReleaseControl(handle, objectId, nextOther++));
            }
            else if (type == 8 && size >= 64)
            {
                uint request = (uint)Marshal.ReadInt32(data, 12);
                if (request == ReqUser) { userLat = Number(data, 40); userLon = Number(data, 48); userHeading = Number(data, 56); haveUser = true; }
                else if (request >= ReqState && request - ReqState < things.Count && size >= 72)
                {
                    var p = things[(int)(request - ReqState)];
                    p.HeightFeet = Number(data, 40); p.OnGround = Number(data, 48) > 0.5; p.Throttle = Number(data, 56); p.Spoilers = Number(data, 64);
                }
            }
            else if (type == 9 && size >= 296)
            {
                var title = Marshal.PtrToStringAnsi(data + 40);
                if (Medical.Contains(title) || Models.Any(m => m.Contains(title))) scanCount++;
            }
        }
    }
}
