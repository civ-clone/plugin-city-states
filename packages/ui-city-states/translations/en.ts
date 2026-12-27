import i18next from 'i18next';

// The City states add-on (civ-clone/web-renderer#2299): the nations that only ever play as one, and their leaders.
i18next.addResources('en', 'civilization', {
  'Monegasque.name': 'Monégasque',
  'Monegasque.nation': 'Monaco',
  'Monegasque.plural': 'Monégasques',
  'Giblite.name': 'Giblite',
  'Giblite.nation': 'Byblos',
  'Giblite.plural': 'Giblites',
  'Hormuzi.name': 'Hormuzi',
  'Hormuzi.nation': 'Hormuz',
  'Hormuzi.plural': 'Hormuzis',
  'Venetian.name': 'Venetian',
  'Venetian.nation': 'Venice',
  'Venetian.plural': 'Venetians',
  'Singaporean.name': 'Singaporean',
  'Singaporean.nation': 'Singapore',
  'Singaporean.plural': 'Singaporeans',
  'Sidonian.name': 'Sidonian',
  'Sidonian.nation': 'Sidon',
  'Sidonian.plural': 'Sidonians',
  'Ragusan.name': 'Ragusan',
  'Ragusan.nation': 'Ragusa',
  'Ragusan.plural': 'Ragusans',
  'Vatican.name': 'Vatican',
  'Vatican.nation': 'Vatican City',
  'Vatican.plural': 'Vatican citizens',
  'Leader.LouiseHippolyte.name': 'Louise Hippolyte',
  'Leader.AlbertIOfMonaco.name': 'Albert I of Monaco',
  'Leader.RainierIII.name': 'Rainier III',
  'Leader.Ahiram.name': 'Ahiram',
  'Leader.RibHadda.name': 'Rib-Hadda',
  'Leader.Yehawmilk.name': 'Yehawmilk',
  'Leader.BahauddinAyaz.name': 'Bahauddin Ayaz',
  'Leader.TuranShah.name': 'Turan Shah',
  'Leader.SaifAdDin.name': 'Saif ad-Din',
  'Leader.PietroIIOrseolo.name': 'Pietro II Orseolo',
  'Leader.EnricoDandolo.name': 'Enrico Dandolo',
  'Leader.FrancescoFoscari.name': 'Francesco Foscari',
  'Leader.LeeKuanYew.name': 'Lee Kuan Yew',
  'Leader.YusofIshak.name': 'Yusof Ishak',
  'Leader.SangNilaUtama.name': 'Sang Nila Utama',
  'Leader.EshmunazarII.name': 'Eshmunazar II',
  'Leader.Amoashtart.name': 'Amoashtart',
  'Leader.Abdalonymus.name': 'Abdalonymus',
  'Leader.RectorOfRagusa.name': 'Rector of Ragusa',
  'Leader.JohnXXIII.name': 'John XXIII',
  'Leader.JuliusII.name': 'Julius II',
  'Leader.PiusXI.name': 'Pius XI',
});

i18next.addResources('en', 'addon', {
  'city-states.name': 'City states',
  'city-states.description':
    'Add city states to a game: players that hold a single city and never become an empire. There are eight nations that only ever play as one, among them Monaco, Venice and Singapore, or any civilization can be one. Gifts of gold make you their friend or ally, for science, gold, production or luxuries in return. With Religion as well, some give faith.',
});

// The types a city state can be, each by what it gives its friends.
i18next.addResources('en', 'civilization', {
  'CityStateType.ScienceCityState.name': 'Science',
  'CityStateType.GoldCityState.name': 'Gold',
  'CityStateType.ProductionCityState.name': 'Production',
  'CityStateType.LuxuriesCityState.name': 'Luxuries',
  // With the Religion add-on (`city-states-religion`).
  'CityStateType.FaithCityState.name': 'Faith',
});

const nation = '$t({{civilization}}.nation, { "ns": "civilization" })';

i18next.addResources('en', 'default', {
  'Belief.name.SharedAltarsBelief': 'Shared Altars',
  'Belief.text.SharedAltarsBelief':
    'The founder’s influence with each city state following the religion fades half as fast.',
  'CityStates.notice.view': `View relationship with ${nation}`,
  'CityStates.report.title': 'City states',
  'CityStates.report.none': 'We haven’t met any city states.',
  'CityStates.report.choose': 'Choose one to send it gifts, or make peace.',
  'CityStates.report.open': 'See {{nation}}',
  'CityStates.report.name': 'Name',
  'CityStates.report.how':
    'Its friends have at least {{friend, number}} influence. Its ally has the most, and at least {{ally, number}}. Gifts bring influence, which fades each turn.',
  'CityStates.report.status': 'Status',
  'CityStates.report.status-none': 'Neutral',
  'CityStates.report.status-angry': 'Angry',
  'CityStates.report.status-friend': 'Friends',
  'CityStates.report.status-ally': 'Allies',
  'CityStates.report.status-war': 'At war',
  'CityStates.report.not-now':
    'We can only deal with city states on our own turn.',
  'CityStates.report.type': 'Type',
  'CityStates.report.influence': 'Our influence',
  'CityStates.report.amount': '{{influence, number}}',
  'CityStates.report.amount-changing':
    '{{influence, number}} ({{change, number(signDisplay: exceptZero)}} / turn)',
  'CityStates.report.land-costs':
    'Each turn we end with military units on its land, however many, costs us {{cost, number}} influence. Our other units can come and go.',
  'CityStates.report.land-now':
    'We have military units on its land. Each turn we end with any there costs us {{cost, number}} influence.',
  'CityStates.report.land-free': 'All our units can come and go on its land.',
  'CityStates.report.ally': 'Ally',
  'CityStates.report.no-ally': 'None',
  'CityStates.report.ally-us': 'Us',
  'CityStates.report.ally-unmet': 'A civilization we haven’t met',
  'CityStates.report.gives-friend': 'Gives a friend',
  'CityStates.report.gives-ally': 'Gives its ally',
  'CityStates.report.in-capital': '+{{amount, number}} in the capital',
  'CityStates.report.in-largest_one': '+{{amount, number}} in the largest city',
  'CityStates.report.in-largest_other':
    '+{{amount, number}} in each of the {{count, number}} largest cities',
  'CityStates.report.peace-now':
    'We are at war with it. It is ready to make peace.',
  'CityStates.report.peace-in_one':
    'We are at war with it. It will make peace once we go 1 more turn without attacking it.',
  'CityStates.report.peace-in_other':
    'We are at war with it. It will make peace once we go {{count, number}} more turns without attacking it.',
  'CityStates.report.make-peace': 'Make peace',
  'CityStates.report.give':
    'Give {{gold, number}} gold for {{influence, number}} influence',
});

i18next.addResources('en', 'notification', {
  'CityStates.met.title': `We have met ${nation}, a city state`,
  'CityStates.met.body': `We have met ${nation}, a city state. Type: $t(CityStateType.{{type}}.name, { "ns": "civilization" }). It is at peace with us. Send it gifts from the City states report to become its friend.`,
  'CityStates.met.title_welcome': `${nation} welcomes us with {{gold, number}} gold`,
  'CityStates.met.body_welcome': `We have met ${nation}, a city state, which welcomes us with a gift of {{gold, number}} gold. Type: $t(CityStateType.{{type}}.name, { "ns": "civilization" }). It is at peace with us. Send it gifts from the City states report to become its friend.`,
  'CityStates.present.title': `A gift from ${nation}`,
  'CityStates.present.body': `${nation} has sent us a gift.`,
  'CityStates.present.body_Gold': `${nation} has sent us a gift of {{amount, number}} gold.`,
  'CityStates.standing.title_friend': `Friends with ${nation}`,
  'CityStates.standing.title_ally': `Allied with ${nation}`,
  'CityStates.standing.title_fallen': `${nation} has fallen`,
  'CityStates.standing.title_war': `At war with ${nation}`,
  'CityStates.standing.title_outdone': `No longer allied with ${nation}`,
  'CityStates.standing.title_outdone-unmet': `No longer allied with ${nation}`,
  'CityStates.standing.title_not-ally': `No longer allied with ${nation}`,
  'CityStates.standing.title_not-friend': `No longer friends with ${nation}`,
  'CityStates.standing.body_friend': `We are now friends with ${nation}.`,
  'CityStates.standing.body_ally': `We are now the ally of ${nation}.`,
  'CityStates.standing.body_fallen': `The city state of ${nation} has fallen, and our influence there is gone.`,
  'CityStates.standing.body_war': `We have gone to war with ${nation}, and are its friends no longer.`,
  'CityStates.standing.body_outdone': `The $t({{ally}}.plural, { "ns": "civilization" }) have taken our place as the ally of ${nation}.`,
  'CityStates.standing.body_outdone-unmet': `A civilization we haven’t met has taken our place as the ally of ${nation}.`,
  'CityStates.standing.body_not-ally': `Our influence has fallen, and we are no longer the ally of ${nation}.`,
  'CityStates.standing.body_not-friend': `Our influence has fallen, and we are no longer friends with ${nation}.`,
  'CityStates.on-land.title': `On the land of ${nation}`,
  'CityStates.on-land.body': `We have military units on the land of ${nation}. Each turn we end with any there costs us {{cost, number}} influence, unless we become friends.`,
  'CityStates.gift.title_taken': `Gift sent to ${nation}`,
  'CityStates.gift.title_refused': `Gift to ${nation} not sent`,
  'CityStates.gift.body_taken': `Our gift has been sent to ${nation}. We now have {{influence, number}} influence there.`,
  'CityStates.gift.body_refused': `Our gift to ${nation} wasn’t sent, as something changed meanwhile. The City states report shows what we can send now.`,
  'CityStates.no-talks.title': `${nation} holds no talks`,
  'CityStates.no-talks.body': `${nation} is a city state, and won’t hold talks with our Diplomat. Gifts, and peace after a war, are made from the City states report.`,
  'CityStates.peace.title': `Peace with ${nation}`,
  'CityStates.peace.body': `We have made peace with ${nation}.`,
});
