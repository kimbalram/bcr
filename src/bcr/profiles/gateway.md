# Profile: Gateways, SCADA/RTU and telemetry

Covers protocol gateways, data concentrators, SCADA/RTU interfaces, historians and
cloud/telemetry agents in a BESS.

## Typical functions

- Protocol conversion and data mapping (e.g. CAN ↔ Modbus, Modbus ↔ IEC 61850/DNP3).
- Point lists and data models; scaling and unit conversion; quality flags.
- Command routing with authority checks and acknowledgements.
- Buffering and store-and-forward during network outages.
- Time synchronisation and timestamping.
- Security: authentication, encryption, certificate management, firewall rules,
  audit logs, secure updates.
- Health monitoring of the gateway itself and of connected devices.

## Safety-relevant behaviour to look for

Stale data forwarded as fresh, quality flags dropped, commands forwarded without
authority or range checks, mapping errors (wrong point, wrong scale, wrong sign),
buffer replay of old commands after reconnection, insecure remote access.

## Timing classes

Depends on the data path: control commands and limits (hundreds of ms to seconds),
monitoring (seconds), bulk telemetry (minutes).

## Interfaces commonly involved

Everything: BMS, PCS, EMS, PPC, meters, HVAC, FSS on the device side; SCADA, utility,
aggregator, cloud and remote service on the external side.

## Verification focus

Mapping tests generated from the ICD/point list (every point, scale, sign, quality);
end-to-end latency; outage and reconnection behaviour; command authority and rejection
paths; security testing; behaviour under load and with malformed traffic.

## Questions to ask in discuss-phase

- Which party owns each point list, and in what format can it be read?
- Which commands may pass through, and with what checks?
- What happens to commands and data during an outage and on reconnection?
- What security standard or customer requirement applies?
