# Profile: Thermal management (TMS)

Covers control of HVAC units, liquid cooling loops, chillers, heaters, fans and pumps
for storage enclosures and power electronics.

## Typical functions

- Temperature control of storage elements and enclosures (cooling and heating), often
  with requests from the BMS (target temperatures, maximum gradient).
- Liquid loop control: pump speed, valves, flow and pressure monitoring, coolant
  temperature, leak detection, coolant level.
- Air systems: fans, dampers, HVAC setpoints, humidity/condensation management.
- Pre-conditioning before charging/discharging in cold or hot conditions.
- Energy-efficient operation (auxiliary consumption) without breaking thermal limits.
- Faults and degraded modes: failed fan/pump/compressor, sensor faults, loss of BMS request.

## Safety-relevant behaviour to look for

Loss of cooling during high power, condensation on electrical parts, coolant leaks onto
electrical equipment, heaters running unchecked, ventilation behaviour that conflicts
with fire/gas safety actions, unsafe restart.

## Timing classes

Seconds to minutes for control; faster for leak and flow-loss detection depending on the
design.

## Interfaces commonly involved

BMS (temperatures, requests, alarms), HVAC/chiller controllers (Modbus RTU/TCP, BACnet),
FSS (ventilation/shutdown commands), EMS (aux power budget), local sensors and actuators.

## Verification focus

Control performance across ambient ranges, failure of each actuator and sensor, priority
of FSS commands over normal thermal control, behaviour on BMS communication loss,
condensation prevention logic, start-up in extreme temperatures.

## Questions to ask in discuss-phase

- Who decides thermal targets: BMS, TMS or EMS?
- What wins when thermal control and fire/gas control disagree?
- What is the degraded-mode strategy when one cooling unit fails?
- Which units are third-party with their own controllers, and what does the interface expose?
