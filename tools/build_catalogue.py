import json,csv,re,collections
D='data/'  # the source CSV and JSON files, not stored in this repo
F='''The Shawshank Redemption@1994:room
The Dark Knight:city
Pulp Fiction:city
The Godfather:room
The Lord of the Rings: The Fellowship of the Ring:peaks
Fight Club:city
The Matrix:city
Forrest Gump:hills
Gladiator:desert
Se7en:city
Schindler's List:room
Memento@2000:road
Back to the Future:road
Raiders of the Lost Ark:desert
Titanic:sea
The Silence of the Lambs:woods
Inception:blocks
Blade Runner:city
WALL-E:space
Alien:space
The Big Lebowski:burst
The Shining:woods
Finding Nemo:deep
Shrek:hills
Donnie Darko:woods
Eternal Sunshine of the Spotless Mind:sea
Transformers:blast
Casablanca@1942:city
Minority Report:city
High Fidelity:burst
Meet the Parents:burst
Godzilla:blast
Lethal Weapon:blast
Lady in the Water:deep
Tombstone:desert
The Straight Story:road
Crocodile Dundee:desert
Slither:woods
Bolt:hills
Entrapment:city
A Simple Plan:woods
The Man Who Shot Liberty Valance:desert
Friday:burst
Monster House:woods
Coach Carter:burst
The Curse of the Jade Scorpion:room
Detroit Rock City:burst
Find Me Guilty:room
White Oleander:room
The Tale of Despereaux:peaks
All the Pretty Horses:desert
Moby Dick@1956:sea
Heaven's Gate:desert
Cadillac Records:room
10th & Wolf:city
Donovan's Reef@1963:sea
Walking and Talking:burst
Lucky Break:room
Dream With The Fishes:deep'''
B='''The Hunger Games:woods
Harry Potter and the Sorcerer's Stone=Harry Potter and the Philosopher's Stone:peaks
Twilight:woods
To Kill a Mockingbird:hills
The Great Gatsby:city
The Hobbit:peaks
The Catcher in the Rye:city
Pride and Prejudice:hills
1984:city
Animal Farm:hills
The Kite Runner:peaks
The Da Vinci Code:room
Lord of the Flies:sea
Gone Girl:road
The Alchemist:desert
The Lion, the Witch, and the Wardrobe:woods
A Game of Thrones:peaks
Life of Pi:sea
The Book Thief:room
Fahrenheit 451:blast
Brave New World:city
The Hitchhiker's Guide to the Galaxy:space
Charlotte's Web:hills
The Curious Incident of the Dog in the Night-Time:blocks
Jane Eyre:woods
Me Talk Pretty One Day:burst
Where the Red Fern Grows:woods
Twenties Girl:burst
A Long Way Down:city
Something Wicked This Way Comes:woods
The Ask and the Answer:road
The Pilgrimage:road
Danny the Champion of the World:hills
Freak the Mighty:burst
A Fatal Grace:woods
A Prisoner of Birth:room
Have Space Suit—Will Travel:space
Is Your Mama a Llama?:hills
Did You Ever Have a Family:sea
Summer House with Swimming Pool:sea
Arcadia:hills
Funny in Farsi: A Memoir of Growing Up Iranian in America=Funny in Farsi:burst
The Breadwinner:desert
Shadows of the Workhouse:city
Great North Road:space
The Nose:burst
More Tales of the City:city
Red Prophet:hills
Bittersweet:sea
The Copper Beech:woods'''
T='''The X-Files@1993:woods
Twin Peaks@1990:woods
Star Trek: Deep Space Nine@1993:space
Buffy the Vampire Slayer@1997:woods
Breaking Bad@2008:desert
Lost@2004:sea
Game of Thrones@2011:peaks
The Sopranos@1999:road
Band of Brothers@2001:hills
Prison Break@2005:blocks
Firefly@2002:space
House@2004:room
Supernatural@2005:road
Freaks and Geeks@1999:burst
The Wire@2002:city
The Walking Dead@2010:road
Sherlock@2010:city
Black Mirror@2011:blocks
Death Note@2006:room
Westworld@2016:desert
Dexter@2006:sea
Scrubs@2001:burst
Six Feet Under@2001:room
Battlestar Galactica@2004:space
True Detective@2014:road
Stranger Things@2016:woods
Gilmore Girls@2000:hills
Deadwood@2004:desert
Better Call Saul@2015:desert
Alias@2001:blast
Roswell@1999:desert
Californication@2007:sea
Friday Night Lights@2006:hills
Daria@1997:burst
Burn Notice@2007:blast
Wonderfalls@2004:sea
The Crown@2016:room
The Good Place@2016:hills
Cobra Kai@2018:burst
11.22.63@2016:road
GLOW@2017:burst
Prime Suspect@1991:room
Murdoch Mysteries@2008:city
Bored to Death@2009:room
Sneaky Pete@2015:road
Vinyl@2016:city
Succession@2018:city
The Corner@2000:city
Search Party@2016:burst
High Maintenance@2016:city'''
G='''Dota 2:peaks
Counter-Strike: Global Offensive:desert
Half-Life 2:city
Portal:blocks
Portal 2:blocks
Left 4 Dead 2:road
Sid Meier's Civilization V:hills
The Elder Scrolls V: Skyrim:peaks
Terraria:hills
Borderlands 2:desert
Grand Theft Auto V:road
The Witcher 3: Wild Hunt:woods
Rocket League:blast
Cities: Skylines:city
Fallout 4:desert
Euro Truck Simulator 2:road
MONSTER HUNTER: WORLD=Monster Hunter: World:peaks
BioShock:deep
Psychonauts:burst
Dead Space:space
Mirror's Edge:city
Mass Effect 2:space
LIMBO=Limbo:woods
Bastion:blocks
Dishonored:city
Hotline Miami:burst
FTL: Faster Than Light:space
The Stanley Parable:room
Papers, Please:room
Undertale:woods
Kerbal Space Program:space
World of Goo:hills
Braid:hills
Plants vs. Zombies GOTY Edition=Plants vs. Zombies:hills
FEZ=Fez:blocks
Spelunky:desert
SpaceChem:blocks
To the Moon:sea
Machinarium:city
Gone Home:room
SOMA=Soma:deep
The Witness:blocks
ABZU=Abzû:deep
Hyper Light Drifter:peaks
Shovel Knight: Treasure Trove:peaks
Night in the Woods:woods
What Remains of Edith Finch:sea
Her Story:room
Day of the Tentacle Remastered:burst
80 Days:road
Return of the Obra Dinn:sea
Gorogoa:room
Thirty Flights of Loving:city
Year Walk:woods
Ikaruga:space
Sokobond:blocks
Burly Men at Sea:sea
Duskers:space
Stephen's Sausage Roll:blocks
Rez Infinite:space
Four Last Things:room
The Floor is Jelly:burst'''
mv=collections.defaultdict(list)
for x in json.load(open(D+'movies.json')):
    if x['IMDB Votes']:mv[str(x['Title'])].append(x)
bk_all=list(csv.DictReader(open(D+'books.csv')))
bk=collections.defaultdict(list)
for x in csv.DictReader(open(D+'books.csv')): bk[re.sub(r'\s*\(.*#.*\)\s*$','',x['title']).strip()].append(x)
tv=collections.defaultdict(list)
for x in csv.DictReader(open(D+'tv.csv')): tv[x['title']].append(x)
gm=collections.defaultdict(list)
for x in csv.DictReader(open(D+'games.csv')):
    x['o']=int(x['owners'].split('\xa0')[0].replace(',',''));gm[x['game']].append(x)
out=[]
def tier(v,cuts): return next((i for i,c in enumerate(cuts) if v>=c),4)
def parse(s):
    for l in s.split('\n'):
        t,sc=l.rsplit(':',1);y=None
        if '@' in t:t,y=t.split('@')
        k,_,d=t.partition('=');yield k,d or k,sc,y and int(y)
def add(m,k,t,y,by,score,mx,pop,r,sc):
    out.append(dict(id=m+'-'+re.sub(r'[^a-z0-9]+','-',t.lower()).strip('-'),m=m,t=t,y=y,by=by,s=score,x=mx,p=pop,r=r,a=sc))
def fmt(n): return f'{n:,}'
for k,t,sc,y in parse(F):
    if not mv[k]:print('miss film',k);continue
    x=max(mv[k],key=lambda x:x['IMDB Votes']);v=x['IMDB Votes']
    add('film',k,t,y or int(x['Release Date'][-4:]),x['Director'] or '',x['IMDB Rating'],10,f'{v:,} votes',tier(v,[70000,30000,10000,4000]),sc)
for k,t,sc,y in parse(B):
    if not bk[k]:print('miss book',k);continue
    x=max(bk[k],key=lambda x:int(x['ratings_count']));v=int(x['ratings_count'])
    add('book',k,t,y or int(float(x['original_publication_year'])),x['authors'].split(',')[0],float(x['average_rating']),5,f'{v:,} ratings',tier(v,[500000,100000,25000,15000]),sc)
for k,t,sc,y in parse(T):
    if not tv[k]:print('miss tv',k);continue
    v=max(float(x['share']) for x in tv[k]);s=round(sum(float(x['av_rating']) for x in tv[k])/len(tv[k]),1)
    add('tv',k,t,y,tv[k][0]['genres'].replace(',',', '),s,10,f'{v:g}% of TV votes',tier(v,[4,1.5,.5,.2]),sc)
for k,t,sc,y in parse(G):
    if not gm[k]:print('miss game',k);continue
    x=max(gm[k],key=lambda x:x['o']);v=x['o']
    n=f'{v//1000000}M' if v>=1000000 else f'{v//1000}K'
    s=x['metascore'];add('game',k,t,y or int(x['release_date'][-4:]),x['developer'].split(',')[0],int(s) if s.isdigit() else None,100,f'{n}+ owners',tier(v,[5000000,1000000,200000,50000]),sc)

# ---- v1.1: wider lists ----
have={c['id'] for c in out}
def h(t): 
    import hashlib;return int(hashlib.md5(t.encode()).hexdigest(),16)
def pick(l,t): return l[h(t)%len(l)]
def add2(m,t,*a):
    i=m+'-'+re.sub(r'[^a-z0-9]+','-',t.lower()).strip('-')
    if i in have:return
    have.add(i);add(m,t,t,*a)
TR={'LÈon':'Léon',"Le Fabuleux destin d'AmÈlie Poulain":'Amélie','Cidade de Deus':'City of God'}
FS={'Action':['blast','city','road','desert'],'Adventure':['peaks','sea','desert','hills'],'Drama':['room','city','sea','hills'],'Comedy':['burst','hills','city','burst'],'Romantic Comedy':['burst','hills','sea'],'Black Comedy':['burst','room'],'Horror':['woods','room','deep'],'Thriller/Suspense':['city','road','woods','blocks'],'Western':['desert'],'Musical':['burst'],'Documentary':['road','hills'],'Concert/Performance':['burst']}
CT={'Science Fiction':['space','city','blocks'],'Fantasy':['peaks','woods','sea'],'Super Hero':['city','blast'],'Kids Fiction':['hills','burst','deep','peaks']}
fl=sorted((x for v in mv.values() for x in [max(v,key=lambda x:x['IMDB Votes'])]),key=lambda x:-x['IMDB Votes'])
SKIP=set("Casino Royale|The Omen|Moulin Rouge|The Ring|Mar adentro".split('|'))
for r_,x in enumerate(fl):
    t=str(x['Title']);v=x['IMDB Votes'];y=int(x['Release Date'][-4:])
    if v<1500 or t in SKIP or y>2011 or not(r_<800 or r_%9==0):continue
    t=TR.get(t,t)
    if re.search(r'[^\x00-\x7fé]',t):continue
    sc=pick(CT.get(x['Creative Type']) or FS.get(x['Major Genre']) or ['room','city','hills','sea','road'],t)
    by=x['Director'] or ''
    add2('film',t,y,by or 'G:'+(x['Major Genre'] or 'Film'),x['IMDB Rating'],10,f'{v:,} votes',tier(v,[70000,30000,10000,4000]),sc)
tn={x['tag_id']:x['tag_name'] for x in csv.DictReader(open(D+'tags.csv'))}
bt=collections.defaultdict(list)
for x in csv.DictReader(open(D+'book_tags.csv')):bt[x['goodreads_book_id']].append((int(x['count']),tn[x['tag_id']]))
COM={'graphic-novels','comics','graphic-novel','manga','comic','comic-books'}
BS=[('science-fiction',['space','city','blocks']),('sci-fi',['space','city','blocks']),('horror',['woods','room']),('fantasy',['peaks','woods','sea']),('mystery',['city','room','woods','road']),('thriller',['city','road','blast']),('humor',['burst']),('romance',['sea','hills','burst']),('children',['hills','burst','deep']),('picture-books',['hills','burst']),('travel',['road','desert']),('historical-fiction',['hills','sea','city','room']),('classics',['room','hills','sea','city']),('non-fiction',['blocks','road','room'])]
rk=0
for x in bk_all:
    v=int(x['ratings_count'])
    tg=[a for _,a in sorted(bt[x['goodreads_book_id']],reverse=True) if a not in('to-read','currently-reading','favorites','owned','books-i-own')]
    if any(a in COM for a in tg[:4]):continue
    t=re.sub(r'\s*\([^()]*#?[^()]*\)\s*$','',x['title']).strip()
    if re.search(r'box|set\b|collection|complete|omnibus|trilogy|#|/|books? \d|sorcerer.s stone',t,re.I) or not x['original_publication_year'] or re.search(r'[^\x00-\x7f’éèöüáíóñç—½]',t):continue
    y=int(float(x['original_publication_year']))
    if y<1000 or x['language_code'] not in('eng','en-US','en-GB','en-CA',''):continue
    rk+=1
    if not(rk<600 or rk%22==0):continue
    sc=next((s for k,s in BS if k in tg[:12]),['room','hills','sea','city'])
    add2('book',t,y,' '.join(x['authors'].split(',')[0].split()),float(x['average_rating']),5,f'{v:,} ratings',tier(v,[500000,100000,25000,15000]),pick(sc,t))
TV2="""Star Trek: Voyager@1995:space
Star Trek: Enterprise@2001:space
Quantum Leap@1989:blocks
Law & Order@1990:city
Full House@1987:hills
Stargate SG-1@1997:space
Angel@1999:city
Doctor Who@2005:space
24@2001:blast
Northern Exposure@1990:peaks
Babylon 5@1994:space
ER@1994:room
Neon Genesis Evangelion@1995:blast
Roseanne@1988:room
The West Wing@1999:room
Xena: Warrior Princess@1995:peaks
Smallville@2001:hills
The Flash@2014:city
Farscape@1999:space
CSI: Crime Scene Investigation@2000:city
Person of Interest@2011:city
Charmed@1998:woods
Lucifer@2016:city
Heroes@2006:blast
Criminal Minds@2005:road
Beverly Hills, 90210@1990:sea
The Golden Girls@1985:sea
Fringe@2008:blocks
Arrow@2012:city
Vikings@2013:sea
Sons of Anarchy@2008:road
Homeland@2011:city
Downton Abbey@2010:hills
Mad Men@2007:city
Boardwalk Empire@2010:sea
Suits@2011:city
Orange Is the New Black@2013:room
House of Cards@2013:city
Narcos@2015:hills
Fargo@2014:road
Daredevil@2015:city
Mr. Robot@2015:blocks
Peaky Blinders@2013:city
The Office@2005:burst
Desperate Housewives@2004:hills
Grey's Anatomy@2005:room
Gossip Girl@2007:city
The O.C.@2003:sea
One Tree Hill@2003:hills
Veronica Mars@2004:sea
Pushing Daisies@2007:hills
Chuck@2007:burst
Castle@2009:city
White Collar@2009:city
Entourage@2004:road
True Blood@2008:woods
The Vampire Diaries@2009:woods
Teen Wolf@2011:woods
American Horror Story@2011:room
Hannibal@2013:woods
The Leftovers@2014:hills
Penny Dreadful@2014:woods
Outlander@2014:peaks
The Expanse@2015:space
The Handmaid's Tale@2017:room
The Marvelous Mrs. Maisel@2017:burst
Killing Eve@2018:city
Barry@2018:burst
Atlanta@2016:burst
Fleabag@2016:burst
Misfits@2009:city
Skins@2007:burst
Luther@2010:city
Broadchurch@2013:sea
Line of Duty@2012:city
Life on Mars@2006:city
Spooks@2002:city
Being Human@2008:room
Merlin@2008:peaks
Rome@2005:desert
The Shield@2002:city
Justified@2010:hills
Weeds@2005:hills
Nip/Tuck@2003:room
Ally McBeal@1997:burst
Dawson's Creek@1998:sea
My So-Called Life@1994:room
NYPD Blue@1993:city
Homicide: Life on the Street@1993:city
Oz@1997:room
Rectify@2013:hills
Halt and Catch Fire@2014:blocks
The Knick@2014:room
Bloodline@2015:sea
Ozark@2017:deep
Mindhunter@2017:room
Big Little Lies@2017:sea
Sharp Objects@2018:hills
Taboo@2017:sea
The Night Manager@2016:sea
Bates Motel@2013:road
Shameless@2011:burst
Dollhouse@2009:room
Terminator: The Sarah Connor Chronicles@2008:blast
Torchwood@2006:city"""
for k,t,sc,y in parse(TV2):
    if not tv[k]:print('miss tv',k);continue
    v=max(float(x['share']) for x in tv[k]);s=round(sum(float(x['av_rating']) for x in tv[k])/len(tv[k]),1)
    add2('tv',t,y,tv[k][0]['genres'].replace(',',', '),s,10,f'{v:g}% vote share',tier(v,[4,1.5,.5,.2]),sc)
GM="""Team Fortress 2@2007:burst
PLAYERUNKNOWN'S BATTLEGROUNDS=PUBG: Battlegrounds@2017:hills
Counter-Strike: Source@2004:desert
Path of Exile@2013:woods
PAYDAY 2=Payday 2@2013:city
SMITE=Smite@2014:peaks
Half-Life 2: Episode Two@2007:woods
Left 4 Dead@2008:city
Call of Duty: Modern Warfare 2@2009:blast
Killing Floor@2009:room
Saints Row: The Third@2011:burst
The Witcher 2: Assassins of Kings Enhanced Edition=The Witcher 2: Assassins of Kings@2011:peaks
Tomb Raider@2013:sea
Don't Starve Together@2016:woods
Dead by Daylight@2016:woods
ARK: Survival Evolved@2017:peaks
Rust@2018:desert
Warframe@2013:space
Fallout Shelter@2015:blocks
Grand Theft Auto: San Andreas@2004:road
STAR WARS Knights of the Old Republic II - The Sith Lords=Star Wars: Knights of the Old Republic II@2004:space
Grand Theft Auto IV@2008:city
SPORE=Spore@2008:space
The Elder Scrolls IV: Oblivion Game of the Year Edition=The Elder Scrolls IV: Oblivion@2006:hills
Fallout 3: Game of the Year Edition=Fallout 3@2008:city
Saints Row 2@2008:city
Batman: Arkham Asylum Game of the Year Edition=Batman: Arkham Asylum@2009:city
Batman: Arkham City - Game of the Year Edition=Batman: Arkham City@2011:city
BioShock 2@2010:deep
Super Meat Boy@2010:burst
Amnesia: The Dark Descent@2010:room
Just Cause 2@2010:blast
Darksiders@2010:blast
Call of Duty: Black Ops@2010:blast
Mount & Blade: Warband@2010:hills
Grand Theft Auto: Vice City@2002:sea
Grand Theft Auto III@2001:city
The Sims 3@2009:hills
The Binding of Isaac@2011:room
Mafia II@2010:city
Magicka@2011:burst
XCOM: Enemy Unknown@2012:blocks
Torchlight II@2012:peaks
Far Cry 3@2012:sea
DARK SOULS: Prepare To Die Edition=Dark Souls@2011:peaks
Alan Wake@2010:woods
Crusader Kings II@2012:peaks
The Walking Dead@2012:road
Hitman: Absolution@2012:city
Spec Ops: The Line@2012:desert
BioShock Infinite@2013:hills
Saints Row IV@2013:burst
Outlast@2013:room
Middle-earth: Shadow of Mordor@2014:peaks
FINAL FANTASY XIV Online=Final Fantasy XIV@2013:peaks
This War of Mine@2014:city
Goat Simulator@2014:hills
Dying Light@2015:city
Prison Architect@2015:blocks
Broforce@2015:blast
Mad Max@2015:desert
Sid Meier's Civilization IV@2005:hills
Call of Duty 4: Modern Warfare@2007:blast
Deus Ex: Game of the Year Edition=Deus Ex@2000:city
Hitman: Blood Money@2006:room
S.T.A.L.K.E.R.: Shadow of Chernobyl@2007:woods
Mass Effect@2007:space
AudioSurf=Audiosurf@2008:road
The Elder Scrolls III: Morrowind Game of the Year Edition=The Elder Scrolls III: Morrowind@2002:peaks
STAR WARS Republic Commando=Star Wars: Republic Commando@2005:space
Dragon Age: Origins - Ultimate Edition=Dragon Age: Origins@2009:peaks
F.E.A.R.@2005:room
VVVVVV@2010:space
Dead Space 2@2011:space
L.A. Noire@2011:city
Super Hexagon@2012:blocks
Max Payne 3@2012:city
Brothers - A Tale of Two Sons=Brothers: A Tale of Two Sons@2013:peaks
Europa Universalis IV@2013:sea
DOOM 3=Doom 3@2004:space
Fallout: New Vegas@2010:desert
Max Payne@2001:city
Cave Story+@2011:deep
Legend of Grimrock@2012:room
Botanicula@2012:woods
The Swapper@2013:space
Gunpoint@2013:city
METAL GEAR RISING: REVENGEANCE=Metal Gear Rising: Revengeance@2013:blast
The Vanishing of Ethan Carter@2014:woods
Nuclear Throne@2015:desert
Grim Fandango Remastered=Grim Fandango@1998:city
Invisible, Inc.@2015:blocks
Street Fighter V@2016:burst
Bayonetta@2009:burst
Wolfenstein II: The New Colossus@2017:blast
RESIDENT EVIL 7 biohazard / BIOHAZARD 7 resident evil=Resident Evil 7: Biohazard@2017:room
Hellblade: Senua's Sacrifice@2017:sea
TEKKEN 7=Tekken 7@2015:burst
Two Point Hospital@2018:blocks
The Longest Journey@1999:peaks
Rayman Origins@2011:hills
Rayman Legends@2013:woods
TowerFall Ascension=TowerFall@2013:peaks
Owlboy@2016:hills
Thumper@2016:road
Pony Island@2016:hills
Salt and Sanctuary@2016:sea
FINAL FANTASY IX=Final Fantasy IX@2000:peaks
Danganronpa: Trigger Happy Havoc@2010:room
OKAMI HD / 大神 絶景版=Okami@2006:hills
Opus Magnum@2017:blocks
West of Loathing@2017:desert
Planescape: Torment: Enhanced Edition=Planescape: Torment@1999:city
STEINS;GATE=Steins;Gate@2009:blocks
SteamWorld Dig 2@2017:desert
N++ (NPLUSPLUS)=N++@2015:blocks
Technobabylon@2015:city
DUSK=Dusk@2018:woods
Iconoclasts@2018:peaks
The Messenger@2018:peaks
Subsurface Circular@2017:room
The Banner Saga 3@2018:peaks
Unavowed@2018:city
Yoku's Island Express@2018:sea
Quern - Undying Thoughts=Quern: Undying Thoughts@2016:blocks"""
for k,t,sc,y in parse(GM):
    if not gm[k]:print('miss game',k);continue
    x=max(gm[k],key=lambda x:x['o']);v=x['o'];n=f'{v//1000000}M' if v>=1000000 else f'{v//1000}K';s=x['metascore']
    add2('game',t,y,x['developer'].split(',')[0].split('(')[0].strip(),int(s) if s.isdigit() else None,100,f'{n}+ owners',tier(v,[5000000,1000000,200000,50000]),sc)
CO="""Watchmen|V for Vendetta|Maus I: A Survivor's Tale: My Father Bleeds History=Maus|The Walking Dead, Vol. 01: Days Gone Bye=The Walking Dead|Batman: Year One|Batman: The Dark Knight Returns=The Dark Knight Returns|Death Note, Vol. 1: Boredom=Death Note|Bleach, Volume 01=Bleach|Hyperbole and a Half: Unfortunate Situations, Flawed Coping Mechanisms, Mayhem, and Other Things That Happened=Hyperbole and a Half|Batman: The Killing Joke|Scott Pilgrim, Volume 1: Scott Pilgrim's Precious Little Life=Scott Pilgrim|Preludes & Nocturnes=The Sandman: Preludes & Nocturnes|The Doll's House=The Sandman: The Doll's House|Dream Country=The Sandman: Dream Country|Season of Mists=The Sandman: Season of Mists|Calvin and Hobbes|Fruits Basket, Vol. 1=Fruits Basket|Ouran High School Host Club, Vol. 1=Ouran High School Host Club|Persepolis: The Story of a Childhood=Persepolis|Naruto, Vol. 01: The Tests of the Ninja=Naruto|Smile|Sisters|Drama|Fullmetal Alchemist, Vol. 1=Fullmetal Alchemist|Saga, Vol. 1=Saga|Saga, Vol. 2|Saga, Vol. 3|Fables, Vol. 1: Legends in Exile=Fables|Understanding Comics: The Invisible Art=Understanding Comics|Attack on Titan, Vol. 1=Attack on Titan|Y: The Last Man, Vol. 1: Unmanned=Y: The Last Man|Blankets|One Piece, Volume 01: Romance Dawn=One Piece|Black Butler, Vol. 1=Black Butler|Fun Home: A Family Tragicomic=Fun Home|Out from Boneville=Bone|Fairy Tail, Vol. 1=Fairy Tail|Batman: The Long Halloween|The Dark Tower: The Gunslinger Born|InuYasha: Turning Back Time=InuYasha|Preacher, Volume 1: Gone to Texas=Preacher|The Sandman: Overture|Hellboy, Vol. 1: Seed of Destruction=Hellboy|Batman: Arkham Asylum - A Serious House on Serious Earth=Arkham Asylum|Ghost World|Kingdom Come|Locke & Key, Vol. 1: Welcome to Lovecraft=Locke & Key|300|Rurouni Kenshin, Vol. 1: Meiji Swordsman Romantic Story=Rurouni Kenshin|Blue Exorcist, Vol. 1=Blue Exorcist|Sin City, Vol. 1: The Hard Goodbye=Sin City|Marvel 1602|All-Star Superman, Vol. 1=All-Star Superman|Soul Eater, Vol. 01=Soul Eater|American Born Chinese|Superman: Red Son|Nimona|The League of Extraordinary Gentlemen, Vol. 1=The League of Extraordinary Gentlemen|Black Hole|Transmetropolitan, Vol. 1: Back on the Street=Transmetropolitan|Anya's Ghost|Kick-Ass|Chobits, Vol. 1=Chobits|Sailor Moon, #1=Sailor Moon|Batman, Volume 1: The Court of Owls=Batman: The Court of Owls|Dragon Ball, Vol. 1: The Monkey King=Dragon Ball|The Arrival|Through the Woods|Ms. Marvel, Vol. 1: No Normal=Ms. Marvel|The Stonekeeper=Amulet|Nana, Vol. 1=Nana|Hawkeye, Volume 1: My Life as a Weapon=Hawkeye|Batman: Hush|Habibi|Hellsing, Vol. 01=Hellsing|The Joker=Joker|Marvels|From Hell|Astonishing X-Men, Volume 1: Gifted=Astonishing X-Men|This One Summer|Civil War: A Marvel Comics Event=Civil War|xxxHolic, Vol. 1=xxxHolic|Seconds|Chew, Vol. 1: Taster's Choice=Chew|El Deafo|Batman: Knightfall, Vol. 1: Broken Bat=Batman: Knightfall|Jimmy Corrigan, the Smartest Kid on Earth=Jimmy Corrigan|Tokyo Ghoul, tome 1=Tokyo Ghoul|Asterios Polyp|Lumberjanes, Vol. 1: Beware the Kitten Holy=Lumberjanes|Hunter x Hunter, Vol. 01=Hunter x Hunter|Hark! A Vagrant|We3|The Wicked + The Divine, Vol. 1: The Faust Act=The Wicked + The Divine|The Far Side Gallery|Daytripper|Identity Crisis|Rat Queens, Vol. 1: Sass & Sorcery=Rat Queens|Cardcaptor Sakura, Vol. 1=Cardcaptor Sakura|American Vampire, Vol. 1=American Vampire|30 Days of Night, Vol. 1=30 Days of Night|Pride of Baghdad|House of M|Asterix the Gaul|Stitches|Akira, Vol. 1=Akira|The Umbrella Academy, Vol. 1: The Apocalypse Suite=The Umbrella Academy|Swamp Thing, Vol. 1: Saga of the Swamp Thing=Swamp Thing|Yu Yu Hakusho, Volume 1: Goodbye, Material World!=Yu Yu Hakusho|Runaways, Vol. 1: Pride and Joy=Runaways|March: Book One|Batman: The Black Mirror|Batman: A Death in the Family"""
low=collections.defaultdict(list)
for x in bk_all: low[re.sub(r'\s*\([^()]*\)\s*$','',x['title']).strip()].append(x)
for l in CO.split('|'):
    k,_,d=l.partition('=');d=d or k
    if not low[k]:print('miss comic',k);continue
    x=max(low[k],key=lambda x:int(x['ratings_count']));v=int(x['ratings_count'])
    add2('comic',d,int(float(x['original_publication_year'])),' '.join(x['authors'].split(',')[0].split()),float(x['average_rating']),5,f'{v:,} ratings',tier(v,[90000,40000,24000,17000]),'panel')
for x in csv.DictReader(open(D+'rs.csv')):
    v=x['spotify_popularity']
    if v in('','NA') or int(v)<5:continue
    v=int(v);k,yr=next(((x['rank_'+y],y) for y in('2020','2012','2003') if x['rank_'+y] not in('','NA')),(None,None))
    if k is None:continue
    t=x['album'].strip();i='album-'+re.sub(r'[^a-z0-9]+','-',t.lower()).strip('-')
    if i in have:t2=f"{t} ({x['clean_name']})"
    else:t2=t
    n0=len(out);add2('album',t2,int(x['release_year']),x['clean_name'],int(k),500,f'{v}/100 Spotify',tier(v,[76,62,48,36]),pick(['discs','bars','bloom','arcs','folds'],t+x['clean_name']))
    if len(out)>n0:out[-1]['t']=t
FIX={'The Matrix':'The Wachowskis','Bolt':'Chris Williams','Coach Carter':'Thomas Carter','Crocodile Dundee':'Peter Faiman','Detroit Rock City':'Adam Rifkin','Slither':'James Gunn','White Oleander':'Peter Kosminsky','Cadillac Records':'Darnell Martin','Dream With The Fishes':'Finn Taylor','Walking and Talking':'Nicole Holofcener','Spelunky':'Mossmouth','Undertale':'Toby Fox','Monster Hunter: World':'Capcom','The Witcher 3: Wild Hunt':'CD Projekt Red','Cities: Skylines':'Colossal Order','80 Days':'Inkle','Stephen\'s Sausage Roll':'Increpare Games','Rez Infinite':'Monstars'}
YR={'Grand Theft Auto V':2013,'Psychonauts':2005,'Braid':2008,'Spelunky':2012,"Mirror's Edge":2008,'Ikaruga':2001,'Fez':2012,'Limbo':2010,'Rez Infinite':2016,'Year Walk':2013,'80 Days':2014}
for c in out:
    c['by']=FIX.get(c['t'],c['by']);c['y']=YR.get(c['t'],c['y']) if c['m']=='game' else c['y']
    if c['m']=='tv':c['p']=c['p'].replace('% of TV votes','% vote share')
assert all(c['by'] for c in out)
FT={"C'era una volta il West":('Once Upon a Time in the West',1968),'Per un pugno di dollari':('A Fistful of Dollars',1964),'Shichinin no samurai':('Seven Samurai',1954),"It's a Wonderful Life":(0,1946),'High Noon':(0,1952),'Mr. Smith Goes To Washington':(0,1939),'Rebecca':(0,1940),'The Apartment':(0,1960),'Dr. No':(0,1962),'From Russia With Love':(0,1963),'Sands of Iwo Jima':(0,1949),'A Farewell To Arms':(0,1957),'Shi mian mai fu':('House of Flying Daggers',0),'Wo hu cang long':('Crouching Tiger, Hidden Dragon',0),'Das Leben der Anderen':('The Lives of Others',2006),'Lola rennt':('Run Lola Run',1998),'Der Untergang':('Downfall',2004),'Das Boot':(0,1981),'El Laberinto del Fauno':("Pan's Labyrinth",0),'Der Baader Meinhof Komplex':('The Baader Meinhof Complex',2008),'Casa de Areia':('The House of Sand',2005),'Oldboy':(0,2003),'Ying xiong':('Hero',2002),'Batoru rowaiaru':('Battle Royale',2000)}
for c in out:
    if c['m']=='film' and c['t'] in FT:
        t,y=FT[c['t']];c['t']=t or c['t'];c['y']=y or c['y']
    if c['m']=='album':c['t']=c['t'].strip('"').replace('Greatist','Greatest');c['by']=c['by'].replace('John Prince','John Prine')
for c in out:
    if c['by'].startswith('G:'):c['g']=1;c['by']=c['by'][2:]
order='film tv book comic game album'.split()
def pv(c): return (.12 if c['m']=='tv' and c['y']<1997 else .5 if c['m']=='tv' and c['y']<2004 else 1)*float(re.match(r'[\d,.]+',c['p'])[0].replace(',',''))*(1e6 if 'M+' in c['p'] else 1e3 if 'K+' in c['p'] else 1) #rank
out.sort(key=lambda c:(order.index(c['m']),c['r'],-pv(c),c['t']))
for i,c in enumerate(out):c['n']=i+1
print(len(out),collections.Counter((c['m'],c['r']) for c in out));assert len({c['id'] for c in out})==len(out)

open('catalogue.json','w').write('[\n'+',\n'.join(json.dumps(c,ensure_ascii=False,separators=(',',':')) for c in out)+'\n]')
