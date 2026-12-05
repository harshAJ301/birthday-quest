// Each cue names a pose, a prop or movement, and the exact subtitle.
window.performances = Object.fromEntries(
  Object.entries({
    certificate: `
approve arrive Nishaaa! Look at you, officially qualified!
side folder Please don't put that certificate on your résumé, though.
neutral inspectCake Not bad, actually. Save me a slice.
flat none By the way, all this could've been a WhatsApp message.
roll none But try explaining that to him.
fold complaint Anyway, the developer gets all the credit, and I'm still waiting for my salary.
side whisper If there's a feedback section, you know what to do.
approve none We're a team now, okay?
neutral lean Also, Nisha, one small favour.
point none Please tell him to pay my salary.
clap beg Pleaseeee. Maybe he'll listen to you.
shake none Clearly, my complaints aren't working.
smug steal Don't tell him about this.
approve exitCake Bye-byeee!`,
    ending: `
side peek Nisha?
neutral look Helloooo?
flat none Why are you still here?
point folder You got a cake, a certificate and a completely unnecessary investigation.
side none What else is left?
palm scratch Wait...
shock jump Ohhhhh!
shock panic THE BIRTHDAY WISH!
palm drop NO, NO, NO!
roll none Of course. The developer forgot the main thing.
shock stare An entire website for a birthday... and no birthday wish?
flat none I cannot defend him anymore.
neutral search Let's see...
side bill Nope... electricity bill.
shock resignation Nope... my resignation letter.
smug pocket Actually, I'll keep that.
flat complaint Unpaid salary complaint...
roll complaint Another unpaid salary complaint...
shock search Why do I have so many of these?
neutral lean Oh, speaking of which...
side lean Nisha, did you tell him about my salary?
shake sigh Please don't forget. I have a family to feed.
flat none Okay, fine. It's just me.
laugh none But I eat a lot.
palm scatter Nisha, please pretend this is professional.
shock found AHHH! FOUND IT!
approve mail See? Everything was completely under control.
side rain Don't look at that.
shake dust Remind me never to work with him again.
side mail Should I open it?
smug closer Just a tiny peek?
fold mail No, no. That's private.
approve mail Look at me, being responsible and everything.
point deliver Here you gooo.
neutral mail Special delivery for the birthday girl.
approve none I'll give you some privacy.
shock return Oh, wait!
smug none See you later. We've still got a complaint to file.
pull curtain Okay, I'm leaving now.
walk leave Actually leaving.
approve peekExit Byeeee!`,
    review: `
approve glasses Welcome backkk!
side glasses Remember our little partnership?
smug glasses It's time.
shock slam THE DEVELOPER'S PERFORMANCE REVIEW!
laugh glasses I've been waiting for this.
point open Nisha, you're officially in charge.
side glasses Choose wisely. My future employment depends on this.`,
    vote0: `
shock remove Excuse me?!
flat none Nisha... we had ONE agreement.
shake sigh Fine. Just don't tell him. It'll go straight to his head.`,
    vote1: `
laugh jump YESSS! That's my girl!
approve stamp Finally, an accurate investigation.`,
    vote2: `
side calculator Your wasted time, my unpaid salary...
shock calculator Yeahhh... the developer is going bankrupt.
neutral lean Oh, and that reminds me!
point none Nisha, please tell him to pay my salary!
roll none I've been asking since the bakery!
clap beg Pleaseeee!`,
    vote3: `
palm tear FINALLYYYY!
shock none Nisha, where were you when I needed you?
approve stamp Case closed!`,
    form: `
point form Anything else you'd like to say about this masterpiece?
clap quotes Masterpiece.
side whisper If you don't know what to write, I've got a suggestion.
shock complaint PAY THE CAT.
smug none Just a suggestion.
approve none Write whatever you want. Or skip it. I won't judge.`,
    bye: `
neutral close Well, that was fun.
roll none Anyway, enough about him.
point none It's your birthday, not his.
approve jump Happy Birthday, Nishaaaa!
neutral none Enjoy your day, okay?
smug steal This is my final payment.
side cake If the developer asks, you saw nothing.
approve exitCake Bye-byeee!
neutral offstage AND PLEASE DON'T FORGET MY SALARY!`,
    early: `
side office Nisha, if you see him, please remind him about my salary.
roll catch I don't get paid enough for this. Actually, I don't get paid at all.
flat miss Don't blame me. Complain to the developer.
shock catch Wait, you're actually good at this? Don't tell him.
side office Between us, I don't understand him either.
yawn place Can we finish this quickly? Apparently, overtime is unpaid too.
point place Please tell the developer that exposure is not a salary.
shake mirror One day, I'll get paid. Probably.
flat office I had a peaceful life before accepting this job.
clap cake Nisha, you're my last hope of getting paid.`,
  }).map(([key, lines]) => [
    key,
    lines
      .trim()
      .split("\n")
      .map((line) => line.match(/^(\w+) (\w+) (.+)$/).slice(1)),
  ]),
);
