"use client"

import * as React from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
  initialStep?: number
  steps: {
    label: string
    description?: string
  }[]
  activeStep: number
}

function Stepper({
  initialStep = 0,
  steps,
  activeStep,
  className,
  ...props
}: StepperProps) {
  return (
    <div
      className={cn("flex w-full items-center justify-between", className)}
      {...props}
    >
      {steps.map((step, index) => {
        const isActive = activeStep === index
        const isCompleted = activeStep > index

        return (
          <React.Fragment key={step.label}>
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors",
                  isActive
                    ? "border-primary bg-primary/20 text-primary"
                    : isCompleted
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-transparent text-muted-foreground"
                )}
              >
                {isCompleted ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <span className="text-sm font-semibold">{index + 1}</span>
                )}
              </div>
              <div className="mt-2 text-center">
                <p
                  className={cn(
                    "text-sm font-medium",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {step.label}
                </p>
                {step.description && (
                  <p className="text-xs text-muted-foreground">
                    {step.description}
                  </p>
                )}
              </div>
            </div>
            {index < steps.length - 1 && (
              <div className="h-px flex-1 bg-border" />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}

const Steps = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>
}
const Step = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>
}

export { Stepper, Steps, Step }
