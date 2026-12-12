"""Hand-checked incidents, hazards and sources for the German International School Washington D.C.

Times are local clock time (America/New_York). `r` is the radius of the affected area in km and is
an estimate unless the text says otherwise. `unklar` marks county power outages whose mapped area is
not published: they count through the share of county customers affected, not as a hit at the school.
"""
NCEI = 'https://www.ncei.noaa.gov/pub/data/swdi/stormevents/csvfiles/'
EAGLE = 'https://doi.org/10.13139/ORNLNCCS/1975202'
DERECHO = 'https://montgomerycountymd.gov/opi/resources/files/pdf/6-29-2012_derecho_overview_powerpoint.pdf'
GHCN = 'https://www.ncei.noaa.gov/pub/data/ghcn/daily/by_station/'
MCPS = 'https://ww2.montgomeryschoolsmd.org/departments/regulatoryaccountability/SafetyGlance/currentyear/schools/county.pdf'
MCPSN = 'https://ww2.montgomeryschoolsmd.org/annualreport/2022/'
IEM = 'https://mesonet.agron.iastate.edu/json/sbw_by_point.py?lon=-77.1773&lat=39.0109'
AQS = 'https://aqs.epa.gov/aqsweb/airdata/download_files.html'
WAPO = 'https://github.com/washingtonpost/data-school-shootings'
NCES = 'https://nces.ed.gov/fastfacts/display.asp?id=84'
EOP = 'https://www.fbi.gov/file-repository/rems-k-12-guide-508.pdf'
OPC = 'https://opc.maryland.gov/Portals/0/Files/Publications/Others/20250708%20-%20OPC%20Comments%20-%20CN%209353.pdf'
WIKI_NAT = 'https://en.wikipedia.org/wiki/Quicken_Loans_National'
WIKI_CCC = 'https://en.wikipedia.org/wiki/Congressional_Country_Club'
NTSBDB = 'https://data.ntsb.gov/avdata'

E = []
def ev(id, art, titel, start, end, text, q, **k): E.append(dict(id=id, art=art, titel=titel, start=start, end=end, text=text, q=q, **k))
CW = dict(stadtweit=1)

# ---------- power: storms before or outside the outage data set (which starts in November 2014 and ends in 2025) ----------
ev('P2010-07-25', 'power', 'Severe thunderstorm outage, July 2010', '2010-07-25T15:00', '2010-07-30',
   'A line of storms with gusts of 60 to 70 mph, locally 80 to 90 mph, felled hundreds of trees. Pepco still counted more than 240,500 customers without power early the next morning across Washington, Montgomery and Prince George’s counties. Press reports put the peak at about 301,000.',
   [['The Daily Record, July 26, 2010', 'https://thedailyrecord.com/2010/07/26/power-outages-grip-region-in-wake-of-powerful-storms/'], ['National Weather Service, event review', 'https://www.weather.gov/lwx/events_20100725'], ['AP via The Washington Times, July 28, 2010', 'https://m.washingtontimes.com/news/2010/jul/28/pepco-powerless-customers-days-later/']],
   stadtweit=1, unklar=1, std=96, anteil=.39, geschaetzt=1, zahl=['Customers out', 'about 301,000 in the whole Pepco area'],
   hinweis='No official peak for Montgomery County was found. The county share used here (39%) is the share of the whole Pepco area and is probably too low, because reports say most of the remaining outages were in Montgomery County.')
ev('P2011-01-26', 'power', 'Wet snow and thunder, January 2011', '2011-01-26T17:00', '2011-01-31',
   'Heavy wet snow on the evening commute broke branches and lines. Over 124,000 Montgomery County Pepco customers lost power, some for as long as five days.',
   [['Montgomery County Council packet, February 7, 2011', 'https://www.montgomerycountymd.gov/COUNCIL/Resources/Files/agenda/cm/2011/110207/20110207_TE1.pdf'], ['CBS Baltimore / AP', 'https://www.cbsnews.com/baltimore/news/pepco-still-dealing-with-4400-outages/']],
   stadtweit=1, unklar=1, std=72, anteil=.352, zahl=['Customers out', 'over 124,000 in the county'])
ev('P2011-08-28', 'power', 'Hurricane Irene, August 2011', '2011-08-27T20:00', '2011-08-30',
   'Pepco counted 220,000 customers without power at the height of the storm, 65,000 of them in Montgomery County.',
   [['CBS Baltimore / AP, August 28, 2011', 'https://www.cbsnews.com/baltimore/news/pepco-says-prince-georges-hardest-hit-by-storm/']],
   stadtweit=1, unklar=1, std=36, anteil=.185, zahl=['Customers out', '65,000 in the county'])
ev('P2012-06-29', 'power', 'Derecho, June 2012', '2012-06-29T22:30', '2012-07-08T04:30',
   'A fast-moving windstorm cut power to about three quarters of the county: 238,000 of 309,583 Pepco customers, plus 13,622 BGE and 9,823 FirstEnergy customers. 550 of 800 traffic signals failed and both water plants lost power. On July 5 at 2:15 p.m., 15,508 county outages remained.',
   [['Montgomery County, derecho overview', DERECHO], ['Patch, Pepco self-assessment', 'https://patch.com/maryland/kensington/pepco-self-assessment-defends-storm-response'], ['U.S. Department of Energy review', 'https://www.energy.gov/oe/articles/review-power-outages-and-restoration-following-june-2012-derecho-0']],
   stadtweit=1, unklar=1, std=72, anteil=.743, zahl=['Customers out', '261,445 in the county'],
   hinweis='Pepco later gave a higher county peak of 252,018 customers. The full repair took about ten days; 72 hours is used here as a typical outage, which is an assumption. School was already out for the summer.')
ev('P2012-10-29', 'power', 'Hurricane Sandy, October 2012', '2012-10-29T18:00', '2012-10-31T21:12',
   'Nearly 23,000 Pepco customers in the county were without power at the height of the storm. Pepco reported full restoration on October 31 at 9:12 p.m. Public schools closed for two days.',
   [['Patch, county executive on the recovery', 'https://patch.com/maryland/gaithersburg/leggett-we-re-going-back-to-normal-operations'], ['Montgomery Community Media, Pepco statement', 'https://archive.mymcmedia.org/?p=57509'], ['WTOP, outage numbers', 'https://wtop.com/news/2012/10/power-outage-numbers-in-dc-maryland-and-northern-virginia']],
   stadtweit=1, unklar=1, std=30, anteil=.065, zahl=['Customers out', 'nearly 23,000 in the county'])
ev('P2026-11-26', 'power', 'Thanksgiving windstorm 2026', '2026-11-26T11:00', '2026-11-27T06:00',
   'Wind brought down trees and lines on Thanksgiving Day. Pepco counted 18,779 county customers without power around 1:30 p.m. and 15,207 at 11 p.m.',
   [['WJLA, November 26, 2026', 'https://wjla.com/news/local/dmv-storm-damage-thanksgiving-windstorm-power-outages-dominion-pepco-fallen-trees-damaged-homes-power-lines-ocean-city-maryland-montgomery-county-fairfax-prince-george-cleanup-road-closures-holiday'], ['FOX 5 DC, November 26, 2026', 'https://fox5dc.com/news/thousands-without-power-dc-maryland-virginia-thanksgiving-storm']],
   stadtweit=1, unklar=1, std=12, anteil=.047, geschaetzt=1, zahl=['Customers out', '18,779 in the county'],
   hinweis='Start and end are approximate. Only the two counts and their times are documented.')

# Extra text for outages taken from the data set, keyed by start date
POWER_NOTE = {
 '2018-03-02': ('Windstorm outage, March 2018', 'A two-day windstorm. Dulles Airport recorded a gust of 71 mph.', []),
 '2022-11-27': ('Plane hits transmission line, November 2022', 'A small plane flew into high-voltage lines near the Montgomery County Airpark in Gaithersburg. The lines had to be switched off until the two people on board were freed. Public schools closed the next day.', [['NBC News', 'https://www.nbcnews.com/news/us-news/small-plane-2-dangles-maryland-power-tower-rcna58895'], ['Maryland State Police', 'https://news.maryland.gov/msp/2022/11/27/state-police-on-scene-of-plane-crash-in-montgomery-county/']]),
 '2023-07-29': ('Severe thunderstorm outage, July 2023', 'Pepco spoke of 70,000 affected customers in the county over the whole storm. On the following Monday at 10 a.m., 2,531 were still without power. The weather service recorded numerous trees down in Potomac.', [['Montgomery Community Media', 'https://mymcmedia.org/montgomery-county-recovering-from-weekend-storms']]),
 '2025-06-19': ('Severe thunderstorm outage, June 2025', 'A short, violent storm hit Potomac, Cabin John and Bethesda hardest. Numerous large trees fell along River Road, less than a mile from the school.', [['The MoCo Show', 'https://mocoshow.com/?p=111376']]),
}

# ---------- water ----------
ev('A2008-06-15', 'water', 'Boil water advisory outside the Beltway, June 2008', '2008-06-15', '2008-06-18',
   'A large main broke in Rockville. Large parts of the county outside the Beltway lost pressure, and the utility told everyone there to boil water for about three days. The school lies in that area.',
   [['WSSC notice of June 16, 2008 (copy on a private blog)', 'https://diyfilmmaker.blogspot.com/2008/06/dont-drink-tap-water-in-some-parts-of.html'], ['The Washington Times, December 24, 2008 (mentions the June break)', 'https://www.washingtontimes.com/news/2008/dec/24/crews-start-repairs-on-broken-water-main-in-bethes/']],
   lat=39.08, lon=-77.21, r=16, anteil=.8, geschaetzt=1, hinweis='The official notice is only preserved as a copy. The circle stands for “Montgomery County outside the Beltway”; the end date is an estimate from the three-day advice in the notice.')
ev('A2008-12-23', 'water', 'River Road water main break, December 2008', '2008-12-23T08:00', '2008-12-24',
   'A 66-inch water main burst under River Road. Nine motorists were rescued from the flood by boat and helicopter. Schools in the county closed early because of widespread water outages, and a hospital had to divert ambulances because of low pressure.',
   [['CBS News', 'https://www.cbsnews.com/news/water-main-break-swamps-drivers-in-md/'], ['The Washington Times, December 24, 2008', 'https://www.washingtontimes.com/news/2008/dec/24/crews-start-repairs-on-broken-water-main-in-bethes/']],
   lat=38.9992, lon=-77.1741, r=5, geschaetzt=1, hinweis='The exact position on River Road and the area without water are estimated. Whether the school itself lost water is not known.')
ev('A2010-07-01', 'water', 'Mandatory water restrictions, July 2010', '2010-07-01', '2010-07-05',
   'Sensors warned that a large concrete main in Potomac was about to fail, so the utility shut it down. All customers had to cut water use over the holiday weekend.',
   [['Montgomery County Daily (copy of press report)', 'https://montgomerycountydaily.blogspot.com/2010/07/potomac-water-main-shut-down-after.html'], ['Washington Examiner', 'https://www.washingtonexaminer.com/?p=959926']], geschaetzt=1, hinweis='Start and end dates are approximate.', **CW)
ev('A2013-03-18', 'water', 'Chevy Chase water main break, March 2013', '2013-03-18T20:00', '2013-03-23',
   'A 60-inch main broke near Connecticut Avenue and drained storage tanks. All customers in both counties had to restrict water use until Saturday, March 23.',
   [['WTOP, March 18, 2013', 'https://wtop.com/news/2013/03/wssc-customers-under-mandatory-water-restrictions-after-60-inch-water-main-break'], ['CBS Baltimore', 'https://www.cbsnews.com/baltimore/news/water-main-break-restrictions-lifted-in-dc-suburbs']], **CW)
ev('A2022-08-12', 'water', 'Boil water advisory Cabin John and Glen Echo, August 2022', '2022-08-12', '2022-08-13',
   'About 2,200 customers in Cabin John and Glen Echo had to boil their water after a main break.',
   [['FOX 5 Washington, August 2022', 'https://www.fox5dc.com/news/boil-water-advisory-issued-for-parts-of-montgomery-county-following-water-main-break'], ['Montgomery Community Media, August 13, 2022', 'https://www.mymcmedia.org/boil-water-advisory-issued-for-cabin-john-and-glen-echo-areas/']],
   lat=38.9747, lon=-77.1617, r=1.8, geschaetzt=1, zahl=['Customers', 'about 2,200'], hinweis='The radius is estimated from the two place names. The start date is approximate.')
ev('A2026-01-27', 'water', 'Essential-use-only request, January 2026', '2026-01-27T11:15', '2026-02-02',
   'Extreme cold caused dozens of main breaks at once and slowed both treatment plants. WSSC Water asked all 1.9 million customers to use water only for essential purposes. On January 30 it counted 360 breaks and leaks since the start of the year.',
   [['WSSC Water, January 27, 2026', 'https://www.wsscwater.com/news/2026/january/urgent-essential-water-use-only-request-issued-all-wssc-water-customers-due'], ['WSSC Water, January 30, 2026', 'https://www.wsscwater.com/news/2026/january/update-150-pm-friday-january-30-2026-essential-water-use-only-request-expected']], geschaetzt=1, hinweis='The end date is approximate: on January 30 the request was expected to last through the weekend.', **CW)
ev('A2026-09-29', 'water', 'Potomac water plant electrical fault, September 2026', '2026-09-29', '2026-09-30',
   'An internal electrical fault stopped the Potomac Water Filtration Plant. All 1.9 million customers were told to use water only for essential purposes. The state lifted the restriction the next day.',
   [['Maryland Department of the Environment, September 30, 2026', 'https://news.maryland.gov/mde/2026/09/30/all-water-restrictions-lifted-for-wssc-water-customers/'], ['FOX 5 DC', 'https://www.fox5dc.com/news/wssc-water-plant-outage-under-review-montgomery-county-council']], **CW)
ev('A2026-11-26', 'water', 'Essential-use-only request on Thanksgiving 2026', '2026-11-26T14:30', '2026-11-27',
   'Storm-related power problems at the filtration plants led to a request to all 1.9 million customers to limit water use. The water stayed safe to drink.',
   [['Newsweek, November 26, 2026', 'https://www.newsweek.com/nearly-2-million-told-to-limit-water-use-on-thanksgiving-12772061']], geschaetzt=1, hinweis='The end date is approximate.', **CW)

# ---------- explosions, gas, hazardous materials ----------
ev('G2016-08-10', 'hazmat', 'Apartment building explosion, Silver Spring 2016', '2016-08-10T23:51', '2016-08-11T06:00',
   'Natural gas from a failed indoor regulator exploded in an apartment building. Seven residents died and 65 were taken to hospital.',
   [['National Transportation Safety Board', 'https://www.ntsb.gov/investigations/Pages/DCA16FP003.aspx']], lat=38.9985, lon=-77.0010, r=.4, geschaetzt=1)
ev('G2017-12-04', 'hazmat', 'Gas leak at Montgomery College, Germantown 2017', '2017-12-04T09:45', '2017-12-04T17:00',
   'A damaged 4-inch gas line led to the evacuation of as many as 1,000 students and staff, including a child care center. The leak was under control by about 11 a.m.; classes resumed at 5 p.m.',
   [['WTOP', 'https://wtop.com/montgomery-county/2017/12/large-gas-leak-montgomery-college-buildings-evacuated']], lat=39.1876, lon=-77.2484, r=.4, geschaetzt=1)
ev('G2019-03-28', 'hazmat', 'Tanker crash at the American Legion Bridge, March 2019', '2019-03-28T14:30', '2019-03-29T02:30',
   'An overturned tanker closed part of the Beltway for about 12 hours. Drivers flooded side roads in search of detours.',
   [['FOX 5 DC', 'https://www.fox5dc.com/news/american-legion-bridge-reopens-following-overturned-tanker-along-interstate-495']], lat=38.9686, lon=-77.1797, r=.8, geschaetzt=1, hinweis='The radius only covers the crash site. Traffic effects reached much further.')
ev('G2022-03-03', 'hazmat', 'Apartment building explosion, Silver Spring 2022', '2022-03-03T10:30', '2022-03-03T18:00',
   'An explosion and fire destroyed part of an apartment building and injured 14 people. Five further buildings were evacuated.',
   [['DCist, March 4, 2022', 'https://dcist.com/story/22/03/04/silver-spring-explosion-residents-safe']], lat=38.9988, lon=-77.0526, r=.4, geschaetzt=1)
ev('G2024-06-30', 'hazmat', 'Truck fire on I-495 near Bradley Boulevard, June 2024', '2024-06-30T06:22', '2024-06-30T10:44',
   'A tractor-trailer caught fire after a collision and spilled 15 to 20 barrels of crushed tungsten metal. The outer loop was diverted for more than four hours.',
   [['WTOP, June 30, 2024', 'https://wtop.com/montgomery-county/2024/06/tractor-trailer-catches-fire-more-than-a-dozen-barrels-of-metal-spill-onto-i-495']], lat=39.0135, lon=-77.1520, r=.8, geschaetzt=1, hinweis='The position is approximate (Beltway near the I-270 spur).')
ev('G2025-11-24', 'hazmat', 'Gas odor at Wootton High School, November 2025', '2025-11-24T07:20', '2025-11-24T11:30',
   'The building was evacuated moments after the first bell because of a gas odor. A failed gas regulator and a blocked vent pipe were found. Students returned the same morning.',
   [['WTOP, November 24, 2025', 'https://wtop.com/montgomery-county/2025/11/classes-resume-at-wootton-high-school-after-suspected-gas-leak']], lat=39.0764, lon=-77.1836, r=.3, geschaetzt=1, hinweis='The end time is approximate.')
ev('G2026-01-19', 'hazmat', 'Sewer collapse at Clara Barton Parkway, January 2026', '2026-01-19T20:00', '2026-03-14',
   'A 72-inch section of the Potomac Interceptor collapsed near I-495. More than 200 million gallons of wastewater reached the Potomac River. Repairs lasted until March 14. Drinking water was not affected.',
   [['DC Water', 'https://www.dcwater.com/potomac-interceptor-collapse'], ['WTOP, January 21, 2026', 'https://wtop.com/montgomery-county/2026/01/sewer-line-collapse-triggers-wastewater-spill-into-co-canal-near-clara-barton-parkway']], lat=38.9713, lon=-77.1760, r=1, geschaetzt=1, hinweis='The position is approximate. Relevant for trips to the canal and river, not for the school building.')
ev('G2026-03-19', 'hazmat', 'Sinkhole and gas leak at Germantown Elementary, March 2026', '2026-03-19T10:15', '2026-03-20',
   'A collapsed sewer pipe opened a sinkhole and caused a gas leak next to the school. Classes were canceled.',
   [['FOX 5 DC, March 19, 2026', 'https://www.fox5dc.com/news/gas-leak-sinkhole-cause-road-closures-germantown']], lat=39.1700, lon=-77.2763, r=.4, geschaetzt=1, hinweis='The end date is approximate.')

# ---------- security: only publicly documented events that led to school measures ----------
ev('S2002-10-02', 'security', 'Sniper attacks, October 2002', '2002-10-02', '2002-10-24',
   'A series of shootings in the region led public schools to keep students indoors for about three weeks and to cancel outdoor activities.',
   [['Education Week, October 2002', 'https://www.edweek.org/leadership/sniper-attacks-prompt-district-lockdowns/2002/10']], **CW)
ev('S2016-05-06', 'security', 'All public schools shelter in place, May 2016', '2016-05-06T11:45', '2016-05-06T15:20',
   'After shootings at Westfield Montgomery mall and in Aspen Hill, all 200-plus public schools were ordered to shelter in place while police searched for the gunman. The order began before noon near the mall, was extended to all schools at about 1 p.m. and ended by 3:20 p.m. The mall is 1.9 miles from the school.',
   [['NBC4 Washington', 'https://www.nbcwashington.com/news/local/Schools-Shelter-in-Place-Hospital-Locked-Down-Mall-Shooting-378432431.html']], hinweis='The order applied to public schools. What this private school did is not documented in public sources.', **CW)
ev('S2022-01-21', 'security', 'Shooting at Magruder High School, January 2022', '2022-01-21T13:00', '2022-01-21T16:00',
   'A student was shot and injured inside the school. The school was locked down for hours.',
   [['The Washington Post, school shooting database', WAPO]], lat=39.1322, lon=-77.1179, r=.5, geschaetzt=1, hinweis='Start and end times are approximate.')
ev('S2025-09-03', 'security', 'False emergency call, Rockville 2025', '2025-09-03T14:00', '2025-09-03T15:00',
   'Police responded to a false report (“swatting”) at a high school. Two schools were placed on “secure” status.',
   [['WTOP, September 3, 2025', 'https://wtop.com/montgomery-county/2025/09/two-mcps-schools-secured-after-police-report-rockville-hs-gets-a-swatting-call']], lat=39.0869, lon=-77.1188, r=1, geschaetzt=1, hinweis='The end time is approximate.')
ev('S2026-02-09', 'security', 'Shooting at Wootton High School, February 2026', '2026-02-09T14:15', '2026-02-09T17:30',
   'One student was shot and injured in a hallway. The school was locked down, and families met their children at a separate reunification site.',
   [['City of Rockville, February 9, 2026', 'https://www.rockvillemd.gov/news/2026/02/09/one-student-injured-suspect-in-custody-following-shooting-at-wootton-high-school/']], lat=39.0764, lon=-77.1836, r=.5, geschaetzt=1, hinweis='The end time is approximate.')

# ---------- phones and 911 ----------
ev('N2016-07-10', 'phones', '911 center outage, July 2016', '2016-07-10T23:10', '2016-07-11T01:10',
   'A faulty air-conditioning unit caused a power problem that took down the county’s 911 system for about two hours. Callers heard busy signals. The county executive ordered an investigation.',
   [['WTOP, July 11, 2016', 'https://wtop.com/montgomery-county/2016/07/md-county-executive-wants-investigation-into-911-outage'], ['WTOP, August 2016', 'https://wtop.com/montgomery-county/2016/08/montgomery-co-officials-face-tough-questions-over-911-outage']], hinweis='Times as given by county police. A later county audit puts the outage at about 11:08 p.m. to 12:45 a.m.', **CW)
ev('N2020-06-15', 'phones', 'T-Mobile outage, June 2020', '2020-06-15T12:33', '2020-06-16T00:46',
   'A nationwide outage of calls and texts that lasted over twelve hours and also affected calls to 911.',
   [['Federal Communications Commission, staff report', 'https://docs.fcc.gov/public/attachments/DOC-367699A1.pdf'], ['Benton Institute, summary', 'https://www.benton.org/headlines/june-15-2020-t-mobile-network-outage-report']], geschaetzt=1, hinweis='Only customers of this carrier were affected directly.', **CW)
ev('N2024-02-22', 'phones', 'Cellular outage, February 2024', '2024-02-22T04:00', '2024-02-22T15:10',
   'A nationwide cellular outage, mainly AT&T. County police asked residents to use a landline or text 911 in an emergency.',
   [['MoCo360, February 22, 2024', 'https://moco360.media/2024/02/22/county-police-use-landline-or-text-911-for-emergencies-during-ongoing-cellular-outages/']], geschaetzt=1, hinweis='The start time is approximate.', **CW)
ev('N2024-09-30', 'phones', 'Verizon outage, September 2024', '2024-09-30T10:00', '2024-09-30T19:18',
   'Phones of many Verizon customers showed “SOS” for hours. Washington was among the areas with many reports.',
   [['Engadget, September 30, 2024', 'https://www.engadget.com/mobile/smartphones/verizon-says-its-network-is-fully-restored-following-an-hours-long-outage-194833420.html'], ['9to5Mac, September 30, 2024', 'https://9to5mac.com/2024/09/30/verizon-is-down-outage/']], geschaetzt=1, hinweis='Only customers of this carrier were affected.', **CW)
ev('N2026-01-14', 'phones', 'Verizon outage, January 2026', '2026-01-14T12:00', '2026-01-14T22:15',
   'A nationwide cellular outage on a school day, with more than 460,000 reports within the first hour and a half.',
   [['FOX 5 DC, January 14, 2026', 'https://www.fox5dc.com/news/verizon-outage-users-report-stuck-sos-mode']], geschaetzt=1, hinweis='Only customers of this carrier were affected. The end time comes from press summaries.', **CW)

# ---------- winter storms that closed public schools for three or more school days ----------
ev('C2010-02-05', 'winter', 'Two blizzards, February 2010', '2010-02-05', '2010-02-15',
   'Two blizzards within a week. Dulles Airport measured 32 inches on February 5 and 6 and another 7 inches on February 10. Public schools lost nine school days that winter.',
   [['Education Week, February 2010', 'https://www.edweek.org/education/updated-snow-storms-blow-away-school-days/2010/02'], ['School Bus Fleet, February 12, 2010', 'https://www.schoolbusfleet.com/news/snowmaggeddon-closes-schools-sidelines-buses'], ['NOAA daily weather data, Dulles', GHCN]], geschaetzt=1, hinweis='The exact first and last closure days are not documented in the sources used here.', **CW)
ev('C2016-01-22', 'winter', 'Blizzard of January 2016', '2016-01-22', '2016-01-31',
   'Dulles Airport measured 22.1 inches of snow on January 23. Public schools stayed closed through Friday, January 29.',
   [['Montgomery Community Media, snow blog', 'https://archive.mymcmedia.org/?p=234539'], ['Patch, back to class Monday', 'https://patch.com/maryland/bethesda-chevychase/reminder-montgomery-schools-back-class-monday'], ['NOAA daily weather data, Dulles', GHCN]], **CW)
ev('C2025-01-06', 'winter', 'Snow closure, January 2025', '2025-01-06', '2025-01-08',
   'Public schools closed on Monday, Tuesday and Wednesday, January 6 to 8, which used up the two spare days in the calendar.',
   [['Montgomery County Public Schools, January 23, 2025', 'https://ww2.montgomeryschoolsmd.org/departments/publicinfo/community/school-year-2024-2025/Community-Update-20250123.html']], **CW)
ev('C2026-01-25', 'winter', 'Snow and ice storm, January 2026', '2026-01-25', '2026-02-02',
   'After a snow and ice storm on Sunday, January 25, extreme cold kept roads and sidewalks blocked. Public schools stayed closed at least from Tuesday, January 27 to Friday, January 30 and again on Monday, February 2.',
   [['Montgomery County Public Schools, January 29, 2026', 'https://ww2.montgomeryschoolsmd.org/departments/publicinfo/community/school-year-2025-2026/Community-Update-20260129.html'], ['Montgomery Community Media, January 28, 2026', 'https://www.mymcmedia.org/?p=183793'], ['Federal Register, emergency declaration for Maryland', 'https://www.federalregister.gov/documents/2026/05/06/2026-08836/maryland-amendment-no-1-to-notice-of-an-emergency-declaration']], **CW)

# ---------- smoke, heat ----------
ev('L2023-06-07', 'air', 'Wildfire smoke, June 7 and 8, 2023', '2023-06-07', '2023-06-08',
   'Smoke from Canadian wildfires pushed the daily air quality index in the county to 152 and 162. Public schools canceled outdoor activities from June 7 to 9.',
   [['MoCo360, June 8, 2023', 'https://moco360.media/2023/06/08/county-urges-residents-to-stay-indoors-amid-code-purple-air-quality-canadian-smoke/'], ['Montgomery County Public Schools bulletin', 'https://www.montgomeryschoolsmd.org/news/bulletin/2023-06/2023-06-07/in-case-you-missed-it-/'], ['EPA, daily air quality index', AQS]], zahl=['Air quality index', '162 (unhealthy)'], **CW)
ev('L2023-06-29', 'air', 'Wildfire smoke, June 29, 2023', '2023-06-29', '2023-06-29',
   'A second smoke episode raised the daily air quality index to 165.', [['EPA, daily air quality index', AQS]], zahl=['Air quality index', '165 (unhealthy)'], **CW)

# ---------- earthquakes ----------
ev('Q2010-07-16', 'quake', 'Earthquake near Germantown, July 2010', '2010-07-16T05:04', '2010-07-16T05:05',
   'Magnitude 3.6, about 21 miles from the school. Felt across the county; no serious damage was reported.',
   [['U.S. Geological Survey', 'https://earthquake.usgs.gov/earthquakes/eventpage/ld2010071600']], **CW)
ev('Q2011-08-23', 'quake', 'Virginia earthquake, August 2011', '2011-08-23T13:51', '2011-08-23T13:52',
   'Magnitude 5.8 near Mineral, Virginia. Felt strongly in the whole region; many buildings were evacuated.',
   [['U.S. Geological Survey', 'https://earthquake.usgs.gov/earthquakes/eventpage/se609212']], **CW)

# ---------- pandemics ----------
ev('M2009-04-30', 'pandemic', 'H1N1 influenza, 2009', '2009-04-30', '2010-04-10',
   'One high school in Rockville closed on May 1, 2009 after a probable case. Most schools stayed open.',
   [['The Washington Times, May 1, 2009', 'https://www.washingtontimes.com/news/2009/may/1/probable-swine-flu-case-closes-md-high-school/'], ['CDC, influenza pandemics', 'https://archive.cdc.gov/www_cdc_gov/flu/pandemic-resources/1918-commemoration/key-messages.htm']], geschaetzt=1, **CW)
ev('M2020-03-16', 'pandemic', 'COVID-19 school closure', '2020-03-16', '2021-04-19',
   'Maryland closed all public schools from March 16, 2020. Montgomery County public schools brought students back in stages from March 2021; all grades had in-person options by April 19, 2021.',
   [['Maryland State Department of Education, school closure decision', 'https://www.marylandpublicschools.org/stateboard/Documents/2020/0527/RatificationofSchoolClosureDecision.pdf'], ['WTOP, March 2021', 'https://wtop.com/montgomery-county/2021/03/montgomery-co-schools-begin-bringing-kids-back']], hinweis='These are the dates for public schools. Private schools set their own return dates.', **CW)

# ---------- golf tournaments on River Road ----------
CCC, TPC = dict(lat=38.9957, lon=-77.1757, r=3), dict(lat=38.9947, lon=-77.2063, r=3.5)
GN = 'The radius is an estimate. It follows the official traffic notice for 2011, which named River Road from I-495 to Falls Road, Seven Locks Road and Bradley Boulevard as routes with significant delays.'
def golf(y, t, a, b, w, q, txt='', **k): ev(f'O{a}', 'event', f'{t} {y}', a, b, txt or 'Professional tournament week at a golf club on or near River Road, with shuttle traffic and parking restrictions.', q, geschaetzt=1, hinweis=GN + k.pop('h', ''), **w, **k)
N = [['Wikipedia, tournament history', WIKI_NAT]]
S0 = lambda y: [[f'Wikipedia, {y} PGA Tour schedule', f'https://en.wikipedia.org/wiki/{y}_PGA_Tour']]
for y, a, b in ((2007, '07-05', '07-08'), (2008, '07-03', '07-06'), (2009, '07-02', '07-05'), (2012, '06-28', '07-01'), (2013, '06-27', '06-30')):
    golf(y, 'AT&T National golf tournament', f'{y}-{a}', f'{y}-{b}', CCC, N + S0(y))
golf(2011, 'U.S. Open golf championship', '2011-06-16', '2011-06-19', CCC, [['NBC4 Washington, parking and transportation', 'https://www.nbcwashington.com/news/sports/2011-US-Open-Parking-and-Transportation-123044068.html'], ['Wikipedia, Congressional Country Club', WIKI_CCC]],
     'The passenger drop-off was at Norwood School on Bradley Boulevard, 0.6 miles from this school. Drivers were told to expect significant delays on River Road, Falls Road, Seven Locks Road and Bradley Boulevard.')
golf(2014, 'Quicken Loans National golf tournament', '2014-06-26', '2014-06-29', CCC, N + S0(2014))
golf(2016, 'Quicken Loans National golf tournament', '2016-06-23', '2016-06-26', CCC, N + [['WTOP, traffic and parking', 'https://wtop.com/golf/2016/06/getting-quicken-loans-national-parking-transportation-tips']])
golf(2017, 'Quicken Loans National golf tournament', '2017-06-29', '2017-07-02', TPC, N + [['WTOP, traffic and parking', 'https://wtop.com/montgomery-county/2017/06/tips-getting-quicken-loans-national-potomac-week']])
golf(2018, 'Quicken Loans National golf tournament', '2018-06-28', '2018-07-01', TPC, N)
golf(2022, 'Wells Fargo Championship golf tournament', '2022-05-05', '2022-05-08', TPC, [['PGA Tour', 'https://www.pgatour.com/tournaments/2022/wells-fargo-championship/R2022480'], ['TPC Potomac', 'https://tpc.com/potomac/2021-wells-fargo-championship/']], 'PGA Tour week during the school year. Thursday and Friday were school days.')
golf(2022, 'Women’s PGA Championship', '2022-06-23', '2022-06-26', CCC, [['Wikipedia, 2022 championship', 'https://en.wikipedia.org/wiki/2022_Women%27s_PGA_Championship'], ['Patch, Bethesda', 'https://patch.com/maryland/bethesda-chevychase/congressional-country-club-hosts-worlds-top-women-golfers']])
golf(2025, 'Senior PGA Championship', '2025-05-22', '2025-05-25', CCC, [['PGA of America', 'https://www.pga.com/story/congressional-country-club-takes-center-stage-for-senior-pga-championship']], 'Championship week during the school year. Thursday and Friday were school days.')
golf(2027, 'Women’s PGA Championship (announced)', '2027-06-24', '2027-06-27', CCC, [['Official championship site', 'https://www.kpmgwomenspgachampionship.com/2027']], 'Announced for June 24 to 27, 2027. It does not count in the probability.', zukunft=1)

# ---------- aircraft (NTSB database, off-airport accidents in the county since 2008) ----------
ev('V2014-12-08', 'aircraft', 'Jet crashes into houses, Gaithersburg 2014', '2014-12-08T10:41', '2014-12-08T16:00',
   'A business jet crashed into homes on approach to the Montgomery County Airpark. Six people died, three of them on the ground.',
   [['FAA / NTSB case DCA15MA029', 'https://www.faa.gov/sites/faa.gov/files/2022-12/DCA15MA029.pdf']], lat=39.1803, lon=-77.1806, r=.4, geschaetzt=1)
ev('V2016-09-27', 'aircraft', 'Small plane crash, Laytonsville 2016', '2016-09-27', '2016-09-27', 'A small plane crashed near Laytonsville. One person died.', [['NTSB aviation database, case ERA16FA329', NTSBDB]], lat=39.2356, lon=-77.1364, r=.3, geschaetzt=1)
ev('V2014-08-23', 'aircraft', 'Small plane accident near the Airpark, August 2014', '2014-08-23', '2014-08-23', 'An accident close to the Montgomery County Airpark.', [['NTSB aviation database', NTSBDB]], lat=39.1658, lon=-77.1608, r=.3, geschaetzt=1)
ev('V2014-09-13', 'aircraft', 'Small plane accident near the Airpark, September 2014', '2014-09-13', '2014-09-13', 'An accident close to the Montgomery County Airpark.', [['NTSB aviation database', NTSBDB]], lat=39.1636, lon=-77.1581, r=.3, geschaetzt=1)
ev('V2022-11-27', 'aircraft', 'Plane hits transmission tower, Gaithersburg 2022', '2022-11-27T17:40', '2022-11-28T00:30', 'A small plane became stuck in a transmission tower. Both people on board were rescued after hours. The outage is listed separately under power.', [['NBC News', 'https://www.nbcnews.com/news/us-news/small-plane-2-dangles-maryland-power-tower-rcna58895'], ['NTSB aviation database, case ERA23LA071', NTSBDB]], lat=39.1844, lon=-77.1886, r=.3, geschaetzt=1)
ev('V2025-01-29', 'reference', 'Midair collision at Reagan National Airport, January 2025', '2025-01-29T20:48', '2025-01-30T06:00',
   'An airliner and an Army helicopter collided over the Potomac River. All 67 people on board died.',
   [['NTSB aviation database, case DCA25MA108', NTSBDB]], lat=38.8426, lon=-77.0251, r=.8, geschaetzt=1, referenz=1, hinweis='Reference case outside the county. It does not count in any probability.')
# ---------- dam ----------
ev('F2006-06-28', 'reference', 'Lake Needwood dam evacuation, June 2006', '2006-06-27', '2006-06-30',
   'After days of rain, water seeped through the earthen dam at Lake Needwood in Rockville. Between 2,200 and 2,400 people downstream, depending on the source, had to leave their homes.',
   [['Insurance Journal, June 29, 2006', 'https://www.insurancejournal.com/news/east/2006/06/29/69973.htm'], ['Association of State Dam Safety Officials', 'https://damsafety.org/content/tenth-anniversary-lake-needwood-dam-incident']], lat=39.118, lon=-77.130, r=1.5, geschaetzt=1, referenz=1, hinweis='Rock Creek is a different valley. The school is not downstream of this dam. Position and radius are approximate.')

# ---------- hazards ----------
# eop = functional annexes of the federal school guide that cover the hazard

# ---------- notices by the school itself ----------
# Public banners on giswashington.org, kept by the Internet Archive. No hazard counts this type, so the probabilities stay as they are.
WB = lambda t, p='startpage.html': f'https://web.archive.org/web/{t}/https://giswashington.org/{p}'
RULE = 'https://giswashington.org/cancellation-of-classes.html'
def school(a, b, titel, text, q, h='', **k): ev('N' + a, 'school', titel, a, b, text, q, lat=39.0109, lon=-77.1773, r=.15, geschaetzt=1, hinweis=(h + ' ' if h else '') + 'The circle marks the campus. This entry does not change any probability.', **k)
school('2022-01-07', '2022-02-18', 'Omicron rules at the school, January 2022', 'The school stayed open, but every student needed a negative PCR test by Sunday, January 9, 6 p.m. Swimming was canceled. Music classes went on without singing or wind instruments.',
   [['School letter of January 7, 2022 (archived)', 'https://web.archive.org/web/20220521194759/https://giswashington.org/files/dswashington/Dateien/2021-22/Covid19/22_01_07_AngepassteMassnahmen_D_E.pdf']])
school('2022-12-01', '2022-12-01', 'School phones down, December 2022', 'The phone system of the school failed. Families were asked to use email. The internet still worked.', [['School website, December 1, 2022 (archived)', WB('20221201080131', 'homepage.html')]], 'The notice gives no start or end.')
school('2024-01-19', '2024-01-19', 'School closed for snow, January 2024', 'Montgomery County closed its schools, so all classes and evening events at the school were canceled (Plan A).', [['School website, January 19, 2024 (archived)', WB('20240119063040', 'homepage.html')]])
school('2025-01-21', '2025-01-22', 'Two late starts, January 2025', 'Montgomery County schools opened late. Classes at the school started at 9:55 a.m. on both days (Plan B). A late start was also announced for Thursday, January 23, but classes then followed the regular schedule.',
   [['School website, January 21, 2025 (archived)', WB('20250121100512', 'homepage.html')], ['Notice for January 22 and 23 (archived)', WB('20250121215018', 'homepage.html')], ['Notice of January 22, evening (archived)', WB('20250122234151', 'homepage.html')]])
school('2025-12-05', '2025-12-05', 'Water damage in the elementary school, December 2025', 'A water main broke in the neighborhood and damaged the elementary school building. Grades 1 to 4 had to stay home on Friday, December 5. Preschool, the school entry level and grades 5 to 12 had regular classes.',
   [['School website, December 5, 2025 (archived)', WB('20251205092405')], ['Update of the same day (archived)', WB('20251205145228')]], 'The date of the break and the extent of the damage were not found.')
school('2026-01-26', '2026-02-02', 'Five days closed, then online, January 2026', 'After the snow and ice storm the school was closed from Monday, January 26 to Friday, January 30. Monday, February 2 was the first day of distance learning. On February 3 and 4 the county schools opened two hours late, but the school started on time at 8:10 a.m. to make up for lost lessons.',
   [['Notice for January 26 and 27 (archived)', WB('20260125204855')], ['Notice for January 28 and 29 (archived)', WB('20260127205035')], ['Notice for January 30 (archived)', WB('20260129205107')], ['Notice for February 2 (archived)', WB('20260202084941')], ['Notice for February 3 (archived)', WB('20260203084959')], ['Notice for February 4 (archived)', WB('20260203204952')], ['Bethesda Magazine, county delay on February 4', 'https://bethesdamagazine.com/2026/02/03/mcps-two-hour-delay-2/']])
school('2026-02-23', '2026-02-23', 'Distance learning day, February 2026', 'Montgomery County closed its schools. The school buildings stayed closed and grades 1 to 12 had classes online.', [['School website, February 23, 2026 (archived)', WB('20260223084857')]])
school('2026-03-16', '2026-03-16', 'Early release before severe storms, March 2026', 'The school first announced the end of classes for 1:45 p.m. (Plan C) and then moved it to 12:55 p.m. because of the weather alert. Buses left at 1:05 p.m. The storms were weaker than forecast.',
   [['School website, March 16, 2026, morning (archived)', WB('20260316070213')], ['Update of the same day (archived)', WB('20260316195957')], ['WTOP, storm forecast', 'https://wtop.com/local/2026/03/severe-storms-possible-tornadoes-to-threaten-d-c-region-monday-followed-by-tuesday-chills'], ['WMAR, damage report', 'https://www.wmar2news.com/news/region/carroll-county/minor-damage-reported-after-storms-and-tornado-warnings-on-monday']])

def R(id, name, g, art, schaden, text, folgen, eop, hinweis, q, **k): return dict(id=id, name=name, g=g, art=art, schaden=schaden, text=text, folgen=folgen, eop=eop, hinweis=hinweis, q=q, **k)
RISKS = [
 R('flood', 'Flash flood on nearby roads', 'G 0.3 Water', 'katalog', 2,
   'Flash floods that closed or covered roads within 0.6 miles (1 km) of the school. Almost all of them hit Bradley Boulevard, where branches of Cabin John Creek cross the road.',
   'Parents and school buses cannot reach the school or must turn around. Pickup takes longer, after-school groups stay on site. Cars in moving water are the main danger to life.',
   ['Communications and warning', 'Family reunification', 'Accounting for all persons'],
   'The weather service recorded 13 separate flood storms here since 2008, all of them since 2013. Nine fell on a weekday, and nine of the storms began between 3:30 p.m. and 8 p.m., all between May and September. Late pickup and after-school programs matter most. None of these records says that the school building was flooded: FEMA maps the school in Zone X, an area of minimal flood hazard, and the nearest mapped flood zone begins about 600 feet away. The estimate is pulled down by the county average; the local record alone would give about 0.7 a year.',
   [['NOAA Storm Events Database', NCEI], ['FEMA flood map 24031C0345D', 'https://msc.fema.gov/portal/search?AddressQuery=8617%20Chateau%20Drive%20Potomac%20MD']], kat=['flood'], seit='2008-01-01', bis='2026-09-01'),
 R('wind', 'Storm brings down trees or lines within a mile', 'G 0.5 Natural disasters', 'katalog', 2,
   'Thunderstorms with wind damage reported within 1 mile of the school: trees on River Road, Bradley Boulevard, Seven Locks Road and around Montgomery Mall.',
   'Outdoor areas must be cleared quickly. Roads are blocked at pickup time, and power and internet often fail at the same time.',
   ['Shelter-in-place', 'Communications and warning', 'Accounting for all persons'],
   'Reports depend on spotters and police calls, so smaller damage is missing. Since 2008 the weather service issued more than 200 severe thunderstorm warnings whose area covered the school, 27 of them between 8 a.m. and 4 p.m. on weekdays.',
   [['NOAA Storm Events Database', NCEI], ['Iowa State University, warnings by location', IEM]], kat=['storm'], seit='2008-01-01', bis='2026-09-01'),
 R('power-short', 'Power outage, any length over a few minutes', 'G 0.8 Failure or disruption of the power supply', 'rate', 1,
   'In 2024 the average Pepco customer in Maryland lost power about once every two years (0.52 interruptions per customer), for 48 minutes in total over the year.',
   'Lights, internet, phones, kitchen and ventilation stop. Heating usually needs electricity too. Medication that must be kept cold needs a plan.',
   ['Continuity of operations', 'Communications and warning', 'Health and medical'],
   'An average for all customers. No figures are published for single streets, so the range uses a factor of 2. Local tree cover and overhead lines can make the true value higher.',
   [['Maryland Office of People’s Counsel, comments on the Pepco 2024 report', OPC]], lam=.52, faktor=2, kat=['power']),
 R('power-long', 'Power outage of 4 hours or more', 'G 0.8 Failure or disruption of the power supply', 'anteilig', 2,
   'Large outages that left more than 5,000 county customers without power for at least 4 hours. The chance for the school follows from the share of county customers that each event hit.',
   'The building cools down or heats up, food spoils, and phones run empty. Classes end early or are canceled.',
   ['Continuity of operations', 'Communications and warning', 'Family reunification', 'Health and medical'],
   'Four storms from 2010 to 2012 account for more than half of the total. The outage data set from 2015 to 2025 alone gives about two thirds of this rate, possibly also because Pepco has since strengthened its grid. Which events reached the school is not published; the school’s own records could show it. Shares refer to the peak, so the true share over a whole storm is higher.',
   [['Oak Ridge National Laboratory, EAGLE-I outage data', EAGLE], ['Montgomery County, derecho overview', DERECHO]], kat=['power'], seit='2010-01-01', abStd=4, netto=True),
 R('snow', 'Snowfall of 6 inches or more in a day', 'G 0.5 Natural disasters', 'messreihe', 1,
   'Days with at least 6 inches (15 cm) of new snow at Dulles Airport, 15 miles west of the school.',
   'School closes or moves online. Since 2019 the school follows the closure decisions of Montgomery County Public Schools, with rare exceptions. After five missed days it switches to online classes. Paths, roof edges and emergency exits must be cleared before reopening.',
   ['Communications and warning', 'Continuity of operations'],
   'Smaller amounts and ice also close schools. The national risk index expects about 12 winter weather days a year in this census tract.',
   [['NOAA daily weather data, Dulles Airport', GHCN], ['School, cancellation of classes', RULE]], reihe='snow', kat=['winter']),
 R('closure', 'Snow closes school for 3 or more days', 'G 0.33 Shortage of personnel', 'katalog', 1,
   'Winter storms after which Montgomery County public schools stayed closed for at least three school days. Since 2019 the school follows these decisions, with rare exceptions. After five missed days it switches to online classes.',
   'Families need child care for days. Teaching moves online or is made up later, and exams may have to be moved.',
   ['Continuity of operations', 'Communications and warning'],
   'Compiled from news reports and school district messages. There is no official list by year, so a case may be missing.',
   [['School, cancellation of classes', RULE], ['Montgomery County Public Schools, January 2025', 'https://ww2.montgomeryschoolsmd.org/departments/publicinfo/community/school-year-2024-2025/Community-Update-20250123.html']], kat=['winter'], seit='2010-01-01'),
 R('heat', 'Extreme heat of 100°F or more', 'G 0.2 Unfavorable climatic conditions', 'messreihe', 1,
   'Days with at least 100°F (37.8 °C) at Dulles Airport.',
   'Sports, recess and field trips move indoors. Young children and people with asthma or heart conditions need extra care, and cooling must work.',
   ['Health and medical', 'Communications and warning'],
   'Only one of the 16 heat episodes since 1996 fell in the school year: September 6, 2023. The others came in late June, July and August, when camps and holiday care are affected. Classrooms can get too hot at much lower temperatures.',
   [['NOAA daily weather data, Dulles Airport', GHCN]], reihe='heat', kat=['heat']),
 R('air', 'Unhealthy air for a whole day', 'G 0.2 Unfavorable climatic conditions', 'messreihe', 1,
   'Days with a county air quality index above 150, the level at which everyone should cut back on outdoor activity.',
   'Recess and sports move indoors, windows stay closed. Children with asthma need their medication within reach.',
   ['Health and medical', 'Communications and warning'],
   'Counted from 2009 to March 2026. Up to 2008 such days were frequent because of summer ozone. The two episodes in June 2023 came from wildfire smoke, which may become more frequent.',
   [['EPA, daily air quality index by county', AQS]], reihe='air', kat=['air']),
 R('tornado-warning', 'Tornado warning for the school', 'G 0.5 Natural disasters', 'messreihe', 1,
   'Tornado warnings of the National Weather Service whose area covered the school.',
   'Everyone goes to interior rooms on the lowest floor, away from windows, within minutes. Pickup must wait until the warning ends.',
   ['Shelter-in-place', 'Accounting for all persons', 'Communications and warning'],
   'All three warnings since October 2007 came on a school day: April 6, 2017 at 1:26 p.m., April 26, 2019 at 2:39 p.m. and May 27, 2022 at 11:54 a.m. They lasted 6 to 19 minutes. None brought a tornado to the school.',
   [['Iowa State University, warnings by location', IEM]], reihe='twarn', kat=['tornado']),
 R('tornado', 'Tornado within a mile', 'G 0.5 Natural disasters', 'katalog', 3,
   'A tornado track passing within 1 mile of the school.',
   'Injuries from glass and debris, damage to the building, blocked roads. Emergency services are busy across the county.',
   ['Shelter-in-place', 'Accounting for all persons', 'Family reunification', 'Recovery'],
   'No recorded track since 1996 came within 5 miles. One weak tornado on November 5, 2003 is listed only as “Potomac”, without coordinates, so its distance is unknown and it is not counted as a hit. A direct hit is much less likely than a track within a mile: the national risk index gives about 0.3% a year for the census tract.',
   [['NOAA Storm Events Database', NCEI], ['FEMA National Risk Index', 'https://hazards.fema.gov/nri/map']], kat=['tornado'], seit='1996-01-01', bis='2026-09-01'),
 R('water', 'Water advisory, restriction or low pressure', 'G 0.10 Failure or disruption of supply networks', 'katalog', 1,
   'Boil-water advisories, calls to use water only for essential purposes, and large main breaks that reached the area of the school.',
   'Drinking fountains, kitchen and toilets may be out of use. Without toilets and fire protection water, school usually cannot stay open.',
   ['Continuity of operations', 'Health and medical', 'Communications and warning'],
   'Most cases were requests to save water; the tap water stayed safe. Only the June 2008 advisory told people in this area to boil water. Three of the cases fell in 2026, so the recent rate is higher than the average shown here.',
   [['WSSC Water, news', 'https://www.wsscwater.com/news'], ['Maryland Department of the Environment, September 2026', 'https://news.maryland.gov/mde/2026/09/30/all-water-restrictions-lifted-for-wssc-water-customers/']], kat=['water'], seit='2008-01-01'),
 R('phones', '911 or cell network outage', 'G 0.9 Failure or disruption of communication networks', 'katalog', 1,
   'Large outages of the county 911 center or of a nationwide cell carrier.',
   'Parents cannot be reached by phone or text. Emergency calls need a landline or another carrier. Messages in two languages should be ready on more than one channel.',
   ['Communications and warning', 'Family reunification'],
   'Every case counts for the whole county, although only customers of one carrier were affected each time. Smaller local outages are not published. The list since 2016 comes from press reports and is probably incomplete.',
   [['Federal Communications Commission, T-Mobile outage report', 'https://docs.fcc.gov/public/attachments/DOC-367699A1.pdf'], ['WTOP, August 2016', 'https://wtop.com/montgomery-county/2016/08/montgomery-co-officials-face-tough-questions-over-911-outage']], kat=['phones'], seit='2016-01-01'),
 R('shelter', 'Shelter-in-place order', 'G 0.34 Attack', 'rate', 1,
   'Public schools in the county reported 31 real shelter-in-place situations at 205 schools in the 2021–22 school year, about 15% per school and year.',
   'Outside doors are locked and classes continue inside. Parents cannot enter or collect children until the order ends.',
   ['Shelter-in-place', 'Communications and warning', 'Family reunification'],
   'The only year for which the district publishes this count that could be found. Causes are usually police activity nearby. The rate for a private school may differ, so the range uses a factor of 3.',
   [['Montgomery County Public Schools, Safety at a Glance 2021–22', MCPS], ['Montgomery County Public Schools, annual report 2022', MCPSN]], lam=round(31 / 205, 4), faktor=3, kat=['security']),
 R('lockdown', 'Lockdown', 'G 0.34 Attack', 'rate', 2,
   'Public schools in the county reported 9 lockdowns and one active assailant alert at 205 schools in the 2021–22 school year, about 5% per school and year.',
   'Everyone stays locked in, silent and out of sight. Afterwards children and staff need calm information and support, in German and English.',
   ['Lockdown', 'Accounting for all persons', 'Family reunification', 'Recovery'],
   'One year of data from public schools. Most lockdowns end without anyone being hurt. The range uses a factor of 3.',
   [['Montgomery County Public Schools, Safety at a Glance 2021–22', MCPS], ['Montgomery County Public Schools, annual report 2022', MCPSN]], lam=round(10 / 205, 4), faktor=3, kat=['security']),
 R('gunfire', 'Gunfire at the school during school hours', 'G 0.34 Attack', 'rate', 3,
   'The Washington Post counted 428 incidents at U.S. primary and secondary schools from April 1999 to January 2025. With about 130,000 schools that is roughly 1 in 8,000 per school and year.',
   'The most serious case in the plan and one of the least likely.',
   ['Lockdown', 'Evacuation', 'Accounting for all persons', 'Family reunification', 'Recovery'],
   'A national average for all schools. Public high schools are affected more often than others. Two incidents inside public high schools in this county are documented, in 2022 and 2026. The range uses a factor of 3.',
   [['The Washington Post, school shooting database', WAPO], ['National Center for Education Statistics, number of schools', NCES]], lam=round(428 / 25.74 / 130000, 6), faktor=3, kat=['security']),
 R('evacuation', 'Evacuation other than a fire alarm', 'G 0.6 Catastrophes in the vicinity', 'rate', 1,
   'Public schools in the county reported 4 such evacuations at 205 schools in the 2021–22 school year, about 2% per school and year. A typical cause is a smell of gas.',
   'Everyone leaves the building, possibly without coats or medication. A second meeting place is needed if the return takes hours or the weather is bad.',
   ['Evacuation', 'Accounting for all persons', 'Family reunification', 'Health and medical'],
   'One year of data and only four cases, so the range uses a factor of 3. The same schools reported 179 fire alarm situations that year, close to one per school.',
   [['Montgomery County Public Schools, Safety at a Glance 2021–22', MCPS], ['Montgomery County Public Schools, annual report 2022', MCPSN]], lam=round(4 / 205, 4), faktor=3, kat=['hazmat']),
 R('fire', 'Fire in the school building', 'G 0.1 Fire', 'rate', 3,
   'U.S. fire departments reported about 4,000 school building fires a year from 2009 to 2011. With about 132,000 schools that is roughly 3% per school and year.',
   'Evacuation within minutes, also from the preschool rooms. Smoke and water can close rooms for weeks.',
   ['Evacuation', 'Accounting for all persons', 'Family reunification', 'Recovery'],
   'Most of these fires are small: in 75% the fire did not spread beyond the object where it started, and deaths were rare. Cooking was the most frequent cause. Figures are older; fires at schools have since become less frequent.',
   [['U.S. Fire Administration, School Building Fires', 'https://www.usfa.fema.gov/downloads/pdf/statistics/v14i14.pdf'], ['National Center for Education Statistics, number of schools', NCES]], lam=.03, faktor=3, kat=[]),
 R('hazmat', 'Explosion, gas leak or chemical spill nearby', 'G 0.6 Catastrophes in the vicinity', 'katalog', 2,
   'Publicly reported explosions, gas leaks and spills in the county, with the estimated area that had to be cleared or avoided.',
   'Everyone stays inside with ventilation off, or leaves in the direction the fire department gives.',
   ['Shelter-in-place', 'Evacuation', 'Communications and warning'],
   'Incomplete: small leaks rarely make the news, and the federal pipeline incident file could not be downloaded. The nearest transmission gas pipelines in OpenStreetMap are about 4.4 miles away.',
   [['NTSB, Silver Spring explosion 2016', 'https://www.ntsb.gov/investigations/Pages/DCA16FP003.aspx']], kat=['hazmat'], seit='2016-01-01'),
 R('event', 'Golf tournament on River Road', 'G 0.7 Major events in the vicinity', 'katalog', 0,
   'Professional tournaments at Congressional Country Club or TPC Potomac. The estimate counts in how many years at least one took place.',
   'Longer trips to and from school, full shuttle and parking areas, closed lanes. Plan bus times, exams and graduation events around these weeks.',
   ['Communications and warning'],
   'This is planned well ahead and can be looked up. Announced at Congressional: the Women’s PGA Championship on June 24–27, 2027, the PGA Professional Championship in 2029, the PGA Championship in 2030, the Senior PGA in 2033 and the Ryder Cup in 2037. Most earlier tournaments fell after the end of classes; those in May 2022 and May 2025 did not.',
   [['Congressional Country Club, tournament history (Wikipedia)', WIKI_CCC], ['2027 championship, official site', 'https://www.kpmgwomenspgachampionship.com/2027']], kat=['event'], seit='2007-01-01', jaehrlich=True),
 R('pandemic', 'Pandemic', 'G 0.33 Shortage of personnel', 'rate', 2,
   'Five pandemics in about 108 years: 1918, 1957, 1968, 2009 and 2020.',
   'Many staff and pupils are absent at the same time. In the worst case teaching moves online for months.',
   ['Health and medical', 'Continuity of operations', 'Communications and warning'],
   'Severity differed greatly. In 2009 only single schools closed for days; from March 2020 public schools in the county stayed closed for about a year.',
   [['CDC, influenza pandemics', 'https://archive.cdc.gov/www_cdc_gov/flu/pandemic-resources/1918-commemoration/key-messages.htm'], ['WTOP, return to school 2021', 'https://wtop.com/montgomery-county/2021/03/montgomery-co-schools-begin-bringing-kids-back']], lam=.046, faktor=2, kat=['pandemic']),
 R('quake', 'Earthquake that people notice', 'G 0.5 Natural disasters', 'katalog', 1,
   'Earthquakes felt across the county since 1996: July 2010 and August 2011.',
   'Drop, cover and hold on. Then leave the building in order and check it before going back in.',
   ['Evacuation', 'Accounting for all persons', 'Communications and warning'],
   'Damaging earthquakes are much rarer: the national risk index gives about 0.1% a year for the census tract.',
   [['U.S. Geological Survey, 2011 earthquake', 'https://earthquake.usgs.gov/earthquakes/eventpage/se609212'], ['FEMA National Risk Index', 'https://hazards.fema.gov/nri/map']], kat=['quake'], seit='1996-01-01'),
 R('aircraft', 'Aircraft accident in the neighborhood', 'G 0.6 Catastrophes in the vicinity', 'katalog', 3,
   'Aircraft accidents away from airports in the county since 2008, with an estimated area of 0.2 to 0.25 miles.',
   'Fire, debris and closed roads. Very unlikely at any single place.',
   ['Evacuation', 'Shelter-in-place', 'Family reunification', 'Recovery'],
   'All cases lie near the Montgomery County Airpark or further north, more than 9 miles from the school. The county average therefore probably overstates the value for Potomac. Accidents before 2008 are not included.',
   [['NTSB aviation database', NTSBDB]], kat=['aircraft'], seit='2008-01-01'),
]

TRACKS = [['School notices', 'School', ['school']], ['Flooding', 'Flooding', ['flood']], ['Storm damage', 'Storm', ['storm']], ['Tornado', 'Tornado', ['tornado']], ['Power outage', 'Power', ['power']], ['Water supply', 'Water', ['water']], ['Phones and 911', 'Phones', ['phones']],
          ['Winter closure', 'Winter', ['winter']], ['Smoke', 'Smoke', ['air']], ['Security', 'Security', ['security']], ['Explosion, gas, spill', 'Hazmat', ['hazmat']], ['Aircraft', 'Aircraft', ['aircraft']], ['Earthquake', 'Quake', ['quake']], ['Pandemic', 'Pandemic', ['pandemic']], ['Golf tournament', 'Golf', ['event']], ['Reference cases', 'Reference', ['reference']]]

LIMITS = [
 'This is an independent private project. The school did not commission, review or publish it. For closures and emergencies, only the school’s own messages count.',
 'Most entries come from news reports, agency notices and weather service reports. Small and older incidents are missing more often, so the rates are more likely too low than too high.',
 'Many affected areas are estimates, because reports only name a road or a place. The incident then says “estimated”. Flood and wind reports are points; the circles of 0.6 miles and 1 mile around them are a modeling choice.',
 'A hit means that the school was inside the affected area. It does not mean that the school was damaged or closed. For some days since 2022, notices on the school’s website show what happened there. The archive of these notices has gaps.',
 'For power outages no maps are published. The model uses the share of county customers that lost power. Whether the school was among them is unknown.',
 'Rates for lockdown, shelter-in-place and evacuation come from one school year at public schools. They are the best published base rates found, not a statement about this school.',
 'The model assumes constant rates. Heavy summer storms and smoke may become more frequent; the grid may become more reliable.',
 'With no or one hit at the school, the result depends strongly on single cases. The 90% range shows this; the single value does not.',
 'Not found: an official list of school closure days by year, outage figures for the school’s power line, a county peak for the July 2010 outage, and the federal pipeline incident file.',
 'The severity is a proposal. It belongs in a business impact analysis by the people who know the school.',
 'This page does not assess the building, its security or its supplies, and it does not cover cyber incidents, medical emergencies or accidents on school trips.']

SOURCES = [
 ['BSI Standard 200-4, Business Continuity Management (German)', 'https://www.bsi.bund.de/SharedDocs/Downloads/DE/BSI/Grundschutz/BSI_Standards/standard_200_4.pdf?__blob=publicationFile&v=8', 'PDF', 'Method of the risk analysis, chapter 9'],
 ['BSI Standard 200-3, Risk Analysis (German)', 'https://www.bsi.bund.de/SharedDocs/Downloads/DE/BSI/Grundschutz/BSI_Standards/standard_200_3.pdf?__blob=publicationFile&v=2', 'PDF', 'Frequency classes, severity and risk matrix'],
 ['Guide for Developing High-Quality School Emergency Operations Plans (2013)', EOP, 'PDF', 'Functional annexes for U.S. schools'],
 ['NOAA Storm Events Database', NCEI, 'CSV by year', 'Floods, wind damage and tornadoes with coordinates, to August 2026'],
 ['NOAA GHCN-Daily, station Dulles Airport USW00093738', GHCN, 'CSV', 'Heat, snow, wind gusts and rain since 1996'],
 ['EPA AirData, county 24-031', AQS, 'CSV by year', 'Daily air quality index'],
 ['Iowa State University, warnings by location', IEM, 'JSON', 'Weather warnings whose area covered the school'],
 ['Oak Ridge National Laboratory, EAGLE-I', EAGLE, 'CSV by year', 'County power outages every 15 minutes, November 2014 to 2025'],
 ['Maryland Office of People’s Counsel, Case 9353', OPC, 'PDF', 'Pepco reliability figures for 2024'],
 ['FEMA National Risk Index, tract 24031706005', 'https://hazards.fema.gov/nri/map', 'Web service', 'Comparison values by census tract'],
 ['FEMA National Flood Hazard Layer', 'https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer', 'Web service', 'Flood zones near the school'],
 ['U.S. Geological Survey, earthquake catalog', 'https://earthquake.usgs.gov/fdsnws/event/1/', 'API', 'Earthquakes within 155 miles'],
 ['NTSB aviation accident data', NTSBDB, 'Database', 'Aircraft accidents in the county since 2008'],
 ['Montgomery County Public Schools, Safety at a Glance 2021–22', MCPS, 'PDF', 'Lockdown, shelter-in-place and evacuation counts'],
 ['The Washington Post, school shooting database', WAPO, 'CSV', 'National base rate'],
 ['U.S. Fire Administration, School Building Fires', 'https://www.usfa.fema.gov/downloads/pdf/statistics/v14i14.pdf', 'PDF', 'National base rate'],
 ['U.S. Census Bureau, TIGERweb and geocoder', 'https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/tigerWMS_Current/MapServer', 'Web service', 'County outline and position of the school'],
 ['German International School Washington D.C., website notices', 'https://web.archive.org/web/2026*/https://giswashington.org/startpage.html', 'Internet Archive', 'What the school itself announced: closures, late starts, online classes, water damage'],
 ['OpenStreetMap via OpenFreeMap', 'https://openfreemap.org/', 'Vector tiles', '3D city model'],
 ['OpenStreetMap via Overpass', 'https://overpass-api.de/', 'API', 'Fire stations, hospitals, substations and schools nearby'],
 ['OpenStreetMap Nominatim', 'https://nominatim.openstreetmap.org/', 'API', 'Place search'],
]
