---
title: "Armies, Ravens & Sieges"
description: "Combat units, parties, crop march costs, local orders vs military Ravens, Watchtower intel, battles, and sieges."
order: 6
section: "Warfare"
---

## Training Units

![Five tier 4 clan combat units in formation: an armoured Brute with a steel battleaxe, an Archer drawing an iron bow, a plate-armoured Warrior with a steel sword, a robed Mage with a staff and a Squire carrying a spear.](/img/showcase-clan-warband.webp)

*Tier 4 clan units: Brute, Archer, Warrior, Mage and Squire.*

Combat units train at the stronghold **Barracks** (queue cap **10**); caravans train at the **Workshop** (queue cap **5**). Queued training cannot be cancelled manually, but demolishing the building refunds queued entries. Units do not regenerate health on their own — **Squire** bandages are the only healing in combat.

| Unit | Unlock | Default Cost | Training (speed 1) | Role |
| --- | --- | --- | --- | --- |
| Warrior | Tier 1 | 130 metal, 55 crops, 55 meat | 1 hour | Front-line melee |
| Archer | Tier 1 | 60 wood, 65 metal, 65 crops, 50 meat | 1 hour | Ranged attacker; effective from walls & gatehouses |
| Mage | Tier 2 | 30 wood, 100 metal, 140 crops, 60 meat | 90 minutes | Ranged elemental magic; effective from walls & gatehouses |
| Brute | Tier 3 | 200 metal, 100 crops, 110 meat | 2 hours | Heavy shock trooper; breaks gates far faster than other units |
| Squire | Tier 4 | 40 wood, 110 crops, 70 meat | 90 minutes | Support: throws healing bandages and weapon/armour buffs; does not fight or hold sieges alone |
| Caravan | Workshop | 45 wood, 90 crops, 30 meat | 2 hours | Transports goods between outposts and stronghold |

- **Unit controls (`F` on a unit):** Lock a unit to its settlement (hides it from party drafting) or inspect/release its guard post. Posted wall and courtyard guards are skipped by **Select Idle** when forming parties.

## Parties & Crop March Costs

Units leave a settlement only inside a **party** (up to **30 units**, combat troops and caravans combined).

- **March cost:** **2 crops per unit** plus **0.03 crops per block** per unit (caravans pay **10%**).
- **Siege launch cost:** **10 crops per unit** base for an outpost siege, or **20 crops per unit** base for a stronghold siege (plus distance).
- **Pursuit:** Consumes crops as the party travels and halts if crops run dry.
- Dissolving a party or adding/removing members requires every member to stand inside one of your settlements.

## Local Command vs. Military Ravens

- **In person (instant):** Standing within **12 blocks horizontally** and **6 blocks vertically** of a party (or inside a settlement) applies military orders immediately.
- **By Raven (remote):** From anywhere on the map, dispatch a **military Raven** to form and send stationed combat troops or redirect an active party. Ravens fly even if you log off.
  - **Delivery time (speed 1):** **30s + 200 ms per block** (1 second per 5 blocks), reduced by **10% / 20% / 30% / 40%** with **Town Hall Communications I–IV** (minimum **5 seconds** real time).
  - Troops, authority, and crop costs are re-checked on arrival; a conflicting local order takes priority. Ravens carry combat troops only (never caravans).

## Scouting & Watchtower Intelligence

- **Direct sight:** Live enemy positions are visible within **60 blocks** of your players, settlements, or parties, and during active combat or sieges.
- **Watchtowers:** Operational Watchtowers monitor enemy movement within **400 blocks** (+50 / +75 / +100 blocks with Radius I–III), send entry warnings, and let any clanmate interact (**F**) locally to share dated enemy reports to the clan map (reports expire after **10 minutes** real time).
  - **Intel I:** Party size and unit types
  - **Intel II:** Movement direction / trail
  - **Intel III:** Passing caravan cargo band

## Field Battles & Sieges

![A tiered hillside settlement with white limestone walls, a siege trebuchet, copper-domed barracks, a limestone Town Hall keep, a watchtower spire, a windmill and thatched cottages.](/img/showcase-eastwatch-keep.webp)

*Eastwatch: a multi-tiered fortress town set into a hillside above the river crossing.*

- **Field battles:** Trigger automatically when rival combat parties meet in open ground (within **16 blocks**). Melee forms the front line while Archers and Mages fire from behind. Parties sheltering inside a settlement do not trigger field battles.
- **Starting a siege:** Arriving at a rival settlement with at least one real combat unit (Warrior, Archer, Mage, or Brute) begins a siege. Gates lock, defenders inside cannot leave, and construction/repairs/guard changes pause.
- **Breaching defences & merlon cover:** Attackers must break through gates or walls (Brutes excel at gate breaching). Posted ranged defenders (**Archers** and **Mages**) on walled battlements automatically tuck behind adjacent merlons while charging shots and peek out through embrasure gaps to fire. Multiple clans may join a siege, and every clan fights every other clan present.
- **Live Siege HUD:** While a siege is underway, an on-screen Siege HUD tracks attackers in the zone and en route, living defenders, gate and wall breaches, lowest intact gate/wall HP, banner capture hold progress, and the stall/lapse timer.
- **Winning a siege:**
  - **Attackers win** by clearing all reachable living defenders (and rival attackers) and holding the settlement banner uncontested within **3 blocks for 12 seconds** (minimum **10 seconds** real time at any realm speed).
  - **Defenders win** if every combat attacker is defeated, if no committed attacker stays near the siege zone, or if attackers go **10 minutes** (real time) without killing a defender, advancing banner capture, or dealing at least **10% fortification section damage**.
- **Consequences:**
  - **Outpost capture:** Ownership of the outpost, its standing buildings, upgrades, and connected roads transfers to the victor.
  - **Stronghold conquest:** The victor plunders **30%** of the loser's stored stronghold resources, and the stronghold plus all its buildings are razed. The defeated clan keeps its outposts and must place a new stronghold.

See also: [Settlements & Buildings](/wiki/settlements-and-buildings/) and [Controls & Menus](/wiki/controls-and-menus/).
