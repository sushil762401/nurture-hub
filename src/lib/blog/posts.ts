import { library, visible, blocks, coverPath } from "./library";
import type { ReactElement } from "react";
import fightOrFlight from "./articles/fight-or-flight";
import paradigmShift from "./articles/paradigm-shift";
import parentingStyles from "./articles/parenting-styles";
import smallHabitsStrongerFamilies from "./articles/small-habits-stronger-families";
import theEmptyBasket from "./articles/the-empty-basket";
import theInvisibleLimitsWeCreate from "./articles/the-invisible-limits-we-create";
import thePowerOfGratitude from "./articles/the-power-of-gratitude";
import theWholeBrainChild from "./articles/the-whole-brain-child";
import whyChildrenDontListen from "./articles/why-children-dont-listen";
import calmImg from "@/assets/blog/calm.jpg";
import connectImg from "@/assets/blog/connect.jpg";

export type Block = { h: string } | { p: string } | { ul: string[] } | { ol: string[] } | { quote: string };

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string; // ISO
  readMinutes: number;
  image: string;
  imageAlt: string;
  author?: string;
  category?: string;
  subtitle?: string;
  body: Block[] | ReactElement;
};

export const ORIGINALS: Post[] = [
  whyChildrenDontListen,
  theEmptyBasket,
  theWholeBrainChild,
  smallHabitsStrongerFamilies,
  theInvisibleLimitsWeCreate,
  parentingStyles,
  paradigmShift,
  thePowerOfGratitude,
  fightOrFlight,

  {
    slug: "staying-calm-when-your-child-melts-down",
    title: "How to Stay Calm When Your Child Melts Down",
    excerpt:
      "Tantrums test every parent. Here is a gentle, practical way to stay steady when your child's emotions are at their biggest.",
    date: "2026-12-01",
    readMinutes: 6,
    image: calmImg,
    imageAlt: "A mother kneeling at eye level with her upset young child",
    body: [
      { p: "It usually happens at the worst possible moment. You are late, you are tired, and your child collapses onto the floor because the blue cup is in the dishwasher. Within seconds your heart is racing, your voice is rising, and you hear yourself saying the very words you promised you would never say. If this sounds familiar, you are not a bad parent. You are a human being whose nervous system has just been asked to stay calm in the middle of a storm." },
      { p: "The good news is that calm is not a personality trait you either have or do not have. It is a skill, and like any skill it can be practised. In this post we will look at why meltdowns trigger us so strongly, what is really happening inside your child, and a simple set of steps you can use the next time things fall apart." },
      { h: "Why your child's meltdown feels so personal" },
      { p: "When a child screams, cries or hits, the alarm system in our own brain switches on. Many of us grew up in homes where big emotions were punished, ignored or laughed at. So when our child shows the same feelings, an old part of us reacts as if we are in danger. We feel judged, out of control, or embarrassed, and we respond from that place rather than from the parent we want to be." },
      { p: "Recognising this is the first step. The intensity you feel is often less about the cup and more about your own history. That is not something to feel ashamed of. It is simply information, and awareness gives you a choice you did not have before." },
      { h: "What is really happening inside your child" },
      { p: "Young children do not yet have a fully developed thinking brain. The part responsible for patience, planning and self-control keeps growing well into the mid-twenties. During a meltdown, the emotional brain takes over completely. Your child is not choosing to be difficult. They are overwhelmed and, in that moment, unable to calm themselves down." },
      { p: "This is why lectures, threats and reasoning rarely work in the middle of a tantrum. A flooded brain cannot learn. What it needs first is safety. Children borrow calm from the adults around them, and that means your steadiness is the most powerful tool you have." },
      { quote: "Your child does not need a perfect parent in that moment. They need a calm one." },
      { h: "Five steps to stay steady" },
      { p: "These steps are not a script to perform perfectly. Think of them as a gentle path you can return to, again and again." },
      { ul: [
        "Pause and breathe. Before you say anything, take one slow breath in through your nose and a longer breath out. A long exhale tells your body it is safe, and it buys you two or three precious seconds.",
        "Name what you feel, silently. Say to yourself, 'I am feeling frustrated and rushed.' Naming an emotion reduces its power and moves you back into your thinking brain.",
        "Get low and get close. If it is safe, kneel down to your child's eye level. Soften your face and shoulders. Your body language speaks long before your words do.",
        "Use fewer words. Try, 'You really wanted the blue cup. I am here.' Simple, warm sentences reach a flooded brain far better than explanations.",
        "Hold the boundary kindly. Staying calm does not mean giving in. You can say, 'I will not let you hit. I am going to keep us both safe,' while still offering comfort.",
      ] },
      { h: "After the storm: reconnect and repair" },
      { p: "Once your child has settled, the learning can begin. This might be minutes later or after a nap. Sit together and talk briefly about what happened, using simple language. 'You were so upset about the cup. Your body felt really big feelings. Next time, you can stomp your feet or squeeze a pillow.' Keep it short and loving, not a lecture." },
      { p: "And if you lost your temper, repair matters more than perfection. Saying, 'I shouted earlier and that was not okay. I am sorry. I was feeling stressed, and I am learning too,' teaches your child that mistakes can be mended. It also shows them how to take responsibility without shame." },
      { h: "Looking after your own calm" },
      { p: "It is very hard to give from an empty cup. Parents who are exhausted, isolated or constantly rushed will find calm much harder to reach. Small daily habits make a real difference: a few minutes of quiet before the children wake, a short walk, a supportive friend you can message, or simply going to bed a little earlier." },
      { p: "It also helps to notice your personal triggers. Is it noise? Being late? Feeling judged in public? When you know your hot spots, you can plan for them. Leave ten minutes earlier on school mornings. Keep a snack in your bag. Decide in advance what you will say if a meltdown begins at the supermarket." },
      { h: "Progress, not perfection" },
      { p: "There will be days when you stay beautifully calm and days when you do not. Both are part of the journey. Every time you pause, breathe and come back to connection, you are rewiring old patterns, both in yourself and in your child. Over time, your child learns that big feelings are safe, that they will not be abandoned in them, and that the people they love can help them find their way back." },
      { p: "That is the heart of conscious parenting. Not a home without storms, but a home where everyone knows how to come back together after them." },
      { p: "If meltdowns are leaving you drained or you feel stuck in the same reactive patterns, you do not have to figure it out alone. A free clarity call is a gentle first step towards a calmer, more connected home." },
    ],
  },
  {
    slug: "simple-daily-habits-for-deeper-connection",
    title: "7 Simple Daily Habits for a Deeper Connection With Your Child",
    excerpt:
      "Connection is not built in grand gestures. It grows in small, everyday moments. Here are seven easy habits that make a lasting difference.",
    date: "2026-11-20",
    readMinutes: 6,
    image: connectImg,
    imageAlt: "A father and young daughter laughing while reading a picture book",
    body: [
      { p: "Most parents want the same thing: a child who feels close to them, who comes to them with problems, and who grows into a confident, kind adult. Yet modern family life is busy. Between work, school runs, homework, screens and endless to-do lists, days can pass where we spend hours with our children without truly connecting." },
      { p: "The encouraging truth is that connection does not require holidays, expensive outings or hours of free time. It is built in tiny, repeated moments. Research on attachment shows that children feel secure when they experience many small moments of attention and warmth throughout the day. Here are seven simple habits you can begin today." },
      { h: "1. Start the day with a warm greeting" },
      { p: "The first few minutes of the morning set the emotional tone for the whole day. Before you reach for your phone or start giving instructions, greet your child with eye contact, a smile and a hug if they like one. 'Good morning, I am so happy to see you' takes five seconds and tells your child they matter before they have done anything at all." },
      { h: "2. Give ten minutes of special time" },
      { p: "Special time is a short, predictable period where your child chooses the activity and you follow their lead. No phones, no teaching, no correcting. Just play, notice and enjoy. Ten focused minutes can fill a child's emotional tank far more than an hour of distracted company. Many parents find that behaviour improves noticeably within a couple of weeks." },
      { quote: "Children spell love T-I-M-E, and the quality of that time matters more than the quantity." },
      { h: "3. Listen to understand, not to fix" },
      { p: "When your child tells you about a problem, it is tempting to jump in with solutions. Try listening first. Reflect back what you hear: 'It sounds like you felt left out when they played without you.' Feeling understood helps children calm down and often helps them find their own solutions. It also teaches them that you are a safe person to talk to, which becomes priceless in the teenage years." },
      { h: "4. Create small rituals" },
      { p: "Rituals give children a sense of belonging and predictability. They can be very simple: a secret handshake at the school gate, a special song in the car, pancakes every Sunday, or sharing the best and hardest part of the day at dinner. These little traditions become anchors your child will remember for years." },
      { h: "5. Put the phone away at key moments" },
      { p: "We cannot be screen-free all day, and we do not need to be. But choosing a few phone-free moments, such as school pick-up, mealtimes and bedtime, sends a powerful message. Children notice where our attention goes. When they see us choose them over a notification, they feel valued." },
      { h: "6. Use touch and play" },
      { p: "Physical affection and playfulness are fast routes to connection, especially for younger children. A hug, a gentle hand on the shoulder, a tickle fight or a silly dance in the kitchen can melt tension in seconds. Laughter releases stress for both of you and often turns a tricky moment, like getting shoes on, into a game instead of a battle." },
      { p: "For older children who may shy away from hugs, connection can look like sitting side by side, playing a board game, cooking together or sharing a funny video. Follow their cues and respect their comfort." },
      { h: "7. End the day with reflection" },
      { p: "Bedtime is a natural moment of openness. As the day slows down, children often share worries they kept to themselves earlier. Lie beside them for a few minutes, read together, or ask a gentle question such as, 'What made you smile today?' or 'Was there anything that felt hard?' Finish with words of love that do not depend on how the day went: 'No matter what happened today, I love you just the same.'" },
      { h: "When connection feels hard" },
      { p: "Some seasons are tougher than others. A new sibling, a move, school pressure or our own stress can make connection feel distant. If your child is pulling away or behaviour is challenging, it is often a sign they need more connection, not less. It can feel backwards, but leaning in with warmth usually works better than adding more punishments." },
      { p: "Be gentle with yourself too. You do not need to do all seven habits every day. Choose one or two that feel natural, practise them for a few weeks, and notice what changes. Small, consistent steps are far more powerful than big intentions that are hard to keep." },
      { h: "The ripple effect" },
      { p: "When children feel connected, cooperation comes more easily. They are more willing to listen, more open about their feelings and more resilient when life gets hard. Connection is the foundation that makes boundaries feel safe rather than scary, and it is the soil in which confidence, empathy and self-worth grow." },
      { p: "If you would like personal support in building a closer, calmer relationship with your child, book a free clarity call. Together we can explore what connection could look like in your home." },
    ],
  },
];

export const POSTS: Post[] = visible(ORIGINALS, library).map((post) =>
  "sections" in post
    ? { ...post, image: post.cover ? coverPath(post.cover.id) : calmImg, imageAlt: post.cover?.alt ?? "", body: blocks(post) }
    : post,
);

export function sortedPosts(list: Post[] = POSTS): Post[] {
  return [...list].sort((a, b) => b.date.localeCompare(a.date));
}

export function findPost(slug: string, list: Post[] = POSTS): Post | undefined {
  return list.find((p) => p.slug === slug);
}

export function formatPostDate(iso: string): string {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
}
