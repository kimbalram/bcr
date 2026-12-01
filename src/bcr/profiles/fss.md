# Profile: Fire, gas and emergency safety (FSS)

Covers software that handles fire and gas detection inputs, alarm management,
ventilation and deflagration control, suppression interfaces and emergency shutdown.
Certified fire panels often own the core detection and release logic; BCR is then
used for the integration software around them. `SYSTEM.md` must state which is which.

## Typical functions

- Reading detectors (smoke, heat, off-gas, H₂, CO, VOC) and panel states; signal validity.
- Alarm staging (pre-alarm, alarm, fire), voting logic where specified.
- Actions: BESS shutdown requests, contactor opening, PCS stop, HVAC override,
  ventilation/exhaust activation, damper control, door/access interlocks, notifications.
- Suppression system interface (status, release signals, inhibit/maintenance modes).
- E-stop chains and emergency shutdown sequencing.
- Event recording with accurate timestamps.

## Safety-relevant behaviour to look for

Failure to act on a real alarm, unwanted action on a false alarm, inhibits left active,
ventilation that spreads rather than removes hazards, conflicting commands from TMS or
EMS, loss of panel communication treated as "all clear".

## Timing classes

Seconds or faster from confirmed detection to actions, per the safety design and the
applicable codes.

## Interfaces commonly involved

Fire/gas panels (dry contacts, Modbus, proprietary), BMS, PCS, TMS/HVAC, EMS/SCADA,
building management, E-stop circuits, sirens/beacons, remote monitoring centres.

## Verification focus

Every detector input type with valid/invalid/fault states; alarm staging and voting;
action sequences with actuator failures; inhibit/maintenance mode visibility and expiry;
priority over other subsystems; loss of communication with the panel.

## Questions to ask in discuss-phase

- Which logic lives in the certified panel and which in this software?
- What are the action priorities between FSS, TMS, BMS and EMS?
- How are inhibits authorised, displayed and ended?
- What do the applicable fire codes and the site's emergency response plan require?
