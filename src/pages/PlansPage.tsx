import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Check, Dumbbell } from "lucide-react";

export default function PlansPage() {
  const [plans, setPlans] = useState<any[]>([]);

  useEffect(() => {
    supabase.from("membership_plans").select("*").eq("is_active", true).then(({ data }) => setPlans(data || []));
  }, []);

  const tiers = ["Basic", "Pro", "Premium"];
  const highlights = [false, true, false];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold mb-1">แพ็คเกจสมาชิก</h1>
        <p className="text-muted-foreground">เลือกแพ็คเกจที่เหมาะกับคุณ ติดต่อแอดมินเพื่อสมัคร</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan, i) => {
          const isHighlight = plan.name === "Pro";
          return (
            <div
              key={plan.id}
              className={`gym-card p-6 relative flex flex-col ${isHighlight ? "border-primary ring-1 ring-primary" : ""}`}
            >
              {isHighlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-4 py-1 rounded-full">
                  ยอดนิยม
                </div>
              )}
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${isHighlight ? "bg-primary/30" : "bg-secondary"}`}>
                <Dumbbell size={22} className={isHighlight ? "text-primary" : "text-muted-foreground"} />
              </div>
              <h3 className="font-display text-2xl font-bold mb-1">{plan.name}</h3>
              <p className="text-muted-foreground text-sm mb-4">{plan.description}</p>
              <div className="mb-4">
                <span className="font-display text-4xl font-black text-foreground">฿{plan.price.toLocaleString()}</span>
                <span className="text-muted-foreground text-sm ml-1">/ {plan.duration_days} วัน</span>
              </div>
              <div className="space-y-2 flex-1">
                {(plan.features || []).map((f: string) => (
                  <div key={f} className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${isHighlight ? "bg-primary/30" : "bg-success/20"}`}>
                      <Check size={10} className={isHighlight ? "text-primary" : "text-success"} />
                    </div>
                    <span className="text-sm">{f}</span>
                  </div>
                ))}
              </div>
              <div className={`mt-6 text-center py-2.5 rounded-lg text-sm font-semibold border ${isHighlight ? "bg-primary text-primary-foreground border-primary" : "bg-secondary text-secondary-foreground border-border"}`}>
                ติดต่อแอดมิน
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
