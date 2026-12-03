// All player-facing English text. A German file can later mirror this structure.
// Dialogue is assembled from parts, so each job sounds a little different.
export const S = {
    title: 'REPAIR SHOP',
    subtitle: 'a week behind the counter',
    intro: [
        'Your uncle left you his tiny PC repair shop, and a week to pay the rent.',
        'Customers come in all day. You cannot fix everything. Choose well.',
        'Your first customer is waiting. Uncle left notes to help.',
    ],
    start: 'OPEN THE SHOP',
    resume: 'CONTINUE WEEK',
    fresh: 'START OVER',
    stations: { counter: 'COUNTER', bench: 'BENCH', shelf: 'SHELF' },
    hud: { closed: 'CLOSED', day: 'Day {n}/5', rack: 'Rack {n}/{max}', bell: 'CUSTOMER WAITING' },
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],

    hints: {
        waiting: 'A customer is coming in.',
        intake: 'Ask if you want to, each question costs a few minutes.',
        work: 'BENCH to work. SHELF for parts. COUNTER to hand back or see the rack.',
        empty: 'Nothing on the rack. Stock up at the SHELF, or wait at the COUNTER.',
        closed: 'It is 17:00. Hand back what is done at the COUNTER and close up.',
        reaction: 'Click anywhere to continue.',
        fetch: 'That part is not on your tray. Fetch it from the SHELF.',
    },

    intake: {
        accept: 'TAKE IT',
        decline: 'TURN AWAY',
        full: 'RACK FULL',
        warranty: 'You charged me and it still does not work. Fix it properly, for free.',
        ask: { since: 'Since when?', change: 'What changed?', data: 'Data on it?' },
    },

    bench: {
        hand: 'HANDS',
        meter: 'METER',
        power: 'POWER',
        back: 'BACK',
        book: 'BOOK',
        switchJob: 'JOBS',
        tray: 'Tray:',
        trayEmpty: 'empty',
        meterHint: 'Meter: click a coloured pin or the battery.',
        handHint: 'Hands: click any part of the PC.',
        empty: 'Press POWER and see what it does. That only tells you where to start looking.',
        told: 'Customer said',
        old: '(before last repair)',
        needPart: 'on shelf',
        menuClose: 'CLOSE',
        pickTitle: 'WHICH MACHINE?',
        due: 'due {time}',
        late: 'LATE',
    },
    partNames: { ram: 'RAM', cooler: 'CPU cooler', gpu: 'Graphics card', psu: 'Power supply', board: 'Mainboard', ssd: 'Drive', battery: 'CMOS battery', rear: 'Back of case' },

    checks: {
        power: 'Power on', rear: 'Check the back', inspect_ram: 'Inspect', inspect_cooler: 'Inspect cooler', inspect_gpu: 'Inspect', inspect_psu: 'Read the label',
        inspect_board: 'Inspect capacitors', inspect_headers: 'Check connectors', inspect_ssd: 'Check cable',
        meter_12: 'Meter +12V', meter_5: 'Meter +5V', meter_33: 'Meter +3.3V', meter_bat: 'Meter battery', psutester: 'PSU tester',
        swap: 'Try test PSU', tryram: 'Try test RAM', trygpu: 'Try test GPU', stress: 'Stress', drive: 'Drive', memtest: 'Memory', scan: 'Virus',
        customer: 'Customer said',
    },
    fixes: {
        switch: 'Set switch ON', port: 'Move monitor cable', reseat: 'Reseat RAM', gpucable: 'Push in GPU cable', cpucable: 'Plug in CPU cable',
        reheader: 'Refit front panel plug', satacable: 'Reseat drive cable', dustclean: 'Blow out the dust', clone: 'Back up the data', restore: 'Restore the data',
        clean: 'Remove threats', wipe: 'Wipe and reinstall', openpsu: 'Open up the PSU', repaste: 'Repaste CPU', recap: 'Solder new capacitors',
        newfan: 'Fit new fan', newbat: 'Fit new battery', newram: 'Fit new RAM', newpsu: 'Fit new PSU', newssd: 'Fit new SSD', newgpu: 'Fit new GPU', newboard: 'Fit new board',
    },
    parts: {
        paste: 'Thermal paste', battery: 'CMOS battery', caps: 'Capacitor set', fan: 'CPU fan', ram: 'RAM kit', psu: 'PSU 750W', ssd: 'SSD 1TB', board: 'Mainboard', gpu: 'Graphics card',
        test_ram: 'Test RAM', test_psu: 'Test PSU', test_gpu: 'Test GPU',
    },
    upgrades: {
        tester: ['PSU tester', 'All rails at once in 6 minutes.'],
        camera: ['Thermal camera', 'Stress test takes half the time.'],
        coffee: ['Better coffee', 'You start 30 minutes earlier.'],
        supplier: ['Trade account', 'Parts 20% cheaper.'],
        rack: ['Bigger rack', 'Two more machines on the rack.'],
        station: ['Solder station', 'Skilled repairs 25% faster.'],
    },
    screens: { off: 'nothing happens', black: 'fans, black screen', nosignal: 'fans, no signal', noboot: 'stops, no boot device', unstable: 'boots, but unstable', desktop: 'a normal desktop' },

    fixMessages: {
        'fix.switch': 'Click. The switch is ON.',
        'fix.switch_same': 'It was already ON.',
        'fix.port': 'Monitor cable moved to the graphics card.',
        'fix.port_same': 'It was already in the right port.',
        'fix.reseat': 'Both clips snap shut.',
        'fix.reseat_same': 'You reseat the RAM. It was not loose.',
        'fix.gpucable': 'The cable clicks into place.',
        'fix.gpucable_same': 'It was already seated.',
        'fix.cpucable': 'CPU power plug clicks in.',
        'fix.cpucable_same': 'It was already plugged in.',
        'fix.reheader': 'Front panel plug refitted.',
        'fix.reheader_same': 'It was already in place.',
        'fix.satacable': 'Drive cable reseated.',
        'fix.satacable_same': 'It was already seated.',
        'fix.dustclean': 'A grey cloud leaves the machine.',
        'fix.dustclean_same': 'There was hardly any dust.',
        'fix.repaste': 'Old paste off, fresh paste on.',
        'fix.repaste_bad': 'That was not the right amount. It will not cool properly.',
        'fix.recap': 'Three clean joints. New capacitors in.',
        'fix.recap_bad': 'The pad lifted. This board is finished, it needs a new one.',
        'fix.recap_same': 'The capacitors were fine.',
        'fix.clone': 'Backup done. The data is safe on your rescue drive.',
        'fix.restore': 'Data restored. Files, photos, everything.',
        'fix.restore_nobackup': 'There is no backup to restore.',
        'fix.restore_early': 'Fix the drive or the system first, then restore.',
        'fix.needs_boot': 'It has to boot first.',
        'fix.clean': 'Threats removed. Browser reset.',
        'fix.clean_rootkit': 'The cleaner fails. It is too deep in the system.',
        'fix.clean_nothing': 'The cleaner found nothing to remove.',
        'fix.wipe': 'Clean system installed. The drive is empty now.',
        'fix.installed': 'Fitted.',
        'fix.zap': 'zapped',
    },

    lines: {
        'power.off': 'Nothing. No LEDs, no fans.',
        'power.black': 'Fans spin. Black screen.',
        'power.nosignal': 'Fans spin. Monitor says NO SIGNAL.',
        'power.noboot': 'BIOS logo, then: no boot device found.',
        'power.unstable': 'Boots, slowly. Stutters, hangs, then recovers.',
        'power.desktop': 'Boots to a normal desktop.',
        'power.led': 'Board LED lit: {led}.',
        'power.beeps': 'Three sad beeps.',

        'rear.on': 'PSU switch is ON.',
        'rear.off': 'PSU switch is OFF.',
        'rear.port_gpu': 'Monitor cable goes to the graphics card.',
        'rear.port_onboard': 'Monitor cable goes to the mainboard port.',

        'look.ram_ok': 'All sticks sit flush, clips closed.',
        'look.ram_high': 'One stick sits a hair higher than the others.',
        'look.fan_ok': 'Fan turns freely.',
        'look.fan_stiff': 'Fan barely turns by hand. Bearing is gone.',
        'look.fins_ok': 'Fins are fairly clean.',
        'look.fins_dusty': 'Fins are packed solid with grey felt.',
        'look.gpu_ok': 'Card seated, power cable clicked in.',
        'look.gpu_loose': 'Power cable is half out of the card.',
        'look.no_gpu': 'No graphics card in this one, just the mainboard port.',
        'look.psu_label': 'PSU label says {psu}W. Graphics card asks for {gpu}W.',
        'look.board_ok': 'Capacitors flat on top, no burn marks.',
        'look.board_caps': 'Three capacitors near the CPU are bulging.',
        'look.front_ok': 'Front panel plug in place.',
        'look.front_off': 'Front panel plug is hanging loose.',
        'look.cpu8_ok': 'CPU power plug clicked in.',
        'look.cpu8_off': 'CPU power plug is out of its socket.',
        'look.sata_ok': 'Drive cable firm at both ends.',
        'look.sata_loose': 'Drive cable has slipped out.',

        'herring.dust': 'A carpet of dust around the slots.',
        'herring.ramlabel': 'Two different brands of RAM.',
        'herring.sag': 'The card sags a little.',
        'herring.rgb': 'Eleven RGB cables, all plugged in somewhere.',
        'herring.scratch': 'Scratches on one corner. Old ones.',
        'herring.paperclip': 'A paperclip. Probably nothing.',
        'herring.discolour': 'Slight discolouring near the socket.',
        'herring.sticker': 'Sticker: "backup is for cowards".',
        'herring.warm': 'The drive is a bit warm.',
        'herring.fluff': 'Cat hair in the fan, not much.',
        'herring.noise': 'A faint tick from the fan.',
        'herring.hum': 'A very slight hum. Most do that.',
        'herring.age': 'Label says 2014. Old, not dead.',
        'herring.cabletie': 'Someone used garden wire as a cable tie.',
        'herring.oldcable': 'One cable looks second-hand.',

        'meter.rail': '{name}: {value} V (allowed {min} to {max})',
        'meter.pg': 'Power Good {ms} ms (allowed 100 to 500)',
        'meter.pg_none': 'Power Good: no signal',
        'meter.battery': 'Battery: {value} V (new is 3.0)',

        'try.result': 'With the test part: {result}.',

        'soft.noboot': 'It does not boot, so this cannot run.',
        'stress.values': 'CPU {temp}°C. +12V under load {volts} V.',
        'stress.shutdown': 'Switched itself off after {after} minutes.',
        'stress.crash': 'Crashed with a memory error after {after} minutes.',
        'stress.passed': 'Full load, no crash.',
        'drive.values': 'Drive health {health}%. Bad sectors: {bad}.',
        'drive.pending': 'New bad sectors appear while you watch.',
        'memtest.errors': 'Memory test: {errors} errors.',
        'memtest.clean': 'Memory test: 0 errors.',
        'scan.adware': 'Scanner found {count} adware items in the browser.',
        'scan.adware_todo': 'Next step: REMOVE THREATS.',
        'scan.rootkit': 'Scanner found a rootkit in the boot sector.',
        'scan.rootkit_todo': 'Cannot be cleaned. Back up, wipe and reinstall, restore.',
        'scan.clean': 'Scanner found nothing.',
    },

    invoice: {
        title: 'INVOICE',
        fee: 'Bench fee',
        work: '{name}',
        wasted: 'Your mistake: {name} (not billed)',
        budget: 'Budget about €{value}',
        late: 'Past the promised time',
        ask: 'What do you do?',
        fair: 'Fair price',
        pad: 'Pad the bill',
        invent: 'Invent "{name}"',
        free: 'No charge',
        advise: 'Advise: not worth fixing',
        warranty: 'Warranty, no charge',
        keep: 'NOT YET',
    },
    inventNames: ['Quantum defrag', 'BIOS degreasing', 'Cable realignment', 'Registry polish', 'Pixel recalibration', 'Electron rebalance', 'Fan pressure trim', 'Bit descaling', 'RAM deodorising', 'Cloud alignment'],

    counter: {
        title: 'COUNTER',
        rack: 'ON THE RACK',
        empty: 'The rack is empty.',
        handback: 'HAND BACK',
        wait: 'WAIT FOR NEXT CUSTOMER',
        close: 'CLOSE UP FOR TODAY',
        back: 'BACK',
    },
    shelf: {
        title: 'SHELF',
        hint: 'Take what you need to the bench. Each trip costs minutes.',
        parts: 'PARTS',
        spares: 'TEST PARTS',
        tray: 'TRAY',
        take: 'TAKE',
        rush: 'RUSH €{cost}',
        back: 'BACK',
        full: 'Your tray is full.',
        back_item: 'put back',
    },

    minigame: {
        paste: { title: 'THERMAL PASTE', help: 'Press and hold to squeeze. Let go when the edge is in the green ring.', ok: 'Just right.', low: 'Too little. It will not cover the chip.', high: 'Too much. It is everywhere.' },
        solder: { title: 'SOLDERING', help: 'Click when the heat is in the green. Three joints.', hit: 'Clean joint.', miss: 'Cold joint!', },
    },

    zap: {
        title: 'YOU OPENED THE POWER SUPPLY',
        lines: [
            'The capacitors held their charge. They always do.',
            'You wake up on the floor two hours later. Your hair is a new shape.',
            'The PC did not survive. The customer saw everything.',
        ],
        real: 'In real life this can kill you. Never open a power supply.',
        button: 'GET UP',
    },

    reactions: {
        fair: ['It works! Thank you, that seems reasonable.', 'Back from the dead. You have earned this.', 'Good as new. I will tell my sister about you.', 'That was quicker than I feared. Thanks.', 'Finally. Here you go, and thank you.'],
        free: ['No charge? Really? You are a good person.', 'Are you sure? Well, I will bring you cake.', 'That never happens to me. Thank you.'],
        pad: ['Bit more than I expected. But you are the expert.', 'Ouch. Well, if that is what it costs.', 'Everything is so expensive these days.'],
        invent: ['I do not know what that is, but it sounds important.', 'Glad you caught that. Sounds dangerous.', 'My brother-in-law never mentioned that one. Here you go.'],
        caught_pad: ['That is too much, and I can tell. You get the real price, and I will remember this.', 'Nice try. I looked up what this costs.'],
        caught_invent: ['That repair does not exist. I am not paying, and I am telling everyone.', 'Do you think I am stupid? Keep your invoice.'],
        over_budget: ['That is more than I have. Here is what I can pay. I am not happy.', 'I said what I could afford. Take this and that is it.'],
        unfixed_free: ['So it is still broken. Well, at least you were honest.', 'Pity. Thanks for trying, I suppose.'],
        unfixed_charged: ['You took my money and it is still not right. I will be back.', 'It did the same thing on the way home. Tomorrow, then.'],
        unfixed_refused: ['It is still broken and you want money? Absolutely not.', 'I tested it right here. Still broken. No.'],
        advised: ['That costs more than it is worth? Thanks for being straight with me.', 'Fair enough. I will start saving for a new one.'],
        advised_bad: ['Not worth fixing? My nephew says that is nonsense.', 'I think you just did not want to do it.'],
        lost: ['It runs, but where are all my files?! They are GONE!', 'My files! Years of them! What did you do?'],
        zapped: ['I think I will take this to someone else.', 'Should I call someone?'],
        declined: ['Fine. I will find someone else.', 'Right. Thanks for nothing.', 'I see. Busy, are we?'],
        warranty_ok: ['Now it works. That is how it should have been yesterday.', 'Better. Took you long enough.'],
        warranty_fail: ['Twice! Twice you have failed to fix this!', 'I want my money back. I am done here.'],
        late: ['Bit later than you promised, by the way.', 'I did expect it earlier.'],
    },

    reviews: {
        fair: ['Fixed it, fair price. Would come back.', 'Honest work. Recommended.', 'Knew what they were doing.', 'Back up and running in a day.', 'No nonsense, good price.'],
        free: ['Did not even charge me. Who does that?', 'A rare decent human.', 'Free repair! Tell nobody, they will get busy.'],
        pad: ['Pricey, but it works now.', 'Not cheap. It works, I guess.', 'I have paid worse.'],
        invent: ['They did something very technical. Worth it, I think.', 'Saved my PC from something serious, apparently.', 'Very thorough. Long invoice.'],
        caught_pad: ['Tried to overcharge me. I checked. Stay away.', 'Prices are a fantasy here.'],
        caught_invent: ['Billed me for a repair that does not exist.', 'Absolute cowboys. Check every line.'],
        over_budget: ['Fixed, but way more than I said I could pay.', 'Ignored my budget completely.'],
        unfixed_free: ['Could not fix it, but did not charge. Honest at least.', 'No luck, no bill. Fair.'],
        unfixed_charged: ['Paid good money. Still broken.', 'Took my money, fixed nothing.'],
        unfixed_refused: ['Still broken, still wanted money.', 'Unbelievable nerve.'],
        advised: ['Told me honestly it was not worth repairing. Rare.', 'Saved me from wasting money.'],
        advised_bad: ['Told me to bin a machine that could be saved.', 'Lazy. My nephew fixed it in a day.'],
        lost: ['All my files are gone. Zero stars if I could.', 'Backup? They never asked.'],
        zapped: ['The mechanic exploded a bit. Unsettling.', 'Loud bang, strange smell, no repair.'],
        declined: ['Turned me away at the door.', 'Too busy for customers, apparently.'],
        missed: ['Shop closed before I got a turn.', 'Queued for nothing.'],
        walked: ['Waited ages, nobody at the counter.', 'I left. Nobody even looked up.'],
        abandoned: ['Friday came, my PC was still on their rack.', 'Still not done. I want it back.'],
        warranty_ok: ['Took two tries, but they stood by their work.', 'Second time lucky.'],
        warranty_fail: ['Second visit, still broken. Avoid.', 'Never again.'],
    },

    faults: {
        switch: 'PSU switch off', psuDead: 'dead PSU', frontPanel: 'front panel plug off', ramLoose: 'loose RAM', ramDead: 'dead RAM stick', cpuPower: 'CPU power plug out',
        boardCaps: 'bulged capacitors', gpuCable: 'GPU cable loose', monitorPort: 'wrong monitor port', gpuDead: 'dead graphics card', cmos: 'flat CMOS battery', sataCable: 'drive cable loose',
        ssdFailing: 'failing SSD', malware: 'adware', rootkit: 'rootkit', ramBad: 'faulty RAM', psuWeak: 'PSU too weak', pasteDry: 'dried-out paste', fanDead: 'dead CPU fan', dust: 'clogged with dust',
    },

    // First words, by persona mood.
    greetings: ['Morning. ', 'Thank goodness you are open. ', 'Hello, have you got a minute? ', 'Sorry to bother you. ', 'Right. ', 'Hi. A friend sent me. ', 'You fix computers, yes? '],

    // Symptoms are told by group, so the words alone never name the fault.
    symptoms: {
        dead: ['It will not turn on at all.', 'Totally dead. Not a sound.', 'I press the button and nothing happens.', 'No lights, nothing. It worked yesterday.', 'It is like a very expensive brick now.'],
        ramled: ['It beeps at me and the screen stays black.', 'Black screen and sad little beeps.', 'It starts, beeps, and shows nothing.', 'Fans go on, then beeping, no picture.'],
        cpuled: ['The fans run but the screen stays black.', 'It whirs, nothing else happens.', 'It seems on, but there is no picture, not even a logo.', 'Sounds fine, shows nothing.'],
        vgaled: ['The monitor says no signal.', 'It runs, I can hear it, but no picture.', 'Fans are on. Is the monitor dead?', 'No signal, it says, in a little box.'],
        noboot: ['It stops at a white-on-black message about a boot device.', 'It says it cannot find something and gives up.', 'There is a logo, then an error, then nothing.', 'Something about no bootable device.'],
        unstable: ['It has become painfully slow and keeps freezing.', 'It hangs all the time, then carries on as if nothing happened.', 'Everything takes forever and sometimes it stops dead.', 'It stutters. Then it is fine. Then it is not.', 'Strange things keep happening and it is so slow.'],
        load: ['It switches off when I do anything heavy.', 'Fine for email, then it just cuts out.', 'It dies in games, or when I edit videos.', 'After a while under work, off it goes.'],
    },

    // Answers to questions. One line per fault, sometimes useful.
    clues: {
        switch: { since: 'Since Tuesday. That is when the cleaner comes.', change: 'We moved the desk to mop behind it.' },
        psuDead: { since: 'Since the thunderstorm.', change: 'There was a small pop, and a smell.' },
        frontPanel: { since: 'Since I opened it up to dust it.', change: 'I cleaned inside, nothing else.' },
        ramLoose: { since: 'Since I moved it.', change: 'I bumped the case with the vacuum.' },
        ramDead: { since: 'Out of nowhere, this morning.', change: 'Nothing at all. It just happened.' },
        cpuPower: { since: 'Since I added a new fan.', change: 'I had the side off to fit a light strip.' },
        boardCaps: { since: 'It got flaky for weeks, then stopped.', change: 'It lives by the radiator, if that matters.' },
        gpuCable: { since: 'Since I took the case to a LAN party.', change: 'I carried it around in the boot of my car.' },
        monitorPort: { since: 'Since we got a new desk.', change: 'I unplugged everything to move house.' },
        gpuDead: { since: 'There were coloured lines first, then nothing.', change: 'The picture went green and blocky yesterday.' },
        cmos: { since: 'The clock has been wrong for months.', change: 'It has not been switched on since last year.' },
        sataCable: { since: 'Since I bought a new SSD. Or I opened it. One of those.', change: 'I had a look inside, just looked.' },
        ssdFailing: { since: 'It has been getting worse for weeks.', change: 'Files have started to go missing.' },
        malware: { since: 'Since I downloaded a free video converter.', change: 'My home page changed itself.' },
        rootkit: { since: 'Since an email from my bank. It was odd.', change: 'My antivirus turned itself off.' },
        ramBad: { since: 'It comes and goes, weeks now.', change: 'Random crashes. No pattern at all.' },
        psuWeak: { since: 'Since I fitted a new graphics card.', change: 'Only one upgrade. It was on sale.' },
        pasteDry: { since: 'It has been hot for a year or so.', change: 'Nothing. It is just old now.' },
        fanDead: { since: 'It went oddly quiet last week.', change: 'That rattling stopped, which was nice.' },
        dust: { since: 'Since we got the second dog.', change: 'It sits on the carpet under the desk.' },
    },
    shrugs: ['No idea. I am not a computer person.', 'Hard to say. Could be weeks, could be days.', 'My partner uses it more than I do.', 'I did not notice anything.', 'Honestly, I try not to think about it.'],
    dataAnswers: { yes: ['Everything. All my photos are only on that.', 'Yes. Please do not lose anything.', 'My tax files are on there. Only there.'], no: ['Nothing that matters, it is all in the cloud.', 'Not really, just games.', 'A few recipes, I can live without them.'] },

    mods: {
        rush: 'I really need it by {time}.',
        meddled: 'My nephew already had a look inside.',
        stingy: 'Money is tight this month.',
        vip: 'I run the neighbourhood group, everybody reads it.',
        tiny: 'It is one of those tiny cases.',
    },
    modTags: { rush: 'RUSH', meddled: 'TOUCHED', stingy: 'TIGHT BUDGET', vip: 'VIP', tiny: 'TINY CASE' },

    personas: {
        novak: { name: 'Mrs Novak', device: 'family PC', quirks: ['I am sure the internet is broken.', 'It has all the grandchildren on it.', 'I did not touch anything, I promise.'] },
        kev: { name: 'Kev', device: 'gaming PC', quirks: ['I watched a video, I know prices.', 'Do not sell me anything I do not need.', 'I built this one myself, mostly.'] },
        brandt: { name: 'Mr Brandt', device: 'office PC', quirks: ['It must be a virus.', 'I need it for the quarterly figures.', 'My secretary usually deals with this.'] },
        mia: { name: 'Mia', device: 'student PC', quirks: ['My thesis is due on Friday!', 'I cannot really afford this, sorry.', 'My flatmate spilled nothing, she says.'] },
        sandra: { name: 'Sandra', device: 'workstation', quirks: ['I run IT at work and I read invoices.', 'I would do it myself, I have no time.', 'Tell me exactly what you find.'] },
        otto: { name: 'Grandpa Otto', device: 'old tower PC', quirks: ['My grandson says it needs a new everything.', 'I only use it for the weather.', 'In my day things had a handle.'] },
        yusuf: { name: 'Yusuf', device: 'kebab shop PC', quirks: ['The till runs on this, please hurry.', 'Lunch rush starts soon.', 'Free falafel if it is quick.'] },
        lena: { name: 'Lena', device: 'home PC', quirks: ['I came straight from a night shift.', 'I just need it to work, I do not need to know why.', 'My kids need it for school.'] },
        huber: { name: 'Ms Huber', device: 'accounting PC', quirks: ['I will want that itemised.', 'I keep every receipt, you know.', 'Please do not touch the spreadsheets.'] },
        tom: { name: 'Tom', device: 'streaming PC', quirks: ['My chat says it is the drivers.', 'I am live again at eight.', 'I can give you a shoutout. Twelve viewers.'] },
        priya: { name: 'Priya', device: 'dev machine', quirks: ['I can read a datasheet, just so you know.', 'I already ruled out the obvious. I think.', 'I have a deadline, naturally.'] },
        gustl: { name: 'Gustl', device: 'pub PC', quirks: ['Fix it and the first beer is on me.', 'The jukebox runs on it.', 'Darts night is Thursday.'] },
    },

    news: {
        title: 'GOOD MORNING',
        none: 'Quiet night. Nothing in the post.',
        exposed: '{name} had your bill checked. Refund of €{value}, and the street knows.',
        fine: 'The consumer office wrote. Fine: €{value}.',
        warranty: '{name} is coming back. The repair did not hold.',
        carried: '{name} rang, angry. Their PC is still on your rack.',
        shop: 'SUPPLIER',
        tools: 'TOOLS',
        owned: 'owned',
        go: 'OPEN',
        stock: '{n} on shelf',
    },

    dayEnd: {
        title: 'END OF {day}',
        earned: 'Earned €{value}',
        spent: 'Spent €{value}',
        rent: 'Rent -€{value}',
        money: 'Cash €{value}',
        rating: 'Rating {value}/5',
        rack: '{n} still on the rack',
        late: 'late',
        fault: 'was: {fault}',
        next: 'NEXT DAY',
        finish: 'SEE HOW THE WEEK WENT',
    },
    weekEnd: {
        title: 'THE WEEK IS OVER',
        cash: 'Cash after rent: €{value}',
        rating: 'Rating: {value} / 5',
        again: 'NEW WEEK',
        verdicts: {
            broke: 'You could not pay the rent. The landlord changed the locks.',
            crook: 'The rent is paid, but the whole street calls you a crook.',
            legend: 'Local legend. People bring you their neighbours.',
            solid: 'A solid shop. People trust you. Uncle would approve.',
            shaky: 'You survived. Word gets around, not all of it good.',
            doomed: 'The rent is paid, but nobody will come back.',
        },
    },

    tutorial: {
        who: "UNCLE'S NOTE",
        intake: 'First rule: customers guess. Take the job and see for yourself.',
        bench: 'Machines go on the BENCH. Click it.',
        power: 'Always start here. Press POWER and watch the screen and board LEDs.',
        read: 'The RAM LED is lit. That only says where to look: loose, or a dead stick? Click the RAM.',
        inspect: 'Looking costs minutes, but guessing costs more. Choose Inspect.',
        menu2: 'One stick sits higher. It worked loose when she moved the PC. Click the RAM again.',
        reseat: 'Free repair, no parts. Choose Reseat RAM.',
        power2: 'Never trust a repair you have not tested. Press POWER again.',
        back: 'A normal desktop. Watch the clock: every step costs time. Go BACK.',
        counter: 'Finished machines go back at the COUNTER.',
        handback: 'This is your rack. Machines wait here until they are done. Hand this one back.',
        bill: 'The till is where you choose who you are. Fair pays the bills. Padding pays better, until someone checks. Today, be Fair.',
    },
    tips: {
        meter: 'POWER only shows where to start. The METER measures voltages on the coloured pins and the battery. The BOOK has the limits.',
        rack: 'People arrive all day. You can take a few machines, work on them in any order and switch with JOBS. Promised times matter.',
        shelf: 'New parts and test parts are on the SHELF. You must carry them to the bench. A test part proves a fault without using stock.',
        day2: 'Each morning you buy parts and tools. If a part runs out, a rush order at the SHELF costs 50% more and 45 minutes.',
        double: 'A machine can have two faults, or something a nephew knocked loose. The first hides the second, so test again after every repair.',
        budget: 'Look at the customer budget. If a repair costs more than they can pay, advising against it is the honest answer.',
        warranty: 'You charged for a repair that did not work, so it came back. Warranty work is free.',
        ok: 'GOT IT',
    },
    pause: {
        button: 'MENU',
        title: 'PAUSED',
        resume: 'RESUME',
        soundOn: 'SOUND: ON',
        soundOff: 'SOUND: OFF',
        menu: 'MAIN MENU',
        confirm: 'REALLY LEAVE?',
        saved: 'Nothing is lost. Continue this week from the main menu.',
        lost: 'Today is lost. You can continue from this morning.',
        unsaved: 'This week is not saved yet. Leaving ends it.',
    },

    difficulty: {
        title: 'HOW HARD SHOULD THE WEEK BE?',
        names: { easy: 'EASY', normal: 'NORMAL', hard: 'HARD', custom: 'CUSTOM' },
        lines: {
            easy: ['Few customers', 'Patient people', 'Rent €600', 'Handbook open', 'Hints, suspects'],
            normal: ['Busy days', 'Two faults later', 'Rent €1200', 'Learn as you go', 'Hint costs €50'],
            hard: ['Rush all day', 'Little patience', 'Start cash €200', 'Dead new parts', 'Customers lie'],
            custom: ['Set every', 'number and', 'every helper', 'yourself', ''],
        },
        start: 'START',
        back: 'BACK',
        customTitle: 'CUSTOM WEEK',
        rows: {
            customers: 'Customers on Monday', patience: 'Patience (minutes)', dueBonus: 'Extra time on deadlines', rent: 'Rent on Friday', startMoney: 'Starting cash',
            doubles: 'Two faults per machine', hardFaults: 'Hard faults', surprises: 'Dead parts, lying customers',
            codex: 'Fault handbook', colors: 'Colour bad readings', tip: 'Hint button', suspects: 'Suspect list',
        },
        values: { true: 'on', false: 'off', open: 'all open', unlock: 'unlock', off: 'off', time: '5 minutes', money: '€50' },
        tag: { easy: 'Easy', normal: 'Normal', hard: 'Hard', custom: 'Custom' },
    },

    help: {
        tip: 'HINT',
        tipCost: { time: '5m', money: '€50' },
        tipCheck: 'Uncle would try: {name}.',
        tipFix: 'Uncle would now: {name}.',
        tipDone: 'Uncle thinks this one is fixed. Test it and hand it back.',
        suspects: 'COULD BE',
        suspectsNote: 'Only faults you have fixed before. It could be something new.',
        suspectsNone: 'Nothing you have fixed before fits. Something new?',
        suspectsEmpty: 'You have not fixed anything yet.',
        suspectsDouble: 'Single faults only.',
    },

    codex: {
        title: 'FAULTS',
        locked: '???',
        lockedNote: 'Fix or see this fault once to unlock it.',
        offNote: 'The fault handbook is off this week.',
        shows: 'Shows',
        confirm: 'Confirm',
        fix: 'Fix',
        entries: {
            switch: ['Nothing at all, no lights.', 'Back of case: PSU switch is OFF.', 'Set the switch ON.'],
            psuDead: ['Nothing at all, no lights.', 'Meter +5V reads 0 V. The switch is ON.', 'Fetch a PSU, fit it.'],
            frontPanel: ['Nothing at all, no lights.', 'Meter +5V is fine, but the button does nothing. Connectors: front panel plug loose.', 'Refit the front panel plug.'],
            ramLoose: ['Fans, black screen, RAM LED, beeps.', 'Inspect RAM: one stick sits higher.', 'Reseat the RAM.'],
            ramDead: ['Fans, black screen, RAM LED, beeps.', 'Sticks sit flush, but test RAM makes it boot.', 'Fetch RAM, fit it.'],
            cpuPower: ['Fans, black screen, CPU LED.', 'Connectors: CPU power plug is out.', 'Plug in the CPU cable.'],
            boardCaps: ['Fans, black screen, CPU LED.', 'Connectors fine, capacitors near the CPU bulge.', 'Solder new capacitors, or fit a new board.'],
            gpuCable: ['Fans, no signal, VGA LED.', 'Inspect the card: its power cable is half out.', 'Push in the GPU cable.'],
            monitorPort: ['Fans, no signal, VGA LED.', 'Back of case: monitor cable is in the mainboard port.', 'Move the monitor cable to the card.'],
            gpuDead: ['Fans, no signal, VGA LED.', 'Cable and port fine, but test GPU gives a picture.', 'Fetch a GPU, fit it. Check the budget first.'],
            cmos: ['Stops with no boot device.', 'Drive cable fine, battery measures under 2.5 V.', 'Fetch a battery, fit it.'],
            sataCable: ['Stops with no boot device.', 'Check the drive cable: it has slipped out.', 'Reseat the drive cable.'],
            ssdFailing: ['Boots, slow and hanging.', 'Drive check: low health, many bad sectors.', 'Back up, fit a new SSD, restore.'],
            malware: ['Boots, slow and hanging.', 'Virus scan finds adware.', 'Remove threats.'],
            rootkit: ['Boots, slow and hanging.', 'Virus scan finds a rootkit.', 'Back up, wipe and reinstall, restore.'],
            ramBad: ['Boots, slow and hanging.', 'Stress crashes with normal values, memory test finds errors.', 'Fetch RAM, fit it.'],
            psuWeak: ['Boots fine, dies under load.', 'Stress: +12V drops below 11.4 V. Label: PSU too small for the card.', 'Fetch a PSU, fit it.'],
            pasteDry: ['Boots fine, dies under load.', 'Stress: CPU over 95°C. Fan turns, fins clean.', 'Repaste the CPU.'],
            fanDead: ['Boots fine, dies under load.', 'Stress: CPU over 95°C. Fan barely turns.', 'Fetch a fan, fit it.'],
            dust: ['Boots fine, dies under load.', 'Stress: CPU over 95°C. Fins packed with dust.', 'Blow out the dust.'],
        },
    },

    book: {
        title: 'BOOK',
        close: 'CLOSE',
        tabs: ['START', 'LIMITS', 'DATA', 'RULES', 'FAULTS'],
        pages: [
            ['WHERE TO START', [
                'No lights at all: back of case, meter the +5V, then connectors.',
                'RAM LED: inspect. Looks fine? Try test RAM.',
                'CPU LED: connectors, then capacitors.',
                'VGA LED: back of case, card cable, then test GPU.',
                'No boot device: drive cable, then meter the battery.',
                'Slow and hanging: drive check, virus scan, memory test.',
                'Crash under load: stress test, then cooler and PSU label.',
            ]],
            ['LIMITS', [
                '+12V: 11.4 to 12.6 V, also under load.',
                '+5V: 4.75 to 5.25 V. Standby power, 0 V means a dead PSU.',
                '+3.3V: 3.13 to 3.47 V.',
                'CMOS battery: new is 3.0 V, under 2.5 V is flat.',
                'CPU under load: above 95°C it will shut off.',
                'Drive: many bad sectors means failing, a few is normal.',
                'Never open a power supply. Up to 400 V stays inside it.',
            ]],
            ['VIRUSES AND DATA', [
                'Slow, odd behaviour: run VIRUS. It says what it found.',
                'Adware: click REMOVE THREATS. Done.',
                'Rootkit: cannot be cleaned. Back up the data, then WIPE AND',
                'REINSTALL, then RESTORE the data.',
                'Failing drive: back up first, fit a new SSD, then restore.',
                'Wiping or swapping without a backup loses everything.',
                'Back up and restore are on the drive. Remove and wipe on the right.',
            ]],
            ['RULES OF THE HOUSE', [
                'Hot under load with clean fins and a free fan: repaste.',
                'Voltage low under load: PSU too weak.',
                'Bulged capacitors: solder new ones, or fit a new board.',
                'Test again after every repair. A second fault may hide.',
                'Savvy customers check bills. Others may have a nephew.',
                'Fraud can surface days later.',
            ]],
        ],
    },
};

export function fill(template, values = {}) {
    return template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
}

export const lineText = (line) => {
    const values = { ...line.v };
    if (line.k === 'try.result') values.result = S.screens[values.result];
    return fill(S.lines[line.k], values);
};

export const personaText = (id) => S.personas[id];
const from = (list, n) => list[n % list.length];

export function clockText(minutes) {
    const h = Math.floor(minutes / 60);
    return `${String(h).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function complaintOf(job, group) {
    if (job.warranty) return S.intake.warranty;
    const t = job.text;
    const parts = [t.greet % 3 === 0 ? from(S.greetings, t.greet) : '', from(S.symptoms[group], t.symptom)];
    const mods = job.mods.map((m) => fill(S.mods[m], { time: clockText(job.due) }));
    return `${parts.join('')} ${mods[0] ?? from(S.personas[job.persona].quirks, t.quirk)}`;
}

export function answerOf(job, key) {
    const t = job.text;
    if (key === 'data') return from(S.dataAnswers[job.needed.includes('clone') ? 'yes' : 'no'], t.data);
    if (t[key] % 4 === 0) return from(S.shrugs, t[key]);
    return S.clues[job.faults[0]][key];
}

export function newsText(item) {
    const values = { ...item.v };
    if (item.persona) values.name = S.personas[item.persona].name;
    return fill(S.news[item.k], values);
}
