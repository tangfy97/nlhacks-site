// Guides for life after the move: work, family, getting around, money, help,
// and staying or leaving. Same form and same rules as moving-guides.js.
import { figure, limit, signpost as guide, year } from './official.js';

export const lifeText = {
  // Residence
  'permit-renewal': guide(
    'Extend your permit before it ends, under the same conditions as your first one. If your reason for staying changes, for example from study to work, you change the purpose instead.',
    [
      ['Extend or change', 'extend', 'newPurpose', 'orientation', 'cardLost'],
      ['Tell the IND', 'permitChange'],
    ], [
      'Apply before the end date on your card. A gap can set back the years you need for a permanent permit or a Dutch passport.',
      'Some permits cannot be extended, such as an orientation year or a working holiday. Plan the next one early.',
      `Report a new job, a lost job or the end of a relationship within ${limit.permitChange}.`,
    ]),

  'permanent-residence': guide(
    `After ${limit.permanent} with a valid permit you can usually ask to stay for good. With an EU, EEA or Swiss passport you get this right by living here, and can ask for a document that proves it.`,
    [
      ['Apply', 'permanent', 'permanentEU'],
      ['Before you apply', 'integrate', 'permitFees'],
    ], [
      'The years have to follow each other, with every extension on time.',
      'You usually need a civic integration diploma. Start the courses well before you want to apply.',
      'You need a permit for a non-temporary reason on the day you apply. A student permit is temporary.',
    ]),

  'dutch-nationality': guide(
    `Most people become Dutch through naturalisation, after ${limit.permanent} in a row here. Some can use the shorter option procedure, for example after growing up here. You apply at your gemeente (municipality), and the IND decides.`,
    [
      ['Choose a procedure', 'naturalise', 'option'],
      ['Before you decide', 'dual', 'loseDutch', 'integrate'],
    ], [
      'You often have to give up your own nationality. Check the exceptions, and ask your own country what you would lose.',
      'You pay when you apply, not when you get the decision. Check every condition first.',
      'You can lose a Dutch passport again if you live outside the EU for a long time.',
    ]),

  voting: guide(
    'You do not have to be Dutch to vote for your gemeente (municipality) or waterschap (water authority). National and provincial elections are for Dutch citizens.',
    [['Check if you can vote', 'voteLocal', 'voteWater', 'voteProxy']], [
      `EU citizens can vote in municipal elections once they are registered here. Others can after ${limit.voteLocal} of legal stay.`,
      'You do not sign up. Your voting pass comes by post to your registered address, so keep that up to date.',
      'Bring your pass and your ID. You cannot vote without the pass.',
    ]),

  'leaving-nl': guide(
    'Deregister at your gemeente (municipality) first. Health insurance, allowances and tax depend on that date, but you still have to end or change each of them yourself.',
    [
      ['Before you go', 'leaveList', 'leavePermit', 'digidAbroad', 'endRent'],
      ['Afterwards', 'mForm', 'allowanceChange', 'pensionAbroad'],
    ], [
      `Deregister in the last ${limit.deregister} before you leave if you go for more than ${limit.leaving}.`,
      'Check that DigiD works with a phone number you will keep. You need it for your tax return.',
      'Keep a euro account open until your deposit and tax refund have arrived.',
      `You can stay insured for the AOW (state pension). Ask within ${limit.pensionAbroad} of leaving.`,
    ]),

  // Housing
  refugees: guide(
    'Where you start depends on where you fled from. People from Ukraine go to a gemeente (municipality). Everyone else applies for asylum in Ter Apel. RefugeeHelp explains each step in several languages.',
    [
      ['From Ukraine', 'ukraineArrive', 'ukraineStay'],
      ['Asking for asylum', 'asylum', 'asylumSteps'],
      ['After you get a permit', 'asylumPermit'],
      ['Help in person', 'refugeeOffice'],
    ], [
      'You cannot apply for asylum at a Dutch embassy. You have to be in the Netherlands.',
      'If you have had temporary protection in another EU country, check first whether you can still get it here.',
      'If you have temporary protection, leaving the Netherlands can end it, together with your place in a reception centre. Ask before you travel.',
    ]),

  'learning-dutch': guide(
    'Ask at your library or gemeente (municipality) for the Taalhuis (language point). Volunteers there help you for free. For lessons with a teacher, choose a language school.',
    [
      ['Start', 'learnDutch', 'languageCoach', 'practise'],
      ['Prove your level', 'stateExam', 'integrate'],
    ], [
      'A language coach helps you practise speaking. A coach does not teach and does not prepare you for an exam.',
      'If you have to do civic integration, check which exam counts before you pay for a course.',
      'Ask your employer too. Some pay for lessons or give them during working hours.',
    ]),

  phone: guide(
    'Prepaid is the easiest start: you have no contract to cancel. Compare plans once you know how long you will stay.',
    [
      ['Get a number', 'simChoose', 'simNumber'],
      ['Compare plans', 'bellen', 'mobiel', 'overstappen', 'pricewise'],
      ['Change or stop', 'simCancel'],
    ], [
      'Ask your new provider to move your number before you cancel the old contract yourself.',
      `Once the fixed period is over, you can cancel at any time with at most ${limit.phoneNotice} notice. Leaving earlier usually means paying for the months that are left.`,
      'DigiD and your bank send codes to your phone. Change your number there before you lose the old one.',
    ]),

  utilities: guide(
    'You choose your own energy and internet supplier. Water comes from one company per region. Ask your landlord first what is already included in the rent.',
    [
      ['Before you move in', 'energy', 'energyFirms', 'water'],
      ['Compare suppliers', 'easyswitch', 'gaslicht', 'overstappen', 'pricewise'],
      ['Change or cancel', 'energyMove', 'energyCancel', 'energyQuit'],
    ], [
      'Write down the meter readings on the day you get the keys, with a photo. Otherwise you may pay for someone else’s use.',
      `You can cancel a new energy contract within ${limit.withdraw}. After that, a variable contract ends with at most ${limit.energyNotice} notice and no fee. Leaving a fixed one early can cost a fee.`,
      'Do not agree to a contract at the door or on the phone.',
    ]),

  waste: guide(
    'Your gemeente (municipality) collects waste, and each one does it differently. Look up your address for the days, the containers and the pass you may need.',
    [['Find your rules', 'collection', 'council', 'municipalTax']], [
      'Leaving bags beside a container can get you a fine.',
      'For grofvuil (large items), make an appointment or take them to the milieustraat (recycling centre).',
      'Shops pay back statiegeld (deposit) on most bottles and cans.',
    ]),

  'rent-repairs': guide(
    'Your landlord has to fix defects such as a leak, mould or a broken boiler. You do small daily upkeep yourself. Report a problem in writing, with photos and a date by which you expect it fixed.',
    [
      ['Get it fixed', 'defects', 'upkeep', 'repairCase'],
      ['Get help', 'legalAdvice', 'woon', 'neighbours'],
    ], [
      'Keep paying the full rent. Holding it back can cost you your home.',
      'If nothing happens, the Huurcommissie (rent tribunal) can lower the rent of many homes until it is fixed.',
      'Report a leak at once. You can be held responsible for damage that gets worse.',
    ]),

  'ending-rental': guide(
    'You can end a rental without giving a reason. The notice is usually as long as the time between two rent payments. A landlord needs a legal reason to end it.',
    [['End the contract', 'endRent', 'evict', 'deposit', 'newAddress']], [
      'Send notice by registered letter, so that you can prove the date.',
      'Ask for a first inspection. Then you can repair things yourself before you hand back the keys.',
      'Do not sign because your landlord asks you to leave. Get free legal advice first.',
      'Take photos of the empty home and the meters on the last day.',
    ]),

  // Work
  'work-contract': guide(
    'Read the contract before you sign, in a version you understand. A cao (collective agreement) for your industry can give you more than the contract says.',
    [
      ['Check the contract', 'contract', 'contractCheck', 'cao', 'trial', 'chain', 'contractExtend', 'endTemp', 'agency'],
      ['What an employer can ask for', 'diploma', 'conduct', 'maskcopy'],
    ], [
      `A proeftijd (trial period) lasts at most ${limit.trialShort}, or ${limit.trialLong} in a permanent contract or one of ${limit.trialYears} or more. None in a contract of ${limit.noTrial} or less. Either side can stop at once.`,
      `After more than ${limit.chain}, or more than ${limit.chainYears} of temporary contracts with one employer, the next one is permanent. A break of ${limit.chainBreak} or less does not reset it.`,
      'If your employer does not renew a temporary contract, you still get a transition payment.',
      'Ask to remove a non-compete clause. If your permit depends on this employer, check the contract against its conditions.',
    ]),

  pay: guide(
    `Your salary is agreed before tax. Your employer takes off tax and contributions and pays you the rest. Most people also get vakantiegeld (holiday pay) of at least ${limit.holidayPay} of their gross salary in May or June, unless it is already part of the monthly pay.`,
    [
      ['Check your pay', 'payslip', 'minimumWage', 'minimumWageNow', 'deductions', 'holidayPay', 'holidayPayRule'],
      ['Tax and allowances', 'taxRates', 'travelAllowance', 'payrollTables'],
      ['Time off', 'holidayDays', 'leaveTypes'],
      ['If it is not right', 'workHelp', 'legalAdvice'],
    ], [
      'A 13th month comes only from your contract or cao. When you compare offers, ask whether it and holiday pay are included.',
      'The tax rates include national insurance. Tax credits lower what you actually pay.',
      'Holiday days expire. Ask by when you have to use them.',
      'Keep every payslip and yearly income statement. You need them for tax, a mortgage and benefits.',
    ], [
      {title: `Income tax in ${year.rate1}, below state pension age`, head: ['Taxable income per year', 'Rate'], source: ['taxRates'], rows: [
        [`Up to ${figure.band1}`, figure.rate1],
        [`${figure.band1} to ${figure.band2}`, figure.rate2],
        [`Over ${figure.band2}`, figure.rate3],
      ]},
      {title: `Pay figures for ${year.minimumWage}`, head: ['What', 'Amount'], source: ['minimumWageNow', 'travelAllowance', 'payrollTables'], rows: [
        ['Minimum wage, 21 and over', `${figure.minimumWage} an hour`],
        ['Tax-free travel allowance, at most', `${figure.perKm} per km`],
        ['Tax-free home-working allowance, at most', `${figure.homeDay} per day`],
      ]},
    ]),

  'sick-leave': guide(
    'Tell your employer as soon as you cannot work, in the way your contract says. You normally keep getting most of your pay. If it takes longer, you see the bedrijfsarts (company doctor).',
    [
      ['Report it', 'sick', 'sickPay', 'careLeave'],
      ['If it takes longer', 'sickBenefit', 'sickDismiss', 'longSick'],
    ], [
      'You do not have to tell your employer what is wrong. Discuss that with the company doctor.',
      'Do not resign or agree to end your contract while you are ill. You can lose your benefit.',
      'Keep to the plan for going back to work. Your employer can stop your pay if you do not.',
      `In the first year you keep at least ${limit.sickPay} of your pay, and never less than the minimum wage.`,
    ]),

  'losing-your-job': guide(
    'Do not sign anything on the day. Your employer needs a good reason and often permission. Many people are offered a vaststellingsovereenkomst (settlement agreement) instead, and you can negotiate that.',
    [
      ['Before you agree', 'dismissed', 'settlement', 'transition', 'resign'],
      ['Your income', 'unemployed', 'unemployment', 'noIncome'],
      ['If you have a permit', 'permitChange'],
    ], [
      'If you resign, you usually get no unemployment benefit.',
      `Apply for a benefit at the UWV no later than ${limit.unemployment} after your first day without work.`,
      'There is little time to go to court. Get advice in the first days.',
      `With a work permit, tell the IND within ${limit.permitChange} and ask how long you can look for a new job.`,
    ],
    {title: `Your money after a dismissal in ${year.transitionMax}`, head: ['What', 'How much'], source: ['wwAmount', 'transitionSize'], rows: [
      [`Unemployment benefit, first ${limit.wwFirstMonths}`, `${limit.wwFirst} of your pay`],
      ['Unemployment benefit after that', `${limit.wwLater} of your pay`],
      ['Transition payment per year worked', limit.transitionRate],
      ['Transition payment, at most', `${figure.transitionMax}, or a year’s salary if that is more`],
    ]}),

  'self-employed': guide(
    'A freelancer is called a zzp’er. You register with the KVK (Chamber of Commerce), which passes your details to the tax office. Then you send your own invoices and do your own tax.',
    [
      ['Start', 'freelance', 'company', 'falseSelf', 'business'],
      ['Tax and cover', 'freelanceTax', 'freelanceCover', 'freelancePension'],
    ], [
      'Check first whether your permit lets you work for yourself.',
      'If a client decides how and when you work, you may really be an employee. That can cost both of you money.',
      'Set money aside for tax from every payment.',
      'Nobody pays you when you are ill, and you do not build up a pension through a client.',
    ]),

  pension: guide(
    'You can have two pensions here: the AOW (state pension), which builds up for every year you live or work here, and one through your employer. If you move on, what you built up stays yours.',
    [
      ['See what you have', 'pensions', 'pension', 'statePension'],
      ['Fill the gaps', 'pensionBuy', 'pensionAbroad'],
    ], [
      'Years before you came here do not count for the AOW.',
      `You can sometimes buy back missing years. You have to ask within ${limit.pensionBuy} of coming here.`,
      'Not every employer offers a pension. Ask before you accept a job.',
      'Tell each pension fund your new address when you leave the country.',
    ]),

  // Family
  'having-a-baby': guide(
    'Call a verloskundige (midwife) as soon as you know you are pregnant. You do not need a referral. Midwives look after most pregnancies here, and you can choose to give birth at home or in hospital.',
    [
      ['During pregnancy', 'baby', 'midwife', 'maternity', 'maternityPay'],
      ['After the birth', 'birth', 'surname', 'birthLeave', 'partnerLeave', 'parentalLeave', 'childBenefit'],
    ], [
      'Book kraamzorg (maternity care at home) early in your pregnancy. It fills up.',
      'Not married or registered as partners? The other parent has to recognise the child, ideally before the birth.',
      `Register the birth within ${limit.birth}, where the baby was born.`,
      `Add your baby to a health insurance policy within ${limit.insure}.`,
    ],
    {title: 'Leave for the partner', head: ['Leave', 'What you get'], source: ['birthLeave'], rows: [
      ['Birth leave', `Your weekly hours once, on full pay, in the first ${limit.birthLeave}`],
      ['Extra birth leave', `Up to 5 times your weekly hours, at ${limit.extraLeavePay} of your pay from the UWV, in the first ${limit.extraLeave}`],
    ]}),

  childcare: guide(
    'Choose between a kinderdagverblijf (day nursery), a gastouder (childminder) and, for children at school, BSO (care before and after school). Put your child on several waiting lists, even during pregnancy.',
    [
      ['Choose', 'daycare', 'childcare'],
      ['Get help with the costs', 'childcareAllowance', 'allowanceDates', 'allowanceChange'],
    ], [
      'You only get the allowance for care in the official register.',
      `Apply within ${limit.childcare} of the start, or you lose the first months.`,
      'Both parents usually have to work, study or follow an integration course.',
      'Report a change in hours or income soon. Paying back childcare allowance can be a lot of money.',
    ]),

  school: guide(
    'Most children start at four, and school is compulsory from five. You choose the school yourself. State schools are free, but you can be asked for a voluntary contribution.',
    [
      ['Find a school', 'schools', 'primary', 'secondary', 'school'],
      ['Rules', 'schoolAge', 'schoolDates', 'termTime'],
    ], [
      'In cities, popular schools have their own dates and draws. Ask your municipality when your child turns three.',
      'Children who do not speak Dutch yet often start in a language class. Not every school has one.',
      'You cannot take a child out of school for a holiday without permission. You can be fined.',
      'A school cannot exclude your child because you do not pay the voluntary contribution.',
    ]),

  marriage: guide(
    'Marriage and registered partnership give you almost the same rights. Living together gives you few, unless you sign an agreement. You arrange the wedding at a gemeente (municipality) and any contract at a notaris (notary).',
    [
      ['Choose', 'coupleForms', 'partnership'],
      ['Arrange it', 'marry', 'register', 'marryForeign', 'translation'],
      ['Decide what you share', 'property', 'prenup'],
    ], [
      'Without a contract, you share what you build up from the wedding day, including debts.',
      'Papers from abroad can take months. Start with those.',
      'Married abroad? Have it added to your registration here. Tax and allowances look at it.',
    ]),

  separation: guide(
    'If you are married, only a court can end it, and you need a lawyer. If you have no children under age, a registered partnership can end without a court. If you only live together, you settle it yourselves.',
    [
      ['End it', 'divorce', 'divorceForeign', 'separate'],
      ['Settle things', 'parenting', 'keepHome', 'divorceMoney', 'legalAid'],
    ], [
      `If your permit depends on your partner, tell the IND within ${limit.permitChange}. You may be able to stay on other grounds.`,
      'Parents have to make a plan for the children together.',
      'Do not move abroad with a child without the other parent’s consent. That can be a crime.',
      'Tell the Dienst Toeslagen (benefits office). Your allowances change.',
    ]),

  death: guide(
    'Call the huisarts (GP) first, who confirms the death. A funeral director can then report it to the gemeente (municipality) and help with the rest.',
    [
      ['Arrange', 'death', 'deathList'],
      ['The inheritance', 'heirs', 'inherit', 'inheritTax'],
    ], [
      'Look for funeral insurance before you choose a funeral director. It can decide who you use.',
      'Do not sell, use or give away belongings before you decide about the inheritance. You could become responsible for the debts.',
      'Not sure about debts? You can accept on condition that you never pay more than there is.',
    ]),

  // Health
  'mental-health': guide(
    'Start with your huisarts (GP), who often has someone in the practice to talk to. For longer treatment you get a referral to the GGZ (mental health care). At work, you can also ask for the company doctor.',
    [['Get help', 'mind', 'mindChild', 'suicide', 'findGP']], [
      'Without a referral, your insurer usually does not pay.',
      'Waiting lists can be long. Ask your insurer to find a place sooner.',
      'Ask if the therapist has a contract with your insurer and works in your language.',
    ],
    {title: 'If it cannot wait', head: ['When', 'Call'], rows: [
      ['You think about ending your life', '113, day and night'],
      ['A crisis', 'Your GP or the huisartsenpost (out-of-hours GP)'],
      ['A life is in danger', '112'],
    ]}),

  // Getting around
  cycling: guide(
    'Buy a bike with working lights and two locks, and fix one lock to something solid. Cyclists follow traffic rules like drivers do, and the police check.',
    [['Ride and park', 'cycle', 'bikeStolen', 'lost', 'police']], [
      'Holding a phone while you ride gets you a fine. So does riding in the dark without lights.',
      'Traffic from the right goes first, unless signs or road markings say otherwise.',
      'Bike gone? It may have been removed because of where you parked. Look there before you report a theft.',
      'A very cheap bike without papers is probably stolen. Buying it can be a crime.',
    ]),

  'driving-licence': guide(
    'You can drive on a foreign licence for a while. Depending on where it is from, you exchange it or take the Dutch tests. You exchange it at your gemeente (municipality). The CBR runs the tests.',
    [
      ['Use a foreign licence', 'licenceUse', 'licenceSwap'],
      ['Get a Dutch one', 'driverHealth', 'theory', 'drivingSchool', 'licenceRenew'],
    ], [
      `A licence from outside the EU is usually valid for ${limit.licence} after you move here. After that you cannot drive, even if you have already applied.`,
      'With the expat tax scheme you can exchange a licence from any country.',
      'Book early. There can be a long wait for a practical test.',
    ]),

  car: guide(
    'A car needs four things: your name on the registration, insurance, road tax and a valid APK (safety inspection). Many streets also need a parking permit, so check that before you buy.',
    [
      ['Buy or bring a car', 'carBuy', 'carName', 'carImport', 'plates'],
      ['Keep it on the road', 'carCover', 'roadTax', 'carTest', 'carPause'],
    ], [
      'Have insurance ready on the day the car is in your name. You can be fined even if you do not drive it.',
      'Your parking permit can have a long waiting list. Ask your municipality.',
      'Check the environmental zones before you buy an older diesel.',
      'When you sell, get proof that the car is no longer in your name.',
    ]),

  'public-transport': guide(
    'Tap in and out with your bank card, phone or travel card on every train, tram, bus and metro. If you travel often, a subscription can be cheaper.',
    [['Travel', 'planner', 'ns', 'offPeak', 'tapIn', 'ovCard', 'studentTravel']], [
      'Forgot to tap out? You pay more. You can ask for the money back online.',
      'Change from one train company to another? Tap out and in again at the right posts.',
      'Everyone needs their own card or phone.',
      `Check when a discount applies. Off-peak (daluren) on the train is ${limit.offPeakDay} and after ${limit.offPeakEvening} on weekdays, and all weekend.`,
    ]),

  // Money
  shopping: guide(
    'You have more rights online than in a shop. Online you can change your mind. In a shop that depends on the store. Either way, the seller has to fix a faulty product, not only the manufacturer.',
    [
      ['Your rights', 'online', 'changeMind', 'cancelBuy', 'faulty', 'flight'],
      ['If the seller refuses', 'consumer', 'legalAdvice'],
    ], [
      `Cancel an online order within ${limit.withdraw} of getting it, and keep proof. The shop then has ${limit.refund} to refund you, delivery included.`,
      'You do not have to accept a voucher instead of your money.',
      'Subscriptions can renew. Note the day you can cancel.',
      'You have fewer rights when you buy from a private person.',
    ]),

  debts: guide(
    'Act at the first bill you cannot pay. Most companies agree to instalments if you ask before the date. Your gemeente (municipality) helps with debts for free.',
    [
      ['Get help', 'debtHelp', 'debtTalk', 'rentDebt'],
      ['Letters about debts', 'debtBill', 'bailiff'],
    ], [
      'Pay rent, energy and health insurance first. These can cost you your home or your cover.',
      'A collector first has to send you a free reminder with time to pay.',
      'A bailiff’s letter can have a court date. Open it, and go or reply.',
      'Do not take a new loan to pay an old one before you get advice.',
    ]),

  'student-finance': guide(
    'This is a grant, a loan and free travel for students. You do not always have to be Dutch. EU students can qualify if they also work here, and some permits count too.',
    [['Check and apply', 'grant', 'grantApply', 'studentTravel', 'grantRepay']], [
      'It does not start by itself. You can still get money for earlier months of the same school year, but not free travel.',
      'If you qualify through work, keep your payslips. DUO checks your hours afterwards.',
      'Cancel your travel product when you stop. You pay for every half month too long.',
      'Part of it can become a gift if you finish in time. The rest you pay back.',
    ],
    {title: `Basic grant per month in ${year.grantHome}`, head: ['Who', 'Amount'], source: ['changes'], rows: [
      ['Higher education, with parents', figure.grantHome],
      ['Higher education, away', figure.grantAway],
      ['Vocational school (MBO), with parents', figure.grantHomeMbo],
      ['Vocational school (MBO), away', figure.grantAwayMbo],
      ['Supplementary grant, higher education, at most', figure.grantExtra],
    ]}),

  // Help
  emergency: guide(
    'Call 112 if a life is in danger or you see a crime happening. Say whether you need police, fire or ambulance, and where you are. The 112NL app helps if you do not speak Dutch.',
    [['Be ready', 'alarm', 'alert', 'siren', 'prepare', 'urgent']], [
      'On the first Monday of the month the sirens are tested at noon. At any other time, go inside, close doors and windows and check the news.',
      'Your phone gets an NL-Alert when there is danger nearby. You do not have to sign up.',
    ],
    {title: 'Who to call', head: ['When', 'Call'], rows: [
      ['A life is in danger, or you see a crime', '112'],
      ['Police, no hurry', '0900-8844'],
      ['Medical, evening or weekend', 'The huisartsenpost (out-of-hours GP)'],
      ['Violence at home', '0800-2000 (Veilig Thuis)'],
    ]}),

  crime: guide(
    'Report it to the police, even if you think they will not find anyone. Insurers and embassies ask for the report. Some reports can be made online in Dutch. For anything else, make an appointment.',
    [
      ['Report it', 'police', 'lost', 'cardLost'],
      ['Get support', 'victim'],
    ], [
      'Block your bank cards and your phone first.',
      'A report is called an aangifte. Ask for a copy. A melding only tells the police and does not start a case.',
      'Say at the desk that you want to claim damage. You can ask for an interpreter.',
    ]),

  scams: guide(
    'Scammers pose as your bank, a parcel service, the Belastingdienst (tax office) or your own child with a new number. They put you in a hurry. Stop, and contact the organisation yourself.',
    [
      ['If it happened', 'scam', 'police'],
      ['If it looks wrong', 'fakeMail', 'fraud'],
      ['Send a copy of your ID', 'maskcopy'],
    ], [
      'Lost money or shared a code? Call your bank at once, then report it to the police.',
      'A bank never asks for your PIN, sends someone to collect your card or tells you to move money to a safe account.',
      'Never share your DigiD login or an activation code.',
      'Cover your photo and BSN on any copy of your ID.',
    ]),

  fines: guide(
    'Traffic fines come from the CJIB, usually by post weeks later. Parking tickets come from the gemeente (municipality), so you object to those there.',
    [['Pay or object', 'finePay', 'fineObject', 'lawHelp']], [
      'The amount goes up each time you are late. Pay or object before the date in the letter.',
      'If you object to a traffic fine, you do not have to pay while you wait.',
      'Not driving? The fine still goes to the owner of the car.',
      'A message with a link to pay a fine is often a scam. Type in the address yourself.',
    ]),

  discrimination: guide(
    'It is against the law to treat you differently because of your origin, religion, sex, orientation, age or disability. This covers work, renting, schools and shops.',
    [['Report it', 'discriminate', 'discrimination', 'humanRights', 'police']], [
      'Save messages and adverts, and write down dates and names while you remember them.',
      'Your local report office helps for free, and you can stay anonymous.',
      'If you were threatened or attacked, go to the police too.',
    ]),

  'domestic-violence': guide(
    'You can call Veilig Thuis (Safe at Home) for advice, for yourself or someone else, without giving your name. The call is free, day and night. Call 112 if you are in danger now.',
    [['Get help', 'safeHome', 'violence', 'victim', 'police']], [
      'Control, threats and taking away your money or passport count too.',
      'Your permit depends on your partner? You may be able to stay without them. Ask for help before you report the end of the relationship.',
      'Keep your papers, or photos of them, somewhere your partner cannot reach.',
      'Your partner can see this page in your browser history. Delete it if you need to.',
    ],
    {title: 'Who to call', head: ['When', 'Call'], rows: [
      ['You are in danger now', '112'],
      ['You want advice', '0800-2000 (Veilig Thuis)'],
    ]}),

  'legal-help': guide(
    'Start with the Juridisch Loket, which gives free legal advice to people on a low income. You can also ask your union, your legal insurance or the office for tenants in your city.',
    [
      ['Get advice', 'lawHelp', 'lawyer', 'legalAid', 'workHelp'],
      ['Disagree with the government', 'object', 'complain'],
    ], [
      'Every official decision says by when you can object. After that date it usually stands, even if it is wrong.',
      'Short of time? Send a short objection before the date, and say the reasons will follow.',
      'Send it so that you can prove the date, and keep a copy.',
      'Legal insurance does not cover a problem you already had when you took it out.',
    ]),
};
