import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  MessageCircle,
  Calendar,
  TrendingUp,
  BookOpen,
  Phone,
  Users,
  GraduationCap,
  Heart,
} from "lucide-react";

const quickAccessItems = [
  {
    icon: MessageCircle,
    title: "Anonymous Chat",
    description:
      "Connect with trained counselors instantly without revealing your identity",
    gradient: "from-primary/5 to-primary/10",
    iconColor: "text-primary",
    href: "/chat",
  },
  {
    icon: Calendar,
    title: "Book Sessions",
    description:
      "Schedule appointments with licensed therapists at your convenience",
    gradient: "from-secondary/5 to-secondary/10",
    iconColor: "text-secondary",
    href: "/appointments",
  },
  {
    icon: TrendingUp,
    title: "Mood Tracking",
    description:
      "Monitor your emotional wellbeing with daily mood tracking",
    gradient: "from-accent/5 to-accent/10",
    iconColor: "text-accent",
    href: "/mood",
  },
  {
    icon: BookOpen,
    title: "Resources",
    description:
      "Access articles, guides, and tools for mental health support",
    gradient: "from-green-500/5 to-green-500/10",
    iconColor: "text-green-600",
    href: "/resources",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Hero Section */}
      <section className="hero-gradient py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="hero-title text-4xl md:text-6xl font-bold text-neutral-900 mb-6">
            Your Mental Health <span className="text-primary">Matters</span>
          </h1>

          <p className="text-xl text-neutral-900/80 mb-8 max-w-3xl mx-auto">
            Access confidential mental health support tailored for students.
            Chat anonymously, book appointments, track your mood, and find
            resources — all in a safe, judgment-free environment.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/chat">
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-white shadow-lg transition-all duration-200"
              >
                <MessageCircle className="mr-2 h-5 w-5" />
                Start Anonymous Chat
              </Button>
            </Link>

            <Link href="/appointments">
              <Button
                size="lg"
                variant="outline"
                className="bg-primary hover:bg-primary/90 text-white shadow-lg transition-all duration-200">
                <Calendar className="mr-2 h-5 w-5" />
                Book Appointment
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Access Cards */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickAccessItems.map((item, index) => (
            <Link key={index} href={item.href}>
              <Card
                className={`bg-gradient-to-br ${item.gradient} hover:shadow-lg transition-all duration-300 cursor-pointer`}
              >
                <CardContent className="p-6 flex flex-col justify-between h-full">
                  <div className="text-green-700 text-3xl mb-4">
                    <item.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-semibold text-black mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-700">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}