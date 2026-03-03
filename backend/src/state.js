// state.js — centrální úložiště dat simulace
// Vše je v paměti (RAM). Po restartu serveru se resetuje.

const state = {
  settings: {
    tankVolume: 500,        // objem nádrže v litrech
    boilerPower: 20,        // výkon kotle v kW
    outdoorTemp: -5,        // venkovní teplota °C
    rooms: [
      {
        id: 1,
        name: "Obývací pokoj",
        area: 25,           // m²
        radiatorPower: 1500, // W
        targetTemp: 21,     // cílová teplota °C
        currentTemp: 15     // aktuální teplota °C
      },
      {
        id: 2,
        name: "Ložnice",
        area: 15,
        radiatorPower: 1000,
        targetTemp: 20,
        currentTemp: 14
      }
    ]
  },
  tankTemp: 40,             // aktuální teplota nádrže °C
  history: []               // pole { timestamp, tankTemp, room1Temp, room2Temp }
};

module.exports = state;
