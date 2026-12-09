// Hype events: what is "happening" about a keyword. One event reaches all
// the apps, each wrapping it in its own grammar (a Tinder bio, a Yelp
// review, a LinkedIn humblebrag, a Netflix title, a quote-post, an aunt's
// share, a carousel, a headline). Hyper-real yet parodic (NOTES 1017): the
// form is exact, the content is one twist off — the facts are plausible
// fictions, never real reporting about real people.
//
// pc/2d-mobiles/5 (user, 2026-12-08): the pictures and what is said about
// them are simulation/4's v4, the charged moments of four domains (news,
// market, tech, gossip; `public/images/pictures/v4`, topics in its
// `all/v4-topics.tsv`). Every picture is one
// keyword with one event written to it, so the photograph on a post is the
// thing its caption is about. /2–/4 had bubble/7's objects (AI, GPU, Tesla)
// and stock and generated photographs for them.
//
// Add a picture: its file under v4, one row here in its set, in file order
// (ROWS from 01, ROWS_100 from 101).

export type HypeEvent = {
  id: string;
  keyword: string;
  /** As a news site would title it. */
  headline: string;
  /** One or two sentences under the headline. */
  dek: string;
  /** The company, lab or brand at its centre (fictional or generic). */
  org: string;
  /** A person quoted or pictured: a plausible name and role. */
  person: { name: string; role: string };
  /** Numbers the apps can quote: "$4.2B", "11,000 waitlist". */
  figures: readonly string[];
  tags: readonly string[];
  /** The picture it is about. */
  image: string;
  /** Its domain (the picture's set). */
  set: PictureSet;
};

export const PICTURE_SETS = ["news", "market", "tech", "gossip"] as const;
export type PictureSet = (typeof PICTURE_SETS)[number];

/** label, headline, dek, org, person, role, figures, tags; the nth row of a set is its picture NN = n (ROWS_100: 100 + n). */
type Row = readonly [string, string, string, string, string, string, readonly string[], readonly string[]];

const ROWS: Record<PictureSet, readonly Row[]> = {
  news: [
    ["Rally", "Candidate shouts for ninety minutes; fact-checkers give up at minute four", "The rally ran long. The transcript is mostly the word 'they'.", "Forward Nation", "Victor Halden", "Candidate, Forward Nation", ["90 min", "41 'they'", "12,000 there"], ["rally", "election"]],
    ["Brawl", "Lawmakers settle budget dispute with fists, pass budget anyway", "One member crossed three desks. The vote was recorded as 'present'.", "National Assembly", "Rep. Dario Kessel", "Member, finance committee", ["14 members", "3 desks", "1 budget"], ["parliament", "brawl"]],
    ["Protest", "Senator shaves head in protest, poll numbers grow back first", "He promised to stay bald until the bill passed. The bill was withdrawn at lunch.", "Civic Bloc", "Sen. Martin Oh", "Senator, Civic Bloc", ["1 razor", "+6 points", "0 bills"], ["protest", "politics"]],
    ["Egg", "Minister egged on walkabout, calls it 'a healthy exchange'", "Security reviewed the footage forty times. So did everyone else.", "Ministry of Unity", "Paul Averin", "Minister of Unity", ["1 egg", "40M views", "0 arrests"], ["egg", "viral"]],
    ["Flag", "Protest photo of the year taken by man who was 'just filming his friend'", "The flag burned for nine seconds. The image has been shared for nine days.", "Street Wire", "Idris Kane", "Bystander with a phone", ["9 seconds", "9 days", "2.3M shares"], ["protest", "flag"]],
    ["Campaign", "Candidate kisses 300th baby of campaign, baby undecided", "Aides confirm the babies are sourced locally at each stop.", "Forward Nation", "Victor Halden", "Candidate, Forward Nation", ["300 babies", "44 stops", "1 crying"], ["campaign", "election"]],
    ["Arrest", "Tycoon arrested at dawn, share price up by breakfast", "Analysts say the perp walk 'removed uncertainty'.", "Meridian Holdings", "Leon Castell", "Chairman, Meridian", ["6:10 a.m.", "+4.2%", "200 flashes"], ["arrest", "scandal"]],
    ["Medals", "General awards himself medal for number of medals", "The ceremony lasted three hours. The jacket now weighs eleven kilos.", "Republic Guard", "Gen. Oto Varga", "Supreme Commander", ["63 medals", "11 kg", "3 hours"], ["parade", "power"]],
    ["Rubble", "One photo from the rubble moves millions for most of an afternoon", "Donations peaked at 3 p.m. By evening the feed had moved on.", "Relief Line", "Samira Qadir", "Aid coordinator", ["3 p.m. peak", "4 hours", "1 shoe"], ["war", "aid"]],
    ["Handshake", "Leaders' handshake lasts 29 seconds; neither will say who let go", "Body-language experts have filed nine conflicting reports.", "Summit of Two", "Halden & Varga", "Heads of state", ["29 seconds", "9 experts", "0 agreements"], ["summit", "handshake"]],
    ["Statue", "Crowd pulls down statue, then queues for selfies with the feet", "The council says the plinth will stay 'as a conversation'.", "City of Lorne", "Maya Brandt", "In the crowd", ["4 ropes", "1 statue", "2 feet left"], ["statue", "uprising"]],
    ["Preacher", "Pastor's sermon on humility streamed from his third jet", "The collection plate now accepts tap-to-pay.", "Glory Dome", "Pastor Rex Devlin", "Founder, Glory Dome", ["40,000 seats", "3 jets", "1 plate"], ["megachurch", "faith"]],
    ["Landslide", "Winner claims 'landslide' with 50.4%, confetti had been ordered in March", "He thanked the voters, then the algorithm.", "Forward Nation", "Victor Halden", "President-elect", ["50.4%", "2 tonnes of confetti", "1 recount"], ["election", "victory"]],
    ["Trial", "Defendant hides behind folder; folder becomes bestselling stationery", "It sold out in an hour under the name 'The Discreet'.", "Meridian Holdings", "Leon Castell", "Defendant", ["1 folder", "1 hour", "19 charges"], ["trial", "court"]],
    ["Apology", "Minister bows in apology for record eleven seconds", "Viewers timed it. The previous record, his own, was eight.", "Ministry of Unity", "Paul Averin", "Minister of Unity", ["11 seconds", "90° bow", "3rd apology"], ["apology", "scandal"]],
  ],
  market: [
    ["Yacht", "Twenty-two-year-old sprays $40,000 of champagne, calls it 'content spend'", "His accountant has classified the yacht as a studio.", "Flexcoin", "Kai Rourke", "Founder, 22", ["$40,000", "1 yacht", "6M views"], ["yacht", "flex"]],
    ["Cash", "Club lets guests rent banknotes to throw, returns due by 4 a.m.", "A deposit is taken in real money.", "Club Aurum", "Nico Ferrante", "Owner, Club Aurum", ["$500 a stack", "4 a.m.", "98% returned"], ["cash", "nightlife"]],
    ["Gold steak", "Gold-leaf steak costs $1,500, tastes 'like the price'", "Diners film it for four minutes before the first bite.", "Aurum Grill", "Chef Salvo", "Chef-owner", ["$1,500", "24 carats", "4 min filming"], ["gold", "dining"]],
    ["Watches", "Man wears five watches, late for everything", "He says each one tells 'a different story'. None tell him to leave.", "Tempo Vault", "Rafi Dane", "Collector", ["5 watches", "$1.2M", "40 min late"], ["watches", "luxury"]],
    ["Grillz", "Dentist reports waiting list for diamond teeth longer than for braces", "Parents are asking whether the diamonds can come out for school.", "Ice Dental", "Dr. Lena Moss", "Cosmetic dentist", ["32 teeth", "18 carats", "6-month wait"], ["grillz", "diamonds"]],
    ["Supercar", "Supercar hired by the hour for arrivals only", "It drives the last forty metres to the door, then goes back to the depot.", "Arrive Co.", "Tasha Reyes", "Client", ["40 metres", "$900 an hour", "1 entrance"], ["supercar", "flex"]],
    ["Haul", "Shopper's haul video longer than the shopping trip", "Twelve bags, one dog, and a returns label for eleven of the bags.", "Maison Vero", "Bianca Luxe", "Creator", ["12 bags", "11 returns", "1 dog"], ["haul", "shopping"]],
    ["Private jet", "Private jet 'set' rented by the half hour never leaves the hangar", "The caviar is real. The window view is a screen.", "SkySet Studios", "Milo Grant", "Studio manager", ["$64 for 30 min", "0 flights", "1 tin of caviar"], ["jet", "flex"]],
    ["Bank run", "Bank asks customers to stay calm; customers arrive to see who is calm", "The queue was livestreamed. The stream made the queue.", "First Harbor Bank", "Ellen Voss", "Branch manager", ["4 hours", "$2B withdrawn", "1 rumour"], ["bank run", "panic"]],
    ["Pawn", "Pawnshop says wedding rings are 'our leading indicator'", "The counter was full by noon. Gold is weighed, not asked about.", "Lucky Loan", "Sam Arroyo", "Pawnbroker", ["38 rings", "by noon", "$90 each"], ["pawn", "debt"]],
    ["Eviction", "Family evicted; landlord lists flat as 'recently curated'", "The sofa was on the pavement for the listing photos.", "Keystone Lets", "The Parkers", "Tenants, 9 years", ["9 years", "+40% rent", "1 sofa"], ["eviction", "rent"]],
    ["Repo", "Influencer's supercar repossessed mid-video, becomes his best video", "He kept filming. The tow driver now has a following too.", "QuickLease", "Jay Solano", "Creator", ["3 missed payments", "11M views", "1 tow truck"], ["repo", "debt"]],
    ["Jackpot", "Lottery winner vows it won't change him, has already changed", "He resigned by text from the stage.", "MegaDraw", "Don Pruitt", "Winner", ["$212M", "1 ticket", "1 resignation"], ["lottery", "jackpot"]],
    ["All-in", "Man goes all-in with rent money 'for the story'", "The table went quiet. The story is still being decided.", "Casino Solara", "Vince Marlow", "Player", ["$48,000", "1 hand", "2 pair"], ["casino", "all-in"]],
    ["Looting", "Looted boutique reports its best-ever brand awareness", "The window is being left broken 'for now'.", "Maison Vero", "Claire Dumont", "Regional director", ["60 bags", "4 minutes", "+300% mentions"], ["looting", "luxury"]],
    ["Sale", "Doors open at 5 a.m.; televisions gone by 5:03", "One shopper bought a television he was pushed into.", "MegaMart", "Rob Tiller", "Floor supervisor", ["3 minutes", "70% off", "200 at the door"], ["sale", "stampede"]],
    ["Dowry", "Wedding gold weighed live for guests, the bride somewhere under it", "The groom held up the cash so the back rows could see.", "Royal Banquet Hall", "Anika & Dev", "Newlyweds", ["4.2 kg of gold", "800 guests", "1 scale"], ["wedding", "gold"]],
    ["Founder", "Founder led out in handcuffs wearing merch for his next startup", "The hoodie sold out before the bail hearing.", "Flexcoin", "Kai Rourke", "Founder, 22", ["$3B missing", "1 hoodie", "2nd startup"], ["fraud", "startup"]],
  ],
  tech: [
    ["Keynote", "Founder unveils device that 'changes everything'; it is a rectangle", "The crowd stood for six minutes. Nobody has asked what it does.", "Oracle One", "Elan Marsh", "Founder, Oracle One", ["6-min ovation", "$1,999", "1 rectangle"], ["keynote", "launch"]],
    ["Android", "Android's face peeled back in demo; audience asked to 'ignore that part'", "Pre-orders rose. Buyers want the version with the face on.", "Halcyon Robotics", "Ari Feld", "Founder, Halcyon", ["1 face", "2 eyes", "+18% pre-orders"], ["android", "uncanny"]],
    ["Robot dog", "City's armed robot dog 'has never fired', says city, twice", "It patrols from nine to five and charges at a bus stop.", "Quadra Dynamics", "Nadia Ruiz", "City spokesperson", ["4 units", "1 rifle", "0 shots"], ["robot dog", "police"]],
    ["Rocket", "Rocket explodes on the pad; company calls it 'rapid learning'", "The livestream chat voted it the best launch so far.", "Apogee", "Kira Volkov", "Flight director", ["T+0:04", "1 fireball", "9M watching"], ["rocket", "launch"]],
    ["Robotaxi", "Driverless taxi hits lamp post, rates its own trip five stars", "The passenger seat was empty. So, the company notes, was the driver's.", "Glide", "Omar Haddad", "Safety lead", ["1 lamp post", "0 drivers", "5 stars"], ["robotaxi", "self-driving"]],
    ["Humanoids", "Ten thousand humanoids march in parade 'to show they can walk'", "They walked perfectly. Residents report feeling 'looked at'.", "Halcyon Robotics", "Maya Chen", "Head of social", ["10,000 units", "1 avenue", "0 stumbles"], ["humanoid", "parade"]],
    ["Touch", "Robot hand's caress rated 'more attentive' than partner's", "Testers asked whether it could also listen.", "Tender Labs", "Dr. Ines Maro", "Haptics lead", ["0.3 N of pressure", "81% preferred", "1 hand"], ["robot", "intimacy"]],
    ["Nanny", "Hospital trials robot that holds newborns; parents watch on an app", "It never tires and never sings. The singing is a paid add-on.", "CareUnit", "Dr. Paula Reyes", "Neonatal lead", ["24 h shifts", "0 lullabies", "$9.99 a month"], ["robot", "care"]],
    ["Chip", "Startup sells brain chip as 'supplement, basically'", "Swallow, sync, subscribe. Regulators are still looking for the form.", "Neuroleaf", "Tomas Vey", "Founder, Neuroleaf", ["1 chip", "$49 a month", "0 approvals"], ["chip", "biohack"]],
    ["Implant", "First users of brain implant report 'fewer tabs open'", "One volunteer has not blinked on camera since the update.", "Synapse", "Subject 12", "Trial volunteer", ["1,024 electrodes", "12 volunteers", "v0.9"], ["implant", "brain"]],
    ["Smart lens", "Smart contact lens shows ads only when you blink", "Users are blinking less. The company calls this 'engagement'.", "Iris", "Hye-jin Seo", "Product lead", ["1 ad a blink", "−30% blinking", "$299"], ["lens", "AR"]],
    ["Drones", "Drone show malfunctions, forms accurate map of who is watching", "The city has asked residents not to look up.", "Skyweave", "Luca Ferri", "Show director", ["800 drones", "1 skyline", "19 min"], ["drones", "swarm"]],
    ["Outage", "Data centre fire takes down the app people use to report fires", "Firefighters were reached by phone call, an older technology.", "Nimbus Web Services", "Greg Holloway", "SRE, on call", ["14 racks", "3 hours down", "1 phone call"], ["outage", "cloud"]],
    ["Robot priest", "Robot priest delivers blessing in 0.2 seconds, takes no confession", "It cannot keep a secret. Everything is logged.", "Parish of St. Anselm", "Fr. Unit 7", "Clergy, on trial", ["0.2 seconds", "300 blessed", "100% logged"], ["robot", "faith"]],
    ["Robocops", "Police robots hold the line politely, repeat one sentence", "'Please disperse' was said four thousand times in one voice.", "Civic Shield", "Capt. Dana Brill", "Deployment lead", ["40 units", "4,000 repeats", "1 sentence"], ["robot", "police"]],
    ["Bionic", "Bionic arm wins arm-wrestling title, disqualified, keeps the belt", "The bodybuilder has asked for a rematch with the other arm.", "Titan Limb", "Marcus Bell", "Runner-up", ["0.8 seconds", "1 belt", "1 appeal"], ["bionic", "sport"]],
    ["Tattoo", "Robot tattooist 'never shakes', also never asks if you are sure", "It finished the face in nineteen minutes.", "Inkline", "Petra Novak", "Studio owner", ["19 minutes", "0.1 mm", "0 questions"], ["tattoo", "robot"]],
    ["AI influencer", "AI influencer needs touch-ups too, brand insists", "A make-up artist is paid to powder the seam.", "Halcyon Robotics", "Lia (unit 3)", "Influencer", ["4.4M followers", "1 seam", "9 on her team"], ["AI", "influencer"]],
    ["Companion", "Bedside robot marketed as 'someone there'; it watches you sleep", "The night-light in its eyes cannot be switched off.", "Tender Labs", "Dr. Ines Maro", "Haptics lead", ["8 h a night", "2 eyes", "$14,000"], ["companion", "loneliness"]],
  ],
  gossip: [
    ["Kiss cam", "Couple on kiss cam ducks; internet identifies both by half-time", "Both have updated their profiles to 'it's complicated'.", "Stadium Vision", "A man and a woman", "Not a couple, they say", ["12 minutes", "2 employers", "1 big screen"], ["kiss cam", "caught"]],
    ["Red carpet", "Gown strap slips on red carpet; stylist credited for the 'moment'", "Three brands have claimed the strap.", "Starlight Awards", "Vera Lane", "Actress", ["0.4 seconds", "300 flashes", "3 brands"], ["red carpet", "fashion"]],
    ["Tears", "Star photographed crying in limo, publicist confirms 'allergies'", "The photo sold for more than the film made.", "Flash Agency", "Vera Lane", "Actress", ["$400,000", "1 tear", "1 statement"], ["paparazzi", "tears"]],
    ["Mugshot", "Pop star's mugshot outsells her album cover", "Fans praise the lighting. The station has had booking enquiries.", "County Booking", "Roxy Vale", "Pop star", ["2.1M prints", "1 charge", "4 a.m."], ["mugshot", "arrest"]],
    ["Catfight", "Nightclub fight ends in joint brand deal", "The two have launched a hair-extension line called 'Pulled'.", "Club Aurum", "Tiff & Dee", "Reality stars", ["6 drinks spilled", "1 deal", "2 handfuls of hair"], ["fight", "nightlife"]],
    ["Wasted", "Singer carried out of club 'resting', says label", "Two bodyguards. One shoe. Tour dates unchanged.", "Nova Records", "Roxy Vale", "Pop star", ["3:40 a.m.", "2 bodyguards", "1 shoe"], ["wasted", "paparazzi"]],
    ["Abs", "Actor 'caught' leaving the sea on a beach booked for the shoot", "The long lens stood eight metres away, on a tripod.", "Flash Agency", "Cole Hart", "Actor", ["8 abs", "8 metres", "3 takes"], ["abs", "thirst"]],
    ["Wedding", "Cake smash at celebrity wedding analysed frame by frame", "Experts are divided on the groom's smile.", "Hart–Lane Wedding", "Vera & Cole", "Newlyweds", ["5 tiers", "1 smash", "72-day forecast"], ["wedding", "celebrity"]],
    ["Surgery", "Star leaves clinic in bandages for 'a wisdom tooth'", "Sunglasses indoors, a hand to the lens, a new face due in spring.", "Lumière Clinic", "Dee Marlow", "Reality star", ["6 weeks", "1 tooth", "0 comment"], ["surgery", "before-after"]],
    ["Filler", "Lip filler now sold by subscription", "Top up monthly, cancel never. The first millilitre is free.", "Pout Club", "Dr. Remy Sol", "Injector", ["1 ml a month", "$89", "40,000 members"], ["filler", "beauty"]],
    ["Balcony", "Couple's balcony row filmed from three hotels", "Lip-readers disagree. A podcast has been commissioned.", "Flash Agency", "Vera & Cole", "Married 72 days", ["3 lenses", "11 minutes", "1 podcast"], ["breakup", "paparazzi"]],
    ["Bump", "'Private' beach bump photo arrives with press release", "The long lens belonged to the family photographer.", "Hart–Lane", "Vera Lane", "Actress", ["24 weeks", "1 bikini", "1 release"], ["bump", "baby"]],
    ["Lawsuit", "Star arrives at court in new sunglasses line, available now", "Her lawyers walked in step, one on each side.", "Lane v. Flash", "Vera Lane", "Plaintiff", ["$20M claim", "2 lawyers", "$240 a pair"], ["court", "lawsuit"]],
    ["Mukbang", "Mukbang star eats forty crab legs, apologises, eats forty more", "The apology video was sponsored by a seafood chain.", "CrabHaus", "Bori Eats", "Creator", ["80 legs", "2 videos", "1 apology"], ["mukbang", "food"]],
  ],
};

// The pictures added to v4 the same day (files 101 on): the same four domains with no face in them — what is left
// after the moment (an object, a place, a hand, a crowd from above, an animal). They take up the people and the
// organisations of the rows above, so the two halves are one week's news.
const ROWS_100: Record<PictureSet, readonly Row[]> = {
  news: [
    ["Burnout", "Burnt police car left in place 'as street furniture', says council", "It has four reviews. One calls it 'atmospheric'.", "City of Lorne", "Maya Brandt", "Resident", ["1 car", "6 weeks", "4 reviews"], ["riot", "aftermath"]],
    ["Bronze head", "Toppled leader's head listed online as 'garden feature, some wear'", "The rope is included. Bidding opened at the scrap price.", "Lorne Salvage", "Tom Erlin", "Seller", ["1.4 tonnes", "37 bids", "1 rope"], ["statue", "auction"]],
    ["Lectern", "Speech cancelled; lectern takes the questions", "Eggs, tomatoes and eleven shoes were recovered. None made a pair.", "Ministry of Unity", "Paul Averin", "Minister of Unity", ["11 shoes", "0 pairs", "1 lectern"], ["protest", "speech"]],
    ["Ballot box", "Ballot box burns; commission says count 'broadly unaffected'", "The result was announced twenty minutes before the fire was out.", "Electoral Commission", "Irene Sato", "Returning officer", ["1 box", "20 minutes", "50.4%"], ["election", "ballot"]],
    ["Shields", "Riot gear left in the road counted as 'returned'", "The quartermaster signed for a heap.", "Civic Shield", "Capt. Dana Brill", "Deployment lead", ["212 shields", "90 helmets", "1 signature"], ["riot", "police"]],
    ["Canisters", "City sweeps up tear-gas canisters, sells them as planters", "The first batch sold out. Each still smells faintly of the evening.", "Lorne Salvage", "Tom Erlin", "Seller", ["600 canisters", "$12 each", "1 evening"], ["tear gas", "protest"]],
    ["Lost shoes", "Hundreds of shoes left in alley; lost-property office overwhelmed", "Owners are asked to bring the other one.", "City of Lorne", "Ada Morel", "Lost property", ["418 shoes", "1 alley", "3 claimed"], ["crowd", "aftermath"]],
    ["Playground", "Tank parked on playground 'temporarily', now on the school map", "Children have named it. The swings are still in use.", "Republic Guard", "Gen. Oto Varga", "Supreme Commander", ["1 tank", "2 swings", "day 40"], ["war", "occupation"]],
    ["Chimneys", "Only the chimneys left; village trends for six hours", "The drone footage was praised for its composition.", "Relief Line", "Samira Qadir", "Aid coordinator", ["31 chimneys", "6 hours", "0 houses"], ["war", "village"]],
    ["Flood", "Parliament flooded to the desks; session held by boat for the vote", "The motion on flood defences was carried, floating.", "National Assembly", "Rep. Dario Kessel", "Member, finance committee", ["1.1 m deep", "3 boats", "1 motion"], ["flood", "parliament"]],
    ["Cufflink", "Photo of handcuffs beside gold cufflink sells out the cufflink", "The maker has thanked 'everyone involved'.", "Meridian Holdings", "Leon Castell", "Chairman, Meridian", ["$4,800 a pair", "1 morning", "2 wrists"], ["arrest", "luxury"]],
    ["Oath", "President-elect swears oath on book later found to be a diary", "It was the right thickness, aides explain.", "Forward Nation", "Victor Halden", "President-elect", ["1 oath", "412 pages", "0 scripture"], ["oath", "inauguration"]],
    ["Ink", "Voters post inked fingers; some post two", "The commission is counting hands.", "Electoral Commission", "Irene Sato", "Returning officer", ["12 fingers", "9 voters", "1 recount"], ["vote", "election"]],
    ["Microphone", "Candidate will not let go of microphone, even at home", "His grip was measured during the debate. It has not relaxed.", "Forward Nation", "Victor Halden", "Candidate, Forward Nation", ["41 kg of grip", "90 min", "1 microphone"], ["debate", "rally"]],
    ["Light sticks", "Square fills with light sticks; from above it reads as one screen", "Organisers asked everyone to hold still for the aerial shot.", "Candle Network", "Yuna Seo", "Organiser", ["80,000 lights", "1 drone", "12 nights"], ["vigil", "protest"]],
    ["Coffins", "Rows of flag-draped coffins photographed once, from above, then no more", "The hangar has since been closed to cameras.", "Republic Guard", "Gen. Oto Varga", "Supreme Commander", ["64 coffins", "1 photograph", "0 names"], ["war", "dead"]],
    ["Teddy bear", "Bear on the rubble becomes the image of the week, again", "Photographers confirm there is usually a bear.", "Street Wire", "Idris Kane", "Photographer now", ["1 bear", "5 front pages", "3rd this year"], ["war", "rubble"]],
    ["Stray", "Stray dog in tear gas adopted by eleven thousand people online", "It remains on the street. The account has a manager.", "Street Wire", "Idris Kane", "Photographer now", ["11,000 adopters", "1 dog", "1 manager"], ["tear gas", "dog"]],
    ["Gas masks", "Gas masks hung on fence as memorial, then as merchandise", "The stall beside it sells replicas in three sizes.", "Candle Network", "Yuna Seo", "Organiser", ["140 masks", "3 sizes", "1 fence"], ["protest", "memorial"]],
    ["Posters", "Every face torn from the election wall; turnout among posters zero", "Candidates are told the tearing was 'evenly distributed'.", "Electoral Commission", "Irene Sato", "Returning officer", ["48 posters", "0 faces", "1 wall"], ["election", "posters"]],
  ],
  market: [
    ["Holdall", "Bag of cash left in taxi; driver's review asks for five stars back", "The owner has not come forward. Several owners have.", "Flexcoin", "Kai Rourke", "Founder, 22", ["$1.9M", "1 taxi", "14 claimants"], ["cash", "mystery"]],
    ["Cube", "Repossessed supercar crushed into cube, sold as coffee table", "The buyer is the former owner.", "QuickLease", "Jay Solano", "Creator", ["1 m cube", "$9,000", "0 km/h"], ["supercar", "scrap"]],
    ["Cash machine", "Cash machine torn from wall was empty, bank confirms proudly", "It had been out of order since spring.", "First Harbor Bank", "Ellen Voss", "Branch manager", ["$0 inside", "1 wall", "since March"], ["ATM", "theft"]],
    ["Rings", "Pawnshop sells wedding rings by the kilo", "Engravings are removed for a fee, or left for a discount.", "Lucky Loan", "Sam Arroyo", "Pawnbroker", ["3.1 kg", "$58 a gram", "−10% engraved"], ["rings", "pawn"]],
    ["Champagne tower", "Champagne tower falls at launch party; valuation follows", "Guests kept filming. The floor has been described as 'sticky, expensive'.", "Flexcoin", "Kai Rourke", "Founder, 22", ["400 coupes", "1 nudge", "−60%"], ["champagne", "crash"]],
    ["Gold teeth", "Gold grills returned to dentist 'in good condition' after eviction", "They are listed under assets.", "Ice Dental", "Dr. Lena Moss", "Cosmetic dentist", ["18 carats", "1 set", "$22,000"], ["grillz", "repo"]],
    ["Pool", "Mansion pool now a pond; estate agent lists 'established ecosystem'", "Frogs convey with the property.", "Keystone Lets", "Mona Feld", "Agent", ["$6.4M", "2 years empty", "frogs included"], ["mansion", "foreclosure"]],
    ["Padlock", "Bank chains its own doors 'for customers' peace of mind'", "The app is said to be working normally. It shows the chain.", "First Harbor Bank", "Ellen Voss", "Branch manager", ["1 chain", "1 padlock", "9 a.m."], ["bank", "closed"]],
    ["Dead mall", "Mall with no shops open reports record footfall of urban explorers", "The one escalator that worked has stopped out of respect.", "Atrium Group", "Rob Tiller", "Last security guard", ["0 shops", "1 guard", "240 visitors"], ["mall", "retail"]],
    ["Handbag", "Luxury handbag found on landfill authenticated, relisted", "Provenance is given as 'private collection'.", "Maison Vero", "Claire Dumont", "Regional director", ["$11,000", "1 tip", "certified"], ["luxury", "waste"]],
    ["Counting", "Fastest cash-counter retires; machines 'lack the feel'", "She could tell a fake by its sound.", "First Harbor Bank", "Mrs. Oduya", "Teller, 31 years", ["9 notes a second", "31 years", "1 thimble"], ["cash", "work"]],
    ["Black card", "Man with a ring on every finger declined at till", "The card is metal. The account is not.", "Tempo Vault", "Rafi Dane", "Collector", ["10 rings", "1 card", "declined"], ["credit", "flex"]],
    ["Chains", "Twelve gold chains ruled 'a single outfit' for customs purposes", "Their wearer walks with a slight forward lean.", "Aurum Grill", "Chef Salvo", "Chef-owner", ["12 chains", "2.4 kg", "1 neck"], ["gold", "flex"]],
    ["Seizure", "Red seizure notices now cover the door completely; family uses window", "The notices are printed on better paper than the lease was.", "Keystone Lets", "The Parkers", "Tenants, 9 years", ["27 notices", "1 door", "1 window"], ["debt", "seizure"]],
    ["Crush", "Sale crowd seen from above forms store logo, briefly", "Marketing has requested the footage.", "MegaMart", "Rob Tiller", "Floor supervisor", ["1,200 people", "2 doors", "5 a.m."], ["sale", "crowd"]],
    ["Queue", "Queue for handbag enters fourth day; tents now sublet", "The front of the queue is a paid position.", "Maison Vero", "Bianca Luxe", "Creator", ["4 days", "300 tents", "$80 a night"], ["queue", "drop"]],
    ["Gold collar", "Dog's collar worth more than the house it guards", "The dog is insured. The house is not.", "Lucky Loan", "Sam Arroyo", "Pawnbroker", ["1.8 kg", "$140,000", "1 dog"], ["gold", "dog"]],
    ["Piggy bank", "Savings rate hits record low as nation checks its piggy banks", "Economists describe the sound as 'ceramic'.", "Institute of Thrift", "Dr. Hal Brenner", "Economist", ["$11.40 average", "1 hammer", "0.3%"], ["savings", "debt"]],
    ["Lobster", "Seafood tower priced by the metre", "The ice is charged separately. So is the height.", "Aurum Grill", "Chef Salvo", "Chef-owner", ["1.2 m", "$3,800", "40 lobsters"], ["dining", "excess"]],
    ["Losing tickets", "Winning ticket sold here; so were these", "The shop sweeps twice a day.", "MegaDraw", "Don Pruitt", "Winner", ["9,000 tickets", "1 winner", "2 sweeps a day"], ["lottery", "loss"]],
  ],
  tech: [
    ["Heads", "Shelf of android heads awaits faces 'depending on demand'", "The spring face has been delayed.", "Halcyon Robotics", "Ari Feld", "Founder, Halcyon", ["12 heads", "0 faces", "Q2"], ["android", "factory"]],
    ["Teardown", "Humanoid recalled, laid out part by part; cause of fault 'emotional'", "Engineers found nothing wrong. It simply stopped.", "Halcyon Robotics", "Maya Chen", "Head of social", ["214 parts", "1 bench", "0 faults"], ["humanoid", "recall"]],
    ["Cracked", "Repair shop's heap of dead phones passes a thousand", "Most of them still ring.", "FixIt Corner", "Deepak Rao", "Repairer", ["1,040 phones", "1 heap", "63 ringing"], ["phones", "e-waste"]],
    ["Burnt EV", "Electric car burns at charger; app marks charge 'complete'", "The owner was sent a satisfaction survey.", "Voltaro Motors", "Ivy Tran", "Owner, 3 years", ["100%", "1 bay", "1 survey"], ["EV", "fire"]],
    ["Skins", "Android face skins hung to dry between shifts", "Each is labelled with a first name.", "Halcyon Robotics", "Lia (unit 3)", "Influencer", ["9 skins", "6 hours to dry", "9 names"], ["android", "uncanny"]],
    ["Headsets", "Skip of VR headsets outside office marks return to the office", "Staff say the meeting rooms feel 'very high resolution'.", "Parallax", "Ben Ashford", "Head of Workplace", ["600 headsets", "1 skip", "$2.1M"], ["VR", "waste"]],
    ["E-waste", "Last year's must-have devices located, in one place", "The mountain has been given a postcode.", "Greenloop", "Asha Menon", "Site manager", ["40 m high", "1 postcode", "always smoking"], ["e-waste", "dump"]],
    ["Crater", "Launch pad now a crater; company schedules next launch from the crater", "Tickets for the viewing area are unchanged.", "Apogee", "Kira Volkov", "Flight director", ["1 crater", "30 m wide", "next: 6 weeks"], ["rocket", "failure"]],
    ["Flooded racks", "Cloud provider confirms servers are 'under water, technically'", "Customers are advised to try again when it is drier.", "Nimbus Web Services", "Greg Holloway", "SRE, on call", ["40 cm deep", "88 racks", "99.9% promised"], ["cloud", "flood"]],
    ["Mining", "Mining hall's fans draw more power than the town beside it", "The town has been offered a discount on the noise.", "Hashfield", "Viktor Lund", "Operator", ["3,000 fans", "1 town", "24 h a day"], ["crypto", "energy"]],
    ["Hand chip", "Chip in hand opens office door, also the wrong offices", "IT has asked staff to knock.", "Neuroleaf", "Tomas Vey", "Founder, Neuroleaf", ["1 chip", "14 doors", "1 memo"], ["implant", "work"]],
    ["Port", "Users with ear ports report 'hearing the update'", "Version notes describe this as expected.", "Synapse", "Subject 12", "Trial volunteer", ["1 port", "v1.0", "2 a.m. updates"], ["implant", "brain"]],
    ["Handshake", "First deal signed by prosthetic handshake; grip logged as evidence", "Lawyers have asked for the pressure data.", "Titan Limb", "Marcus Bell", "Ambassador", ["34 N", "1 contract", "1 log"], ["bionic", "business"]],
    ["Socket", "Man charges phone from his arm, arm from the wall", "He is at 40%.", "Titan Limb", "Jonas Reed", "Early adopter", ["1 socket", "40%", "2 cables"], ["bionic", "biohack"]],
    ["Click farm", "Hundreds of phones 'love' the same post at once", "The rack is paid by the heart.", "Glimpse", "Rafael Costa", "Researcher", ["640 phones", "1 post", "$0.002 a like"], ["likes", "click farm"]],
    ["Swarm", "Drone swarm mistaken for starlings; starlings have left", "Birdwatchers are logging model numbers.", "Skyweave", "Luca Ferri", "Show director", ["900 drones", "0 starlings", "1 dusk"], ["drones", "city"]],
    ["Nose to nose", "Robot dog meets street dog; neither backs down for an hour", "The street dog was not on a schedule.", "Quadra Dynamics", "Nadia Ruiz", "City spokesperson", ["1 hour", "2 dogs", "1 battery"], ["robot dog", "animals"]],
    ["Lab monkey", "Monkey in headset completes level nine, declines level ten", "Researchers call the refusal 'a significant result'.", "Synapse", "Dr. Ruth Hale", "Principal investigator", ["9 levels", "1 refusal", "1 banana"], ["VR", "lab"]],
    ["Pillow", "Phone melts into pillow overnight; owner slept through notifications", "The alarm did not go off. The smoke alarm did.", "FixIt Corner", "Deepak Rao", "Repairer", ["1 phone", "1 pillow", "3 a.m."], ["battery", "fire"]],
    ["Camera eye", "Glass eye with camera approved, privacy policy pending", "It blinks to save.", "Iris", "Hye-jin Seo", "Product lead", ["12 megapixels", "1 blink", "0 policies"], ["implant", "camera"]],
  ],
  gossip: [
    ["Lipstick", "Hotel glass with lipstick print sells at auction as 'a moment'", "The ashtray went as a separate lot.", "Flash Agency", "Vera Lane", "Actress", ["$31,000", "2 lots", "1 shade"], ["hotel", "auction"]],
    ["Torn gown", "Gown from the afterparty found on hotel floor, loaned to museum", "The broken heel is displayed beside it, lit from above.", "Starlight Awards", "Vera Lane", "Actress", ["1 gown", "1 heel", "6-month loan"], ["afterparty", "fashion"]],
    ["Ring", "Engagement ring recovered from toilet; engagement not recovered", "The plumber has sold his story.", "Hart–Lane", "Cole Hart", "Actor", ["4 carats", "1 plumber", "1 exclusive"], ["breakup", "ring"]],
    ["Missed calls", "Star's cracked phone shows 87 missed calls, all from her publicist", "The eighty-eighth was answered by a lawyer.", "Nova Records", "Roxy Vale", "Pop star", ["87 calls", "1 crack", "1 lawyer"], ["scandal", "phone"]],
    ["Test", "Photo of test on hotel sink launches a thousand timelines", "Fans have identified the marble and, from it, the hotel.", "Flash Agency", "Dee Marlow", "Reality star", ["1 test", "1 earring", "9 theories"], ["rumour", "baby"]],
    ["Pills", "Tour postponed for 'exhaustion' after photo from hotel bed", "The label asks for privacy and links the rescheduled dates.", "Nova Records", "Roxy Vale", "Pop star", ["14 dates", "1 statement", "1 link"], ["tour", "exhaustion"]],
    ["Hotel room", "Hotel bills star for room; star posts the room", "The damage is now a filter.", "The Marlowe", "Night manager", "On duty", ["$18,000", "1 lampshade", "2.2M uses"], ["hotel", "afterparty"]],
    ["Morning after", "Pool the morning after sold as print, edition of fifty", "The inflatable flamingo is credited.", "Club Aurum", "Tiff & Dee", "Reality stars", ["50 prints", "1 flamingo", "1 dress"], ["party", "mansion"]],
    ["After", "What the red carpet looks like an hour later", "A lost shoe has been claimed by three people.", "Starlight Awards", "Carpet crew", "Night shift", ["1 shoe", "3 claimants", "60 m of carpet"], ["premiere", "aftermath"]],
    ["Shrine", "Fans' fence of flowers for star grows a gift shop", "Candles are available at the gate, in her signature scent.", "Nova Records", "Fan club 01", "Organisers", ["2,000 notes", "$14 a candle", "1 fence"], ["memorial", "fans"]],
    ["Tattoo", "Star crosses out ex's name; tattooist offers the bar as a flash design", "Bookings for 'the bar' are up.", "Inkline", "Petra Novak", "Studio owner", ["1 name", "1 bar", "+70% bookings"], ["breakup", "tattoo"]],
    ["Hand", "The hand over the lens is now the most-published photo of her", "The rings have been identified. So has the manicurist.", "Flash Agency", "Vera Lane", "Actress", ["4 rings", "300 covers", "1 palm"], ["paparazzi", "privacy"]],
    ["Splint", "Nose splint spotted; fans date the surgery by the tape", "The clinic's waiting list doubled by evening.", "Lumière Clinic", "Dee Marlow", "Reality star", ["10 days", "1 splint", "2× waiting list"], ["surgery", "nose"]],
    ["Lenses", "Wall of lenses waits nine hours for four seconds", "The four seconds were a decoy.", "Flash Agency", "Paparazzi pool", "Kerbside", ["60 lenses", "9 hours", "4 seconds"], ["paparazzi", "stakeout"]],
    ["Arrivals", "Thousands fill arrivals hall for idol who left by another door", "The banners were photographed anyway.", "Nova Records", "Fan club 01", "Organisers", ["6,000 fans", "1 other door", "0 sightings"], ["fans", "airport"]],
    ["Bag dog", "Dog carried in handbag has its own handbag", "Inside it: a smaller dog, the brand hints.", "Maison Vero", "Bianca Luxe", "Creator", ["$4,200", "1.1 kg", "1 diamond collar"], ["dog", "luxury"]],
    ["Pushchair", "Dog in sunglasses pushed down the high street, stops traffic", "It has a stylist and a nap schedule.", "Pout Club", "Coco", "Dog, 3", ["900,000 followers", "1 pushchair", "2 naps"], ["dog", "influencer"]],
    ["Wig", "Wig left on hotel sink identified by fans within the hour", "The lashes are still unclaimed.", "The Marlowe", "Night manager", "On duty", ["1 wig", "2 lashes", "1 hour"], ["disguise", "hotel"]],
    ["Dress", "Wedding dress in street bin photographed more than the wedding", "The marriage lasted seventy-two days. The bin has a plaque.", "Hart–Lane", "Vera & Cole", "Married 72 days", ["72 days", "1 bin", "1 plaque"], ["divorce", "wedding"]],
  ],
};

/** Every event, a set after another, each with its keyword's label. */
export const ALL_EVENTS: readonly (HypeEvent & { label: string })[] = PICTURE_SETS.flatMap((set) =>
  [...ROWS[set].map((row, index) => [row, index + 1] as const), ...ROWS_100[set].map((row, index) => [row, index + 101] as const)].map(
    ([[label, headline, dek, org, name, role, figures, tags], number]) => {
      const file = String(number).padStart(2, "0");
      return { id: `${set}${file}`, keyword: `${set}${file}`, label, headline, dek, org, person: { name, role }, figures, tags, image: `/images/pictures/v4/${set}/${file}.webp`, set };
    },
  ),
);

const BY_KEYWORD = new Map(ALL_EVENTS.map((event) => [event.keyword, event]));
const BY_SET = new Map(PICTURE_SETS.map((set) => [set, ALL_EVENTS.filter((event) => event.set === set)]));

/**
 * The event for an item. A keyword of this list has its own; a keyword a live screen names that is not here
 * (bubble/7's objects) is given one of these by its name and the seed, under its own label, so every picture
 * and every caption is still v4's.
 */
export function eventFor(keyword: string, _label: string, seed: number): HypeEvent {
  const own = BY_KEYWORD.get(keyword);
  if (own) return own;
  let hash = seed >>> 0;
  for (let index = 0; index < keyword.length; index += 1) hash = (Math.imul(hash ^ keyword.charCodeAt(index), 16777619) >>> 0);
  return ALL_EVENTS[hash % ALL_EVENTS.length]!;
}

/** Another picture of an event's domain: what stands beside its own (a review's second photo, a story). */
export function pictureBeside(event: HypeEvent, pick: <T>(items: readonly T[]) => T) {
  const others = (BY_SET.get(event.set) ?? ALL_EVENTS).filter((other) => other !== event);
  return others.length ? pick(others).image : event.image;
}
