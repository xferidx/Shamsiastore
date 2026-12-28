// A film, from top to bottom in the order of the voice. Replace the words, the times and the scenes; keep the way it is written.
// With a voice: words: 'plan/words.json' below, then F.V.say('spoken words') gives { w, at, end } and nothing is timed by hand.
import { film, E, words, pills, card, shapes, prompt, lockup, makePal } from '/engine/index.js';
// makePal('brand', '#19c37d');                       one brand colour → a whole palette, then F.world(0, { pal: 'brand' })

export default film({
  size: [1920, 1080],                                // 1080,1920 for a reel · 1080,1080 square
  duration: 15,                                      // or F => F.V.end + 1.6
  // words: 'plan/words.json',
  build(F) {
    const HOOK = [0, 0], TOOL = [5200, 0], END = [5200, 2600];                                     // places in one world; the camera travels between them

    // 1 · the hook: words wait in the dark, the dot lights each one when it is said (0–3)
    F.world(0, { dots: 1, silk: 0 }, .01); F.cam(0, { at: HOOK, yaw: .03 }); F.cam(2.5, { at: HOOK, yaw: -.03, dist: .95, ease: E.lin }); F.dot(0, [820, 430]);
    F.scene(HOOK, [0, 3], G => {
      const a = words(G, 'هون بتبلش قصتك', 170, { at: [.6, 1, 1.5], mode: 'lit' });
      F.walk(a); F.dot(2.05, a.end(-1, 40), { arc: 150, ease: E.inC }); F.hit(2.05);               // the full stop: cause → everything reacts
    });

    // 2 · into the dot; the tool does what it is told (3–10)
    F.dive(3, { silk: 1, dots: 0 }); F.cam(3, { at: TOOL, dist: .35 }); F.cam(3.7, { at: TOOL, ease: E.out5 }); F.cam(6.4, { at: TOOL, yaw: -.07, ease: E.lin }); F.cam(6.9, { at: TOOL, yaw: .09, dist: 1.14, ease: E.outC }); F.cam(9.6, { at: TOOL, yaw: -.05, dist: 1.08, ease: E.lin });
    F.scene(TOOL, [2.9, 10], G => {
      const c = card(G, { title: 'مشروعك', button: 'ابدأ', y: 150, at: 3, wake: 3.9, solidAt: 8, out: 9.3 }), box = prompt(G, { y: -300, label: 'أنت', at: 4.1, out: 8.9 }); shapes(G, c, { at: 8, out: 9.3 });
      F.dot(3, F.abs(c.mid, 0, 700)); F.dot(3.9, c.mid, { ease: E.inC }); F.slam(3.9, { R: 900 });
      box.ask({ w: ['غيرلي', 'اللون'], at: [4.7, 5.1] }, 5.8); F.wipe(5.8, { pal: 'blue' });        // the colour runs out of the button that was pressed
      box.ask({ w: ['ضيفلي', '3D'], at: [6.6, 7] }, 7.6); F.dot(8, c.mid, { arc: 120, ease: E.inC }); F.slam(8, { sound: 'pop' });
      F.dot(9.62, c.mid, { ease: E.ioC });                                                          // the card falls into the dot, half a second of dark
    });
    F.world(9.2, { silk: 0, dots: 1 }, .3); F.world(9.62, { pal: 'amber' }, .04);                  // the colour goes back while it is dark: a slow fade from blue to amber turns pink

    // 3 · the end: two words in glass, the dot is the point between them (10–15)
    F.travel(9.75, 10.55, { at: END }, F.abs(END, 0, 420)); F.cam(15, { at: END, dist: .96, ease: E.lin }); F.world(11, { silk: 1, dots: 0 }, .04);
    F.scene(END, [9.8, 99], G => { lockup(G, 'اسمك', 'هون', { at: 11, tag: 'وجملة وحدة بس', hop: 13 }); });
    F.fade(14.7, 15);
  }
});
