// Each cue names a pose, a prop or movement, and the exact subtitle.
window.performances = Object.fromEntries(
  Object.entries({
    certificate: `
approve arrive Nishaaa! Look at you, officially qualified!
side folder Please don't put that certificate on your résumé, though.
neutral inspectCake Not bad, actually. Save me a slice.
flat none By the way, all this could've been a WhatsApp message.
roll none Apparently, that needed a vault.
fold complaint Anyway, the developer gets all the credit, and I'm still waiting for my salary.
side whisper Psst. I hear there's a feedback section.
approve none We're a team now, okay?
neutral lean Oh, Nisha, if you feel like it...
point none Could you remind the developer about my salary?
clap beg Pretty please? With a cherry on top?
shake none I already filed a complaint. On a napkin.
smug steal This slice is a business expense.
approve exitCake Bye-byeee!`,
    ending: `
shock panic WAIT! WAIT! WAIT!
side peek Who approved these credits?!
shock complaint STILL PENDING?!
flat resignation That's it. I'm resigning.
side search Oh. There's another scene?
smug pocket Fine. But I'm counting this as overtime.
approve mail Apparently, this one's for you.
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
side glasses Take your time. I'm billing by the minute.`,
    vote0: `
shock remove Excuse me?!
flat none Nisha... a positive review? On my shift?
shake sigh Fine. The developer gets one gold star. A small one.`,
    vote1: `
laugh jump YESSS! That's my girl!
approve stamp Finally, an accurate investigation.`,
    vote2: `
side calculator Your wasted time, my unpaid salary...
shock calculator Yeahhh... the developer is going bankrupt.
neutral lean Oh, and that reminds me!
point none Nisha, how about a salary reminder for the developer?
roll none My payslip's been in the oven since the bakery!
clap beg It should be done by now!`,
    vote3: `
palm tear FINALLYYYY!
shock none Nisha, where were you when I needed you?
approve stamp Case closed!`,
    form: `
point form Anything else you'd like to say about this masterpiece?
side whisper If you don't know what to write, I've got a suggestion.
shock complaint PAY THE CAT.
smug none Just a suggestion.
approve none Write whatever you want. Or skip it. I won't judge.`,
    decline: `
approve none Fair enough.
smug complaint I'll file my salary complaint myself.`,
    bye: `
neutral close Well, that was fun.
roll none Anyway, that's enough office gossip.
point none It's your birthday. Back to the important stuff.
approve jump Happy Birthday, Nishaaaa!
neutral none Enjoy your day, okay?
smug steal This is my final payment.
side cake If the developer asks, you saw nothing.
approve exitCake Bye-byeee!
neutral offstage AND THAT SLICE DOESN'T COUNT AS MY SALARY!`,
    early: `
roll catch I don't get paid enough for this. Actually, I don't get paid at all.
flat miss I'm putting that one down as a design choice.
shock catch Wait, you're actually good at this? There goes my best joke.
yawn place Can we finish this quickly? Apparently, overtime is unpaid too.
point place The developer offered me exposure. Try buying tuna with that.
shake mirror One day, I'll get paid. Probably.
clap cake Nisha, think the developer would notice a salary reminder in icing?`,
  }).map(([key, lines]) => [
    key,
    lines
      .trim()
      .split("\n")
      .map((line) => line.match(/^(\w+) (\w+) (.+)$/).slice(1)),
  ]),
);
