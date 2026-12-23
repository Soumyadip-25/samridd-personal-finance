import React from 'react';
import { Check } from 'lucide-react';

interface JourneyStepperProps {
  currentStep: 1 | 2 | 3;
}

const STEPS = [
  { id: 1, label: 'Account' },
  { id: 2, label: 'Verify Email' },
  { id: 3, label: 'First Profile' },
] as const;

export function JourneyStepper({ currentStep }: JourneyStepperProps) {
  return (
    <div className="w-full flex items-center justify-center gap-1.5 mb-3" aria-label="Onboarding progress">
      {STEPS.map((step, index) => {
        const isDone = step.id < currentStep;
        const isActive = step.id === currentStep;
        return (
          <React.Fragment key={step.id}>
            {index > 0 && (
              <span
                className="w-5 sm:w-7 h-[1.5px] rounded-full transition-colors"
                style={{ backgroundColor: isDone || isActive ? '#6E1D27' : '#D5C3B6' }}
                aria-hidden="true"
              />
            )}
            <div className="inline-flex items-center gap-1">
              <span
                className="w-4 h-4 rounded-full inline-flex items-center justify-center text-[9px] font-bold transition-colors"
                style={{
                  backgroundColor: isDone || isActive ? '#6E1D27' : '#E7D8CC',
                  color: isDone || isActive ? '#FFFFFF' : '#7D685E',
                }}
              >
                {isDone ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : step.id}
              </span>
              <span
                className="text-[10px] whitespace-nowrap"
                style={{
                  color: isActive ? '#5F1620' : isDone ? '#4A2C2A' : '#857066',
                  fontWeight: isActive ? 700 : 500,
                }}
              >
                {step.label}
              </span>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}
