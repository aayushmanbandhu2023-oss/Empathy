export const questions = [
  "How stressed do you feel today?",
  "How happy are you feeling?",
  "How motivated are you today?",
  "How anxious are you right now?",
  "How well did you sleep?",
  "Do you feel overwhelmed?",
  "How confident do you feel?",
  "How connected do you feel to others?",
  "How calm do you feel?",
  "How productive do you feel?",
];

export const getRandomQuestions = () => {
  return [...questions]
    .sort(() => 0.5 - Math.random())
    .slice(0, 5);
};