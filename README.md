# Fire in Focus

Satellite heat detections from around the world on a 3D globe, updated through the day. *Fogo em Foco* in Portuguese.

**Live:** [fireinfocus.ferds.dev](https://fireinfocus.ferds.dev) (English) and [fogoemfoco.ferds.dev](https://fogoemfoco.ferds.dev) (Portuguese)

![The globe with the detections of 25 December 2026](images/detections.jpg)

## What you see

Each dot is a heat detection recorded by a satellite on the chosen day. Color and size show its radiative power (FRP, in megawatts). Click a dot for its details.

The icons open one panel each:

- **Detections:** the day's total and a slider for the previous 29 days.
- **Satellites:** where NOAA-20 and NOAA-21 passed, calculated from [CelesTrak](https://celestrak.org/) orbits.
- **Wind:** wind at 10 m from NOAA's [GFS model](https://registry.opendata.aws/noaa-gfs-bdp-pds/), as moving lines: the forecast for the current hour, or the estimate for 12:00 UTC of a past day. The look follows [earth.nullschool.net](https://earth.nullschool.net), with values from its [open-source code](https://github.com/cambecc/earth) (MIT).
- **Forecast (experimental):** the chance of new detections in each of the next three days.
- **Facts and countries:** calculated from the detections of the day on screen.

Days follow UTC, and each one has its own address, such as `fireinfocus.ferds.dev/en/20122026` (DDMMYYYY).

![The wind layer: moving lines over a light color where the wind is stronger](images/wind.jpg)

## Reading the data

- A heat detection is **not a confirmed fire**, and its coordinates are an estimate based on the satellite pixel.
- FRP does not measure severity, risk or fire size.
- The day starts at 00:00 UTC (21:00 in GMT-3), so the globe is nearly empty in the first hours.
- Today's data is refreshed every 10 minutes.
- The wind comes from a model with one point per degree (about 110 km). It is not a measurement at each detection.
- The borders used to count countries are simplified, so a detection near a border can be counted in the neighboring country.

## Sources

| Data | Source |
|---|---|
| Detections | [NASA FIRMS](https://firms.modaps.eosdis.nasa.gov/), VIIRS 375 m on NOAA-20 and NOAA-21 |
| Orbits | [CelesTrak](https://celestrak.org/) |
| Wind and weather | [NOAA GFS](https://registry.opendata.aws/noaa-gfs-bdp-pds/) |
| Map, borders and names | [Mapbox](https://www.mapbox.com/), with OpenStreetMap data |
| Earth images | NASA [Blue Marble](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry) (2004) and, up close, Landsat (2000) from [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/). They are not live. |
| Country counts | [Natural Earth](https://www.naturalearthdata.com/) borders, 1:50m. How disputed areas are drawn is theirs, not a position of this project. |

## How it works

```mermaid
flowchart LR
    subgraph Sources
        A[NASA FIRMS<br>detections]
        F[CelesTrak<br>orbits]
        G[NOAA GFS<br>wind and weather]
    end
    subgraph Vercel
        J[Two daily jobs]
        B[FastAPI backend]
    end
    M[Offline study in ml/<br>trains the models] -- frozen models --> J
    A & G --> J
    J -- past days and forecasts --> H[(Postgres)]
    A & F & G --> B
    H --> B
    B --> D[3D globe<br>in the browser]
    E[Mapbox and<br>NASA imagery] --> D
```

| Layer | What it does | Built with |
|---|---|---|
| Frontend | Globe, layers and panels | React, TypeScript, Mapbox GL JS |
| Backend | Fetches and validates the data, counts countries, serves it compressed | FastAPI (Python) |
| Storage | The last 35 days of detections, daily totals, the forecast and its inputs | Postgres (Supabase) |
| Hosting | Site, API and two daily jobs at the same address | Vercel; a Docker image also works |

## Forecast

![The experimental forecast for 28 December 2026](images/forecast.jpg)

The model estimates where the satellites will record detections in the next three days. It does not predict fire or fire risk. Lighter hexagons mean a higher chance.

There is one LightGBM model per day, trained on two years of detections and NOAA weather forecasts. A daily job stores the result, and a stored forecast never changes.

On four past months, the models scored on average about 14% higher (PR-AUC) than the best simple rule, such as "where it was active in the last 30 days". Those months were also used to choose the model, so the real gain may be smaller. The final test uses the days from 21 December 2026 to 14 February 2027. A day that fails it leaves the site.

The study is in [`ml/`](ml/README.md): [the inputs](ml/INPUTS.md) and [the next days](ml/AHEAD.md).
