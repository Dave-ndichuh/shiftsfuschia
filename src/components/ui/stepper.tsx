"use client"

import * as React from "react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface StepperProps {
  initialStep: number
  activeStep: number
  children: React.ReactElement<StepProps>[]
}

const StepperContext = React.createContext<{
  activeStep: number
  stepCount: number
}>({
  activeStep: 0,
  stepCount: 0,
})

const useStepper = () => React.useContext(StepperContext)

const Stepper = ({ initialStep, activeStep, children }: StepperProps) => {
  const stepCount = React.Children.count(children)
  const contextValue = { activeStep, stepCount }

  return (
    <StepperContext.Provider value={contextValue}>
      <div className="flex flex-col gap-8">
        <Steps>{children}</Steps>
        {React.Children.map(children, (child, index) => (
          <div
            className={cn(
              "transition-opacity duration-300",
              activeStep === index ? "block" : "hidden"
            )}
          >
            {child.props.children}
          </div>
        ))}
      </div>
    </StepperContext.Provider>
  )
}

const Steps = ({ children }: { children: React.ReactNode }) => {
  const { activeStep, stepCount } = useStepper()
  return (
    <div className="flex items-center justify-between">
      {React.Children.map(children, (child, index) => {
        const step = index + 1
        const isCompleted = activeStep > index
        const isActive = activeStep === index
        return (
          <>
            <div className="flex items-center gap-4">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold",
                  isCompleted
                    ? "bg-primary text-primary-foreground"
                    : isActive
                    ? "border-2 border-primary bg-background text-primary"
                    : "border border-border bg-muted text-muted-foreground"
                )}
              >
                {isCompleted ? <Check className="h-5 w-5" /> : step}
              </div>
              <div
                className={cn(
                  "hidden text-sm md:block",
                  isActive
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground"
                )}
              >
                {/* @ts-ignore */}
                {child.props.label}
              </div>
            </div>
            {index < stepCount - 1 && (
              <div className="flex-1 border-t-2 border-dashed mx-4"></div>
            )}
          </>
        )
      })}
    </div>
  )
}

interface StepProps {
  label: string
  children: React.ReactNode
}

const Step = ({ children }: StepProps) => {
  return <>{children}</>
}

export { Stepper, Steps, Step }
