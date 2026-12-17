// Pose, stage direction and optional hold (milliseconds) before the next line.
window.trialScript = {
  opening: `
1 awake HUH?!
1 look Oh... Nisha.
2 order Order! Order!
11 broken Fantastic.
4 throw There goes the entire courtroom budget.
3 front Anyway, welcome.
5 dread Today we're investigating a very serious criminal.
3 thunder The developer.
14 file The list of crimes is... surprisingly long.
5 spill Good lord.`,
  cases: [
    ["THE MYSTERIOUS DISAPPEARANCE OF THE CAT'S SALARY", `
5 drawer Exhibit A.
12 wallet My salary.
13 invert Look carefully.
13 nothing Exactly. NOTHING.
14 slip I've been working here for an unreasonable amount of time.
4 money And my financial situation?
3 close Devastating.`, [
      ['Pay the cat immediately',3,`
7 jump WAIT.
2 adjust Did you just approve my salary?
15 pen Someone document this historic moment!`],
      ['Give the cat a biscuit',1,`
4 biscuit A biscuit?
3 close I'm discussing financial compensation.
5 biscuit Not afternoon snacks.
4 take Fine. I'll keep it.`],
      ['Case dismissed',12,`
2 remove Nisha.
1 eyes Look me in the eyes.
1 eyes Do I look financially stable to you?
12 wallet Unbelievable.`]
    ]],
    ['EXCESSIVE WEBSITE DEVELOPMENT', `
5 roll Exhibit B.
3 plan An entire website.
4 plan For two words.
3 close Happy. Birthday.
5 plan Wait.
4 plan There's a courtroom?
2 turn A bakery?
7 chaos WHY IS THERE A WHOLE BAKERY?!
3 close WHO APPROVED THIS?!
4 look Oh. Right.
5 down Nobody.`, [
      ['Certified madness',14,`
16 stamp FINALLY!
3 front An accurate diagnosis.
16 stamp Case closed.`],
      ['Surprisingly impressive',12,`
4 slow Impressive?
11 broken Interesting.
4 slow Very interesting.
15 write Jury member may require further investigation.`],
      ['Confiscate the laptop',5,`
5 drawer Excellent.
3 laptop Preventing future disasters.
5 seize I've been waiting to use this.`]
    ]],
    ['THE FINAL SENTENCE', `
2 adjust Right.
14 turn Sentencing time.
3 rub I've been looking forward to this.`, [
      ['Lifetime supervision',6,`
15 book Excellent.
4 book Daily inspections.
15 write Weekly reports.
15 sign Absolutely no unsupervised coding.`],
      ['No more unnecessary websites',9,`
3 relax Peace at last.
4 relax No more courtrooms.
3 relax No more bakeries.
6 yawn No more unpaid overtime.
5 lean Beautiful.`],
      ["Pay the cat's salary with interest",13,`
3 freeze WITH INTEREST?!
7 heaven NISHAAAA!
8 tears Justice!
8 tears Actual justice!
3 glory This is the greatest day of my professional career.
16 stamp APPROVED!
16 stamp APPROVED!
16 stamp APPROVED!`]
    ]]
  ],
  conclusion: `
2 adjust After reviewing all the evidence...
5 review And exercising absolutely no legal expertise...
14 rule I hereby declare this trial officially concluded.
2 pending PENDING?!
5 flip Of course.
4 sigh Why did I even bother?`,
  delivery: `
4 post Wait.
5 mail What's this?
14 read Birthday cake delivery cancelled?
4 disbelief Oh, for goodness' sake.
3 wide Apparently, the entire budget went into this courtroom.
4 look Worth it?
5 down Probably not.
3 reveal Well, Nisha.
3 button Looks like we're opening a bakery.`
};
