// Fyzikální konstanty
const WATER_SPECIFIC_HEAT = 4186; // J / (kg * °C)
const WATER_DENSITY = 1;          // kg / litr

/**
 * Vypočítá energii uloženou v nádrži nad referenční teplotou
 * @param {number} volumeLiters - objem nádrže v litrech
 * @param {number} currentTemp - aktuální teplota vody °C
 * @param {number} refTemp - referenční (minimální použitelná) teplota °C
 * @returns {number} energie v kWh
 */
function calculateHeatEnergy(volumeLiters, currentTemp, refTemp) {
  const massKg = volumeLiters * WATER_DENSITY;
  const deltaT = currentTemp - refTemp;
  const joules = massKg * WATER_SPECIFIC_HEAT * deltaT;
  return joules / 3_600_000; // převod J → kWh
}

/**
 * Vypočítá čas potřebný k ohřevu nádrže
 * @param {number} volumeLiters - objem nádrže v litrech
 * @param {number} fromTemp - počáteční teplota °C
 * @param {number} toTemp - cílová teplota °C
 * @param {number} boilerPowerKw - výkon kotle v kW
 * @returns {number} čas v minutách
 */
function calculateTimeToHeat(volumeLiters, fromTemp, toTemp, boilerPowerKw) {
  const massKg = volumeLiters * WATER_DENSITY;
  const deltaT = toTemp - fromTemp;
  const joules = massKg * WATER_SPECIFIC_HEAT * deltaT;
  const seconds = joules / (boilerPowerKw * 1000);
  return seconds / 60; // převod sekund → minuty
}

/**
 * Vypočítá tepelné ztráty místnosti
 * @param {number} areaM2 - plocha místnosti v m²
 * @param {number} indoorTemp - aktuální vnitřní teplota °C
 * @param {number} outdoorTemp - venkovní teplota °C
 * @returns {number} tepelné ztráty ve W
 */
function calculateHeatLoss(areaM2, indoorTemp, outdoorTemp) {
  // Zjednodušený model: U-faktor 0.5 W/m²°C pro průměrný dům
  const U_FACTOR = 0.5;
  const ceilingHeight = 2.5;
  const perimeter = 4 * Math.sqrt(areaM2);
  const wallArea = perimeter * ceilingHeight + areaM2; // stěny + strop
  const deltaT = indoorTemp - outdoorTemp;
  return U_FACTOR * wallArea * deltaT; // W
}

/**
 * Vypočítá čas potřebný k vytopení místnosti
 * @param {number} areaM2 - plocha místnosti v m²
 * @param {number} currentTemp - aktuální teplota místnosti °C
 * @param {number} targetTemp - cílová teplota °C
 * @param {number} radiatorPowerW - výkon radiátoru ve W
 * @param {number} outdoorTemp - venkovní teplota °C
 * @returns {number} čas v minutách (nebo Infinity pokud radiátor nestačí)
 */
function calculateRoomHeatTime(areaM2, currentTemp, targetTemp, radiatorPowerW, outdoorTemp) {
  const heatLoss = calculateHeatLoss(areaM2, targetTemp, outdoorTemp);
  const effectivePower = radiatorPowerW - heatLoss; // W

  if (effectivePower <= 0) return Infinity; // radiátor nestačí pokrýt ztráty

  // Tepelná kapacita místnosti: vzduch + nábytek (zjednodušeně)
  const AIR_HEAT_CAPACITY = 1005; // J / (kg * °C)
  const AIR_DENSITY = 1.2;        // kg / m³
  const FURNITURE_FACTOR = 3;     // nábytek má ~3x vyšší tepelnou kapacitu než vzduch
  const volume = areaM2 * 2.5;   // m³
  const massAir = volume * AIR_DENSITY;
  const totalHeatCapacity = massAir * AIR_HEAT_CAPACITY * FURNITURE_FACTOR;

  const deltaT = targetTemp - currentTemp;
  const joulesNeeded = totalHeatCapacity * deltaT;
  const seconds = joulesNeeded / effectivePower;
  return seconds / 60; // minuty
}

/**
 * Hlavní predikční funkce
 * @param {object} state - aktuální stav (tankTemp, settings)
 * @returns {object} predikce
 */
function predict(state) {
  const { tankTemp, settings } = state;
  const { tankVolume, boilerPower, outdoorTemp, rooms } = settings;

  const targetTankTemp = 80; // °C
  const minUsableTemp = 30;  // °C

  const timeToFullTank = calculateTimeToHeat(tankVolume, tankTemp, targetTankTemp, boilerPower);
  const currentEnergy = calculateHeatEnergy(tankVolume, tankTemp, minUsableTemp);

  const roomPredictions = rooms.map(room => {
    const timeToHeat = calculateRoomHeatTime(
      room.area,
      room.currentTemp,
      room.targetTemp,
      room.radiatorPower,
      outdoorTemp
    );

    const AIR_HEAT_CAPACITY = 1005;
    const AIR_DENSITY = 1.2;
    const FURNITURE_FACTOR = 3;
    const volume = room.area * 2.5;
    const massAir = volume * AIR_DENSITY;
    const energyNeeded = (massAir * AIR_HEAT_CAPACITY * FURNITURE_FACTOR * (room.targetTemp - room.currentTemp)) / 3_600_000;

    return {
      id: room.id,
      name: room.name,
      timeToHeatMinutes: Math.round(timeToHeat),
      energyNeededKwh: Math.round(energyNeeded * 100) / 100
    };
  });

  const totalRoomEnergy = roomPredictions.reduce((sum, r) => sum + r.energyNeededKwh, 0);
  const energyAfterHeating = currentEnergy - totalRoomEnergy;

  return {
    currentTankTemp: tankTemp,
    currentEnergyKwh: Math.round(currentEnergy * 10) / 10,
    timeToFullTankMinutes: Math.round(timeToFullTank),
    rooms: roomPredictions,
    totalRoomEnergyKwh: Math.round(totalRoomEnergy * 100) / 100,
    energyAfterHeatingKwh: Math.round(energyAfterHeating * 100) / 100,
    tankSufficient: energyAfterHeating > 0
  };
}

module.exports = {
  calculateHeatEnergy,
  calculateTimeToHeat,
  calculateHeatLoss,
  calculateRoomHeatTime,
  predict
};
