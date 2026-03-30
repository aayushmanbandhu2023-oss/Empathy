import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import type { Therapist } from "../../shared/schema";

interface BookingCalendarProps {
  therapist: Therapist;
  selectedDate: string;
  selectedTime: string;
  onDateSelect: (date: string) => void;
  onTimeSelect: (time: string) => void;
  onConfirm: () => void;
  isLoading: boolean;
}

const timeSlots = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
];

const unavailableSlots = ["12:00 PM"]; // Example unavailable slot


export default function BookingCalendar({
  therapist,
  selectedDate,
  selectedTime,
  onDateSelect,
  onTimeSelect,
  onConfirm,
  isLoading,
}: BookingCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Generate calendar dates
  const generateCalendarDates = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const dates = [];
    const current = new Date(startDate);

    while (current <= lastDay || current.getDay() !== 0) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    return dates;
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split("T")[0];
  };

  const isDateSelectable = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return (
      date >= today &&
      date.getMonth() === currentMonth.getMonth()
    );
  };

  const navigateMonth = (direction: "prev" | "next") => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(
      currentMonth.getMonth() + (direction === "next" ? 1 : -1)
    );
    setCurrentMonth(newMonth);
  };

  const calendarDates = generateCalendarDates();
  const monthYear = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="hero-gradient rounded-2xl p-8">
      <h3 className="text-2xl font-semibold text-center mb-8">
        Select Your Preferred Time
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Calendar */}
        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">{monthYear}</CardTitle>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => navigateMonth("prev")}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => navigateMonth("next")}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {/* Week Labels */}
            <div className="grid grid-cols-7 gap-1 text-center text-sm mb-4">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                (day) => (
                  <div key={day} className="p-2 font-medium text-gray-500">
                    {day}
                  </div>
                )
              )}
            </div>

            {/* Dates */}
            <div className="grid grid-cols-7 gap-1 text-center text-sm">
              {calendarDates.map((date, index) => {
                const dateStr = formatDate(date);
                const isSelectable = isDateSelectable(date);
                const isSelected = selectedDate === dateStr;
                const isCurrentMonth =
                  date.getMonth() === currentMonth.getMonth();

                return (
                  <Button
                    key={index}
                    variant={isSelected ? "default" : "ghost"}
                    className={`h-10 w-full text-sm ${
                      !isCurrentMonth
                        ? "text-gray-400"
                        : isSelectable
                        ? ""
                        : "text-gray-400 cursor-not-allowed"
                    }`}
                    onClick={() =>
                      isSelectable && onDateSelect(dateStr)
                    }
                    disabled={!isSelectable}
                  >
                    {date.getDate()}
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Time Slots */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg">
              Available Times
              {selectedDate && (
                <Badge variant="secondary" className="ml-2">
                  {new Date(selectedDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>

          <CardContent>
            {!selectedDate ? (
              <div className="text-center text-gray-500 py-8">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>Please select a date first</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {timeSlots.map((slot) => {
                    const isUnavailable =
                      unavailableSlots.includes(slot);
                    const isSelected = selectedTime === slot;

                    return (
                      <Button
                        key={slot}
                        variant={isSelected ? "default" : "outline"}
                        className={`p-3 text-sm font-medium ${
                          isUnavailable
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                            : ""
                        }`}
                        onClick={() =>
                          !isUnavailable && onTimeSelect(slot)
                        }
                        disabled={isUnavailable}
                      >
                        {slot}
                      </Button>
                    );
                  })}
                </div>

                <Button
                  onClick={onConfirm}
                  disabled={
                    !selectedDate || !selectedTime || isLoading
                  }
                  className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3"
                >
                  {isLoading ? "Confirming..." : "Confirm Booking"}
                </Button>

                {selectedDate && selectedTime && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">
                      <strong>Session Summary:</strong>
                    </p>
                    <p className="text-sm text-gray-600">
                      {therapist.name} – {therapist.specialty}
                    </p>
                    <p className="text-sm text-gray-600">
                      {new Date(selectedDate).toLocaleDateString(
                        "en-US",
                        {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}{" "}
                      at {selectedTime}
                    </p>
                    <p className="text-sm text-gray-600">
                      Fee: ₹{therapist.price}
                    </p>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}