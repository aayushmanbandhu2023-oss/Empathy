import { Route, Switch } from "wouter";
import Home from "./home";
import ChatInterface from "./chat-interface";
import BookingCalendar from "./booking-calendar";
import { useState, useEffect } from "react";
import MoodTracker from "./mood-tracker";
import { Link } from "wouter";
import Resources from "./resources";

type ChatSession = {
  id: number;
  topic: string;
  active: boolean;
  createdAt: string;
};

type ChatMessage = {
  id: number;
  message: string;
  sessionId: number;
  sender: "user" | "counselor";
  timestamp: string;
};

function App() {
  const [session, setSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
const [selectedTime, setSelectedTime] = useState("");
const [isBookingLoading, setIsBookingLoading] = useState(false);

useEffect(() => {
  fetch("http://localhost:5000/api/chat-sessions")
    .then(res => res.json())
    .then(async (data) => {
      if (data.length > 0) {
        setSession(data[0]);
      } else {
        // Create new session
        const res = await fetch(
          "http://localhost:5000/api/chat-sessions",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              topic: "Anonymous Support",
              active: true,
            }),
          }
        );

        const newSession = await res.json();
        setSession(newSession);
      }
    });
}, []);
  

  useEffect(() => {
    if (!session) return;

    fetch(`http://localhost:5000/api/chat-sessions/${session.id}/messages`)
      .then(res => res.json())
      .then(data => setMessages(data));
  }, [session]);


  
const handleSendMessage = async (text: string) => {
  if (!session) return;

  // 1. Add user message instantly
  const tempUserMessage = {
    id: Date.now(),
    message: text,
    sender: "user" as const,
    timestamp: new Date().toISOString(),
    sessionId: session.id,
  };

  setMessages(prev => [...prev, tempUserMessage]);

  try {
    // 2. SEND MESSAGE
    await fetch(
      `http://localhost:5000/api/chat-sessions/${session.id}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: text }),
      }
    );

    // 3. REFETCH MESSAGES (THIS IS WHERE YOU NEED res)
    const res = await fetch(
      `http://localhost:5000/api/chat-sessions/${session.id}/messages`
    );

    const data = await res.json();

    setMessages(data);

  } catch (err) {
    console.error(err);
  }
};

const therapist = {
  id: 1,
  name: "Dr. Aditi Sharma",
  specialty: "Clinical Psychologist",
  experience: "8 years",
  rating: 4.8,
  reviews: 124,
  availability: "Mon - Fri",
  price: 1200,
  imageUrl: "https://via.placeholder.com/150"
};

const handleBooking = async () => {
  if (!selectedDate || !selectedTime) return;

  await fetch("http://localhost:5000/api/appointments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: "Aayush",
      email: "demo@mail.com",
      date: selectedDate,
      time: selectedTime,
      therapist: therapist.name,
    }),
  });

  alert("✅ Appointment booked!");

  // optional reset
  setSelectedDate("");
  setSelectedTime("");
};

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="p-4 flex gap-4 border-b border-gray-700">
        <a href="/">Home</a>
        <a href="/chat">Chat</a>
        <a href="/booking">Booking</a>
        <Link href="/mood">Mood</Link>
        <Link href="/resources">Resources</Link>
      </div>

      <Switch>
        <Route path="/">
          <Home />
        </Route>

        <Route path="/chat">
          {session && (
            <ChatInterface
              session={session}
              messages={messages}
              onSendMessage={handleSendMessage}
              isConnected={true}
            />
          )}
        </Route>

        <Route path="/booking">
  <BookingCalendar
    therapist={{
      id: 1,
      name: "Dr. Aditi Sharma",
      specialty: "Clinical Psychologist",
      experience: "8 years",
      rating: 4.8,
      reviews: 124,
      availability: "Mon - Fri",
      price: 1200,
      imageUrl: "https://via.placeholder.com/150"
    }}
    selectedDate={selectedDate}
    selectedTime={selectedTime}
    onDateSelect={setSelectedDate}
    onTimeSelect={setSelectedTime}
    onConfirm={handleBooking}
    isLoading={isBookingLoading}
  />
</Route>

<Route path="/mood">
  <MoodTracker/>
</Route>
<Route path="/resources">
  <Resources />
</Route>
      </Switch>
    </div>
  );
}

export default App;