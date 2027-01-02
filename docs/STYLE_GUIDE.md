# Style guide

Read `FEEDBACK.md` first. Each asset's own palette, proportions and techniques are in its `asset.json` under `design`.

## The look in one paragraph

Dense voxel sculpture, not toy bricks. Bodies are built from many small overlapping boxes at one fixed pixel size, painted by hand-style ramps with baked occlusion, then lit like a film set. Everything the game draws, including fire, shockwaves, clouds and interface corners, sits on a pixel grid, so nothing looks pasted in.

## The hero look (every champion from 2027-01-02 on)

The user, 2027-01-02: "from now on, make them (visually) more oriented from games like Raid Shadow Legends, Age of Magic, Infinite Magicraid, Voidhunters etc. your current Champions all look extremely themed and partly "non-human" and extremely complex (the model)." Twelve pictures they picked are in `assets/raid_example_champions/`: look at them before designing. They are for the look only, nothing in them is copied. **Where this section and an older rule disagree, this section wins.** The champions made before stay as they are and are no example for body, theme or number of blocks; they stay the example for effects, animation, sound and finish.

Halcyon and Sibylla are the first two. Style: Heroic (below).

1. **One sentence a child would say.** "A knight with a blade of water." "A priestess with a snake." Knight, warlord, sorceress, hunter, oracle, demon, undead king, then *one* twist. If the sentence needs a "because", it is too themed. No furniture, buildings, books or vehicles as a body.
2. **A human first.** `F.body` and `F.face` (`tools/blockbench/hero.js`): 7.5 to 8 heads, long legs, shoulders wider than hips, a waist, real hands, a face one can read at card size. Armour and cloth follow the body. Cover the face up to half, never all of it without a reason.
3. **The headpiece makes the silhouette.** Tall crest, horns, crown, hood, antlers. Then one big shoulder, then the weapon. Three shapes, and the black outline is already somebody.
4. **Few big shapes, calm surfaces.** 180 to 300 blocks for a legendary. Ornament is *drawn* on the plate (`draw`, `F.strokes`): thin gold edge, one emblem. Before adding a block ask whether a line would do.
5. **Three colours and one metal.** One of the three is the bright one and sits where the eye should go: lining of the cape, sash, skirt.
6. **One thing glows, and it is the weapon** (or what is in the hand). No hearts of light, no glowing seams.
7. **Nothing floats.** What hangs, hangs from a belt or a shoulder and obeys gravity.
8. **The two sides differ** in exactly one place, usually the shoulder.
9. **A calm stance** with the weight on one leg, weapon low or planted, chin up. Somebody who does not have to prove anything.
10. **The stage is a place to stand**: a round stone floor, two to five real things, and a soft, blurred, strongly coloured distance (`sky.far`) in the colour the champion does not have.
11. **Clothes are armour or robes**, not lingerie. Strong and dignified, for everybody.
12. Effects stay as big as before, but come from what the hero is (his water, her serpents), and leave body and face visible.

The test: cover name and text. Would somebody who plays these games say "what a cool knight", or "what is that?" It has to be the first.

## Rules for every asset

**Form**
- **Champions are humanoid.** Upright on two legs, with a head, shoulders, two arms, a waist and hands that can be read in the black silhouette. Four-legged animals and creatures without a human body plan are the exception: three in the whole pool (Carronade, Paddock, Withy), no more. An animal idea becomes a person: its head or mask, its hide as armour, its wings as a cloak, its claw as a weapon. Monsters and bosses are free of this rule.
- Design the silhouette first. It must be recognisable as a flat black shape from front, side and back.
- One big idea per character, visible at thumbnail size. Halcyon: a kingfisher's crest on a knight.
- Layer: body, under-armour, plate, trim, then cloth that hangs. Overlap boxes by at least 0.3 units and offset faces so no two surfaces share a plane (flicker).
- Break symmetry on purpose: one shoulder, one side of a mask, one horn.
- Box sizes vary. Large calm plates next to small busy detail. Avoid even noise everywhere.

**Texture**
- Heroes: 4 pixels per unit on a body of 80 units (5 m), so faces and drawn ornament are readable. Everything made before 2027-01-02: 2 pixels per unit (32 per metre). Never mix densities on one model.
- Ramps of 6 to 8 colours, dark to light, with the hue shifting along the ramp (shadows cooler or redder, lights warmer).
- Real maps: normal, metal, roughness, glow. Gold and steel come from metalness, not from yellow paint.
- Emblems and trims are drawn as pixel bitmaps with bevels.

**Glow has a hierarchy.** Decide what burns, and let everything else smoulder.
1. Burns: one heart, one eye, one weapon light.
2. Smoulders: tips and edges, about 40 % strength.
3. Barely lit: gems and inlays as coloured glass, about 20 %.
If everything glows, nothing does.

**Motion**
- Clean A-pose, pivots at real joints, the standard bone names from the starter recipe.
- Anticipation, fast hit (2 to 4 frames), a held impact, overshoot, slow recovery. Heavy characters lead with the hips.
- Feet are planted by IK and never slide. Two-handed grips are solved, not guessed.
- Cloth is simulated and collides with legs and with cloth worn under it. Floating parts have their own bones and lag behind.
- Nothing is ever fully still in idle.

**Effects**
- The first frame of an effect belongs to a frame of the animation. Check it by scrubbing.
- Build in three beats: gather (things flow inward, world dims), hit (short freeze, flash, shake, ring), aftermath (embers, cracks cooling).
- Dim the world, not the champion.
- Screen flash at most 0.14 s. Keep ring, trail and beam glow near 1. More only turns to white.
- An ultimate gets its own camera, darkness and one image worth a screenshot.

**Light**
- Key, two coloured rims, one warm accent. The backdrop contrasts with the champion's main colour: warm champion, cooler sky.
- Check every asset on all stages. Gallery shows errors, First Light shows weak textures, Moonwake shows weak glow.

## Rarity ladder

| Rarity | Silhouette | Material | Glow and motion |
| --- | --- | --- | --- |
| Common | A person of normal build, 60 to 110 cubes, up to 3 m. One oversized everyday thing | Cloth, leather, iron. No gold | None. Simple effects |
| Uncommon | A person or a small creature, 90 to 150 cubes, up to 3.2 m. One distinctive piece (hat, shield, pack) | One accent metal | One small light |
| Rare | Two arms, two legs, 140 to 200 cubes, up to 3.8 m. Layered armour and a signature weapon, **or** one unusual body part. Not both | Trim and an emblem | Accent glow, light cloth motion |
| Epic | A person who has taken something, and it shows on one side. Cape, wings or a load, 5.5 to 8 m, 240 to 450 cubes | Two metals, patterned cloth | A second glow tier, simulated cloth, one quiet effect that never stops |
| Legendary | A hero with a headpiece one remembers, one big shoulder and one great weapon. 180 to 300 blocks, 5.5 to 7 m with crest and weapon (before 2027-01-02: 450 to 650 cubes, 7 to 9 m) | Full material set, drawn ornament | One glowing weapon, simulated cloth, ultimate with its own camera, kinds of effect nobody else has, its own stage |
| Mythic | **Two complete forms**, each 600 to 900 cubes and 9 to 11 m, that change into each other. Readable from any side in both | One material nobody else has | The stage reacts to them all the time (their sky turns, stones circle). Effects move the whole world, not only its light. Own stage, own entrance on the site |

**Keep the lower tiers simple** (user, 2026-12-30: "Some of the Rares already look like massive Champions which could easily be Epic or even Legendaries"). Everything made up to that day is above these budgets and is no example for size, only for ideas and finish.
- One unusual thing per champion below epic. A snail **or** a knight's harness **or** a lance as tall as a house.
- No extra legs, no extra arms, no vehicles, no companions with their own animation below epic. An uncommon may carry one small animal that belongs to the outline.
- Abilities below epic happen on and around the body. No walls, choirs, armies or things that grow out of the ground; that is what epics are for.
- The test: put the thumbnail next to the tier above. If it could pass for it, take something away until it cannot.

**Commons are the working people of their faction.** Rarity is social rank: a legendary is what the faction prays to, a common is whoever sweeps up afterwards. Give each one a job, the tool of that job as the oversized shape, and one joke that the face plays completely straight. They earn their place through silhouette and movement, never through glow. Effects are matt bits of their own material (dust, water, splinters, cloth) with small shakes.

The five commons, so the next ones stay different: square and braced (Garrick), a wide white hat over a bell shape (Ottilie), 5 m tall and thin (Hernshaw), round (Kilder), low with a tail (Bobbin).

**Uncommons have been trusted with one light.** Somebody handed them a stove, a candle, a lamp or a firefly, and looking after it is their whole personality. The light sits in the one distinctive piece, the ability is what that light does when it is let out, and it goes dark in the death clip. An uncommon may have a companion (cat, goose, firefly) as long as it belongs to the silhouette.

The eight uncommons, so the next ones stay different: a roof hat over a small body (Sedge), a stove towering over a stout cook (Oona), one straight vertical candle (Tallis), wide and squatting under a parasol (Paddock), a rider on two bird's legs (Posy), a bust on a ship's bow without legs (Constance), thin with antennae and backward knees (Crispin), a wide flat triptych that folds into a box (Aldous).

**Rares hold an office.** The whole faction knows them by it: the thurifer, the castellan, the court physician. A common has a job, an uncommon looks after one light, a rare has a title and has let it go to the whole body. The office decides the anatomy: a miller is a mill, a choirmaster has eight sleeves to conduct with, a procession needs eight feet. (Tarantelle's office is "guest". Nobody gave it to her.) Each has a signature way of moving that no other champion shares, and both abilities change what the body does, not just which light comes out of it.

The fifteen rares, so the next ones stay different:

| Rare | Silhouette | How they move |
| --- | --- | --- |
| Maren | Round diver with a lamp on a pole | Every step ends in a heavy stop |
| Lancet | Pointed arch, a window as a sword | Bursts into splinters and is whole again elsewhere |
| Ambry | A saint sitting on a carried altar | Eight feet under one cloth |
| Olibane | Tall veil with a crescent, a ball on a chain | Everything swings around the censer |
| Rackett | Round man, a drum on his back, a horn above | Every step plays an instrument |
| Mawkin | A capital T on one boot | Hops, spins on the pole |
| Quern | Square mill with an X of sails | Turns his back and becomes the wind |
| Dodman | A snail in armour with a barber-pole lance | Glides, never lifts a foot |
| Withy | Four-legged stag with huge antlers, open in the middle | Gaits of a deer |
| Hyssop | A beehive with arms | Waddles, turns once around herself |
| Carronade | A crab under a ship's gun deck, wider than tall | Sideways |
| Ottavo | Huge egg head on eight sleeves | Flows, conducts with the spare arms |
| Lucan | Barrel with a crown of mandibles and a padlock | Stomps, flies badly |
| Pipette | A mosquito on a wheeled stool, knees above the seat | Rolls with her heels, flies to run |
| Tarantelle | A ball gown on eight needles | Waltz, stamps, whirls |

**Epics have taken something that was not theirs, and it shows on one side of the body.** An hour, a fair, a ship, nine swords, seventeen years of clocks. The other side is still who they were before. They are not villains and they do not explain themselves. They stand on two legs like everyone else, even when they are a whale or a reef: the animal or the building is what they *wear*. Every one of them keeps something moving on its own (a lamp that turns, a carousel, a ticking clock), has three abilities with a camera of their own and more than one shot, and leaves an image behind when they die.

The twelve epics, so the next ones stay different:

| Epic | What they took | Silhouette | How they move |
| --- | --- | --- | --- |
| Velisande | The candles from a wake | Narrow waist between ruff and hem, needle | Glides, stitches the air |
| Armilla | One hour | A small person inside a five metre ring | Walks inside the ring like in a wheel, runs as a cartwheel |
| Nan | A house, and who lived in it | Deep stoop, chimney on the back, round belly | On tiptoe with a needle for a stick; runs with one hand on her supper |
| Fairlie | The last fair | A carousel as an umbrella | Everything turns while she walks under it |
| Turbary | Two thousand years of gifts | Tall gold hat in front of a sun of swords, one arm and one leg of peat | Limps, sleeps standing, goes through the ground |
| Amadou | A dead knight's armour | A mushroom cap wider than he is tall | Arm and leg of the same side, pulled along by the hat |
| Skerry | A ship | A bent giant with a lighthouse on his back and a bow as a fist | Slow, the lighthouse always upright |
| Baleen | A lodger | A whale in a coat with a room in the ribs | One hand under the ribs, the room swings |
| Corbel | The roof he sat on | Broad stone man, one wing of lead | Holds still for seconds, then moves in a tenth of one |
| Esca | An audience | A ballerina with an opera house for a head | Ballet, always on her toes |
| Orison | Nine husbands' neckties | A closed leaf, then a mantis | Rocks like a leaf, strikes in two frames |
| Tymbal | Every clock in the house | A bell with two legs, a pillow | Sleepwalks |

**From the fourteenth legendary on, they are heroes** (see "The hero look"). What sets them apart from an epic is not more parts but more presence: the better face, the better stance, the better cloth, and above all what happens when they move.

| Legendary | In one sentence | Silhouette | How they move | What the ultimate does to the stage |
| --- | --- | --- | --- | --- |
| Halcyon | A knight in kingfisher colours with a blade of water | Feather crest, one shoulder like a breaking wave, a long glaive, a cape with a burning orange lining | Still, then one clean line, then still again | He goes up, a kingfisher of light opens its wings behind him, both dive, and the splash stands frozen in the air before it rains |
| Sibylla | An oracle with a live python and a cobra's hood for a crown | The open hood like a dark sun behind her head, a ring staff, a long pale skirt | Slow, from the hips; the python always looks where she does not | She bows, and a cobra as tall as a tower gets up behind her |

**The thirteen before them are holding the one thing the world is missing** (older rule, still true for these thirteen, not for new ones). An epic took something from somebody. A legendary has something that there was only one of, and since then everybody does without: noon, the moon, the tide, home, spring. Their basic attack uses a spoonful of it, the ultimate lets all of it out for ten seconds, and then they take it back. The first five stand one per faction and one per role; from the sixth on, faction and role may repeat as long as the silhouette and the thing they hold do not.

The thirteen:

| Legendary | What they hold | Silhouette | How they move | What the ultimate does to the stage |
| --- | --- | --- | --- | --- |
| Vorhelion | Noon | A halo of thirteen hours, an eclipse on one shoulder, a sword in six pieces as tall as he is | Weight. The sword stands in the ground, and he looks at a small sun in his hand | He takes the sun out of his chest, throws it into the sky, lets it go dark and brings it down |
| Perigee | The moon | Tall and slim beside a crescent as big as she is, eight moons around her | Floats, never lands (once, in High Tide) | The full moon comes down behind her and is shot to pieces |
| Diapason | The tide | Organ pipes for wings, a cage of ribs with water in it | Slow, the chest never rises | A wave taller than the stage |
| Ostiary | Home | Three snowed-up gables, five doors in a fan, a red door in front | Heavy steps, everything hangs and rattles | A street of lit doors grows out of the snow |
| Anthesis | Spring | A lotus three times as wide as her shoulders, ferns above | Ballet; the flower repeats what she does a moment later | The whole platform blooms, she stands there bare |
| Oriflamme | War (the last one) | A flag as large as she is on a pike half as high again, five captured standards behind her, feathered antennae | On parade. Nothing moves except the cloth and the antennae | All colour drains out of the world except red, and her dead army charges past her |
| Brontide | Storms (the last one) | A small old man under a cloud that is wider than he is tall, with a village on top | Walks it like a very large dog, and it pulls | He lets go of the rope: a tornado with the village in it, then a rainbow |
| Kentledge | Down (there is only one) | Broad shoulders with an anchor across them that is as tall as she is and wider; white locs, sash and chain that all float *upward* | Heavy and unhurried. To run, she stands on the anchor and surfs | She picks the anchor up: floor and a fleet of wrecks go up, stay there in silence, and all of it comes back |
| Colophon | The ending (the last page) | A slim figure in front of an open book almost as wide as he is tall, a page for a hat, a quill longer than he is | A nervous conductor: small quick hands, then one huge gesture. The book answers | The floor is a book: forest, castle, sea and dragon unfold, and then he shuts it |
| Hazard | Luck (all of it) | Four wings that are fans of playing cards, a hat that is a roulette wheel, a croupier's rake | Like a hostess: never in a hurry, always looking at whoever is losing | The floor becomes a roulette wheel, the ball drops into zero, and the bank pays out |
| Turnpike | Every road there was | A lanky lad under two rolls of paved road, with a signpost taller than he is | A postman's stride, and he whistles for his lane like for a dog | All roads roll out at once with everything that had been waiting on them, and the night mail comes down from the sky |
| Amalgam | Everybody's reflection | A narrow black maid in front of a dressing mirror with five panels like a winged altar, a cap of splinters, a hand mirror taller than she is | A housemaid: curtseys, dusts, tuts. Nothing in a hurry, and never with her back to a mirror | She breathes on the picture you are looking through, wipes it, knocks, and breaks it. Behind it is the noon that never ended |
| Counterpane | Sleep (and the child who has it) | A broad nightwatchman with a four-poster bed for a back, curtains and all, a brass warming pan, and a child asleep on his arm | On tiptoe. Everything is done so as not to wake her, also the fighting | The toy squeaks, one eye opens, and she cries: rings as high as houses tear up the floor. Then a mobile comes down and she drops off again |

What made them work, in order of effect:
- **The body does the ability.** The pipes open like wings, the doors in the chest open, the flower closes around her. The effect only continues what the model already does.
- **One picture per ability that can be described in five words** ("a street of lit doors"). Then the timing around it.
- **The effect is made of things, not of light**: flowers, fish, moths, keys, doors, water in cubes. Light comes last and in small amounts.
- **Rest before and after.** One quiet shot after the climax (Anthesis bare in the field, Diapason breathing out) does more than a second explosion.
- **The world changes**: sky colour, darkness, ground. A legendary's ultimate takes over the stage.
- Look at every shot for things standing in the way. Big effects grow into the lens.
- **Look at the face from two metres away, with effects on.** A small light that never stops, half a metre in front of a face, bleaches it; from twenty metres nobody notices (Colophon, 2027-01-01). At least 2.5 m away, or none.
- **Use what everybody takes for granted as the effect**: the floor, the direction of down, the fact that the world has colours. It costs little and looks bigger than any explosion (Kentledge, Colophon).
- **Let the viewer wait.** A die that stands on its edge for two seconds, a ball that hops five times before it drops: everybody knows what comes next and still looks. The sound goes almost silent for it (Hazard, 2027-01-01).
- **Many small funny things beat one large one**, as long as each is readable for a second: a hay cart, two penny-farthings, a flock of sheep, a milk float, a stagecoach, one after another, and the biggest one last (Turnpike, 2027-01-01). Keep them matt and a step darker than they look right alone.
- **Break the rule that the picture is a picture.** Amalgam knows that somebody is looking at her through glass. One step over that line, once per champion and only in an ultimate, is worth more than any explosion on the stage (2027-01-02).
- **A joke needs a straight face.** The soot on her nose is never explained in the picture, only seen, and wiped off in victory. Counterpane does nothing funny: he is a serious man in a nightcap who must not make a noise (2027-01-02).
- **Somebody to look after makes a fighter readable.** With the child on his arm every pose tells what he wants, without a word (2027-01-02).

**A Mythic is the reason it went missing.** An epic took something from somebody, a legendary holds the one thing the world is missing. Behind all of that is somebody who let go, once, long before. So a Mythic explains the pool instead of adding to it, and the older champions become part of their story.

| Mythic | What they let go of | Base Form | Awakened Form | The change |
| --- | --- | --- | --- | --- |
| Thuban | The point the sky turns around | A narrow white column in a coat of wings, a needle twice her height. Calm, exact, hardly moves her feet | The dragon the constellation shows. On all fours when she breathes fire, wings as wide as the stage | The wings close to a bud, the forms swap inside it, the bud breaks |

What a Mythic needs, on top of everything a legendary has (user, 2026-12-31: "even more crazy and outstanding than legendaries", "the ABSOLUTE highlight"):
- **Two bodies, one person.** The same face, colours and one keepsake in both (Thuban: the red cord). Bones with the same name sit in the same place, so effects survive the change.
- **Opposites in motion.** One form does everything with one precise move, the other with its whole weight. If both could swap clips, the second form is not done.
- **The change is the best moment of the champion** and is one unbroken shot: into a closed shape, a hard two-colour frame, out of it again. It must work in both directions.
- **The material is alive.** Thuban's body is a window into the sky that also hangs behind the stage. When an ability turns the sky, it turns inside her too.
- **The last ability moves the stage itself**: she stands still while floor, columns and sky go over her head.
- **The champion stays readable.** Circling stars, trails and stones begin outside the wings (8 m and more) and are thin. In the first version they ran in front of her, and the most expensive moment was the one in which nobody saw her.

Only legendary and mythic have floating parts. Below epic, an effect that never stops is at most a small light and a few drops.

Each champion so far has one light colour, and it gets rarer up the ladder: none (all commons), then the uncommons: wisp yellow-green (Sedge), stove orange (Oona), candle gold (Tallis), swallowed-lamp lime (Paddock), storm-lantern amber (Posy), sea green (Constance), firefly pink (Crispin), ruby (Aldous). The rares: deep cyan (Maren), cobalt and coloured glass (Lancet), noon gold (Ambry), live coal (Olibane), lamplit skin (Rackett), lantern yellow (Mawkin), window lamp (Quern), shell green (Dodman), wisp turquoise (Withy), honey (Hyssop), powder flash (Carronade), ring blue (Ottavo), lock violet (Lucan), lamp red (Pipette), dew white (Tarantelle). The epics have two tiers of light, often from two owners: rose (Velisande), stolen noon and starlight (Armilla), hearth fire through a seam (Nan), warm bulbs over embers (Fairlie), marsh gas (Turbary), gill peach (Amadou), a turning lighthouse over a tide pool (Skerry), plankton blue in the skull and a lamp in the chest (Baleen), lead that is still hot (Corbel), footlights and a sea-green voice (Esca), mantis green (Orison), window teal (Tymbal). Above them the legendaries: solar orange (Vorhelion), white moonlight (Perigee), tide teal (Diapason), a warm window (Ostiary), pollen gold (Anthesis), lightning in a jam jar (Brontide), a port and a starboard lamp, red and green (Kentledge). Colophon has none: he is the only one who is *painted*, lapis, vermilion and gold leaf, and his light is the colour of an empty page. Hazard's is opal pink `#ffc4e4`, the one pearl that runs round her hat. Turnpike's is a carriage lamp, `#ffe6a0`, and he has a whole row of them. Amalgam has none of her own: glass breaks the light of others, so hers is a white line with all colours at its edges. Counterpane's is the green of stars that glow on a nursery ceiling, `#b6ffc4`, and only inside the bed. From the heroes on, the light sits in the weapon only: living water `#3cccea` (Halcyon), venom `#b2e01c` (Sibylla). Oriflamme has none: she has one red instead, and takes the other colours away. At the top, Thuban has no colour of her own but the light of all stars: violet blue `#4a46e6` that ends in white.

## Sound

Only legendary and mythic champions have a voice and sounds (user, 2026-12-31). That silence below is part of the ladder: the first time a champion speaks is a reward.

Status of the voices: **Approved** on 2027-01-01 ("Great"). The first effects were "a bit too underwhelming for how amazing the abilities look"; the second version of the same day is **Approved** ("Nice").

**Rules**
- **A champion sounds like what they are made of**, not like "magic". Stone and brass, organ pipes and water, doors and snow. No generic whoosh, laser or fantasy choir unless the body has one.
- **Silent in battle.** Nobody speaks during a basic attack, an ability, the ultimate, the Transform or the arrival: five of them fight side by side. Words are for the greeting, death and victory, one to eight per line, in character. A hit is a grunt.
- **As big as it looks.** An effect that fills the stage fills the room: something builds up, stops, then crack, body, deep drop and a long tail. Small things stay small, or nothing is big.
- **One signature** that can be recognised with closed eyes, and that returns in greeting and victory.
- **Loud needs quiet.** Before the big hit things breathe in and stop for a tenth of a second; the impact stands alone; then something small falls down. The loudest moment is where the picture is biggest, once per ability.
- **Avoid**: one recording for a whole ability, everything equally loud, thin sounds without bass, sounds from the middle only, lines over the action.
- Everyone has a quiet sound of their own while they just stand there.

| Champion | Voice | Made of | Signature |
| --- | --- | --- | --- |
| Vorhelion | Deep, slow, a hollow second voice under it. A tired king | Stone, brass blades, fire under a lid | The sun tearing open |
| Perigee | Soft, curious, polite | Glass, moth wings, thin air | A bow of light, and dream music on the crescent |
| Diapason | None. They have held their breath since the tide came in | Organ pipes, water, bubbles | The chord of all sixteen pipes |
| Ostiary | Gruff and warm, an old innkeeper | Wood, iron, snow | Two knocks |
| Anthesis | Young, Irish, cheeky | Leaves, petals, bees, earth | The flower opening |
| Oriflamme | Low, smoky, tired, never loud | Heavy cloth, boots, steel, arrows. Her army makes no sound with its mouth | The flag snapping, and a bugle in the silence after the charge |
| Brontide | Old, Scottish, amused | Thunder, rain on stone, rope, jam jars, a village in a tornado (bell, sheep) | Three taps on a raindrop, then the thunder |
| Kentledge | Deep, dry, unimpressed | Iron on stone, chain under load, stone slabs, hulls that groan, and in the middle of the ultimate almost nothing: pressure, a whale, three bubbles | The anchor striking, and its long ring. In victory a tuba |
| Colophon | Older English gentleman, dry, easily alarmed | Paper in every size, a wet brush, a nib, lead type, a cover that shuts like a castle gate | A music box that goes on until the book is shut |
| Hazard | Low, sweet, a little sorry for you | Chips, cards, two heavy dice, an ivory ball on wood, coins by the bucket | The ball slowing down, and a small three-note tune when somebody wins |
| Turnpike | Young, Yorkshire, cheerful, out of breath | Setts on setts, a ratchet, hooves, sheep, milk bottles, bicycle bells, a post horn | The road being wound in like a tape measure, and one copper penny |
| Amalgam | Older English lady's maid, fond, a little vain about other people's faces | Thick glass and thin glass, gilt frames, silk, a finger on a window pane | A wet finger round the rim of a glass, and a waltz on a music box |
| Halcyon | Calm, warm, deep. He says little and means it | One big wave after another, a blade drawn through water, plate, wet stone, wings | The silence between going under and the splash |
| Sibylla | Dark, breathy, amused | Scales on stone, hissing in several sizes, a heavy body that uncoils, beads, drops | The rattle of beads before anything bites |
| Counterpane | Scottish, whispering, endlessly patient. The child only cries, sobs and giggles | Brass pan, creaking bed, feathers, a growl under the bed, dogs in the next valley | The lullaby. And the silence after the toy squeaks |
| Thuban, Base Form | Calm, cold, far away, a faint echo | One needle on stone, stars like small bells | The pin going into the ground |
| Thuban, Awakened Form | The same woman with two deeper voices under hers | Claws, wings, torn air, a dragon's roar | The roar |

Both forms of a Mythic are one person: the same voice, changed by what the form does to it.

## Named styles

### Gilded Relic (`gilded-relic`)

Status: **Approved** by the user on 2026-12-31 with the rebuilt Vorhelion ("Perfect, you did a amazing job!").

- **Idea**: sacred objects worn as armour. Something holy is locked inside, and it is leaking.
- **Palette**: obsidian indigo `#241f38`, antique gold `#c9973f`, relic ivory `#e6d6b4`, amethyst cloth `#4b2a5e`, ember lining `#a33a1c`, one light colour (Vorhelion: `#ff8a1e`). Roughly 60 % dark, 25 % gold, 10 % cloth and ivory, 5 % light.
- **Proportions**: heroic, about 7 heads, wide shoulders over a narrow waist, large hands and greaves, sacred geometry behind the head.
- **Techniques**: dark enamel plate with gilt edge on every panel, ivory only for faces and bone, cracks filled with light, cloth dark outside and hot inside.
- **Vary it with**: another light colour, another sacred shape (arch, wheel, censer, bell), another thing locked inside.
- **Rares** (Ambry, 2026-12-30, not yet judged): the relic itself, carried around. Bone and velvet carry the colour, gilt only on carved work and rays, the light stays shut in the ribs until the ability opens them.
- **Epics** (Armilla, 2026-12-30, not yet judged): a brass instrument instead of armour, split down the middle into day and night. Two light colours are allowed when they are the subject.
- **Legendary** (Vorhelion rebuilt, 2026-12-31, approved): the damage tells the story. Every crack starts at the heart and gets worse towards the hand he used, the breastplate is bent outwards because it was opened from inside, the hems burn. Things that belong to him come apart and return: crown, halo, sword, half of the face.
- **Avoid**: gold on large flat areas, more than one light colour (unless the two are the idea), glow on every edge. Many small gilded edges glitter quickly: keep the body's light at about 1.15 (`emissiveStrength`) and the sky behind the head calm and dark.

### Leadlight (`leadlight`)

Status: **proposed** with Lancet (rare), 2026-12-30, not yet judged by the user.

- **Idea**: a cathedral window that got up. There is nobody inside, only light.
- **Palette**: cobalt `#3857e0` leads, violet `#7b4bd0`, rose `#da3d69` and amber `#eba231` in small panes, lead `#3a4354`, antique gold `#a97c30` for the frame.
- **Proportions**: seven heads, lean and square, pointed arches, one half of a rose window as a shoulder.
- **Techniques**: panes with dark lead lines between them, each pane its own brightness; the glass glows at 20 to 40 % and only the ability turns it up. Breaking and becoming whole again is part of the design.
- **Vary it with**: another window (rose, porthole, greenhouse), another picture in the glass.
- **Avoid**: equal amounts of every colour, panes without lead lines, glass as bright as a lamp.

### Hearth and Timber (`hearth-timber`)

Status: **Approved** with Garrick (common), 2026-12-30: "Perfect".

- **Idea**: household things pressed into service. A front door is a shield, a cooking pot is a helmet.
- **Palette**: painted wood, quilt patches in worn colours, black iron, linen. No gold, no glow.
- **Proportions**: stocky, about five heads, one oversized everyday object that makes the silhouette.
- **Techniques**: `wood` with worn paint, `quilt` patches, forged iron with a few rivets.
- **Uncommons** (Oona, Posy, approved 2026-12-30): one real fire or lantern is allowed, and one glazed or enamelled material (green stove tiles, blue enamel pan) next to the matt wood and wool. An animal of the household may help.
- **Rares** (Rackett, Mawkin, Quern, 2026-12-30, not yet judged): the household thing has taken over the person: a one-man band, a scarecrow, a windmill. Parade cloth, slate and sailcloth join the wood. Brass only on instruments.
- **Epics** (Nan, Fairlie, 2026-12-30, not yet judged): whole buildings are carried now: a chimney, a merry-go-round. Fire is seen only through a gap. Brass, gilt boards and bulbs only on the fair.
- **Legendary** (Ostiary, 2026-12-31, not yet judged): the houses themselves. Oak, greatcoat navy `#151d38`, one front-door red `#c23a2c`, brass, snow on everything that faces up, and warm rooms `#ffb048` that are only seen through a gap. Every door is painted differently and has a number. He stays a doorman: polite, tired, on duty.
- **Legendary** (Brontide, 2027-01-01, not yet judged): weather as livestock. Oilskin yellow `#f4b416` below, storm indigo `#384478` above, ship's rope between them. The household is a whole village, and it stays small, lit and busy on top of the cloud. Lightning `#38b6ff` lives in jam jars with red lids. Jokes stay in the props (labels by year, a red boot, an umbrella for a shoulder plate); he himself is tender with the thing.
- **Legendary** (Counterpane, 2027-01-02, not yet judged): the bedroom. Patchwork in worn colours over good cotton `#e4d9c0`, curtains in washed rose `#b65a60`, night sky `#192a52` inside the canopy, mustard `#d8a034`, oak, brass `#cc963d` only on the pan and the bed knobs. Soft things are padded and stitched, so they look heavy. The thing under the bed is violet, never black, and helps.
- **Vary it with**: another trade, another object (cartwheel, church pew, washboard).
- **Avoid**: anything polished, noble or magical.

### Fen Wicker (`fen-wicker`)

Status: **Approved** with Sedge (uncommon), 2026-12-30: "Perfect".

- **Idea**: grown and woven, not forged. Useful, damp and slightly suspicious.
- **Palette**: reed yellow, moss, waxed brown, a little green copper, one wisp light.
- **Proportions**: small and top-heavy, about four and a half heads, a hat wider than the shoulders.
- **Techniques**: `weave`, `fur` as moss, small animals and tools as secondary motion.
- **Commons** (Hernshaw, 2026-12-30, not yet judged): no light. Plume-grey reed instead of yellow, waxed brown, one mustard cloth as the warm accent, everything lashed together with cord.
- **Animals** (Paddock, approved 2026-12-30): the champion may be the animal itself. Clothes are woven and slightly too small, the light may be inside the body. Keep it dim enough that the clothes in front of it stay readable.
- **Rares** (Dodman, Withy, Hyssop, 2026-12-30, not yet judged): the wickerwork is the body: a stag you can see through, a beehive with a face, a snail in a jousting harness. Pewter and brass as the one metal. A single saturated colour (caparison green, hunting red, hyssop violet) keeps straw and willow from turning into porridge.
- **Epics** (Amadou, 2026-12-30, not yet judged): fungus in and on old steel. The armour is empty and shows it; caps and brackets are painted ring by ring.
- **Legendary** (Anthesis, 2026-12-31, not yet judged): the only one in full colour, because she has all of it. Lotus pink `#f2408c` against fern green `#3f8a34`, wisteria `#8258ba` for the hair, wicker only as stays and shin guards. Pale green skin has to be paler than it looks right in Blockbench, the site darkens and greens it. The outside of petals needs its own light tone or it turns brown.
- **Legendary** (Turnpike, 2027-01-01, not yet judged): not wicker but what the fen grew over: lanes. Coat green `#4a5c34`, sett stone `#6b727b`, turf `#4d7828`, and one signal red `#a83222` on the barrier, which finds him in any crowd. A wall on one shoulder, a meadow on the other. Stage: Byway, a clear evening in teal and straw. Mist makes him pale; keep it far back.
- **Vary it with**: another carrier for the light (jar, gourd, fish trap), another animal to pretend to be.
- **Avoid**: hiding the face under the brim, more than one light.

### Mirebronze (`mirebronze`)

Status: **proposed** with Turbary (epic), 2026-12-30, not yet judged by the user.

- **Idea**: what people gave to the bog, and who got up wearing it.
- **Palette**: peat `#342318`, tanned skin `#984e2c`, bronze `#d89e3e`, green bronze `#2a7a68`, sheet gold `#fcd656`, moss, one light: marsh gas `#b6ff5a`.
- **Proportions**: tall and narrow under something very tall and thin (a gold hat, a horn, a standard). One half of the body is earth and thicker than the other.
- **Techniques**: `patina` for old bronze next to polished pieces, peat in layers with turf on top, bog oak in place of bones. Every ornament is a real kind of bronze age find: lunula, torc, bent sword, cauldron, sun disc.
- **Vary it with**: another gift (wheel, boat, drum), another part of the body that is on loan.
- **Avoid**: gas glow on more than a few cracks, peat without moss edges (it turns into brown boxes), a body that disappears in the hill.

### Tidebound (`tidebound`)

Status: **Approved** with Maren (rare), 2026-12-30: "Perfect".

- **Idea**: a diver's suit that somebody else is wearing now.
- **Palette**: sea iron `#334557`, wet bronze `#c59348`, verdigris `#3d7672`, drowned blue `#223e5e`, coral `#c55a49` as the only warm accent, cyan light `#22c8e6`.
- **Proportions**: heavy and round, about five and a half heads, lead soles, one shoulder overgrown.
- **Techniques**: `patina` that spares the edges, light behind thick glass, barnacles, kelp and hoses as loose parts. Every move ends in a heavy stop.
- **Rares** (Ottavo, 2026-12-30, not yet judged): somebody the sea has always belonged to. Velvet and lace instead of a diving suit, brass kept dull, rings of light on the skin instead of a lamp.
- **Epics** (Esca, 2026-12-30, not yet judged): the deep sea in evening dress. Satin, lipstick red and gold leaf against deep-water skin, and a stage lit from below.
- **Legendary** (Diapason, 2026-12-31, not yet judged): a cathedral on the sea floor. Organ tin `#b0c6c8` carries the brightness, stencilled in coral and bronze, cassock teal `#0e4e5a` below. The stage is orange behind and teal below, so that teal cloth stays readable.
- **Vary it with**: another ship's part (anchor, wheel, figurehead), another growth.
- **Avoid**: verdigris everywhere (bronze must stay readable), a blue stage behind blue armour.

### Moonsilk (`moonsilk`)

Status: **Approved** with Velisande (epic), 2026-12-30: "Perfect".

- **Idea**: a nobility of insects. Soft shapes with needle-sharp ends.
- **Palette**: moon silver `#b7b8cf`, blackened silver `#312b43`, moon silk `#9d95b2`, wing plum `#592c5f`, cream fur `#ebdfc8`, rose light `#ff3fa8`.
- **Proportions**: slender, seven and a half heads, narrow waist between a wide ruff and a wide hem. Wings are a cloak when folded.
- **Techniques**: patterns painted across many boxes, fur collar falling outward, simulated gown and thread, damage mended in silver.
- **Uncommons** (Crispin, approved 2026-12-30): the staff of the court. Velvet and linen instead of silk and silver, wings stay folded as a tailcoat and only show in the ability. Wing colours stay dusty, bright pink turns to candy.
- **Rares** (Lucan, Pipette, Tarantelle, 2026-12-30, not yet judged): the officers of the court and one guest. One strong colour per champion on top of silver and night: chestnut shell, blood in glass, saffron silk. A pale face needs a dark ring around bright eyes, or they disappear.
- **Epics after Velisande** (Orison, Tymbal, 2026-12-30, not yet judged): two more ladies who have nothing in common with her. A dead leaf that is a mantis, brown and night with one green; a cicada in pale pink, teal glass and copper. Large pale areas use the `flat` painter, `cloth` and `gilt` turn to noise on them. Painted eyes on wings or a mask do more than glowing ones.
- **Legendary** (Perigee, 2026-12-31, not yet judged): not a member of the court but what the court prays to. No insect in her at all, the moths come to her. Pearl `#c6cbe0` on one side, new moon `#151a4a` on the other, and the line between them runs across every box. Moonlight `#d8e8ff` is the only light; no gold, no rose.
- **Legendary** (Oriflamme, 2027-01-01, not yet judged): the court at war, and after it. Dress black `#141626`, parade steel, ermine, and one red `#d4202e` that belongs to the flag and is found nowhere else on her in the same strength. Cloak and skirt are other people's flags, so every other colour is a captured one. Embroidery is thread, not metal (metal .08, rough .7): metallic gold on cloth flares white as soon as it waves.
- **Vary it with**: another insect (dragonfly, wasp, moth larva), another wing pattern, another stolen light.
- **Avoid**: round eyes with a frame (they read as spectacles), bright silver on large flat areas (it flares).

### Cinder Habit (`cinder-habit`)

Status: **Approved** with Tallis and Aldous (uncommon), 2026-12-30: "Perfect". First used for Ottilie (common).

- **Idea**: the staff of a burnt-down cathedral. The house of the sun after closing time.
- **Palette**: soot-plum cloth, starched white, ash grey apron, burnt-red lining, plain wood and iron. A few embers in the hem, nothing brighter.
- **Proportions**: a bell shape, about six heads, one huge starched headdress.
- **Techniques**: the skirt is one closed ring of simulated cloth, burn holes and ash drawn into the hem, matt everywhere except the iron.
- **Vary it with**: another church duty (bell ringer, candle snuffer, grave digger), another folded headdress.
- **Uncommons** (Tallis, Aldous, approved 2026-12-30): what was saved from the fire. One flame, tarnished brass as the accent metal, and one precious material: beeswax, or a painted panel with starry blue and gold leaf.
- **Rares** (Olibane, 2026-12-30, not yet judged): copper instead of brass, real smoke (matt grey puffs, never glowing), a leather harness that shows the weight of the tool.
- **Epics** (Corbel, 2026-12-30, not yet judged): the building itself, limestone under a coat of molten lead. Cracks are the borders of random cells in 3D, so they run on from box to box.
- **Avoid**: polished gold, a clean hem, a tool that crosses the headdress, crosses and other real religious signs (the faction prays to the sun).

### Salt and Stave (`salt-stave`)

Status: **Approved** with Constance (uncommon), 2026-12-30: "Perfect". First used for Kilder (common).

- **Idea**: what the sea did not want. The drowned crew, dressed in cargo.
- **Palette**: wet oak, rust-red hoops, drowned blue-grey skin, navy knit, bone white stripes, one red crab.
- **Proportions**: round, about three and a half heads, short legs under one big container.
- **Techniques**: real staves with gaps in a ring, hoops as separate boxes, crusts of salt and barnacles only at the bottom, one small animal with a life of its own.
- **Vary it with**: another container (crate, bell, lifeboat, net float), another animal.
- **Uncommons** (Constance, approved 2026-12-30): painted ship's carving with chipped colour over grey wood, gilt only on carved edges, one glass lantern. Water is built from boxes with flat streaks and a foam cap; noise makes it look like ice.
- **Rares** (Carronade, 2026-12-30, not yet judged): the cargo has become the captain. Black and ochre hull stripes on a red crab, iron guns, one flag.
- **Epics** (Skerry, Baleen, 2026-12-30, not yet judged): the coast itself. Six-sided basalt, whalebone, oilskin and shingles; a working lamp each, and an animal or a lodger who does not care about any of it.
- **Legendary** (Kentledge, 2027-01-01, not yet judged): the ballast of the lost ship. Rusted iron `#93441f` as the largest thing in the picture, gansey navy `#1e2e4c`, a rope collar `#b08446`, bone-white locs `#e0e5e3`, and one green and one red ship's lamp. Everything loose on her points up; that one rule tells the whole story before she moves. Small things float around her and she ignores them (an apple, a bottle, a toy boat, a carrot). Stage: the bottom of the sea without the sea, teal, with one bright band behind her shoulders.
- **Avoid**: bronze and glowing helmets (that is Tidebound), barnacles that look like dice, green everywhere.

### Marginalia (`marginalia`)

Status: **proposed** with Colophon (legendary), not yet approved by the user.

- **Idea**: an illuminated manuscript that got up. Somebody is still colouring it in, and has not got very far.
- **Palette**: lapis `#233e96`, vermilion `#c8361f`, gold leaf `#d6a63c`, parchment `#e6d6b2`, ink `#1c1c26`; `#fff4d8` only where a page is still empty. Green is for small animals and plants.
- **Proportions**: seven slim heads, long hands, a flat book as the largest shape behind him.
- **Techniques**: ink outlines along the edges of pale boxes, hatching instead of shade where the colour has run out, a border of colour that stops half way down a sleeve or a skirt. Ornament in rows (vines, squares, lombards), never as noise. Written lines are real bones that grow letter by letter. Marginal animals that take no notice of the battle.
- **Effects**: paper, ink, lead type and folded card. Nothing glows that could be painted. For one ability the whole picture turns into an ink drawing in which only red keeps its colour.
- **Stage**: dusk with a gold horizon and a lapis sky, so that parchment is the brightest thing. Columns stand far back: a page is wide.
- **Avoid**: white paper in full light (tone .5 and lit .1, or it burns out), letters that are seen from behind, more than one book in the front row, script that is small enough to flicker.
- **Vary it with**: another trade of the workshop (gilder, binder, censor), another kind of book (ledger, atlas, hymnal), another border.

### Green Baize (`green-baize`)

Status: **proposed** with Hazard (legendary), not yet approved by the user.

- **Idea**: the gaming room of the Moth Court at four in the morning. She is the table, the cards, the wheel and the bank.
- **Palette**: baize `#1d6a48`, oxblood `#84182a`, playing card `#f2ebd6`, black lacquer `#211c2b`, brass `#cc963d`, and opal pink `#ffc4e4` for luck itself, nowhere else.
- **Proportions**: seven slim heads, wings as wide as she is tall, coat tails to the floor.
- **Techniques**: real printed cards (all fifty-two, the back is a moth's eyespot), every card a bone of its own. The betting layout of the table is the pattern of the coat. Numbers on the wheel are in the right order. Jokes that only show when you look: every die she wears shows six.
- **Effects**: things from the table, grown to the size of houses. Dice of ivory, houses of cards, coins. They are lit from outside and hardly glow themselves.
- **Stage**: Small Hours, plum and candle light. Ivory and cards are the brightest things in it.
- **Avoid**: glowing cards or a glowing wheel (they burn out at once; roughness .58 and less light), gold everywhere (brass is an edge), real casino names or chip designs.
- **Vary it with**: another game (dominoes, billiards, a fairground stall), another person at the table (the one who loses, the one who cheats).

### Threadbare (`threadbare`)

Status: **proposed** with Bobbin (common), not yet approved by the user.

- **Idea**: the workshop behind the ball. Everything at the Moth Court is still being made.
- **Palette**: muslin `#c6bb9f`, worn velvet `#432448`, pattern paper `#b99a67`, caterpillar green `#a9bf7a`, pincushion red `#882740`, tape-measure yellow `#d8a93c`.
- **Proportions**: under three heads, big black eyes without a frame, soft and low.
- **Techniques**: one half finished and one half unfinished, split down the middle. Loose basting only at hems, wing patterns drawn as a cutting pattern with dashed lines.
- **Vary it with**: another larva or another trade (milliner, lamplighter, shoemaker), another half-finished garment.
- **Avoid**: stitches on every edge and woven texture on muslin (both turn into noise from a distance), silver and silk (that is Moonsilk).

### Firmament (`firmament`)

Status: **proposed** with Thuban (mythic, both forms), not yet judged by the user. Reserved for mythics: the open sky is their material.

- **Idea**: nothing is inside the armour but the night. Porcelain, gold seams and holes.
- **Palette**: porcelain from `#3d4778` in the shade to `#f8faff`, gold `#b07c30` only as thin edges, night `#1a2352`, spiral rose `#d07ac8`, trail light `#a9b0ff`, and one thing that does not belong to the sky: cord red `#d02c40`.
- **Proportions**: seven heads and narrow in the Base Form; deep chest, long arms and standing on the toes in the Awakened Form.
- **Techniques**: texels marked `sky` show the turning sky (see PIPELINE.md). Every side of a pale plate gets its own step of the ramp, because light alone does not separate white from white. Star trails as solid arcs. The real constellation Draco across the closed coat.
- **Stage**: dark violet above, one warm rose band at the horizon behind the shoulders. White needs that band to stand out.
- **Avoid**: long exposure at full strength behind her (thousands of white lines eat the silhouette; trails get thinner and fewer the longer they are), pure white effects (keep the outer colour violet), circles between her and the camera, more than one red thing.
- **Vary it with**: another thing the heavens did (a comet that turned back, an eclipse that stayed), other glazes, another map drawn on the back.

### Quicksilver (`quicksilver`)

Status: **proposed** with Amalgam (legendary), not yet approved by the user.

- **Idea**: a house in mourning with its mirrors covered. Outside everything is black and cold; behind the glass it is still the last blue day.
- **Palette**: mourning crepe `#16131d`, gilt frame `#cc993f`, quicksilver `#bed2e2`, starched linen `#f6f5f6`, last daylight `#5aaee8` (only behind glass), red lead `#5a2620` on the backs.
- **Proportions**: seven and a half heads, a waist as narrow as a bottle, everything wide belongs to the furniture.
- **Techniques**: the mirrors are painted windows: in them stand the other champions, in the clothes of that day. Glass has a bevel in all colours, two bright diagonals and little else. Gilt is worn to red at the corners.
- **Effects**: glass that shows what is around it: real mirrors, splinters with sky and floor on every side, light that is split at its edges. Never just white transparent triangles.
- **Stage**: Vigil, an eclipse over grey stone and candles. The darker it is, the more the glass has to show.
- **Avoid**: blue glow on glass, mirrors without a frame, splinters all of one size, black crepe without folds.
- **Vary it with**: another house in mourning (stopped clocks, a veil, a closed piano), a glazier, somebody from the other side.

### Heroic (`heroic`)

Status: **proposed** with Halcyon and Sibylla (legendary, 2027-01-02), not yet approved by the user. It is the answer to their order of the same day, so it is the default until they say otherwise.

- **Idea**: the hero everybody knows from the cover of a fantasy game, with one twist.
- **Palette**: two deep colours and one bright one over old gold `#c48a30`. Halcyon: kingfisher blue `#126286`, blued steel `#243042`, orange `#c8520f`. Sibylla: emerald `#18705a`, ivory linen `#e2d6ba`, venom `#b2e01c`. The next one needs another pair (red and black, white and violet, bronze and turquoise).
- **Proportions**: `F.body`, 80 units for him and 76 for her.
- **Techniques**: tapered blocks, so that limbs, plates and helmets have slanted sides; ornament as drawn lines with a light and a dark edge; cloth as one sheet of six to eight strips; painted cheekbones, lids and brows.
- **Effects**: one element per hero, in solid blocks, with the champion visible in it.
- **Stage**: Breakwater and Mirebronze, both with a painted distance.
- **Avoid**: a second glowing thing, ornament built from blocks, floating parts, more than one animal, helmets that hide the whole face, bare skin for its own sake, white effects close to the lens.
- **Vary it with**: another trade first (archer, assassin, berserker, paladin, necromancer, demon), then another headpiece, then another colour pair. Two knights in a row are one too many.

## Interface

- **Rarities with a `foil` in the taxonomy are celebrated everywhere**: a card across the whole row with both forms and a running foil frame, the name in foil, and an entrance on their page (the cells of the rank light up while the model loads, the name is called, the dark parts, the champion arrives). A key or a click skips it. Nothing else on the site may use the foil.

- Stepped pixel corners are the signature shape. Colours come from the champions: ink `#0c0a14`, bone `#f0e5cd`, gold `#e0a845`, plus the asset's rarity and faction colour.
- Names are set in Jacquard 24, everything else in Sofia Sans Condensed.
- The champion is the page. Panels stay out of the middle and can be hidden with H.
