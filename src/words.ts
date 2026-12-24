// What Low Tide says. Plain, short, and never pretending to know how you feel.
export type Place = 'breathe' | 'now' | 'letgo' | 'small' | 'listen' | 'rest' | 'draw' | 'water' | 'people';
export const PLACES: Record<Place, { name: string; about: string }> = {
  breathe: { name: 'Breathe with the sea', about: 'It comes in, it goes out. So do you.' },
  now: { name: 'Come back to now', about: 'Five things you can see. Then four, three, two, one.' },
  letgo: { name: 'Let something go', about: 'Write it down and send it out to sea.' },
  small: { name: 'One small thing', about: 'Something that takes two minutes.' },
  listen: { name: 'Listen', about: 'Rain, waves, slow music. Mix your own.' },
  rest: { name: 'Lie back', about: 'Four minutes, with nothing to do.' },
  draw: { name: 'Draw in the sand', about: 'The tide will tidy up after you.' },
  water: { name: 'Touch the water', about: 'Every ripple is a note.' },
  people: { name: 'Talk to somebody', about: 'Real people, day or night.' },
};
export interface Feeling { id: string; name: string; say: string; places: Place[]; note?: boolean }
export const FEELINGS: Feeling[] = [
  { id: 'wound', name: 'Wound up', say: "Let's slow things down. There's nothing to get right here.", places: ['breathe', 'now', 'letgo'] },
  { id: 'low', name: 'Low', say: "Sorry it's one of those days. You don't have to fix it. Pick one small thing, or just listen for a bit.", places: ['small', 'listen', 'people'], note: true },
  { id: 'awake', name: "Can't sleep", say: 'You don\'t have to try. Lying still in the dark counts as a rest too.', places: ['rest', 'listen', 'breathe'] },
  { id: 'full', name: 'Too much in my head', say: "Let's get some of it out of there.", places: ['letgo', 'draw', 'now'] },
  { id: 'quiet', name: 'I just want some quiet', say: 'Good idea. Stay as long as you like.', places: ['water', 'listen', 'draw'] },
];
export const SENSES: { n: number; ask: string; tip: string }[] = [
  { n: 5, ask: 'Five things you can see', tip: 'Small ones count. A crack in the paint, your own thumb.' },
  { n: 4, ask: 'Four things you can feel', tip: 'Your feet on the floor. The weight of your phone.' },
  { n: 3, ask: 'Three things you can hear', tip: 'One close, one far away, and one you had stopped noticing.' },
  { n: 2, ask: 'Two things you can smell', tip: 'Nothing about? Think of two you like. Toast works.' },
  { n: 1, ask: 'One thing you can taste', tip: 'Or take a sip of something, slowly.' },
];
export const SMALL = ['Drink a glass of water.', 'Open a window and stand by it for a minute.', 'Text somebody "thinking of you". You don\'t have to say how you are.', 'Wash your face with warm water.', 'Put on one song you loved when you were sixteen.', 'Step outside and find the sky.', 'Pick up five things and put them where they live.', 'Stretch your arms up as high as they go. Then drop them.', 'Eat something. It doesn\'t have to be a proper meal.', 'Change your socks. Honestly, try it.', 'Put your phone in another room for ten minutes. After this.', 'Write down one thing that was all right today.', 'Make a hot drink and hold it with both hands.', 'Message the last person who made you laugh.', 'Brush your teeth. It counts.', 'Look at something far away for a whole minute.'];
/** Lines for lying back, and how many seconds each one stays. */
export const REST: [string, number][] = [['Get comfy. Lie down if you can.', 9], ['Close your eyes if you like. You can just listen to the sea.', 11], ['Let your breath do whatever it wants.', 11], ['Notice your feet. Let them get heavy.', 13], ['Your legs next. Let the bed or the floor hold them up.', 14], ['Your back. Your belly. Let them be soft.', 14], ['Your hands. Uncurl your fingers.', 13], ['Drop your shoulders. They were probably up by your ears.', 14], ['Unclench your jaw.', 12], ['Let your forehead go smooth.', 13], ['If your mind wanders off, that\'s fine. That is what minds do.', 15], ['Just come back to the sound of the water.', 16], ['In, and out.', 18], ['Nothing to do. Nowhere to be.', 20], ['You can stay here as long as you like.', 24], ['', 20]];
export interface Line { who: string; what: string; go: string; href: string }
/** Checked on 24 December 2026. Check them again before changing anything here. */
export const HELP: { where: string; urgent: string; lines: Line[] }[] = [
  { where: 'In the UK', urgent: 'If somebody is in danger right now, call 999.', lines: [
    { who: 'Samaritans', what: 'Any time, about anything. Free.', go: 'Call 116 123', href: 'tel:116123' }, { who: 'Shout', what: 'If you would rather text. Free, day and night.', go: 'Text SHOUT to 85258', href: 'sms:85258?&body=SHOUT' },
    { who: 'NHS 111', what: 'For urgent help. Choose the mental health option.', go: 'Call 111', href: 'tel:111' }, { who: 'Childline', what: 'If you are under 19. Free.', go: 'Call 0800 1111', href: 'tel:08001111' }] },
  { where: 'In Thailand', urgent: 'If somebody is in danger right now, call 1669.', lines: [{ who: 'สายด่วนสุขภาพจิต', what: 'Mental Health Hotline. Free, day and night.', go: 'Call 1323', href: 'tel:1323' }] },
  { where: 'Anywhere else', urgent: '', lines: [{ who: 'Find a Helpline', what: 'Free lines for most countries.', go: 'findahelpline.com', href: 'https://findahelpline.com' }] },
];
