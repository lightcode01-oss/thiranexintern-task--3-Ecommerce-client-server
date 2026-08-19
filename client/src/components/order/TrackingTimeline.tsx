import React from 'react';
import { CheckCircle2, Clock, Truck, Package, Home, AlertCircle } from 'lucide-react';
import { OrderStatus } from '../../types';

interface TrackingTimelineProps {
  status: OrderStatus;
}

const STEPS = [
  { id: 'PENDING', label: 'Order Placed', icon: Clock },
  { id: 'CONFIRMED', label: 'Confirmed', icon: CheckCircle2 },
  { id: 'PROCESSING', label: 'Processing', icon: Package },
  { id: 'SHIPPED', label: 'Shipped', icon: Truck },
  { id: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: Truck },
  { id: 'DELIVERED', label: 'Delivered', icon: Home },
];

export const TrackingTimeline: React.FC<TrackingTimelineProps> = ({ status }) => {
  if (status === 'CANCELLED') {
    return (
      <div className="p-6 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center gap-4 text-rose-400">
        <AlertCircle className="w-8 h-8 flex-shrink-0" />
        <div>
          <h4 className="font-bold text-base text-rose-300">Order Cancelled</h4>
          <p className="text-xs text-rose-400/80 mt-0.5">
            This order has been cancelled and refunded if payment was collected.
          </p>
        </div>
      </div>
    );
  }

  const currentStepIndex = STEPS.findIndex((s) => s.id === status);
  // Default to pending if not matched
  const activeIndex = currentStepIndex >= 0 ? currentStepIndex : 0;

  return (
    <div className="py-6 px-4 bg-dark-surface/40 border border-dark-border rounded-2xl">
      <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6 md:gap-0">
        {/* Horizontal Line for Desktop */}
        <div className="hidden md:block absolute top-6 left-8 right-8 h-0.5 bg-dark-border z-0">
          <div
            className="h-full bg-brand-500 transition-all duration-700 ease-out"
            style={{
              width: `${(activeIndex / (STEPS.length - 1)) * 100}%`,
            }}
          />
        </div>

        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isCompleted = idx <= activeIndex;
          const isCurrent = idx === activeIndex;

          return (
            <div
              key={step.id}
              className="relative z-10 flex md:flex-col items-center gap-4 md:gap-3 text-left md:text-center w-full md:w-auto"
            >
              {/* Step Icon Circle */}
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-md ${
                  isCurrent
                    ? 'bg-brand-600 text-white ring-4 ring-brand-500/30 shadow-brand-500/40 scale-110'
                    : isCompleted
                    ? 'bg-brand-500/20 text-brand-400 border border-brand-500/40'
                    : 'bg-dark-card text-slate-600 border border-dark-border'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>

              {/* Step Label */}
              <div>
                <p
                  className={`text-xs font-semibold tracking-wide ${
                    isCurrent
                      ? 'text-brand-400 font-bold'
                      : isCompleted
                      ? 'text-white'
                      : 'text-slate-500'
                  }`}
                >
                  {step.label}
                </p>
                {isCurrent && (
                  <span className="inline-block mt-0.5 text-[10px] text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-full font-medium">
                    Current Status
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
