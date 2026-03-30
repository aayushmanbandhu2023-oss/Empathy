import { useState, useEffect } from "react";
import { getRandomQuestions } from "./mood-questions";

const moodValue: Record<string, number> = {
  sad: 1,
  anxious: 2,
  neutral: 3,
  happy: 4,
};

export default function MoodTracker() {
  const [data, setData] = useState<any[]>([]);
  const [qs] = useState(getRandomQuestions());
  const [answers, setAnswers] = useState<number[]>([]);

  // LOAD GRAPH DATA
  useEffect(() => {
    fetch("http://localhost:5000/api/mood")
      .then((res) => res.text())
      .then((text) => {
        const lines = text.split("\n").slice(1); // skip header

        const parsed = lines
          .filter(Boolean)
          .map((line) => {
            const [id, mood, timestamp] = line.split(",");

            return {
              mood,
              date: new Date(timestamp).toLocaleDateString(),
              value: moodValue[mood] || 3,
            };
          });

        setData(parsed);
      })
      .catch(console.error);
  }, []);

  // ANSWERS
  const handleAnswer = (index: number, value: number) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  // SUBMIT
  const handleSubmit = async () => {
    const score =
      answers.reduce((a, b) => a + b, 0) / answers.length;

    await fetch("http://localhost:5000/api/mood", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ score }),
    });

    alert(`Mood Score: ${score.toFixed(1)}`);
    window.location.reload(); // refresh graph
  };

  return (
    <div className="p-6 text-white space-y-8">

      {/* GRAPH */}
      <div className="bg-gray-800 p-4 rounded">
        <h2 className="mb-4">Mood Trend</h2>

        <div className="flex items-end gap-2 h-40">
          {data.map((d, i) => (
            <div key={i} className="flex flex-col items-center">
              <div
                className="w-6"
                style={{
                  height: `${d.value * 25}px`,
                  backgroundColor:
                    d.mood === "sad"
                      ? "red"
                      : d.mood === "anxious"
                      ? "orange"
                      : d.mood === "happy"
                      ? "green"
                      : "gray",
                }}
              />
              <span className="text-xs">{d.date}</span>
            </div>
          ))}
        </div>
      </div>

      {/* QUESTIONS */}
      <div>
        <h2 className="text-xl mb-4">Mood Check</h2>

        {qs.map((q, i) => (
          <div key={i} className="mb-4">
            <p>{q}</p>

            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  onClick={() => handleAnswer(i, v)}
                  className="px-3 py-1 border"
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        ))}

        <button
          onClick={handleSubmit}
          className="mt-4 bg-blue-500 px-4 py-2"
        >
          Submit
        </button>
      </div>
    </div>
  );
}