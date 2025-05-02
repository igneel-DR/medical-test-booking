import React from "react"
import {Plus} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
interface HeaderProps {
  userName: string
  userPicture: string
  daysToNextAppointment: number
  onBookTest: () => void
}

export default function   DashboardHeader({ userName, userPicture, daysToNextAppointment, onBookTest }: HeaderProps) {
  console.log(userPicture);
  
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16 border-4 border-white shadow-sm">
          {      
            userPicture ? (
              <AvatarImage src={`${userPicture}`} alt={userName} />
            ) : (
              <>
                <AvatarImage src="/placeholder.svg?height=64&width=64" alt={userName} />
                <AvatarFallback>{userName.split(" ").map((n) => n[0]).join("")}</AvatarFallback>
              </>

            )
          }
        </Avatar>
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Welcome back, {userName}!</h1>
          <p className="text-muted-foreground">
            {daysToNextAppointment > 0
              ? `Your next appointment is in ${daysToNextAppointment} days`
              : "You don't have any upcoming appointments"}
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button onClick={onBookTest}>
          <Plus className="mr-2 h-4 w-4" />
          Book Test
        </Button>
      </div>
    </div>
  )
}

