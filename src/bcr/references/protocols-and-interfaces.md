# Protocols and interfaces

Interfaces between BESS controllers and vendors are where most integration defects
appear. BCR treats `.bcr/icd/` as the source of truth: code follows the ICD, not the
other way round.

## 1. What every interface definition must state

For each signal/register/object/data point:

| Field | Notes |
|---|---|
| Name | Project naming; stable once released |
| Direction / owner | Producer and consumer(s) |
| Data type, size, signedness | Including bit position for packed frames |
| Byte and word order | Endianness; register word order for 32-bit values |
| Scaling and offset | Physical = raw × scale + offset |
| Unit | Physical unit after scaling |
| Range and resolution | Valid range; out-of-range handling |
| Special values | Invalid / not available / error codes (e.g. 0xFFFF) |
| Update rate | Cyclic period, on-change, on-request |
| Timeout | When the consumer treats it as lost, and the fallback behaviour |
| Integrity | CRC, alive/sequence counter, checksum, authentication |
| Sign convention | Especially current and power |
| Version | Interface version and compatibility rule |

Plus, for the interface as a whole: physical layer, addressing, start-up and
synchronisation behaviour, error handling, diagnostic counters and the test that proves
both sides agree.

## 2. Common protocols (examples)

| Protocol | Where it shows up | Watch for |
|---|---|---|
| CAN 2.0 / CAN FD (often with DBC files) | BMS internal, BMS↔PCS, sensors | Bus load, ID priority, DLC, multiplexed signals, alive counters, bit timing, termination, busy-bus behaviour |
| SAE J1939 / CANopen (incl. battery/charger device profiles) | BMS, chargers, PCS | PGN/object mapping, address claim, NMT states, heartbeat timeouts |
| SPI / isoSPI / UART daisy-chains | BMS measurement front-ends | Packet error checks, chain breaks, wake-up timing, conversion timing, direction reversal |
| Modbus RTU / TCP (incl. SunSpec models) | PCS, EMS, meters, HVAC, FSS panels, third-party devices | 0- vs 1-based addressing, word order, scaling registers, function codes, non-atomic multi-register reads, polling rate, exception codes |
| IEC 61850 (MMS, GOOSE, Sampled Values) | PPC, substation, protection, EMS | Data model mapping, GOOSE timing and retransmission, quality flags, test/simulation bits, time sync |
| DNP3 / IEC 60870-5-104 | SCADA, utility interfaces | Point lists, deadbands, event classes, unsolicited reporting, time stamps, authentication |
| OPC UA | Plant controllers, historians | Information model, security mode, subscriptions, sampling vs publishing intervals |
| MQTT (incl. Sparkplug) / HTTPS APIs | Cloud, fleet monitoring | QoS, retained messages, offline buffering, certificates |
| IEEE 2030.5 / OpenADR | DER aggregation, utility programs | Program/event mapping, time windows, certificate management |
| Ethernet time sync (PTP/IEEE 1588, NTP), IRIG-B | PPC, SOE logging | Accuracy needed for sequence-of-events, holdover behaviour |
| Hardwired I/O | E-stop, interlocks, trip signals, contactor feedback | Fail-safe wiring (de-energise to trip), debounce, read-back |

## 3. ICD workflow in BCR

1. `/bcr-icd` creates or updates `.bcr/icd/<interface>.md` from the template, from
   vendor documents, DBC files, register maps or existing code.
2. Interface requirements get `IF-*` IDs and trace to code and tests like any other
   requirement.
3. A change to a released interface goes through `/bcr-change-impact` before code changes.
4. Where possible, code is generated from machine-readable sources (DBC, CSV register
   map, SCL file) and the generator is part of the build; hand-written tables must be
   checked against the ICD by a test.
