const engine = require('../src/simulation/engine');

describe('Simulační engine', () => {
  test('calculateHeatEnergy - správný výpočet energie v nádrži', () => {
    // 500 litrů vody, 60°C → 20°C = 40°C rozdíl
    // Q = 500kg * 4186 J/kg°C * 40°C = 83 720 000 J = 83 720 kJ ≈ 23.26 kWh
    const result = engine.calculateHeatEnergy(500, 60, 20);
    expect(result).toBeCloseTo(23.26, 1);
  });

  test('calculateTimeToHeat - čas ohřevu nádrže', () => {
    // 500L vody, z 40°C na 60°C, kotel 20kW
    // Q = 500 * 4186 * 20 = 41 860 000 J
    // t = Q / P = 41 860 000 / 20 000 = 2093 sekund ≈ 34.9 minut
    const result = engine.calculateTimeToHeat(500, 40, 60, 20);
    expect(result).toBeCloseTo(34.9, 0);
  });

  test('calculateRoomHeatTime - čas vytopení místnosti', () => {
    // Místnost 15°C → 21°C, radiátor 1500W, ztráty 200W
    const result = engine.calculateRoomHeatTime(25, 15, 21, 1500, -5);
    expect(result).toBeGreaterThan(0);
  });
});
