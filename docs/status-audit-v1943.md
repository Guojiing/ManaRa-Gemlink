# ตรวจการแสดงผลสถานะ — v1.94.3 (ก่อนแก้ HUD)

ขอบเขต: ตรวจเส้นทางใน `public/index.html` ของ v1.94.3 โดยตรง การเปลี่ยนระดับความยาก v1.94.4 ไม่แก้ระบบแสดงสถานะนี้ ตารางแสดงสิ่งที่โค้ดรองรับหรือไม่พบเส้นทาง ไม่ใช่การยืนยันว่าทุกกรณีเล่นจริงแล้วผ่านการทดสอบ

## เส้นทางแสดงผลจริง

- PvE: `Mana1921.collect/sections/sync` ใช้ข้อมูลเก่าจาก `v50CollectRaw` ร่วมกับ `Mana173.heroStatuses/enemyStatuses`. แถบ Party/Enemy แสดงรายการตามพื้นที่และ +N. แผงรายการเต็มมีเส้นทางแยกจาก Sparring.
- Sparring: `v50Collect` ใช้ `v50CollectRaw` และ `Mana173.enhanceBuffs`. ยังมีเส้นทางเก่าผสมกับสถานะใหม่ จึงมีความเสี่ยงเรื่องผู้ใช้/ผู้รับและสถานะซ้ำหรือขาด. ข้อมูล Online ต้องอ่านจาก snapshot; ไม่ยืนยันว่าทุกเส้นทางตรงกัน.
- เหนือชื่อ: `Mana173.sync` → `cardHud` → `chips`. แสดงดีบัฟก่อนบัฟและอาหารท้ายสุด. พื้นที่ไม่พอใช้ +N; ตัวเลขเทิร์นอยู่บนไอคอน. มุมซ้ายบนแยกคูลดาวน์อัลติเมทและมังกร/ตัวนับสกิลมอนสเตอร์.
- กลางภาพ: `statusFor` ของ Mana143 → `statuses.slice(0,3)`. สูงสุดสามสถานะต่อภาพ กะพริบช้า opacity 100% → 38% → 100% รอบ 4.8 วินาที. รายการไม่ตรงกับ dock เสมอ. ตัวละครตายจะถูกตัดออกจากเส้นทางกรอบ.
- แจ้งเตือนชั่วคราว: `m172HeroBuff` เรียก `Mana173.float` เฉพาะเมื่อบัฟเพิ่งเกิดใหม่, `m172EnemyBuff` เมื่อใส่ดีบัฟสำเร็จ, `in1910Notify` เมื่อภูมิคุ้มกันทำงาน. ไม่ใช่ทุกการเปลี่ยนตัวเลขที่มี popup.
- ภาพ: `statusArt` สำหรับ key และ `Mana1885Art` สำหรับแปลง emoji ตามบริบท. ไม่มีการรับประกันว่าจะได้รูปเดียวกันทุก renderer.

## สถานะต่อเนื่อง

สัญลักษณ์: มี = มีเส้นทางในโค้ดเมื่อสถานะเกิดจริง, จำกัด = อาจหายเพราะเงื่อนไขหรือความกว้าง/สูงสุดสามรูป, ไม่พบ = ไม่พบเส้นทางหลักที่ครอบคลุม, ไม่ใช้ = ผลทันทีหรือข้อมูลอยู่คนละตำแหน่ง.

| สถานะ | Buffs All | เหนือชื่อ | กลางภาพ | รูป/ข้อสังเกต |
|---|---|---|---|---|
| Stun | มี | จำกัด | จำกัด | stun.webp; ตัวละคร/กรอบมีคลาส stunned |
| Freeze | มี | จำกัด | จำกัด | freeze.webp; คลาส frozen |
| Chill | มีสำหรับบอส | จำกัด | จำกัด | chill.webp; ต้องตรวจแยกจาก Freeze โดยเฉพาะผู้เล่น |
| Confusion | มี | จำกัด | จำกัด | confusion.webp; collector เก่าอาจเรียก Muddle Spores |
| Burn | มี | จำกัด | จำกัด | burn.webp; ข้อความจาก legacy อาจไม่มีค่าดาเมจตรงกัน |
| Poison บนฮีโร่ | มี | จำกัด | จำกัด | poison.webp; แยกจากพิษบนเพชร |
| Chain บนฮีโร่ | มี | จำกัด | จำกัด | skull_chain.webp; แยกจากโซ่บนเพชร |
| Roar | มี | จำกัด | จำกัด | roar.webp |
| Cheer | มี | จำกัด | จำกัด | cheer.webp |
| Body Guard | มี | จำกัด | จำกัด | body_guard.webp; ตรวจรายละเอียดอัตรา/ผู้รับอีกครั้ง |
| Damage Reduction | มี | จำกัด | จำกัด | shield.webp; ไม่มีไอคอนเฉพาะใน mapping นี้ |
| Mountain Wall | มี | จำกัด | จำกัด | bruno_wall/aurum_wall.webp เมื่อ source ตรง; ถ้าไม่ตรงอาจตกเป็น emoji/โล่ |
| Reflect | มี | จำกัด | จำกัด | reflect.webp; legacy และ modern เก็บคนละ field |
| Regen | มี | จำกัด | จำกัด | regen.webp; legacy และ modern มีเส้นทางต่างกัน |
| Phoenix Rebirth | มี | จำกัด | จำกัด | phoenix_rebirth.webp; ค่าอายุบัฟต้องตรวจ runtime เพิ่ม |
| Grimm Untargetable | มี | จำกัด | จำกัด | untouchable.webp; เฉพาะเงื่อนไข Grimm |
| Ravena Stun Ward | มี | จำกัด | ไม่พบในชุด centered หลัก | immunity.webp; มี float เมื่อทำงาน |
| ภูมิคุ้มกันทั่วไป | บางแบบ | บางแบบ | ไม่พบครบ | immunity.webp; ลดดาเมจ/ต้านสถานะเป็นเงื่อนไข ไม่ควรถือว่าเป็นบัฟค้างเสมอ |
| Critical Break | มี | จำกัด | จำกัด | break.webp; แยกจาก Ultimate Break |
| Ultimate Break | มีทาง enemyStatus | จำกัด | ไม่พบในชุด centered หลัก | ultimate_break.webp |
| Shield Lock | มี | จำกัด | จำกัด (legacy ws → shield) | shield.webp |
| Shield จำนวนเกราะทีม | แสดงตัวเลข HUD | ไม่ใช้เป็นสถานะทุกตัว | ไม่ใช้เป็นสถานะค้าง | shield.webp |
| Blue/Purple Power (legacy) | มีเมื่อ field เก่ามีค่า | จำกัด | ไม่พบ | blue_power/purple_power.webp |
| Bullion Roar/Rage (legacy) | มีเมื่อ field เก่ามีค่า | จำกัด | ไม่พบครบ | bullion_roar/rage.webp |
| Beast Boost ใหม่ | ไม่พบการอ่าน beastBonus ใน collector หลัก | ไม่พบ | ไม่พบ | มี legacy v8beastBoost แต่ไม่ใช่ field ใหม่ |
| Beast Repeat | ไม่พบ | ไม่พบ | ไม่พบ | แยกจาก dragon cooldown |
| Moon Charge/Golden Jackpot/Bomb Ready (legacy) | มีเมื่อ field เก่ามีค่า | บางแบบ | ไม่พบครบ | บางกรณี emoji; ต้องยืนยันว่า legacy ยังเกิดจริง |
| คูลดาวน์ Ultimate/มังกร | ไม่ใช้ | ซ้ายบนแยกจาก dock | ไม่ใช้ | skill/dragon_divine.webp |
| อาหาร | มี | จำกัด | ไม่ใช้ | รูปอาหารจริง |
| Heal/Cleanse/Board Cleanse/เพิ่มเกจ/ลด CD/คืนชีพทันที | ไม่ใช้เป็นบัฟค้าง | ไม่ใช้เป็นบัฟค้าง | แจ้งเตือนบางเส้นทาง | มีไฟล์รูป แต่ไม่ได้ใช้ครบทุก event |

## ฮีโร่ 21 ตัว — เส้นทาง Ultimate และ Passive ที่ตรวจพบ

อ่าน `cast172`, `passive172`, `IN1910`, `m1931UltClean`, `M1931_WARD`. สถานะในตารางอิงกับโหมด/เลเวล/เงื่อนไขที่ทำให้เกิด ไม่ใช่สัญญาว่าทุกอย่างเกิดทุกครั้ง. B=Buffs All, D=dock เหนือชื่อ, C=กลางภาพ, G=กระดาน, F=แจ้งเตือน/Log, H=ตัวเลข/แถบ HUD, —=ไม่พบหรือไม่ใช่สถานะค้าง. C และ D มีข้อจำกัดจำนวนตามด้านบน.

| ฮีโร่ | Ultimate: ผลที่มีสถานะ/ช่องแสดง | Passive: ผลที่มีสถานะ/ช่องแสดง | Innate: ประเภท/ช่องแสดง |
|---|---|---|---|
| Ravena | Stun ศัตรู B/D/C/F; ระเบิดแดง G | โบนัสแดงในชุดการเรียง H/Log; ไม่พบไอคอนบัฟค้าง | Stun Ward B/D/F; ต้านสตั๊น F |
| Ignis | ดาบไฟ G; Burn เมื่อทำงาน B/D/C | สร้างดาบไฟ G | ต้าน Burn/เพิ่มเกจ F/H |
| Sera | Burn B/D/C; Phoenix Lv3+ B/D/C; เกราะ H | PvE Burn B/D/C; Sparring ลดดาเมจ B/D/C | ต้าน Burn/คริติคอล/เจาะเกราะ F |
| Akane | Heal/Cleanse/Board Cleanse H/G/F; Cheer Lv4+ B/D/C | Heal H/F | ต้านพิษ/ไฟ/มึนงง F; ลดความทนทานพิษ G/F |
| Silas | Freeze B/D/C; ระเบิดฟ้า G | PvE Freeze; Sparring Roar B/D/C | ต้าน Freeze/Stun/Roar F |
| Neria | Board Cleanse G; Cleanse F; Lv5 Freeze B/D/C | PvE Board Cleanse G; เกราะ H | ป้องกันโซ่/เปลี่ยนสี/ขนนก G/F |
| Mano | Roar B/D/C; Guard Lv4+ B/D/C; เกราะ H | เกราะ H | ต้านกายภาพ/เจาะเกราะ/คริ F |
| Mira | ลด CD และ Heal H/F; ไม่มีบัฟค้างจาก Ultimate นี้ | ลด CD H | ต้านดูดเกจ/เพิ่ม CD F/H |
| Elvia | Cleanse/Board Cleanse/H; Regen ตาม Mastery B/D/C; PvE Lv5 คืนชีพ H/F | PvE Board Cleanse G; Sparring Heal H | ต้านพิษ/มึนงง; ลดความทนทานพิษ/เมือก G/F |
| Neev (niamh) | Regen/Cheer B/D/C; Cleanse/Board Cleanse H/G/F | Regen B/D/C | ต้านสถานะแบบปรับตัว F; ไม่พบไอคอนค้างแสดงระดับ adapt |
| Bruno | Mountain Wall B/D/C; Reflect Lv3+ B/D/C; เกราะ H | เกราะ H | ต้านสตั๊น/มึนงง/เจาะเกราะ F |
| Vex | Confusion B/D/C; ดาเมจ H | ดาเมจ/เจาะเกราะ H | ต้านมึนงง/Roar/โจมตีผิดเป้า F |
| Viper | กับดัก G/B (ขึ้นกับ collector); Confusion Lv4+ B/D/C | กับดัก G/B | กันกับดักตนเอง/ลดความทนทานกับดัก G/F |
| Goldric | Cheer B/D/C; Stun Lv5 B/D/C; เหรียญ H | เหรียญ H | ต้าน Roar/Stun/Rage F |
| Jin | Dice/Heal/Damage H/F; Confusion ตามผลเต๋า Lv4+ B/D/C | Dice/เกราะ/เหรียญ H/F | โชค/เพิ่มเกจ F/H |
| Aurum | Guard B/D/C; Mountain Wall Lv3+ B/D/C; Reflect legacy field ต้องตรวจเพิ่ม; เกราะ H | เกราะ H | ต้านพิษ/มึนงง/เจาะเกราะ F |
| Crocker | สร้างม่วง G; Board Cleanse G; Beast Boost ใหม่ไม่พบ B/D/C; Heal/Cleanse H/F | Cleanse G หรือ Beast Boost ที่ไม่พบ B/D/C | ต้านพิษ/ไฟ/ฟื้น HP F/H; ลดความทนทานพิษ/กับดัก G/F |
| Necrova | ระเบิดม่วง/ดาเมจ G/H; ไม่พบสถานะค้างจาก Ultimate | โบนัสม่วงครั้งถัดไป ไม่พบ B/D/C | ลดความทนทานหลุมดำ/กระจก G/F; ต้านเปลี่ยนสี F |
| Nora | Beast Boost/Repeat ไม่พบ B/D/C; ลด CD มังกร H | ลด CD มังกร H | ต้านดูดเกจ/เพิ่ม CD มังกร F/H |
| Ryu | Beast Boost ใหม่ไม่พบ B/D/C; เกราะ H | Beast Boost ใหม่ไม่พบ B/D/C | ต้าน Burn/ดาเมจมังกร/คริ F |
| Grimm | Final Rites คืนชีพเมื่อเข้าเงื่อนไข; H/F/คัทอิน; ไม่มีเกจปกติ | ไม่มี elemental passive | Untargetable B/D/C |

## มอนสเตอร์/บอส

| ศัตรู | สกิล | Buffs All | มุมซ้ายบน | เหนือชื่อ/กลางภาพ | กระดาน |
|---|---|---|---|---|---|
| Slime | Mucus | มี รายการเมือก | จำนวน MU ทั้งกระดาน | ไม่ใช่บัฟค้างบนมอนสเตอร์ | มี |
| Bat | Blood Trap | มี | จำนวน BT ทั้งกระดาน | ไม่ใช่บัฟค้างบนมอนสเตอร์ | มี |
| Goblin | Gold Smash | มีเมื่อพร้อม/ฮีโร่ติด Stun | เหรียญ; ครบ 12 เปลี่ยนเป็น Gold Smash | Stun ของฮีโร่ผู้รับ B/D/C | ไม่ใช้ |
| Mist Moth | Moth Powder | มีเส้นทาง Stun | ไม่มี counter เฉพาะ | Stun ของผู้รับ D/C | ไม่ใช้ |
| Mirror Owl | Feather Lock | มี | จำนวน/เทิร์น | Stun ของผู้รับเมื่อระเบิด D/C | มี |
| Glowshroom | Muddle Spores | มีเส้นทาง Confusion | ไม่มี counter เฉพาะ | Confusion ของผู้รับ D/C | ไม่ใช้ |
| Venom Worm | Venom Spit | มี | จำนวนพิษ | ไม่มีสถานะตัวบอสจากการวางพิษเอง | มี |
| Chameleon | Skull Chain | มี | จำนวนโซ่ | Chain ถ้ามีบนฮีโร่ D/C | มี |
| Giant Frog | Black Hole | มี + Void Power/Rage | จำนวนหลุม | Rage ใน Buffs All; ไม่พบกลางภาพครบ | มี |
| Mirror Queen | Mirror Shuffle | ไม่พบรายการกระจกแยกใน collector หลัก | จำนวนกระจกที่เหลือ | Ultimate Break มีทาง dock/Buffs All แต่ไม่พบใน centered set | มี |
| Berserk 6 ชนิด | สกิลชนิดเดิม | ตามสกิลชนิดเดิม | ตามชนิดเดิม | ป้ายคลั่งใต้ชื่อ ไม่ใช่บัฟรายเทิร์น | ตามชนิดเดิม |

Story มีศัตรูพิเศษ/Valerius และ Tartarus มีคำสาปเพิ่มเติม; ยังไม่ได้ไล่กรณีเฉพาะของศัตรูเหล่านี้ทุกตัว/ทุกชั้น. ระบบมอนสเตอร์ปกติทุกตัวใช้ attack/skill countdown ใต้ชื่อ; ไม่ใช่แถบบัฟ.

## ช่องโหว่ที่ควรแก้ภายหลัง (ยังไม่ได้แก้)

1. ใช้ collector สถานะเดียวกันสำหรับ Buffs All, dock และกลางภาพ; เก็บ owner/target/duration/value และชนิดไอคอนจาก effect key จริง.
2. แยก status ค้างกับ instant event; เพิ่ม Beast Boost/Repeat, Ward และ Mirror ให้แสดงถูกที่. อ่าน state ใหม่โดยไม่ใช้ v8 field แทน.
3. กลางภาพมีเพียงสามช่อง; ไม่ควรซ่อนสถานะสำคัญเมื่อมีหลายบัฟ. กำหนด priority อย่างชัดเจน และไม่ต้องแสดงทุกสถานะกลางภาพถ้ามี dock ที่อ่านได้.
4. นับสถานะบนกระดานตามเจ้าของ; ตอนนี้ counter ของ slime/bat/worm/lizard/frog/owl อ่านจำนวนรวม จึงอาจซ้ำบนมอนสเตอร์หลายตัว.
5. ตรวจ art fallback และข้อความสกิลจาก key เดียว: `statusArt` ใช้ source สำหรับ Mountain Wall, `Mana1885Art` แปลงจาก emoji/บริบทและอาจให้คนละรูป. บาง key ไม่ถูก map เช่น bomb และบาง event ไม่มี emoji ที่ตารางอ่านได้.
6. ทดสอบจริงทั้ง PvE, Sparring Offline, Online จาก state snapshot, TH/EN; ทดสอบเกินจำนวนไอคอน, หลายผู้สร้าง, Cleanse, ตาย/ชุบ, เปลี่ยนเทิร์น. การตรวจครั้งนี้ไม่ใช่การทดสอบทุก Ultimate Lv1–5.
