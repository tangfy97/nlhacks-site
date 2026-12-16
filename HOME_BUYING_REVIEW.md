# Buying a home review · 16 December 2026

Scope covers the two supplied audits and the content and features shipped in the local build. The agents reviewed the earlier prototype. Neither reviewed these new articles. This is a targeted editorial and engineering check. No full legal sign-off or independent replay of the auditors’ suites is implied.

## Trust and reproduction

- Agent 1 supplied a report with static site analysis. The promised corrected archive, tests and evidence ledger were absent.
- All 18 original files embedded in Agent 2’s archive matched the original research package byte for byte. Its 97 evidence entries include 30 marked verified and 27 corrected. The source register records 41 search excerpts, five fetched sources and one with no access. Treat each record as a lead. Neither archive drives the app.
- Comparing the two scenario rule arrays with the rule registry reproduced 18 invalid references across 13 original scenarios and zero in those arrays in the corrected copy. SCN-02 now has a valid age enum and separate dates. These are structural checks only.
- Agent 2 cleared the misleading rules for CHK-06-3, CHK-07-4 and CHK-08-2. CHK-01-4 still maps general source-of-funds evidence to gift tax. The app links to savings and debts instead and never evaluates those rule IDs.

## Decisions for the site

| Area | Audit comparison and verification | Decision |
|---|---|---|
| Starter relief | SITE-01 and F-01/02 flag incorrect targeting. [Belastingdienst](https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/woning/overdrachtsbelasting/startersvrijstelling/) separates prior use from prior ownership. [Staatscourant](https://zoek.officielebekendmakingen.nl/stcrt-2025-40375.html) confirms the 2027 limit. | ART-004 explains deed date, whole value and individual shares. Only explicit main-home use and age 18–34 trigger the prompt. No personal verdict. |
| Non-owner occupation | FIND-004 treats 7% as settled. F-12 awaits publication. The [government page](https://www.rijksoverheid.nl/themas/belastingen-uitkeringen-en-toeslagen/belastingplan/plan-kabinet-voor-verlagen-overdrachtsbelasting-voor-woning-die-koper-niet-zelf-bewoont) confirms parliamentary approval. | ART-012 and ART-014 specify 2026. Recheck the published law before calculating 2027 tax. |
| NHG | F-09 and FIND-006 agree on the limits. B-5 flags price versus valuation. The [NHG FAQ](https://www.nhg.nl/service-en-contact/meest-gestelde-vragen/) specifies the lower figure for the ordinary case and uses the binding offer date. [NHG’s announcement](https://www.nhg.nl/nhg-actueel/nhg-grens-in-2027-naar-500000-euro/) confirms the 2027 fee marked secondary by Agent 2. | ART-011 explains the comparison and annual limits. No guarantee of acceptance. |
| Interest relief | FIND-008 and B-4 disagree on certainty. [Belastingdienst](https://www.belastingdienst.nl/wps/wcm/connect/nl/koopwoning/content/tariefsaanpassing-eigen-woning) explicitly gives 38.02% for the top bracket in 2027. | ART-013 attributes the rate. Gross payments never use it. |
| Expat scheme | FIND-007 and F-04 agree on transition rules. [Government table](https://www.rijksoverheid.nl/themas/werk/inkomstenbelasting/belastingvoordeel-buitenlandse-werknemers) distinguishes start years. | ART-010 covers the change. No automatic income adjustment. |
| Onboarding | SITE-02 requests residence status. F-10 questions the choice of five inputs. | Keep stage, use, co-buying, ownership and age. Add an optional international topic without collecting citizenship, permit numbers, dates of birth or income. Answers are in memory. |
| Interaction | SITE-03/05 identify reset, navigation and focus issues. F-27 notes collapsed groups. | Clear immediately, preserve the checklist route, announce progress, keep all groups reachable. The article sidebar pairs terms with English. |
| Calculators | Both flag missing affordability inputs. F-21 corrects example arithmetic. | Only gross fixed-rate annuity and linear comparisons run. The €400,000 example at 3.8% over 30 years gives €1,863.83 monthly and €42,345.25 more total interest for the annuity. |

## Deferred

Recheck tax-year changes before January publication. Outstanding areas include high-value home tax tables, Hillen factors, Box 3 changes, mortgage underwriting tables, student debts, foreign donors, local ordinances, individual leasehold valuations and lender exceptions. Do not convert an educational guide into a personal decision by using the onboarding answers. Each calculator needs explicit inputs, validity dates and independent boundary tests.

Run `node --test tests/*.mjs` from the site root. The tests cover routing data, all 80 use/age/history combinations including skips, source presence, related links, arithmetic and invalid inputs. Link checks inspect URL format only. Article source links live in `assets/js/buying-articles.js`.
