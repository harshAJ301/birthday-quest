// Locally rendered Kokoro character dialogue. Bank, offset and duration in seconds.
window.catScript = {
  wrong: [
    ["palm", "Bro... even the password has trust issues now."],
    ["side", "Should I get you a calculator?"],
  ],
  right: [
    ["shock", "Oh, you got in? There goes my peaceful evening."],
    ["smug", "Security here is genuinely embarrassing."],
  ],
  report: [
    ["side", "I’ve seen the report. Let’s not discuss it."],
    ["laugh", "Page two just says “yikes.”"],
  ],
  appeal: [
    ["fold", "Want a lawyer? I know a parrot."],
    ["smug", "Plead adorable. Works for me."],
  ],
  approve: [
    ["shock", "They approved THIS? Who’s running this place?"],
    ["roll", "Oh, they stamp anything. Watch. I’m a dentist."],
  ],
  mirror: [
    ["side", "Imagine somebody walking in right now."],
    ["fold", "Why am I supervising a fully grown human?"],
  ],
  catch: [
    ["clap", "I came here to judge you. Stop being good at this."],
    ["shock", "Wait, you’re good at this? That’s awkward."],
  ],
  wrongFood: [["laugh", "Oh, good. A salad cake."]],
  miss: [["palm", "The floor says thanks."]],
  place: [
    ["smug", "Okay, Gordon Ramsay. Calm down."],
    ["side", "Save me the ugly slice. I’ll eat the evidence."],
  ],
  many: [["shock", "Is there still cake under there?"]],
  cake: [
    ["approve", "I’d eat that. Privately. Don’t tell anyone."],
    ["roll", "Great. Now I have to be nice."],
  ],
  perfect: [
    ["clap", "Fine, you win. I hate this job."],
    ["shock", "You made zero mistakes. I rehearsed a whole roast!"],
  ],
  slice: [
    ["smug", "That slice is mine. I licked it."],
    ["point", "A little bigger. I’m eating for nine lives."],
  ],
  award: [
    ["laugh", "Print two. My mum thinks I’m the chef."],
    ["flat", "You get a certificate? I get paid in tuna."],
  ],
  verdict: [
    ["side", "Please complain. I need better working conditions."],
    ["smug", "Finally! Your turn to judge the developer."],
    ["laugh", "Be honest. The developer can’t afford a lawyer anyway."],
  ],
  end: [
    ["side", "Wait... you're still here?"],
    ["shock", "Ohhh, the birthday wish!"],
    ["palm", "I knew we forgot something."],
    ["roll", "Give me a second. Very professional operation, this."],
  ],
};
// Seven takes include a repeated sound after a pause. End inside the pause.
window.catLines = {
  "Bro... even the password has trust issues now.": [0, 0.2, 2.35804],
  "Should I get you a calculator?": [0, 2.75804, 1.21871],
  "Oh, you got in? There goes my peaceful evening.": [0, 4.65675, 3.01742],
  "Security here is genuinely embarrassing.": [0, 7.87417, 2.28367],
  "I’ve seen the report. Let’s not discuss it.": [1, 0.2, 2.15146],
  "Page two just says “yikes.”": [1, 2.55146, 1.70071],
  "Want a lawyer? I know a parrot.": [1, 4.93217, 1.53804],
  "Plead adorable. Works for me.": [1, 6.67021, 1.57633],
  "They approved THIS? Who’s running this place?": [1, 8.44654, 1.92675],
  "Oh, they stamp anything. Watch. I’m a dentist.": [1, 10.57329, 2.65675],
  "Imagine somebody walking in right now.": [2, 0.2, 1.89029],
  "Why am I supervising a fully grown human?": [2, 2.29029, 2.23254],
  "I came here to judge you. Stop being good at this.": [2, 4.72283, 2.16958],
  "Wait, you’re good at this? That’s awkward.": [2, 7.09242, 1.98667],
  "Oh, good. A salad cake.": [2, 9.27908, 1.53708],
  "The floor says thanks.": [2, 11.49617, 1.04879],
  "Okay, Gordon Ramsay. Calm down.": [3, 0.2, 1.996],
  "Save me the ugly slice. I’ll eat the evidence.": [3, 2.396, 2.42746],
  "Is there still cake under there?": [3, 5.02346, 1.22533],
  "I’d eat that. Privately. Don’t tell anyone.": [3, 6.44879, 2.46883],
  "Great. Now I have to be nice.": [3, 9.11763, 2.30221],
  "Fine, you win. I hate this job.": [4, 0.2, 2.412],
  "You made zero mistakes. I rehearsed a whole roast!": [4, 2.812, 2.37496],
  "That slice is mine. I licked it.": [4, 5.38696, 1.74212],
  "A little bigger. I’m eating for nine lives.": [4, 7.32908, 2.08521],
  "Print two. My mum thinks I’m the chef.": [4, 9.61429, 2.04862],
  "You get a certificate? I get paid in tuna.": [4, 12.34292, 2.03342],
  "Please complain. I need better working conditions.": [5, 0.2, 2.48717],
  "Finally! Your turn to judge the developer.": [5, 2.88717, 2.24854],
  "Be honest. The developer can’t afford a lawyer anyway.": [
    5, 5.33571, 2.79396,
  ],
  "Wait... you're still here?": [6, 0.2, 1.17717],
  "Ohhh, the birthday wish!": [6, 1.57717, 1.208],
  "I knew we forgot something.": [6, 2.98517, 1.02121],
  "Give me a second. Very professional operation, this.": [6, 4.20638, 2.62504],
};

// Some MP3 decoders retain the encoder delay (1105 samples at 24 kHz).
// Detect padding from each bank's original PCM length, independent of browser.
window.catOffset = (id, buffer) => {
  const seconds = [10.83783, 13.43004, 13.22596, 11.61983, 14.57633, 8.80996, 7.03142];
  return buffer.duration - (seconds[id] ?? window.bankLengths[id]) > 0.04 ? 1105 / 24000 : 0;
};
