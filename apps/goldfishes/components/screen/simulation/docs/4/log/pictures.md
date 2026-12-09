# simulation/4 · The picture sets

A record: dated entries in the order they happened, with the artist's words; nothing here is rewritten when a later entry changes it. What the route is now: [simulation/4](../../4.md). The other records: [the log's index](./README.md).

## Picture sets added (2026-12-07)

Asked: two more sets beside 고양이 · 키스 · 정치인, about twenty different pictures each, as webp.

| 그림 | Pictures | Source | Files |
| --- | --- | --- | --- |
| 생성 이미지 | 20 of 127 | the generated pictures of the artist's Nonequality (`internetinental`, `components/term3/nonequality/mobile/data/index.js`, `imageURL`), 768 × 768 png | `public/images/stock-4/generated/`, 384 × 384 webp, 684 KB |
| 아파트 | 20 of 361 | the apartment grid of 반포자이즘 (`ydp/banpo-xism`, `public/reels/grid/0303`), 1024 × 1536 webp; rows 00 05 09 14 18 × columns 00 06 12 18 | `public/images/stock-4/apartments/`, 384 × 576 webp, 796 KB |

The tile array went from 142 to 182 layers (`render/materials/media/layout.ts`). The picked pictures as the tile
cuts them: [sheet](../picture-sets/rejected/added-2026-12-07.png). Not yet watched on the raft.

## Generated picture sets: the pilot of sixteen (2026-12-07)

Asked: new pictures for what circulates (news, tech, our obsessions), thought out from the notes (1128 open system,
1125, 1118, the 12-05 talk), low-size webp; four sets of four first, to be widened after.

| 그림 | Pictures (4 each) |
| --- | --- |
| 속보 | a breaking-news frame, press microphones, a building on fire, a flooded street |
| 시세 | a candlestick chart falling, a heap of coins, a thumb on a green button, stacks of banknotes |
| 테크 | a data centre aisle, a GPU chip, a humanoid robot, a keynote stage |
| 욕망 | noodles and cheese, an idol concert, a handbag unboxed, a gym mirror selfie |

Conditions put to each: one large subject, saturated colour that stands on black, photographic like a frame from a
feed, no text, no logos, no recognisable person. Made with Codex's image tool (1254 × 1254 png), kept as 384 × 384
webp in `public/images/stock-4/{news,market,tech,desire}/` (108–132 KB a set). The tile array is 198 layers.
[The sixteen](../picture-sets/rejected/generated-pilot-2026-12-07.jpg).

Off the conditions: the coins carry marks close to real coins' symbols; the candlestick chart is mostly black.
Seen in the browser: the four chips are in 그림 and the raft draws under 모두. Each set alone on the raft: not yet watched.

### The pilot rejected (artist, 2026-12-07)

On `public/images/stock-4/market` and the rest: "너무 kitschy, 너무 live image 같지 않고, 너무 생성형 이미지 같고, ai 스러움. 이게
아니라 나는 realistic image yet with vivid colour 이런식을 원했음. … 원래 정치인 얼굴이나 키스 이런게 좋았던 이유는 다 기본적으로
'실사 이미지' 였기 때문에 그것을 이런 다양한 분절된 콜라주된 이미지를 통해 보는 재미가 있었던거야." And: "콜라주의 조건을 생각해봐라 -
이미지가 명확히 보여야함 이런 분절된 화면 속에서도." Asked: all sixteen again from nothing, hyperreal, a little larger in
file size for higher quality, with the newest model that can be used.

What made the pilot read as generated (the prompts' own words): "saturated colours, high contrast", "glossy", neon
purple and orange light, plain bright studio backgrounds, objects with no person. The pilot's sheet stays:
[the sixteen](../picture-sets/rejected/generated-pilot-2026-12-07.jpg).

The second sixteen's conditions: a real photograph named by its making (news-agency telephoto in available light,
documentary flash, a smartphone candid); one subject, very close, mostly a face or hands, the background far out of
focus, so that any quarter of the picture cut out alone still shows what it is (as a politician's face or a kiss
does); colour from the things themselves (a red blazer, a yellow helmet, a green hoodie). How the pictures are made:
[docs/harness/image-generation-codex.md](../../../../../../../../docs/harness/image-generation-codex.md).

### The second and third sixteen (2026-12-07)

The second sixteen ([sheet](../picture-sets/rejected/generated-second-2026-12-07.jpg)), each set alone on the raft in the
browser, beside the artist's four captures of the raft with faces and kisses on it (a face reads there by its skin
as one field and by an eye, a mouth, teeth):

- Read: every face (속보's four, the trader, the VR wearer, the eater, the fan), the lips, the arm in the green vest.
- Did not read, only patches of colour: the gold bars, the fan of banknotes, the robot's head, the cables. The two
  dark pictures (a face lit by a phone) were near black.

Those six were made again as a face that carries the thing (a man biting a gold coin, eyes over a fan of banknotes,
a chart reflected in glasses, a selfie cheek to cheek with a robot, a phone's squares in the eyes, mirrored smart
glasses), framed forehead to chin: [the sixteen now in the app](now the first four of each set in `public/images/pictures/v2/all/v2-all.webp`),
640 × 640 webp, 332–492 KB a set. On the raft 시세 and 테크 then show skin, mouths and eyes as 속보 does.

The artist, as the six came in: "우선 지금 나쁘지 않은 것 같은데 - 얼굴을 굳이 더 클로즈업 할 필요 없음", then "우선 이대로 16개
두고, 그 다음 내가 테스트한 다음에 더 알려줄게". So: head and shoulders is close enough; the six are closer than that and
stay until the artist has tested. The tile is 256 px a side (`TILE_SIZE`), so a larger file does not yet show sharper.

## Pictures in versions: v1 and v2 (2026-12-07)

Asked: a folder name better than `stock-4` and a notation that can be kept up; the first pictures (cats, kisses,
politicians) as v1; the 반포자이즘 and Nonequality sets taken out, their files too ("생성 이미지/아파트는 아예 빼라. 이미지까지");
the sixteen new ones as v2; and in 비주얼 not every set in one row but 모두 / v1 / v2, the sets inside chosen several at
once as the objects' groups are, "내가 v1 느낌이랑 v2 느낌이랑 비교해볼 수 있도록".

- Files: `public/images/pictures/<version>/<set>/<NN>.<ext>` (v1: cats 20, kisses 62, politicians 60, jpg; v2: news,
  market, tech, desire, 4 each, webp). v1's are copies: `stock-4/cats`, `stock-4/kisses` and `grid-2/politicians`
  stay where they are for the archive's experiments. `stock-4/{generated,apartments,news,market,tech,desire}` deleted.
- One list: `render/materials/media/pictures.ts` (versions, their sets, counts). The texture's layers (158), the
  panel's chips and which picture a bubble takes all follow it; the per-set json files are gone.
- Settings: `mediaVersion` (0 모두, 1 v1, 2 v2) and `mediaSets` (a mask of sets) in place of `mediaSet`. A bubble's
  picture is one of the chosen sets of the version, then one picture of it; no set chosen counts as all of the version's.
- Panel: 그림 (모두 · v1 · 사진 · v2 · 생성), then 그림 세트, the version's sets as chips that toggle. A material can now
  carry such rows (`toggles` in `render/materials/types.ts`).

Seen in the browser: 모두 offers seven sets, v2 its four, v1 its three; the raft under v2 shows the new faces, under
v1 the politicians and kisses.

v1 converted to webp the same day (asked: smaller files, the quality kept): 142 files at their own pixel size,
`cwebp -q 82 -m 6`, 5.0 MB → 2.8 MB (SSIM against the jpg on three samples: 0.97–0.99). Standing rule from the
artist: every picture under `public/images/pictures` is webp, without further instruction.

## v2 widened: ninety-one more pictures (2026-12-07)

The artist on the sixteen: too many faces, all at a like size ("loss of diversity"); and the context wrong: "market 의
이미지는 goldfish 들이 진짜 쫓고 추종하는것에 대한 이미지지 그걸 보고 놀라는 … 사람이 아님", tech likewise "테크를 사용하는 사람들의
이미지가 아니라, 골드피시 (즉 우리들) 이 집착해하는 기호들, 유행의 기호들". Asked for: not each picture directed, but a wide
database of what is consumed now (news, memes, fads, tech, hype, bubbles), far more diverse and still read in the
cut-up raft; 욕망 widened to gossip so the four stand level. The sixteen stay.

A first revision after reading every note read them too literally (no GPU or headset, pictures as memes and ad
cuts, several derivatives a topic) and was refused: "너무 노트를 문자 그대로 해석함… 너무 배배 꼬는거면 안됨". What stands:
the plain objects stay (GPU, headset); the signs of the notes' own lists come in (religion, conspiracy, the skull,
the bomb, food fads); a few brands, not many; a photograph of the thing, simple; every topic different. On colour:
v2's palettes were all alike where v1's are diverse, so no forced vividness: "그냥 적당히 photorealistic hyperreal 하게".

- Topics: `public/images/pictures/v2/all/v2-topics.tsv`, 24 a set, one picture each, with the file each became.
- Prompt: the lead photograph an editor would pick for the topic; the thing itself and nobody looking at it; one
  large clear shape parted from a simple ground; natural colour as a camera records it.
- Made with `scripts/codex-images.sh` (gpt-6-astra, twelve runs of eight, about twenty minutes): 95 of 96; the
  missile launch was refused by the tool.
- Left out at 48 px, where they did not show what they are: the data centre, the brain chip, the undersea cable,
  the keynote stage.
- In the app: 512 × 512 webp, news 27, market 28, tech 24, gossip 28 (the first four of each are the faces);
  `desire` renamed `gossip` (가십), 속보 → 뉴스, 시세 → 마켓. 249 layers in all.
- Sheets: news (now in `public/images/pictures/v2/all/`), market (now in `public/images/pictures/v2/all/`),
  tech (now in `public/images/pictures/v2/all/`), gossip (now in `public/images/pictures/v2/all/`).

Seen on the raft, each set alone and the four together, one capture each: the SALE sign, the container ship, the
injection pen, the red carpet and the sky of the news pictures can be told; many others show as a colour and a
surface only. One capture shows the few pictures that lead at that moment, so most of the ninety-one were not seen there.

## v2 refused as average; v3 (cut-ups) and v4 (charged moments) (2026-12-07)

On v2's ninety-one: "나쁘진 않은데, 재미가 없음. 진짜 재미가 없음 … provocative 하고 punctum 하고 찌르고 상징적인 이런 이미지여야 하는데
… 전형적인 내가 비판하는 regression to the mean, ai image, plain topic … 그냥 반도체, 그냥 마라탕 - 이런것들은 어떤 기호로써의 가치도
없고, 다다적이지도 않음. … v1 이 도발적이었던 이유는 … 문제가 많고 안티팬들이 많은 정치인들의 이미지, 그리고 키스 - 즉 음란하고 야한 성적인
이미지들 - 을 그대로 차용했기 때문임." And: "하나같이 다 … 평균적인 기호로써의 역할만 수행하지 어떤 특별한 기호로 작동하지 않는다."
Then: the pictures are generated, realistic and not real; contexts may be mixed as a cut-up ("삭발한 브리트니 대신 삭발한 리사").

**v3 · 컷업** — a scene everyone knows with its subject swapped (a robot's mugshot, a soldier with a light stick, a
Buddha in a headset): eighty asked, 78 made (two refused), `public/images/pictures/v3/all/v3-topics.tsv`,
sheets news · market (now in `public/images/pictures/v3/all/`), tech · gossip (now in `public/images/pictures/v3/all/`).
The artist had said before it was made that it was not what was ordered ("도발적인거, 뉴스거리, 가십거리를 원했지, 이런 모든게 이런
기호적 construction 에 가십은 아니었음 … 그런 인공적인 기호적 합을 원하지는 않았다"), and on seeing it: "v3 최악임 - 전혀 어떤 의미도 없고,
전혀 스트라이킹 하지도 않고, 평균적인 이미지 그 자체인데, 컨텍스트만 이상하게 꼬움 - 이 컨텍스트는 비주얼리 안보임". The swap is an idea
that has to be read; on the raft nothing of it shows. Note: though only one prompt named a person, several pictures
came out resembling real heads of state and a real pope.

**v4 · 사건** — v2's four domains again, not as nouns but as the moment people are angered, envious, aroused or
turn away: a shouting politician, a brawl in parliament, an egg on a face; champagne on a yacht, a diamond grill, a
bank run; a founder as messiah, an android's peeled face, a chip on a tongue; a slipping strap, running mascara, a
needle in a lip. Faces, bodies, contact and collision fill the frame; the people are invented. Eighty asked, 66
made; fourteen refused by the image tool, mostly as sexual or violent (the kisses among them):
`public/images/pictures/v4/all/v4-topics.tsv`, sheets news · market (now in `public/images/pictures/v4/all/`),
tech · gossip (now in `public/images/pictures/v4/all/`). On the raft under v4 alone (two captures) faces
read as v1's do. Not yet judged by the artist.

Both are in the app as versions (v3 78, v4 66; 393 layers in all). Three of ten Codex runs failed with "429 Too
Many Requests" when ten ran at once; five at once went through.

## One copy of v1 (2026-12-08)

Asked: the duplicate photographs (`public/images/grid-2/politicians`, and with it `stock-4/cats`, `stock-4/kisses`)
gone, every source reading `public/images/pictures/v1`. Forty-six files of the archive's experiments, bubble/1 and
simulation/3 now read `/images/pictures/v1/<set>/<NN>.webp` (ledgers, the screens' path templates, simulation/3's
lists; the four lip-cropping source scripts look for `NN.webp`). The three old folders are deleted; `grid-2` and
`stock-4` no longer exist under Goldfishes' `public/images`. SCC's own copies under `apps/scc/public` were not touched.
The whole of each version on one sheet lies beside the pictures, where the artist looks for it (first put under
docs and refused): `public/images/pictures/<version>/all/<version>-all.webp`.

## v4's 100 series: no faces (2026-12-08)

On v4 as it opened: "v4 이미지 한계 - 왜 사람 얼굴밖에 안뽑았어?" Every one of its prompts had carried the same sentence,
that faces and bodies fill the frame, and every topic was somebody doing something. Asked: not to delete what is
there but to add a new series beside it, numbered from 101; and when the plan still kept two faces a set: "얼굴 없이.
얼굴 이미 많잖아. 얼굴 없이 제대로 분량 채워서 다시 해봐라".

- A set's folder now holds series by the hundred: 01– the first, 101– the next (a set entry with `from` in
  `render/materials/media/pictures.ts`); each series is its own chip (v4 뉴스, v4 뉴스 100) to turn on and off.
- The 100 series: the same four domains with no human face in the picture, twenty a set by form: objects 8,
  places 4, parts of a body 4, a crowd or a far view 2, an animal or a toy 2. What an event leaves, what piles up,
  what is forbidden laid out as a thing (a burnt police car, a statue's head on the ground, shoes left in an alley;
  a crushed supercar, a tray of pawned wedding rings; android heads on a shelf, a flooded server room; a ring in a
  toilet, a wedding dress in a bin).
- 79 of 80 made (one refused as sexual: legs stepping out of a limousine). The shelf of android heads came out
  showing their doll faces from the front, and the splinted nose shows the lips: left in.
- Topics with their form and series: `public/images/pictures/v4/all/v4-topics.tsv`; the whole version on one
  sheet: `public/images/pictures/v4/all/v4-all.webp`.
- 472 layers in all. On the raft with only the four 100 chips on (two captures) no face leads; which picture is
  which cannot be told from a capture.

### The same few pictures at every opening (2026-12-08)

The artist, with both of v4's series on: "지금 너무 정치인 사진들만 나오는데?" The cause was not the series: the route opens
on one seed, so the same bubbles' faces lead every time, and which picture a face takes was a fixed hash of the
face, so every opening showed the same few pictures (v4 뉴스's shouting politicians among them). Now each opening
deals the pictures to the faces anew (`MediaFlow.dealt`, a whole number added to 섞기); the model is untouched. Two
openings in the browser showed different pictures leading. Among the chosen sets a picture is still taken by set
first (each set an equal share), then within the set.

## Pictures from 256 on were another version's (found and fixed 2026-12-09)

Since the sets passed 256 pictures (2026-12-07, 472 now) a bubble's picture was still written to the data layer as one byte, so layer 256 and above was read as that layer less 256. With v4 chosen (layers 327–471) the screen showed layers 71–215: v1's kisses and politicians and v2's first sets; v3 and most of v2 likewise. The artist had said it on 2026-12-08 ("지금 너무 정치인 사진들만 나오는데?") and the lead answered with a wrong cause (the fixed seed) and did not look at which pictures were on the screen. The artist, 2026-12-09: "버그 제대로 고쳐라"; "도대체 왜 이딴 버그를 만든거야?"; "이 버그는 왜 지금까지 discover 안되었던거고?"; "내가 이거 고치라고 했을때도 왜 안고친거야?"

- *Why it was made:* the byte was enough for simulation/3's 142 pictures; the lead added sets past 256 without reading how a layer reaches the shader.
- *Why it was not found:* what came up in a wrong layer's place was also a picture, so nothing looked broken; the lead checked that pictures were drawn, never which; no test read the data back.
- *The fix:* the bits above the byte go, two each, into a spare byte of the third data layer (`loop/media.ts` `highOf`, `render/materials/media.ts` `mediaHigh`): the picture's, the one it is leaving's, a zone's picture's. The first three data layers are now sent under every 놓는 방식 (`loop/frame-loop.ts`). Room for 1,024 pictures.
- *Checked:* `loop/media.test.ts` reads the data back as the shader does, for each version; in Brave, 전체에 한 장 with v4 테크 100 alone showed two pictures in turn that are in that set (the dog with the robot dog or the one beside it; the burnt car, 104). Typecheck, the route's tests.
- *What it means for what was judged:* v2 (from its 115th picture), v3 and v4 as seen on this route between 2026-12-07 and this fix were not those pictures. The sheets beside the pictures (`public/images/pictures/<v>/all/`) were always the real ones.
