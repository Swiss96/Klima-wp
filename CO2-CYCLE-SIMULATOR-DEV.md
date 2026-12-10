# R744 simulator – development only
The isolated public-page prototype is not indexed, linked from existing pages, merged or deployed. Production is explicitly blocked pending independent validation.

## Reproduction
Run bash scripts/install-co2-coolprop.sh to fetch the official CoolProp 8.1.0 Emscripten JavaScript/WASM and license. Serve public/ over HTTP with application/wasm MIME. No runtime remote calls. Before deployment, verify and pin SHA-256 checksums and include vendored artifacts in the asset build. The existing production deployment is unchanged.

## Model
SI internally, CO2 HEOS / Span–Wagner; four states, isenthalpic valve, fixed compressor efficiencies; zero pressure drop. Fluid enthalpy/temperature profiles computed at 3 bar absolute with CoolProp. For a prescribed pair of pressures search minimum feasible gas-cooler exit enthalpy, then test evaporator. Coarse joint grid and local refinements, with final 128 intervals, not a proof of global optimum or adaptive pinch convergence. The base compressor trace joins endpoints for illustration; its internal thermodynamic path is not determined by a single isentropic efficiency.
Power input refers to electrical compressor power (without auxiliary power). Motor and auxiliaries are not included in useful heat. No absolute scaling if power=0.
Default model gas temperature ceiling 140°C is conservative (not a conversion from line surface temperature); ratio 12 is an additional model bound. Water below freezing is rejected. Fluid temperatures are optional only with manual pressure/temperature inputs. The UI has no fake/fallback data.

## BITZER screen (mandatory)
Source: KP-130-11 DE p.8, 50 Hz / 10 K; AT-744-2 operating conditions and oil management. Two manually digitised, inward-offset subsets of the motor-1 chart (2MTE-5K, 2KTE-7K, 4MTE-10K, 4JTE-15K, 4HTE-20K, 4GTE-30K, 4FTE-30K, 6FTE-50K; 4PTE excluded due to special restriction) and 8FTE-140K chart. The shaded region of the first chart is excluded, no extrapolation. For subcritical operation minimum discharge is max(50°C, condensing temperature + 40 K). Model discharge ceiling 140°C. Superheat fixed at 10 K because maps for other superheat/frequency combinations are unavailable. BSG68K oil recommendation flagged above 40 bar suction or 120 bar high side. Oil temperature >=30°C, electrical current, motor and capacity maps, installation/operating requirements cannot be verified by this model; no claim of buildability or manufacturer approval. Independently check digitisation and model maps in BITZER SOFTWARE before publication.

## Geometric compressor preselection
Catalogue page 11 provides swept volumes at 50 Hz and reference cooling/electrical values at -10 and +5°C evaporation, 90 bar(a), 35°C gas cooler outlet and 10 K superheat. Only exact matches expose these values; missing values stay null. 8FTE-140K catalogue data marked provisional. Count = ceil(required swept volume / catalogue swept volume). No claim of load matching, current, verified part-load, manufacturer power or optimum compressor selection. Full polynomial CSV data from BITZER SOFTWARE, metadata, permitted use and model-by-model checks required before using manufacturer COP in the solver. Source: https://www.bitzer.de/de/de/presse/new-bitzer-software-even-clearer-and-more-comprehensive.jsp

## Release blockers
- Run CI; verify actual CoolProp WASM loads and compare state values with independent reference data (native CoolProp cross-runtime is not independent EOS).
- Validate all ten presets, including infeasible cases, liquid fluid bounds, adaptive pinch near pseudocritical and saturation phase transitions, multi-start search and convergence against dense independent search.
- Check performance on iPad and mobile; improve caching, stale-job cancellation, refine on demand and prove numerical tolerances. Current search is a first implementation, not guaranteed realtime.
- Complete manual pressure comparison, pressure/COP curve, plot labels/line toggles/PNG/pan, energy usage splits and correctly account for auxiliaries, comparable reference energy basis, economics, consent-based form handoff, SEO navigation and sitemap after approval.
- Extend tests for boundary input, power scaling, efficiency, invalid inputs, accessibility, mobile and existing site regression. No pressure-loss model, manufacturer performance maps or ideal comparison toggle yet (eta=100% available).
- Review and publish only after explicit acceptance of the validation report. No change to main or the deployed Worker.
