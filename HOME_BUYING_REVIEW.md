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
| Onboarding | SITE-02 requests residence status. F-10 questions the choice of five inputs. | Keep stage, use, co-buying, ownership and age. Situations from abroad are optional and never ask for citizenship, permit numbers, dates of birth or income. |
| Interaction | SITE-03/05 identify reset, navigation and focus issues. F-27 notes collapsed groups. | Clear immediately, preserve the checklist route, announce progress, keep all groups reachable. The article sidebar pairs terms with English. |
| Calculators | Both flag missing affordability inputs. F-21 corrects example arithmetic. | Only gross fixed-rate annuity and linear comparisons run. The €400,000 example at 3.8% over 30 years gives €1,863.83 monthly and €42,345.25 more total interest for the annuity. |

## Update · 17 December 2026

The guide, index, checklist, terms and tools tabs are now a self-check, a result, seven step pages and a guide list. Each task appears in one step, with its official links and its guide. Answers are saved in the browser's local storage instead of memory. They are never sent anywhere, and “Clear answers” removes them.

The result counts unfinished key tasks for the buyer's current stage. `keyTasks` in `assets/js/buying-steps.js` defines them. It is a to-do count and makes no statement about eligibility, affordability or readiness to buy.

There are now 33 tasks. Maintenance plans and apartment rules (CHK-03-2, CHK-03-3) are part of CHK-03-1. Tax correspondence and gift records (CHK-08-3, CHK-08-5) are covered by CHK-08-4 and CHK-01-4. CHK-06-2 takes its wording from ART-010. No new legal or tax claims were added.

### One list with dates

The check, the result and the seven steps are now one page: a sentence people complete beside the list it changes. This replaces the counts and screens described above. `keyTasks` is gone. The list still says what to arrange and makes no statement about eligibility, affordability or readiness to buy.

There are 36 tasks in four stages. New are income or savings abroad (CHK-06-5), the exemption declaration (CHK-07-5) and defects after the handover of a new build (CHK-08-7). Task IDs did not change, and saved answers of the first version are converted.

| Date | Rule | Source |
|---|---|---|
| End of the cooling-off period | Three days from the day after receiving the signed copy, two of them not a weekend or public holiday. The site counts weekends only, so a public holiday can make the real period longer, never shorter. | [Rijksoverheid](https://www.rijksoverheid.nl/themas/werk/werkloos-worden/vraag-en-antwoord/huis-kopen/hoeveel-bedenktijd-heb-ik-na-het-kopen-van-een-woning) |
| Exemption declaration, settlement and payment | The day before the transfer | [Belastingdienst](https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/themaoverstijgend/programmas_en_formulieren/verklaring-overdrachtsbelasting-startersvrijstelling) for the declaration |
| Financing, inspection, deposit and handover | The date in the visitor’s own contract, which the task asks for | None |
| Reporting the new address | `moveAfter` in `official.js` | Rijksoverheid |

For a new build the notary holds back the last part of the price. The period in which a buyer has to object is in the Civil Code, but no official page that our weekly check can open states it. The task therefore gives no period and says to ask the notary.

### Guides as signposts

The 36 guides no longer explain the rules. Each says what something is and whether it applies, links to official pages by question and lists up to four mistakes. Amounts, rates, years and worked examples are gone, so the “Decision” column above describes text that no longer exists. Keep it as a record of what was checked.

Links to one year's news, form or PDF were replaced by pages that the organisation keeps up to date. Every link was opened on 17 December 2026. The guides never state a tax rate, value limit or NHG limit.

`buying-guides.js` replaces `buying-articles.js` and `buying-flow.js`. All links are now in `official.js`.

## Deferred

Recheck tax-year changes before January publication. Outstanding areas include high-value home tax tables, Hillen factors, Box 3 changes, mortgage underwriting tables, student debts, foreign donors, local ordinances, individual leasehold valuations and lender exceptions. Do not convert an educational guide into a personal decision by using the onboarding answers. Each calculator needs explicit inputs, validity dates and independent boundary tests.

Run `node --test tests/*.mjs` from the site root. The tests cover routing data, use/age/history combinations including skipped answers, source presence, related links, arithmetic and invalid inputs. `node scripts/check-official.mjs` opens the links. Official links live in `assets/js/official.js`.
