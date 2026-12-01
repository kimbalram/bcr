# Interface: <id> — <From> ↔ <To>

| Item | Value |
|---|---|
| Version | |
| Status | draft / agreed / released |
| Owner | |
| Counterparty | |
| Physical layer | <CAN FD 500k/2M, RS-485, Ethernet, SPI chain, hardwired> |
| Protocol | <CAN/DBC, J1939, CANopen, Modbus RTU/TCP, SunSpec, IEC 61850, DNP3, IEC 104, OPC UA, MQTT, proprietary> |
| Addressing | <node IDs, unit IDs, IP/ports, CAN IDs> |
| Source documents | <DBC file path, register map, vendor manual + version> |
| Byte / word order | |
| Integrity mechanisms | <CRC, alive counter, sequence, authentication> |
| Start-up behaviour | |
| Timeout / loss behaviour | |
| Versioning rule | |

## Interface requirements

### IF-<ID>-001 — <title>
- Statement: <e.g. consumer shall treat signal X as invalid if not received within T>
- Derived from: <REQ/SR>
- Verification: T @ <gate>
- Status: proposed

## Signals / data points

| Name | Dir | Message / register / object | Type | Bits / size | Scale | Offset | Unit | Range | Invalid value | Period | Timeout | Fallback | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|

## Commands

| Command | Dir | Encoding | Preconditions | Acknowledgement | Rejection reasons | Timeout |
|---|---|---|---|---|---|---|

## Sequences

<Start-up, synchronisation, mode changes, fault handling — as tables or Mermaid
sequence diagrams.>

## Change log

| Version | Date | Change | CR |
|---|---|---|---|
