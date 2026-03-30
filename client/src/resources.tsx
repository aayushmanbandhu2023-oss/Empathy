const books = [
  {
    title: "Man’s Search for Meaning",
    author: "Viktor Frankl",
    img: "https://m.media-amazon.com/images/I/71tbalAHYCL.jpg",
    link: "https://www.amazon.in/dp/0807014273",
  },
  {
    title: "The Subtle Art of Not Giving a F*ck",
    author: "Mark Manson",
    img: "https://m.media-amazon.com/images/I/71QKQ9mwV7L.jpg",
    link: "https://www.amazon.in/dp/0062457713",
  },
  {
    title: "Atomic Habits",
    author: "James Clear",
    img: "https://m.media-amazon.com/images/I/81F90H7hnML.jpg",
    link: "https://www.amazon.in/dp/0735211299",
  },
  {
    title: "Ikigai",
    author: "Héctor García",
    img: "https://m.media-amazon.com/images/I/81l3rZK4lnL.jpg",
    link: "https://www.amazon.in/dp/178633089X",
  },
  {
    title: "The Alchemist",
    author: "Paulo Coelho",
    img: "https://m.media-amazon.com/images/I/71aFt4+OTOL.jpg",
    link: "https://www.amazon.in/dp/8172234988",
  },
];

export default function Resources() {
  return (
    <div className="p-6 text-white max-w-3xl mx-auto space-y-8">

      {/* HERO */}
      <div>
        <h1 className="text-3xl font-bold mb-2">EMPATHY</h1>
        <p className="text-gray-400">
          A safe space to talk, reflect, and heal.
        </p>
      </div>

      {/* WHY EMPATHY */}
      <section>
        <h2 className="text-xl font-semibold mb-2">Why EMPATHY?</h2>
        <p className="text-gray-300">
          In a world that constantly demands performance, speed, and perfection,
          people are silently breaking. Conversations are becoming shallow,
          support systems are shrinking, and mental health is often ignored
          until it’s too late.
        </p>

        <p className="text-gray-300 mt-2">
          EMPATHY exists to solve one simple but powerful problem:
          <br />
          <strong>“Everyone needs someone to talk to — without judgment.”</strong>
        </p>
      </section>

      {/* WHAT IT DOES */}
      <section>
        <h2 className="text-xl font-semibold mb-2">What This Platform Does</h2>
        <ul className="list-disc list-inside text-gray-300 space-y-1">
          <li>Anonymous emotional support chat</li>
          <li>Mood tracking and behavioral insights</li>
          <li>Simple appointment booking for professional help</li>
          <li>Self-reflection tools to understand your mental state</li>
        </ul>
      </section>

      {/* MORAL / PHILOSOPHY */}
      <section>
        <h2 className="text-xl font-semibold mb-2">Our Philosophy</h2>
        <p className="text-gray-300">
          We believe vulnerability is strength, not weakness.
          Asking for help is not failure — it’s awareness.
        </p>

        <p className="text-gray-300 mt-2">
          EMPATHY is built on three core values:
        </p>

        <ul className="list-disc list-inside text-gray-300 mt-2">
          <li>Privacy first</li>
          <li>Human-centered conversations</li>
          <li>Consistency over intensity</li>
        </ul>
      </section>

      {/* ABOUT MAKER */}
      <section>
        <h2 className="text-xl font-semibold mb-2">About the Creator</h2>
        <p className="text-gray-300">
          Built by a student who saw how people around him struggled silently —
          friends, classmates, and even himself.
        </p>

        <p className="text-gray-300 mt-2">
          EMPATHY is not just a project. It’s an attempt to build something that
          listens when no one else does.
        </p>
      </section>

      {/* BOOKS */}
      <section>
        <h2 className="text-xl font-semibold mb-2">Recommended Reads</h2>
  <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
    {books.map((book, i) => (
      <div
        key={i}
        className="min-w-[160px] bg-gray-900 rounded-xl overflow-hidden shadow-lg hover:scale-105 transition-transform duration-300"
      >
        <img
          src={book.img}
          alt={book.title}
          className="w-full h-56 object-cover"
        />

        <div className="p-3">
          <h3 className="text-sm font-semibold line-clamp-2">
            {book.title}
          </h3>
          <p className="text-xs text-gray-400">{book.author}</p>

          <a
            href={book.link}
            target="_blank"
            className="text-blue-400 text-xs mt-2 inline-block"
          >
            View →
          </a>
        </div>
      </div>
    ))}
  </div>
</section>
    </div>
  );
}