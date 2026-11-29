/** Ready-made questions for the AI design assistant, grouped by topic. */
export interface QuestionGroup {
  id: string;
  label: string;
  questions: string[];
}

export const QUESTION_GROUPS: QuestionGroup[] = [
  {
    id: "rooms",
    label: "Rooms",
    questions: [
      "Design a cozy Scandinavian bedroom",
      "How should I arrange furniture in a 12×14 ft living room?",
      "Ideas for a functional and stylish home office",
      "How can I make my kitchen feel more open?",
      "What should a modern pooja room corner look like?",
      "Give me a layout for a kids' bedroom that grows with them",
    ],
  },
  {
    id: "colors",
    label: "Colours",
    questions: [
      "What colours suit a small living room?",
      "Suggest a calm colour palette for a bedroom",
      "Which wall colour goes with a grey sofa?",
      "How do I pick an accent wall colour?",
      "What colours make a north-facing room feel warmer?",
      "Suggest a bold but tasteful palette for a dining room",
    ],
  },
  {
    id: "budget",
    label: "Budget",
    questions: [
      "Plan a ₹2,50,000 kitchen refresh",
      "How can I furnish a 1BHK under ₹1,50,000?",
      "Where should I spend vs. save when decorating?",
      "Cheap upgrades that make a rented flat look premium",
      "How much should I budget for a living room makeover?",
      "Give me a ₹50,000 bedroom makeover plan",
    ],
  },
  {
    id: "small",
    label: "Small spaces",
    questions: [
      "How do I make a small bedroom look bigger?",
      "Smart storage ideas for a compact apartment",
      "Best furniture for a tiny balcony",
      "How do I fit a work desk into a small living room?",
      "Space-saving dining ideas for a small flat",
      "How do mirrors help a small room, and where should they go?",
    ],
  },
  {
    id: "lighting",
    label: "Lighting",
    questions: [
      "How do I layer lighting in a living room?",
      "Warm or cool white bulbs — which should I use where?",
      "Lighting ideas for a room with little natural light",
      "What lighting works best above a dining table?",
      "How do I light a home office to reduce eye strain?",
      "Ideas for cosy bedroom lighting",
    ],
  },
  {
    id: "styles",
    label: "Styles",
    questions: [
      "What's the difference between Japandi and Scandinavian?",
      "Bohemian style ideas for a home office",
      "How do I mix modern and Indian traditional decor?",
      "Key elements of an industrial-style living room",
      "How do I get a minimalist look without it feeling cold?",
      "Which style suits a family with young kids and pets?",
    ],
  },
];
