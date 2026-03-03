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
  "currentEnergyKwh": 11.6,
  "timeToFullTankMinutes": 349,
  "rooms": [
    {
      "id": 1,
      "name": "Obývací pokoj",
      "timeToHeatMinutes": 42,
      "energyNeededKwh": 0.14
    },
    {
      "id": 2,
      "name": "Ložnice",
      "timeToHeatMinutes": 28,
      "energyNeededKwh": 0.07
    }
  ],
  "totalRoomEnergyKwh": 0.21,
  "energyAfterHeatingKwh": 11.39,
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

## Chybové odpovědi

| HTTP | Případ |
|------|--------|
| `400` | Chybí soubor, nepodporovaný formát |
| `500` | Chyba při parsování souboru |
