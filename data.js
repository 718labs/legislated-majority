// The Legislated Majority — data
// Anchor points from Census historical series, DHS Yearbook, Pew Research, MPI, TRAC.
// Values between anchors are interpolated for animation; anchors are the cited figures.
const DATA = {
  // Population share anchors (%): [year, WhiteNH, Black, Hispanic, Asian, NativeOther, totalPopMillions]
  popShare: [
    [1790,80.7,19.3,0,0,0,3.9],[1850,84.3,15.7,0,0,0,23.2],[1900,86.8,11.6,0.4,0.2,0.4,76.2],
    [1920,85.7,9.9,1.3,0.2,0.3,106.5],[1940,89.8,9.8,1.4,0.2,0.3,132.2],[1960,85.4,10.5,3.2,0.5,0.4,179.3],
    [1980,79.6,11.5,6.4,1.5,0.8,226.5],[2000,69.1,12.3,12.5,3.6,1.0,281.4],[2010,63.7,12.2,16.3,4.7,1.2,308.7],
    [2020,57.8,12.1,18.7,6.0,1.5,331.4]
  ],
  groups: [
    {key:'white',label:'White (non-Hispanic)',color:'#c9a227'},
    {key:'black',label:'Black American',color:'#4a6fa5'},
    {key:'hisp',label:'Hispanic / Latino',color:'#1f8a7a'},
    {key:'asian',label:'Asian American',color:'#b03a3a'},
    {key:'native',label:'Native & other',color:'#b5651d'}
  ],
  heroLaws: [
    {year:1790,label:'1790 Naturalization Act',type:'closed'},
    {year:1882,label:'1882 Chinese Exclusion',type:'closed'},
    {year:1924,label:'1924 quotas',type:'closed'},
    {year:1965,label:'1965 Hart–Celler',type:'open'},
    {year:1990,label:'1990 Diversity Visa',type:'open'}
  ],
  laws: [
    {year:1790,name:'Naturalization Act',type:'closed',tags:['closed','citizenship'],who:'Citizenship limited to "free white persons."',effect:'Black, Native, and Asian immigrants could not naturalize — the racial gate was written into the first citizenship law.'},
    {year:1882,name:'Chinese Exclusion Act',type:'closed',tags:['closed'],who:'Barred Chinese laborers; first federal law to exclude a group by race/nationality.',effect:'Chinese arrivals collapsed; renewed repeatedly, made permanent in 1904.'},
    {year:1907,name:"Gentlemen's Agreement",type:'closed',tags:['closed'],who:'Japan agreed to stop issuing passports to laborers bound for the US.',effect:'Japanese immigration fell sharply; exclusion by diplomacy instead of statute.'},
    {year:1917,name:'Asiatic Barred Zone',type:'closed',tags:['closed'],who:'Banned immigration from most of Asia and the Pacific Islands; added a literacy test.',effect:'Nearly all Asian immigration stopped; literacy test also cut Southern/Eastern European arrivals.'},
    {year:1921,name:'Emergency Quota Act',type:'closed',tags:['closed'],who:'First numerical caps: 3% of each nationality counted in the 1910 census.',effect:'Total immigration cut roughly in half; the template for 1924.'},
    {year:1924,name:'Immigration Act (Johnson–Reed)',type:'closed',tags:['closed'],who:'Quotas keyed to the 1890 census: Britain 65,721 slots; Germany 25,957; Italy 5,802; Greece 307; China, Japan, India effectively zero.',effect:'Southern/Eastern European and Asian immigration nearly ended for four decades; the ethnic mix was frozen by design.'},
    {year:1924,name:'Indian Citizenship Act',type:'open',tags:['open','citizenship'],who:'Granted citizenship to all Native Americans born in the US.',effect:'Ended a century in which the first peoples were treated as foreign nations, not citizens.'},
    {year:1943,name:'Magnuson Act',type:'open',tags:['open','citizenship'],who:'Repealed Chinese exclusion; Chinese could naturalize; quota set at 105/year.',effect:'Symbolic opening — the quota was a token, but the racial bar to citizenship fell.'},
    {year:1952,name:'McCarran–Walter Act',type:'open',tags:['open','citizenship'],who:'Ended racial bars to naturalization; Japanese and Korean immigrants could finally become citizens.',effect:'Quota system kept, but no group was any longer legally ineligible for citizenship by race.'},
    {year:1965,name:'Hart–Celler Act',type:'open',tags:['open'],who:'Abolished national-origins quotas; family reunification and skills became the criteria.',effect:'Immigration from Asia and Latin America surged; the demographic reversal begins here.'},
    {year:1986,name:'Immigration Reform and Control Act',type:'open',tags:['open','closed'],who:'Legalized ~2.7 million undocumented immigrants; sanctioned employers who hired them.',effect:'Largest legalization in US history, paired with the start of modern worksite enforcement.'},
    {year:1990,name:'Immigration Act & Diversity Visa',type:'open',tags:['open'],who:'Raised legal immigration; created the diversity lottery for underrepresented countries.',effect:'Legal immigration reached its highest sustained levels since the 1910s.'},
    {year:1996,name:'IIRIRA',type:'closed',tags:['closed'],who:'Expanded deportable offenses, mandatory detention, and bars on re-entry.',effect:'Deportations climbed steeply through the 2000s under both parties.'},
    {year:2017,name:'Travel ban (executive orders)',type:'closed',tags:['closed'],who:'Suspended entry from several majority-Muslim countries; upheld by the Supreme Court in 2018.',effect:'Refugee admissions fell to record lows; reversed in 2021.'},
    {year:2025,name:'Enforcement expansion',type:'closed',tags:['closed'],who:'Mass-deportation campaign: expanded ICE detention, workplace and community raids, curtailed asylum access.',effect:'Detention population reported at record levels in 2025; long-run demographic effect still unfolding.'}
  ],
  // Citizenship matrix: decade start -> status. 1 = could naturalize/be citizen, 0 = barred, 2 = partial/national status
  matrixDecades: [1790,1830,1870,1900,1920,1940,1950,1960,2000],
  matrix: [
    {group:'NW European',from:1790,note:'Eligible from the first naturalization law.'},
    {group:'S/E European',from:1790,note:'Legally "white" and eligible, though quotas later kept most out.'},
    {group:'Black American',from:1870,note:'Citizenship by the 14th Amendment (1868); naturalization opened 1870.'},
    {group:'Mexican',from:1790,note:'Legally classified white and could naturalize — yet ~1M people, many citizens, were repatriated in the 1930s.'},
    {group:'Native American',from:1924,note:'Citizenship granted to all US-born Native people in 1924.'},
    {group:'Chinese',from:1943,note:'Barred 1790–1943; Magnuson Act opened naturalization with a 105/yr quota.'},
    {group:'Filipino',from:1946,special:{1900:2,1920:2,1940:0},note:'US nationals 1898–1934 (could migrate freely, not citizens); "aliens ineligible to citizenship" 1934; naturalization 1946.'},
    {group:'Indian',from:1946,note:'United States v. Thind (1923): Indians ruled not "white"; naturalization opened 1946.'},
    {group:'Japanese',from:1952,note:'Ineligible to naturalize until McCarran–Walter, 1952 — including Issei who had lived here 50 years.'},
    {group:'Korean',from:1952,note:'Barred as Asian immigrants until 1952.'}
  ],
  // Arrivals anchors, thousands per year by origin: [year, {country: k}]
  arrivals: [
    [1820,{Ireland:6,Britain:5,Germany:2}],[1850,{Ireland:120,Germany:110,Britain:40,China:5}],
    [1880,{Germany:110,Ireland:65,Britain:55,Scandinavia:30,China:15}],
    [1900,{Italy:100,'Russia / E. Europe':90,Germany:30,Ireland:35,Japan:12}],
    [1914,{Italy:283,'Russia / E. Europe':255,Britain:60,Germany:35,Greece:35}],
    [1935,{Canada:8,Mexico:5,Germany:5,Britain:4,Italy:3}],
    [1960,{Mexico:35,Germany:25,Britain:20,Italy:15,Cuba:15}],
    [1980,{Mexico:90,Vietnam:45,Philippines:40,Korea:30,China:25}],
    [2000,{Mexico:175,China:45,India:42,Philippines:42,'Dominican Rep.':35}],
    [2023,{Mexico:180,India:78,China:53,'Dominican Rep.':51,Philippines:49}]
  ],
  countryColors: {Ireland:'#2e7d4f',Britain:'#c9a227',Germany:'#8a6d1f',China:'#b03a3a',Scandinavia:'#7a9e43',Italy:'#d4a017','Russia / E. Europe':'#a67c2e',Japan:'#c65b5b',Greece:'#b5651d',Canada:'#9a9a9a',Mexico:'#1f8a7a',Cuba:'#2aa198',Vietnam:'#c0392b',Philippines:'#d46a6a',Korea:'#e07a5f',India:'#7a5fb0','Dominican Rep.':'#17a589'},
  quota: [ // [country, 1924 quota, 1914 arrivals]
    ['Britain',65721,60000],['Germany',25957,35000],['Italy',5802,283000],
    ['Russia / E. Europe',2784,255000],['Greece',307,35000],['Japan',0,9000]
  ],
  // Slopes verified 2026-12-19: Chinese 39,579 (1882) -> 279 (1884), Chen, J. Human Capital 2015;
  // Japanese immigrant aliens admitted 30,824 (FY1907) -> 3,275 (FY1909), Statistical Abstract (Commissioner General of Immigration);
  // Italian 283,738 (1914) -> 6,203 (1925), DHS Yearbook historical table via Cleveland State Italian Americans Table A.
  slopes: [
    {title:'1882 — Chinese Exclusion',group:'Chinese arrivals',before:39579,after:279,beforeLabel:'1882',afterLabel:'1884'},
    {title:"1907 — Gentlemen's Agreement",group:'Japanese immigrant aliens admitted',before:30824,after:3275,beforeLabel:'1907',afterLabel:'1909'},
    {title:'1924 — National-origins quotas',group:'Italian arrivals',before:283738,after:6203,beforeLabel:'1914',afterLabel:'1925'}
  ],
  origins: { // share of immigrants by region of birth
    y1960:[['Europe & Canada',84,'#c9a227'],['Latin America',6,'#1f8a7a'],['Asia',5,'#b03a3a'],['Other',5,'#9a9a9a']],
    y2023:[['Latin America',50,'#1f8a7a'],['Asia',31,'#b03a3a'],['Europe & Canada',13,'#c9a227'],['Other',6,'#9a9a9a']]
  },
  foreignBorn: [[1850,9.7],[1870,14.4],[1890,14.8],[1910,14.7],[1930,11.6],[1950,6.9],[1970,4.7],[1990,7.9],[2000,11.1],[2010,12.9],[2023,14.3]],
  projection: [ // [year, WhiteNH, Hispanic, Asian, Black] % — Pew/Census mid-range approx
    [2020,57.8,18.7,6.0,12.1],[2030,54,21.5,7.5,12.5],[2040,50,24,9.5,12.8],[2045,48.5,25.5,10.5,13],
    [2055,46,27,12,13],[2065,44,28,14,13]
  ],
  removals: [[1990,30],[2000,188],[2005,246],[2010,392],[2013,438],[2016,340],[2019,267],[2020,185],[2021,59],[2023,170],[2024,271]], // thousands, DHS formal removals
  detention: [[2015,28],[2017,38],[2019,55],[2020,34],[2021,15],[2022,22],[2024,38],[2025,60]] // avg daily population, thousands; 2025 reported
};
if (typeof module !== 'undefined') module.exports = DATA;
