// Guides for buying a home, keyed by reference. Same form as moving-guides.js:
// what this is and whether it applies, links named after the question they
// answer, then the mistakes that cost money or a right. `related` fills the
// index of Dutch words. Links and time limits come from official.js.
import { limit, signpost } from './official.js';

const guide = (related, ...content) => ({...signpost(...content), related});

export const buyingText = {
  'ART-001': guide([8, 19, 30],
    'You sign twice. First the purchase agreement with the seller, later the deed at the notary. Only the second makes you the owner. In between, you arrange the money and meet the deadlines you agreed to.',
    [
      ['See the whole process', 'buyPlan', 'agreement', 'afterSigning', 'appointment'],
      ['Check your budget', 'borrow', 'buyCosts'],
    ], [
      'The first agreement is often called a voorlopig koopcontract (provisional contract). It is binding all the same.',
      `You have ${limit.cooling} to change your mind. After that, only the conditions in the agreement let you out.`,
      'A mortgage does not pay for tax and fees. Those come from your savings.',
    ]),

  'ART-002': guide([8, 16, 32],
    'A lender looks at what you owe. A notary asks where your savings came from. Collect the proof for both before your first mortgage appointment.',
    [
      ['Check your debts', 'credit', 'creditCard', 'creditEffect', 'duo', 'studentDebt', 'studentTool'],
      ['Check your savings', 'costTool', 'security'],
    ], [
      'You have to report every debt, including a student debt. If you hide one, you lose the NHG guarantee.',
      'A loan you have paid off can stay on your credit record. Check before you apply.',
      'You also need proof for gifts and for money from abroad.',
    ]),

  'ART-003': guide([2, 8, 16],
    'Renting is easier to leave. Buying has one-off costs that you only earn back if you stay long enough. So start with how long you expect to stay.',
    [['Compare', 'rentOrBuy', 'costTool', 'borrowMonthly']], [
      'As an owner you pay for repairs, insurance and local taxes yourself.',
      'Prices can fall. If you sell soon after buying, you can be left with a debt.',
      'Do not count on letting the home when you leave. You need permission from your lender, and your municipality can have its own rules.',
    ]),

  'ART-004': guide([12, 6, 11],
    'If you are 18 to 34 and will live in the home yourself, you may not have to pay transfer tax. You can use this exemption once, even if you have owned a home before.',
    [['Check and apply', 'exemption', 'exemptionForm', 'transferTax']], [
      'Your age counts on the day you sign at the notary, not on the day you sign the purchase agreement.',
      'The value limit is for the whole home, not for your share. Check the limit for the year of your transfer.',
      'If you buy together, each of you is checked separately.',
      'The notary needs your signed declaration before the transfer.',
    ]),

  'ART-005': guide([34, 11, 8],
    'Each lender has its own rules for residence permits. For a mortgage with NHG (a national guarantee), it depends on whether your permit is temporary and whose income you need.',
    [['Check what is possible', 'nhgPermit', 'nhgEnglish', 'permits', 'adviser']], [
      'The expiry date is not all that counts. The purpose of your stay matters too.',
      'If you need your partner’s income, ask about your partner’s permit as well.',
      'Ask before you bid. If the lender says no after your financing deadline, you may have to pay the penalty in the agreement.',
    ]),

  'ART-006': guide([4, 7, 12],
    'Decide who owns which share, who pays what and what happens if you split up. The law arranges nothing for couples who only live together, so you have to write it down.',
    [['Make your agreements', 'together', 'partnership', 'exemption', 'notary']], [
      'Each of you owes the whole mortgage, not half of it.',
      'If one of you brings more savings, put that in writing before the transfer.',
      'If you are not married or registered partners, you inherit nothing from each other without a will.',
    ]),

  'ART-007': guide([13, 6, 8],
    'If you sell a home with a profit, the tax rules expect you to put that profit into your next home. If you borrow instead, you cannot deduct all of the interest. This is the bijleenregeling (equity reinvestment rule).',
    [['Check your situation', 'equity', 'equityTool', 'twoHomes']], [
      `The rule applies for ${limit.equity} after the sale. Tell your adviser about every sale in that time.`,
      'If you buy before you sell, ask for a quote for an overbruggingshypotheek (bridging loan).',
      'Your old home has to be empty and for sale to keep its tax deduction. Do not let it in the meantime.',
    ]),

  'ART-008': guide([2, 16, 32],
    'Two things limit your mortgage: your income and the value of the home. The lower amount counts. The income rules change every year.',
    [
      ['Work it out', 'borrow', 'incomeTool', 'borrowMonthly'],
      ['Check what changes it', 'studentDebt', 'flexIncome', 'greenLoan'],
    ], [
      'The lender uses the valuation, not the price you offered. You pay any difference yourself.',
      'What you can borrow is not what you can comfortably pay. Set your own monthly limit first.',
      'An online calculation is not an offer. Get an estimate from an adviser before you bid.',
    ]),

  'ART-009': guide([8, 5, 10],
    'Lenders check a salary with your UWV employment record or with a statement from your employer. Ask which one they use before you request any papers.',
    [['Get your papers', 'wages', 'employer', 'employerNot', 'flexIncome']], [
      'If you have your own business, expect to show accounts for several years.',
      'Papers can be too old. Ask how recent they have to be.',
      'If you are paid in another currency, ask first whether the lender accepts that.',
      'Send papers only through the secure portal of your lender or adviser.',
    ]),

  'ART-010': guide([9, 8, 34],
    'With the 30%-regeling (expat tax scheme), part of your salary is tax-free for a limited time. Plan your mortgage on what you earn after it ends.',
    [['Check your scheme', 'expatChanges', 'expat', 'expatSalary']], [
      'Lenders treat the tax-free part in different ways. Ask before you bid.',
      'The scheme is changing. Your start date decides which rules you get.',
      'If you change jobs, you and your new employer have to apply again in time.',
    ]),

  'ART-011': guide([8, 4, 22],
    'NHG (National Mortgage Guarantee) is a safety net if you can no longer pay, for example after losing your job. Separately, some municipalities offer first-time buyers a starterslening (starter loan).',
    [
      ['Check the guarantee', 'nhgEnglish', 'nhgLimit', 'nhg', 'nhgPermit'],
      ['Check the starter loan', 'svn'],
    ], [
      'NHG has a price limit and a one-off fee. Both can change each year.',
      'Your adviser applies for NHG. Ask for a quote with and without it.',
      'NHG does not cover every reason for missing payments.',
      'You do have to repay a starter loan, even if you pay nothing at first.',
    ]),

  'ART-012': guide([4, 6, 14],
    'You pay overdrachtsbelasting (transfer tax) once, when you become the owner of an existing home. The rate depends on who will live there. The notary collects it.',
    [['Check what you pay', 'transferTax', 'exemption', 'taxBase']], [
      'You pay more for a home you will not live in yourself. That includes a home you buy for your child.',
      'If you buy together, each of you has your own rate for your own share.',
      'A garage or garden that you buy later is taxed at a higher rate.',
      'For a new build you usually pay VAT in the price instead.',
    ]),

  'ART-013': guide([7, 16, 32],
    'If you live in your own home, you can usually deduct the mortgage interest. An amount based on the value of the home is added to your income. You arrange both in your tax return.',
    [['Check your tax return', 'taxChecklist', 'interest', 'deductRate', 'deductCosts', 'homeValue']], [
      'A new mortgage only counts if you repay it in full at a minimum pace. Interest-only does not.',
      'Deduct one-off mortgage costs in the year you pay them.',
      'You cannot deduct transfer tax, your buying agent or the notary’s fee for the transfer deed.',
    ]),

  'ART-014': guide([12, 29, 16],
    'A home you do not live in yourself follows other rules. You pay more transfer tax, you cannot deduct the interest as you can for your own home, and you may need a permit to let it.',
    [
      ['Check the tax', 'transferTax', 'secondHome'],
      ['Check whether you can let it', 'localRules', 'council', 'letting', 'letFlat'],
    ], [
      'Ask your lender for permission before you let. Without it, the bank can demand the whole loan back.',
      'Letting to family can need a permit too.',
      'The rules of an apartment building can forbid holiday lets or letting by the room.',
    ]),

  'ART-015': guide([2, 13, 16],
    'Write down whether the money is a gift or a loan, and when you will get it. Your lender and your notary will both ask for proof.',
    [
      ['If it is a gift', 'gift', 'giftParents'],
      ['If it is a loan', 'familyLoan', 'familyAgree'],
    ], [
      'For gift tax, your parents count as one giver, even if they are divorced.',
      'The larger tax-free gift from parents is possible once, and you have to file a gift tax return for it.',
      'You only deduct interest on a family loan if the rate is normal, you really pay it and you report the loan.',
      'A family loan can lower what the bank will lend you.',
    ]),

  'ART-016': guide([12, 2, 13],
    'On top of the price you pay kosten koper (buyer’s costs), such as tax, the notary, the valuation and advice. A mortgage does not cover them.',
    [
      ['Costs when you buy', 'costTool', 'buyCosts', 'security'],
      ['Costs every year', 'municipalTax', 'waterBoard', 'insurance'],
    ], [
      'The deposit is due soon after you sign. Keep that money where you can reach it.',
      'Ask for quotes that list purchase and mortgage costs separately. Only some are deductible.',
      'You usually pay the seller back for local taxes already paid for the rest of the year.',
    ]),

  'ART-017': guide([19, 8, 30],
    'The agent who shows you the home works for the seller. You can hire your own, an aankoopmakelaar (buying agent), but you do not have to. You do need a notary, and for a mortgage almost always an adviser.',
    [['Find and compare', 'compare', 'adviser', 'afm', 'notary', 'interpreter']], [
      'An adviser who works for one bank may only offer the mortgages of that bank.',
      'As the buyer you may choose the notary. Ask for more than one quote.',
      'Ask each of them what you pay if the purchase falls through.',
      'A notary is neutral and will not negotiate for you.',
    ]),

  'ART-018': guide([19, 21, 8],
    'The seller has to tell you about known defects, but you have to look and ask as well. Do that before you bid, and put your conditions in the bid.',
    [
      ['Before you bid', 'bid', 'sellerDuty', 'label'],
      ['Work out a price', 'prices', 'value', 'woz'],
    ], [
      'Without a condition for your mortgage or an inspection, you have to buy anyway or pay a penalty.',
      'The seller may choose another bid, even if yours is higher.',
      'A spoken yes is not a sale yet. It is binding once you have both signed.',
      'Have the items that stay behind written down.',
    ]),

  'ART-019': guide([20, 21, 22],
    'This is the real contract, and the deed at the notary follows from it. Ask the agent or a notary to explain anything you do not understand before you sign.',
    [['Check your agreement', 'agreement', 'cooling', 'security', 'afterSigning', 'notary']], [
      'Copy every deadline. Once the date of a condition has passed, you can no longer use it.',
      'To use the financing condition, you have to prove that the bank refused. Ask what counts as proof.',
      'Put agreed repairs in the contract, with a date.',
      'Ask the notary to register the agreement with Kadaster. That protects you if the seller has debts.',
    ]),

  'ART-020': guide([19, 21, 30],
    `After you get the signed agreement, you have a bedenktijd (cooling-off period) of at least ${limit.cooling}. You can cancel for any reason, and it costs you nothing.`,
    [['Check your period', 'cooling', 'agreement']], [
      'It starts the day after you get the copy that both of you signed. Keep the email.',
      'Cancel in writing and keep proof. Tell the agent as well.',
      'Weekends and public holidays can make it longer.',
      'There is no cooling-off period for a plot of land or at a public auction.',
    ]),

  'ART-021': guide([18, 19, 8],
    'These are two different checks. A taxatie (valuation) tells your lender what the home is worth. A bouwkundige keuring (building inspection) tells you what is wrong with it.',
    [['Prepare both', 'afterSigning', 'borrow', 'value', 'foundationSigns']], [
      'Ask which valuers your lender accepts before you book one.',
      'If the valuation is lower than the price, you pay the difference yourself.',
      'An inspection only lets you out if the agreement has a condition for it and you respond in time.',
      'Ask whether the inspector looks at the foundation, the roof and the crawl space.',
    ]),

  'ART-022': guide([11, 19, 30],
    'After you sign, two deadlines run at the same time: getting your mortgage and paying the deposit. A bankgarantie (bank guarantee) can replace the deposit, so you keep your savings.',
    [['Meet both deadlines', 'afterSigning', 'security', 'mortgageChoice', 'nhgLimit']], [
      'An application does not stop the financing deadline. If you need longer, get a yes from the seller in writing before it passes.',
      'The mortgage offer still has to be valid on transfer day. Otherwise you have to apply again.',
      'If the bank pays out on a guarantee, you owe that money to the bank.',
    ]),

  'ART-023': guide([16, 22, 30],
    'You buy the land and sign for the building work in one contract. You then pay in steps while the home is built, next to your current rent or mortgage.',
    [['Check the contract and costs', 'newBuild', 'costTool', 'buildAccount']], [
      'Vrij op naam (transfer costs included) does not cover the costs of your mortgage.',
      'Construction interest and extras come on top of the price.',
      'Take an inspector to the handover and have every defect written down.',
      'The notary holds back the last part of the price. Ask how and by when to object if repairs are not done.',
    ]),

  'ART-024': guide([26, 16, 35],
    'You buy a share of the whole building and become a member of the Vereniging van Eigenaars (owners’ association, VvE). Together you pay for the roof, the lift and the building insurance.',
    [['Check the building', 'flat', 'vve', 'vveReserve', 'letFlat']], [
      'Low monthly costs can mean that too little is saved. Compare the savings with the meerjarenonderhoudsplan (maintenance plan).',
      'Read the minutes and the accounts before you sign. An association that never meets is a warning.',
      'The splitsingsakte (deed of division) and house rules can limit letting, pets or noise.',
    ]),

  'ART-025': guide([12, 16, 28],
    'With erfpacht (leasehold), someone else owns the land and you buy the right to use it. You usually pay a canon (ground rent), which can go up.',
    [['Check the lease', 'lease', 'owner', 'leaseDeed', 'taxBase']], [
      'Find out when the ground rent changes and when the lease ends.',
      'Banks are careful with leasehold, especially from a private owner. Ask your lender before you bid.',
      'You may need permission from the landowner to sell or rebuild.',
      'Ground rent can raise the value you pay transfer tax on.',
    ]),

  'ART-026': guide([21, 24, 28],
    'An inspection looks at the building. The foundation, the soil and the risk of flooding need their own check. You can look up part of that by address.',
    [
      ['Check the foundation', 'foundationSigns', 'foundation', 'foundationLoan'],
      ['Check the address', 'soil', 'flood', 'planning'],
    ], [
      'A foundation can be bad without visible cracks. Ask for earlier reports on the home and the homes next door.',
      'A clause about the age of the home or asbestos limits what you can claim from the seller later.',
      'Get quotes for repairs before you settle on a price.',
    ]),

  'ART-027': guide([11, 21, 16],
    'The seller has to show you an energielabel (energy label). It says something about your bills, and it decides how much extra you can borrow to save energy.',
    [['Check the label and the loan', 'label', 'labelWhat', 'greenLoan', 'renovationAccount']], [
      'You can only use the extra loan for energy measures. Ask for separate quotes.',
      'A label can be older than the last renovation. Compare it with what you see.',
      'Check whether you need a permit, or a yes from the owners’ association, before you plan the work.',
    ]),

  'ART-028': guide([25, 29, 26],
    'Kadaster (Land Registry) shows who owns the plot and which rights others have on it. The omgevingsplan (municipal plan) shows what you may build or do there.',
    [['Look up the address', 'owner', 'easements', 'planning', 'council']], [
      'Check that a garage, parking space or garden is part of the sale.',
      'If a neighbour has a right of way, you take that over.',
      'Not every right was put in a deed. Ask the seller what neighbours are used to.',
      'Ask whether extensions and roof terraces had a permit.',
    ]),

  'ART-029': guide([14, 12, 19],
    'Some municipalities only let you buy certain homes if you will live there yourself. Others ask for a permit first. The rules can differ by neighbourhood.',
    [['Ask about the address', 'council', 'localRules', 'letting']], [
      'Ask in writing, with the exact address and who will live there.',
      'If you need a permit, make it a condition in your bid.',
      'The deed itself can also limit when you may sell.',
      'These rules change. Keep the answer you got and its date.',
    ]),

  'ART-030': guide([31, 12, 19],
    'You walk through the home first. Then you sign the transfer deed at the notary, and the mortgage deed if you borrow. After that you get the keys.',
    [['Prepare the day', 'appointment', 'registered', 'interpreter']], [
      'Report missing items or unfinished repairs before you sign.',
      'Your money has to reach the notary in time, or the transfer cannot go ahead.',
      'Check the account number by calling the notary on a number you looked up yourself.',
      'Compare the nota van afrekening (settlement statement) with your agreement. A deposit you paid has to be taken off.',
    ]),

  'ART-031': guide([13, 16, 30],
    'Report your new address and keep the notary’s papers together. You need them for your next tax return.',
    [
      ['Arrange now', 'newAddress', 'council', 'afterBuying'],
      ['Arrange with your tax return', 'taxChecklist', 'deductCosts', 'woz'],
    ], [
      `Report your move from ${limit.moveBefore} before until ${limit.moveAfter} after. The day you move counts, not the day of the transfer.`,
      'If you find a hidden defect, tell the seller in writing as soon as you can.',
      'Keep the settlement statement. Most costs you can deduct are on it.',
    ]),

  'ART-032': guide([8, 16, 22],
    'With an annuïteitenhypotheek (annuity mortgage), you pay the same amount each month while your rate is fixed. With a lineaire hypotheek (linear mortgage), you start higher and pay a little less each month.',
    [['Compare mortgages', 'mortgageChoice', 'interest', 'fixedRate', 'interestOnly']], [
      'For a first mortgage, only a loan you repay in one of these two ways gives a tax deduction.',
      'An interest-only loan still has to be repaid, all at once at the end.',
      'When your fixed rate ends, your monthly payment can go up.',
      'Compare the conditions too, such as taking the rate with you when you move.',
    ]),

  'ART-033': guide([7, 8, 32],
    'If you move, you can sometimes take your current rate with you. If you stay, you can switch to a lower rate, but your lender may charge a fee.',
    [
      ['If you move', 'fixedRate', 'equity', 'twoHomes'],
      ['If you switch', 'refinance', 'switchQuestions', 'earlyFee', 'switchTax'],
    ], [
      'Each lender has its own rules and deadlines for taking a rate with you. Ask before you sell.',
      'Add up all the costs, including advice, the valuation and the notary.',
      'The fee is usually lower near the end of your fixed-rate period.',
    ]),

  'ART-034': guide([5, 6, 8],
    'Start with two people. Ask a mortgage adviser about your permit and your income. Ask a notary about your marriage, your papers and the language. Papers from abroad take extra time.',
    [
      ['Ask about your mortgage', 'nhgPermit', 'creditCard', 'expatChanges'],
      ['Ask about your papers', 'notary', 'apostille', 'interpreter'],
    ], [
      'A marriage abroad can affect who owns the home. Tell the notary where you married.',
      'Keep proof of where money from abroad came from, and transfer it early.',
      'The deeds are in Dutch. Ask early who books and pays for an interpreter.',
    ]),

  'ART-035': guide([24, 30, 16],
    'An opstalverzekering (building insurance) covers the home. An inboedelverzekering (contents insurance) covers your things. A lender usually requires the first. In an apartment, the owners’ association often has it already.',
    [['Compare cover', 'insurance', 'buyCosts', 'vve']], [
      'Have the cover start on the day of the transfer, not the day you move in.',
      'Ask whether the policy of the building covers your own kitchen or floor.',
      'If you buy together, ask whether you need life insurance. Some lenders require it.',
    ]),

  'ART-036': guide([11, 29, 28],
    'The same home can come with different rules in the next town. Compare the municipality as well as the price.',
    [
      ['Compare rules', 'council', 'localRules', 'planning'],
      ['Compare costs', 'svn', 'municipalTax', 'lease'],
    ], [
      'Look up the exact address. Rules can differ within one postcode.',
      'In Amsterdam, a notary always draws up the purchase agreement.',
      'Note the date you checked. Ask which date decides the rules for your purchase.',
    ]),
};
