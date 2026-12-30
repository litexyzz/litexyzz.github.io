interface Env {
  [key: string]: unknown;
  TRAIN_DATA_URL?: string;
  TRAIN_DATA_TOKEN?: string;
  RTT_TOKEN?: string;
}

function findRttToken(env: Env): string | null {
  if (typeof env.RTT_TOKEN === "string") return env.RTT_TOKEN;
  for (const [key, value] of Object.entries(env)) {
    if (typeof value === "string" && value.split(".").length === 3) {
      return value;
    }
    if (key.split(".").length === 3) {
      return key;
    }
  }
  return null;
}

const undergroundStations: Record<string, { name: string; naptanId: string }> = {
  LUOXC: { name: "Oxford Circus", naptanId: "940GZZLUOXC" },
  LUPCC: { name: "Piccadilly Circus", naptanId: "940GZZLUPCC" },
  LUKSX: { name: "King's Cross St Pancras", naptanId: "940GZZLUKSX" },
  LUWST: { name: "Westminster", naptanId: "940GZZLUWST" },
  LUWLO: { name: "Waterloo", naptanId: "940GZZLUWLO" },
  LUWTA: { name: "Walthamstow Central", naptanId: "940GZZLUWWL" },
  LUHPC: { name: "Hammersmith", naptanId: "940GZZLUHPC" },
  LUFYR: { name: "Finsbury Park", naptanId: "940GZZLUFYR" },
  LUCAM: { name: "Camden Town", naptanId: "940GZZLUCTN" },
  LUBNK: { name: "Bank", naptanId: "940GZZLUBNK" },
  LULBG: { name: "London Bridge", naptanId: "940GZZLULNB" },
  LUVIC: { name: "Victoria", naptanId: "940GZZLUVIC" },
  LUSTR: { name: "Stratford", naptanId: "940GZZLUSTR" }
};

type Departure = {
  std: string;
  destination: string;
  platform: string;
  status: string;
  coaches: number | null;
  operator: string | null;
};

const stations: Record<string, { name: string; services: string[] }> = {
  LST: {
    name: "London Liverpool Street",
    services: ["Norwich", "Bristol Temple Meads", "Heathrow Airport", "Bedford"]
  },
  LIV: {
    name: "Liverpool Lime Street",
    services: ["Manchester Airport", "Ormskirk", "Southport", "Blackpool North"]
  },
  VIC: {
    name: "London Victoria",
    services: ["Brighton", "Gatwick Airport", "Eastbourne", "Portsmouth Harbour"]
  },
  PAD: {
    name: "London Paddington",
    services: ["Cardiff Central", "Reading", "Bristol Temple Meads", "Oxford"]
  },
  KGX: {
    name: "London King's Cross",
    services: ["Edinburgh", "York", "Peterborough", "Leeds"]
  },
  WAT: {
    name: "London Waterloo",
    services: ["Southampton Central", "Portsmouth Harbour", "Woking", "Guildford"]
  },
  EUS: { name: "London Euston", services: ["Manchester Piccadilly", "Birmingham New Street", "Liverpool Lime Street", "Edinburgh Waverley"] },
  STP: { name: "London St Pancras International", services: ["Leeds", "Sheffield", "Nottingham", "Leicester"] },
  BHM: { name: "Birmingham New Street", services: ["London Euston", "Manchester Piccadilly", "Bristol Temple Meads", "Leicester"] },
  MAN: { name: "Manchester Piccadilly", services: ["London Euston", "Liverpool Lime Street", "Birmingham New Street", "Edinburgh"] },
  MCV: { name: "Manchester Victoria", services: ["Liverpool Lime Street", "Leeds", "Blackpool North", "Manchester Airport"] },
  LDS: { name: "Leeds", services: ["London King's Cross", "Manchester Victoria", "York", "Sheffield"] },
  YRK: { name: "York", services: ["London King's Cross", "Edinburgh", "Leeds", "Manchester Piccadilly"] },
  SHF: { name: "Sheffield", services: ["London St Pancras International", "Manchester Piccadilly", "Leeds", "Nottingham"] },
  NOT: { name: "Nottingham", services: ["London St Pancras International", "Sheffield", "Birmingham New Street", "Liverpool Lime Street"] },
  LEI: { name: "Leicester", services: ["London St Pancras International", "Sheffield", "Birmingham New Street", "Nottingham"] },
  PBO: { name: "Peterborough", services: ["London King's Cross", "Cambridge", "Edinburgh", "Norwich"] },
  CBG: { name: "Cambridge", services: ["London King's Cross", "Peterborough", "Norwich", "Liverpool Street"] },
  OXF: { name: "Oxford", services: ["London Paddington", "Didcot Parkway", "Banbury", "Reading"] },
  RDG: { name: "Reading", services: ["London Paddington", "Basingstoke", "Oxford", "Newbury"] },
  BRI: { name: "Bristol Temple Meads", services: ["London Paddington", "Cardiff Central", "Exeter St Davids", "Penzance"] },
  CDF: { name: "Cardiff Central", services: ["London Paddington", "Bristol Temple Meads", "Swansea", "Portsmouth Harbour"] },
  EXD: { name: "Exeter St Davids", services: ["London Paddington", "Plymouth", "Penzance", "Bristol Temple Meads"] },
  SOU: { name: "Southampton Central", services: ["London Waterloo", "Portsmouth Harbour", "Bournemouth", "Brighton"] },
  BMH: { name: "Bournemouth", services: ["London Waterloo", "Southampton Central", "Weymouth", "Birmingham New Street"] },
  PMH: { name: "Portsmouth Harbour", services: ["London Waterloo", "Brighton", "Southampton Central", "Cardiff Central"] },
  BTN: { name: "Brighton", services: ["London Victoria", "London Bridge", "Eastbourne", "Portsmouth Harbour"] },
  EDB: { name: "Edinburgh Waverley", services: ["London King's Cross", "Glasgow Central", "Leeds", "Aberdeen"] },
  GLC: { name: "Glasgow Central", services: ["London Euston", "Edinburgh Waverley", "Manchester Airport", "Paisley"] },
  NCL: { name: "Newcastle", services: ["London King's Cross", "Edinburgh", "York", "Manchester Airport"] },
  CLJ: { name: "Clapham Junction", services: ["London Waterloo", "London Victoria", "Reading", "Brighton"] },
  ECR: { name: "East Croydon", services: ["London Victoria", "Brighton", "London Bridge", "Gatwick Airport"] },
  BHX: { name: "Birmingham International", services: ["London Euston", "Birmingham New Street", "Coventry", "Manchester Piccadilly"] },
  HGT: { name: "Harrogate", services: ["Leeds", "York", "Knaresborough", "London King's Cross"] },
  WKF: { name: "Wakefield Westgate", services: ["Leeds", "Doncaster", "London King's Cross", "Huddersfield"] },
  HFX: { name: "Halifax", services: ["Leeds", "Manchester Victoria", "Bradford Interchange", "York"] },
  HUL: { name: "Hull", services: ["London King's Cross", "Leeds", "York", "Scarborough"] },
  SCA: { name: "Scarborough", services: ["York", "Hull", "Leeds", "Manchester Piccadilly"] },
  DAR: { name: "Darlington", services: ["London King's Cross", "Edinburgh", "York", "Newcastle"] },
  CKT: { name: "Carlisle", services: ["Glasgow Central", "Newcastle", "Leeds", "Manchester Airport"] },
  COV: { name: "Coventry", services: ["London Euston", "Birmingham New Street", "Leicester", "Manchester Piccadilly"] },
  PLY: { name: "Plymouth", services: ["London Paddington", "Exeter St Davids", "Penzance", "Bristol Temple Meads"] },
  PNZ: { name: "Penzance", services: ["London Paddington", "Plymouth", "Exeter St Davids", "Bristol Temple Meads"] },
  ABD: { name: "Aberdeen", services: ["Edinburgh Waverley", "Glasgow Central", "Inverness", "London King's Cross"] },
  INV: { name: "Inverness", services: ["Aberdeen", "Edinburgh Waverley", "Glasgow Central", "Kyle of Lochalsh"] },
  DND: { name: "Dundee", services: ["Edinburgh Waverley", "Aberdeen", "Glasgow Central", "London King's Cross"] },
  LBG: { name: "London Bridge", services: ["Brighton", "Charing Cross", "East Croydon", "Cannon Street"] },
  SRA: { name: "Stratford", services: ["Liverpool Street", "Romford", "Paddington", "Cambridge"] }
};

const operators: Record<string, string[]> = {
  LST: ["Greater Anglia", "Elizabeth Line", "Thameslink"],
  LIV: ["Northern", "Avanti West Coast"],
  VIC: ["Southern", "Thameslink"],
  PAD: ["Great Western Railway"],
  KGX: ["London North Eastern Railway", "Thameslink"],
  WAT: ["South Western Railway"]
};

function corsHeaders(): HeadersInit {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store"
  };
}

function json(body: unknown, status = 200, extraHeaders: HeadersInit = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders(),
      ...extraHeaders
    }
  });
}

function getCrs(pathname: string): string {
  const match = pathname.match(/\/(?:api\/)?departures\/([A-Za-z0-9_-]+)\/?$/i);
  return match ? match[1].toUpperCase() : "";
}

function timeFromNow(minutes: number): string {
  const date = new Date(Date.now() + minutes * 60_000);
  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/London"
  });
}

function generatedDepartures(crs: string): Departure[] {
  if (crs === "HGT") {
    return [
      { std: timeFromNow(2), destination: "York", platform: "1", status: "On time", coaches: 3, operator: "Northern" },
      { std: timeFromNow(11), destination: "Leeds", platform: "3", status: "On time", coaches: 3, operator: "Northern" },
      { std: timeFromNow(32), destination: "York", platform: "1", status: "On time", coaches: 3, operator: "Northern" },
      { std: timeFromNow(41), destination: "Leeds", platform: "3", status: "On time", coaches: 3, operator: "Northern" },
      { std: timeFromNow(53), destination: "London King's Cross", platform: "3", status: "On time", coaches: 5, operator: "London North Eastern Railway" }
    ];
  }
  const station = stations[crs] ?? stations.LST;
  const stationOperators = operators[crs] ?? ["Commuter Service"];
  return station.services.slice(0, 5).map((destination, index) => ({
    std: timeFromNow(index * 4 + 2),
    destination,
    platform: String(((index + 2) % 12) + 1),
    status: index === 3 ? "Delayed 5" : "On time",
    coaches: crs === "PAD" ? 5 : index % 3 === 0 ? 12 : 8,
    operator: stationOperators[index % stationOperators.length]
  }));
}

function normaliseUpstream(data: unknown): Departure[] {
  if (!data || typeof data !== "object") return [];
  const record = data as Record<string, unknown>;
  const source = Array.isArray(record)
    ? record
    : Array.isArray(record.trainServices)
      ? record.trainServices
      : Array.isArray(record.services)
        ? record.services
        : [];

  return source.slice(0, 5).map((item: any) => {
    const destinations = item.destination as unknown;
    const destination =
      Array.isArray(destinations)
        ? destinations[0]?.locationName
        : typeof destinations === "object" && destinations
          ? (destinations as Record<string, string>).name
          : destinations;
    const formation = item.formation || item.formationData || {};
    return {
      std: item.std || item.scheduledTime || "----",
      destination: destination || "Unknown",
      platform: item.platform || "-",
      status: item.isCancelled ? "Cancelled" : item.eta ? `Delayed ${item.eta}` : item.adhoc || "On time",
      coaches:
        formation.numCoaches ||
        (Array.isArray(formation.coaches) ? formation.coaches.length : null) ||
        formation.coachCount ||
        item.length ||
        null,
      operator:
        formation.operator ||
        item.operator ||
        item.operatorName ||
        item.tocName ||
        null
    };
  });
}

function formatRttTime(value: unknown): string {
  if (typeof value !== "string") return "----";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "----";
  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/London"
  });
}

function normaliseUnderground(data: unknown): Departure[] {
  if (!Array.isArray(data)) return [];
  return data
    .filter((item: any) => typeof item.expectedArrival === "string")
    .sort((a: any, b: any) => {
      return new Date(a.expectedArrival).getTime() - new Date(b.expectedArrival).getTime();
    })
    .slice(0, 5)
    .map((item: any) => {
      const arrival = new Date(item.expectedArrival);
      const minutes = Number.isFinite(item.timeToStation)
        ? Math.ceil(item.timeToStation / 60)
        : null;
      return {
        std: Number.isNaN(arrival.getTime())
          ? "----"
          : arrival.toLocaleTimeString("en-GB", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
              timeZone: "Europe/London"
            }),
        destination: item.destinationName
          ? item.destinationName.replace(/ Underground Station$/i, "")
          : "Unknown destination",
        platform: item.platformName
          ? item.platformName.replace(/^.*Platform\s*/i, "Platform ")
          : "-",
        status: minutes !== null && minutes <= 1 ? "Due" : "On time",
        coaches: null,
        operator: item.lineName ? `${item.lineName} line` : "London Underground"
      };
    });
}

function normaliseRtt(data: unknown, stationName?: string): Departure[] {
  if (!data || typeof data !== "object") return [];
  const record = data as Record<string, any>;
  if (!Array.isArray(record.services)) return [];

  return record.services
    .filter((service: any) => {
      const temporal = service.temporalData || {};
      const departure = temporal.departure || {};
      if (!departure || temporal.displayAs === "PASS") return false;

      const destinations = Array.isArray(service.destination)
        ? service.destination
        : [];
      const destinationName =
        destinations
          .map((item: any) => item.location?.description)
          .find((value: unknown): value is string => typeof value === "string");
      if (
        stationName &&
        destinationName &&
        destinationName.toLowerCase() === stationName.toLowerCase()
      ) {
        return false;
      }

      return true;
    })
    .slice(0, 5)
    .map((service: any) => {
    const temporal = service.temporalData || {};
    const departure = temporal.departure || {};
    const advertised =
      departure.scheduleAdvertised ||
      departure.scheduleInternal ||
      departure.realtimeForecast ||
      departure.realtimeActual;
    const lateness =
      departure.realtimeAdvertisedLateness ??
      departure.realtimeInternalLateness;
    const departureStatus =
      departure.status ||
      temporal.status ||
      null;
    const departureCancelled =
      departure.isCancelled === true ||
      temporal.isCancelled === true ||
      temporal.displayAs === "CANCELLED";

    const destinations = Array.isArray(service.destination)
      ? service.destination
      : [];
    const destination =
      destinations
        .map((item: any) => item.location?.description)
        .find((value: unknown): value is string => typeof value === "string") ||
      "Unknown";

    const locationMetadata = service.locationMetadata || {};
    const platform = locationMetadata.platform || {};
    const plannedPlatform =
      platform.actual ||
      platform.forecast ||
      platform.planned;

    const scheduleMetadata = service.scheduleMetadata || {};
    const operator = scheduleMetadata.operator?.name || null;
    const coaches =
      locationMetadata.numberOfVehicles ||
      scheduleMetadata.numberOfVehicles ||
      null;

    let status = "On time";
    if (departureCancelled) {
      status = "Cancelled";
    } else if (typeof lateness === "number" && lateness > 0) {
      status = "Delayed";
    } else if (departure.realtimeForecast && departure.scheduleAdvertised) {
      const forecast = new Date(departure.realtimeForecast).getTime();
      const schedule = new Date(departure.scheduleAdvertised).getTime();
      if (
        Number.isFinite(forecast) &&
        Number.isFinite(schedule) &&
        forecast > schedule
      ) {
        status = "Delayed";
      }
    } else if (
      departure.realtimeActual ||
      departureStatus === "DEPARTING" ||
      temporal.status === "DEPARTING"
    ) {
      status = "Departed";
    }

    return {
      std: formatRttTime(
        advertised ||
        departure.realtimeForecast ||
        departure.realtimeActual ||
        departure.scheduleAdvertised ||
        departure.scheduleInternal
      ),
      destination,
      platform: plannedPlatform ? String(plannedPlatform) : "-",
      status,
      coaches: typeof coaches === "number" ? coaches : null,
      operator
    };
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }
    if (request.method !== "GET") {
      return json({ error: "Method not allowed" }, 405);
    }

    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/api") {
      return json({
        name: "Blinded By Lite Departure API",
        endpoints: ["/api/departures/{crs}", "/departures/{crs}"],
        stations: Object.fromEntries(
          Object.entries(stations).map(([crs, station]) => [crs, station.name])
        )
      });
    }

    const crs = getCrs(url.pathname);
    if (!crs) {
      return json({ error: "Station CRS code required" }, 400);
    }
    const cacheKey = new Request(`https://train-cache.local/departures/${crs}`);
    const underground = undergroundStations[crs];
    if (underground) {
      try {
        const tflResponse = await fetch(
          `https://api.tfl.gov.uk/StopPoint/${encodeURIComponent(underground.naptanId)}/Arrivals`,
          { headers: { Accept: "application/json" }, cf: { cacheTtl: 20 } } as RequestInit
        );
        if (tflResponse.ok) {
          const data = await tflResponse.json();
          const services = normaliseUnderground(data);
          if (services.length) {
            const liveResponse = {
              station: underground.name,
              crs,
              source: "london underground",
              rttStatus: "TfL live feed",
              updatedAt: new Date().toISOString(),
              services
            };
            try {
              await caches.default.put(
                cacheKey,
                new Response(JSON.stringify(liveResponse), {
                  headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=20" }
                })
              );
            } catch {
              // Cache is an optional optimization.
            }
            return json(liveResponse);
          }
        }
      } catch {
        // Generated data remains available if TfL is temporarily unavailable.
      }
    }

    try {
      const cachedResponse = await caches.default.match(cacheKey);
      if (cachedResponse) {
        const cachedBody = await cachedResponse.json();
        if (
          cachedBody &&
          typeof cachedBody === "object" &&
          (cachedBody as Record<string, unknown>).source !== "generated demo"
        ) {
          return json(cachedBody, 200, { "Cache-Control": "public, max-age=30" });
        }
      }
    } catch {
      // Cache is an optional optimization.
    }

    const rttToken = findRttToken(env);
    let rttStatus = rttToken ? "not checked" : "token not configured";
    if (rttToken) {
      try {
        let rttAccessToken = rttToken;

        const tokenResponse = await fetch("https://data.rtt.io/api/get_access_token", {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${rttAccessToken}`
          },
          cf: { cacheTtl: 30 }
        } as RequestInit);
        rttStatus = `token HTTP ${tokenResponse.status}`;
        if (tokenResponse.ok) {
          const tokenData = await tokenResponse.json() as Record<string, unknown>;
          const exchangedToken =
            tokenData.accessToken ||
            tokenData.access_token ||
            tokenData.token;
          if (typeof exchangedToken === "string" && exchangedToken.length > 0) {
            rttAccessToken = exchangedToken;
          }
        }

        const rttUrl =
          `https://data.rtt.io/rtt/location` +
          `?code=${encodeURIComponent(`gb-nr:${crs}`)}` +
          `&timeWindow=120`;
        const upstream = await fetch(rttUrl, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${rttAccessToken}`
          },
          cf: { cacheTtl: 30 }
        } as RequestInit);
        rttStatus = `${rttStatus}; location HTTP ${upstream.status}`;
        if (upstream.ok) {
          const data = await upstream.json();
          const liveStationName =
              (data as Record<string, any>)?.query?.location?.description ||
              stations[crs]?.name ||
              crs;
          const services = normaliseRtt(data, liveStationName);
          if (services.length) {
            const liveResponse = {
              station: liveStationName,
              crs,
              source: "realtime trains",
              rttStatus,
              updatedAt: new Date().toISOString(),
              services
            };
            try {
              await caches.default.put(
                cacheKey,
                new Response(JSON.stringify(liveResponse), {
                  headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=90" }
                })
              );
            } catch {
              // Cache is an optional optimization.
            }
            return json(liveResponse);
          }
          rttStatus = "location response contained no services";
        }
      } catch {
        // Generated data remains available if RTT is temporarily unavailable.
      }
    }

    if (env.TRAIN_DATA_URL) {
      try {
        const upstreamUrl = env.TRAIN_DATA_URL.includes("{crs}")
          ? env.TRAIN_DATA_URL.replace("{crs}", encodeURIComponent(crs))
          : `${env.TRAIN_DATA_URL.replace(/\/$/, "")}/${crs}`;
        const upstream = await fetch(upstreamUrl, {
          headers: {
            Accept: "application/json",
            ...(env.TRAIN_DATA_TOKEN
              ? { Authorization: `Bearer ${env.TRAIN_DATA_TOKEN}` }
              : {})
          },
          cf: { cacheTtl: 30 }
        } as RequestInit);
        if (upstream.ok) {
          const data = await upstream.json();
          const services = normaliseUpstream(data);
          if (services.length) {
            return json({
              station: stations[crs]?.name || crs,
              crs,
              source: "licensed upstream",
              updatedAt: new Date().toISOString(),
              services
            });
          }
        }
      } catch {
        // Generated data remains available if the licensed upstream is temporarily unavailable.
      }
    }

    return json({
      station: stations[crs]?.name || crs,
      crs,
      source: "generated demo",
      rttStatus,
      updatedAt: new Date().toISOString(),
      services: generatedDepartures(crs)
    });
  }
};
