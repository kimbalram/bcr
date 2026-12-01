# Standards landscape (orientation only)

A map to help agents ask the right questions. **It is not a compliance list.** Which
standards apply depends on market, application, customer and certification body, and
editions change. Agents must:

- record the project's actual list and editions in `.bcr/STANDARDS.md`, confirmed by a human;
- check the current edition and applicability before relying on any clause;
- never reproduce standard text — summarise in their own words and cite clause numbers
  only when the user has provided the document.

## Battery and system safety

- IEC 62619 — safety of secondary lithium cells and batteries for industrial use
- IEC 62620 — performance of secondary lithium cells and batteries for industrial use
- IEC 62933 series — electrical energy storage systems (terminology, performance,
  planning, environmental, safety of grid-integrated and electrochemical systems)
- IEC 63056 — lithium batteries for electrical energy storage systems (residential/small)
- UL 1973 — batteries for stationary and motive auxiliary applications
- UL 9540 — energy storage systems and equipment; UL 9540A — test method for thermal
  runaway fire propagation
- NFPA 855 — installation of stationary energy storage systems (US); local fire codes
- IEC 62485 series — safety requirements for secondary battery installations
- UN 38.3 — transport testing of lithium batteries
- Regional examples: GB/T standards for electrochemical storage and its BMS (China),
  VDE application rules (Germany), AS/NZS 5139 (Australia/New Zealand installation)

## Functional safety and software

- IEC 61508 (especially part 3, software) — generic functional safety; SIL
- UL 991 / UL 1998 — safety-related controls with solid-state devices / software in
  programmable components (often referenced by UL 1973 / UL 9540)
- IEC 60730-1 (software classes, Annex H) — automatic controls; class B/C self-tests
- ISO 26262 — automotive functional safety (relevant when reusing automotive BMS work)
- ISO 13849 — machinery safety (sometimes for interlocks and E-stops)

## Power conversion and grid connection

- IEC 62477-1 — safety of power electronic converter systems
- IEC 62109-1/-2 — safety of power converters for PV systems (hybrid inverters)
- UL 1741 (incl. supplements for grid support) — inverters and converters (US)
- IEEE 1547 / IEEE 1547.1 — DER interconnection and conformance testing (US distribution)
- IEEE 2800 — inverter-based resources on transmission systems, with related
  conformity-assessment work
- EN 50549 / ENTSO-E RfG national implementations — Europe
- National grid codes and connection rules (examples: VDE-AR-N 4105/4110/4120/4130,
  UK G98/G99 and Grid Code, AS/NZS 4777, Indian CEA connectivity standards,
  utility interconnection handbooks, transmission operator requirements)
- EMC: IEC 61000 series (generic immunity/emission and test methods)

## Communication and cybersecurity

- IEC 61850 (incl. DER models), IEEE 1815 (DNP3), IEC 60870-5-104, Modbus, SunSpec
  information models, IEEE 2030.5, OpenADR, OPC UA
- IEC 62443 series — industrial automation security (incl. secure development
  lifecycle and component requirements)
- IEC 62351 — security for power system communication protocols
- Regulatory regimes where applicable (e.g. NERC CIP, national critical-infrastructure rules)

## Coding and process

- MISRA C:2012 / MISRA C:2023, MISRA C++:2023, CERT C/C++, BARR-C
- PLCopen coding guidelines for IEC 61131-3
- ISO/IEC/IEEE 29148 (requirements), ISO/IEC/IEEE 29119 (software testing)
- Automotive SPICE or company process models when a customer requires them
