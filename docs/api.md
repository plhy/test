# API Reference

Backend běží na `http://localhost:3000`.

---

## GET /api/status

Vrátí aktuální stav simulace (teplota nádrže + nastavení).

**Response:**
```json
{
  "tankTemp": 40,
  "settings": {
    "tankVolume": 500,
    "boilerPower": 20,
    "outdoorTemp": -5,
    "rooms": [
      {
        "id": 1,
        "name": "Obývací pokoj",
        "area": 25,
        "radiatorPower": 1500,
        "targetTemp": 21,
        "currentTemp": 15
      },
      {
        "id": 2,
        "name": "Ložnice",
        "area": 15,
        "radiatorPower": 1000,
        "targetTemp": 20,
        "currentTemp": 14
      }
    ]
  }
}
```

---

## GET /api/settings

Vrátí pouze sekci `settings` (bez `tankTemp`).

**Response:** stejná struktura jako `settings` z `/api/status`.

---

## POST /api/settings

Uloží nové nastavení. Všechna pole jsou volitelná — pošle se jen to, co se mění.

**Request body:**
```json
{
  "tankVolume": 500,
  "boilerPower": 20,
  "outdoorTemp": -5,
  "tankTemp": 40,
  "rooms": [
    {
      "id": 1,
      "name": "Obývací pokoj",
      "area": 25,
      "radiatorPower": 1500,
      "targetTemp": 21,
      "currentTemp": 15
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "settings": { ... }
}
```

---

## GET /api/predict

Spočítá predikci na základě aktuálního stavu.

**Response:**
```json
{
  "currentTankTemp": 40,
  "currentEnergyKwh": 5.8,
  "timeToFullTankMinutes": 70,
  "rooms": [
    {
      "id": 1,
      "name": "Obývací pokoj",
      "timeToHeatMinutes": 43,
      "energyNeededKwh": 0.38
    },
    {
      "id": 2,
      "name": "Ložnice",
      "timeToHeatMinutes": 41,
      "energyNeededKwh": 0.23
    }
  ],
  "totalRoomEnergyKwh": 0.61,
  "energyAfterHeatingKwh": 5.2,
  "tankSufficient": true
}
```

---

## POST /api/predict

Stejné jako GET — vrátí predikci bez nutnosti posílat tělo.

---

## GET /api/history

Vrátí historii teplot jako pole záznamů pro grafy.

**Response:**
```json
[
  {
    "timestamp": "2026-03-03T10:00:00.000Z",
    "tankTemp": 45,
    "room1Temp": 18,
    "room2Temp": 16
  }
]
```

---

## POST /api/history

Přidá nový záznam do historie a aktualizuje aktuální teploty.

**Request body:**
```json
{
  "tankTemp": 45,
  "room1Temp": 18,
  "room2Temp": 16
}
```

**Response:**
```json
{
  "success": true,
  "record": {
    "timestamp": "2026-03-03T10:00:00.000Z",
    "tankTemp": 45,
    "room1Temp": 18,
    "room2Temp": 16
  }
}
```

---

## POST /api/import

Nahraje CSV nebo JSON soubor a importuje data do historie.

**Request:** `multipart/form-data`, pole `file`.

**CSV formát** (hlavička povinná):
```
timestamp,tankTemp,room1Temp,room2Temp,outdoorTemp
2026-03-03T08:00:00Z,42,17,15,-3
2026-03-03T09:00:00Z,45,18,16,-3
```

**JSON formát** (pole objektů):
```json
[
  { "timestamp": "2026-03-03T08:00:00Z", "tankTemp": 42, "room1Temp": 17, "room2Temp": 15, "outdoorTemp": -3 },
  { "timestamp": "2026-03-03T09:00:00Z", "tankTemp": 45, "room1Temp": 18, "room2Temp": 16, "outdoorTemp": -3 }
]
```

Podporovány jsou i klíče ve formátu `snake_case` (`tank_temp`, `room1_temp`, `room2_temp`).

**Response:**
```json
{
  "success": true,
  "recordsImported": 2,
  "currentState": {
    "tankTemp": 45,
    "rooms": [
      { "id": 1, "name": "Obývací pokoj", "currentTemp": 18 },
      { "id": 2, "name": "Ložnice", "currentTemp": 16 }
    ]
  }
}
```

---

---

## GET /api/ha/config

Vrátí konfiguraci HA integrace. Token není součástí odpovědi — místo toho je přítomen příznak `hasToken`.

**Response:**
```json
{
  "enabled": false,
  "url": "http://homeassistant.local:8123",
  "hasToken": true,
  "pollInterval": 300,
  "entityMap": {
    "boilerStatus":    "binary_sensor.kotel_stav",
    "boilerPower":     "sensor.kotel_vykon",
    "boilerRuntime":   "sensor.kotel_cas_behu",
    "boilerFan":       "binary_sensor.kotel_ventilator",
    "boilerPump":      "binary_sensor.kotel_cerpadlo",
    "flueGasTemp":     "sensor.kotel_teplota_spalin",
    "tankTempTop":     "sensor.nadrz_horni",
    "tankTempBottom":  "sensor.nadrz_dolni",
    "mixPump":         "binary_sensor.mix_cerpadlo",
    "mixTargetTemp":   "sensor.mix_cilova_teplota",
    "mixCurrentTemp":  "sensor.mix_smesovacc",
    "room1Temp":       "sensor.obyvak_teplota",
    "room2Temp":       "sensor.pokojik_teplota",
    "outdoorTemp":     "sensor.venkovni_teplota"
  }
}
```

---

## POST /api/ha/config

Uloží konfiguraci HA integrace. Všechna pole jsou volitelná. Token se uloží pouze pokud je neprázdný.

**Request body:**
```json
{
  "enabled": true,
  "url": "http://homeassistant.local:8123",
  "token": "eyJ...",
  "pollInterval": 300,
  "entityMap": {
    "tankTempTop": "sensor.nadrz_horni"
  }
}
```

**Response:**
```json
{ "success": true }
```

---

## POST /api/ha/sync

Okamžitá synchronizace dat z HA (mimo pravidelný polling).

**Response (úspěch):**
```json
{
  "success": true,
  "haData": {
    "lastSync": "2026-03-28T10:00:00.000Z",
    "error": null,
    "boilerStatus": "on",
    "boilerPower": "72",
    "boilerRuntime": "155",
    "boilerFan": "on",
    "boilerPump": "on",
    "flueGasTemp": "185",
    "tankTempTop": "68.5",
    "tankTempBottom": "45.2",
    "mixPump": "on",
    "mixTargetTemp": "55",
    "mixCurrentTemp": "52.3",
    "room1Temp": "21.0",
    "room2Temp": "19.5",
    "outdoorTemp": "-3.2"
  }
}
```

**Response (chyba HA):**
```json
{
  "success": false,
  "haData": { "lastSync": null, "error": "fetch failed: ECONNREFUSED" },
  "error": "fetch failed: ECONNREFUSED"
}
```

**HTTP 400** — pokud `haConfig.enabled = false`.

---

## GET /api/ha/data

Vrátí poslední synchronizovaná data z HA (bez volání HA).

**Response:** stejná struktura jako `haData` z `/api/ha/sync`.

---

## Chybové odpovědi

| HTTP | Případ |
|------|--------|
| `400` | Chybí soubor, nepodporovaný formát, HA není povoleno |
| `500` | Chyba při parsování souboru |
