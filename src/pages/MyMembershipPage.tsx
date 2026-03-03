import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { CreditCard, Calendar, Check, AlertCircle } from "lucide-react";

export default function MyMembershipPage() {
  const { user } = useAuth();
  const [membership, setMembership] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchMembership();
  }, [user]);

  const fetchMembership = async () => {
    const { data } = await supabase
      .from("members")
      .select("*, membership_plans(*)")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    setMembership(data);
    setLoading(false);
  };

  const daysLeft = membership
    ? Math.max(0, Math.ceil((new Date(membership.end_date).getTime() - Date.now()) / 86400000))
    : 0;

  const progress = membership
    ? Math.min(100, Math.max(0, (1 - daysLeft / membership.membership_plans?.duration_days) * 100))
    : 0;

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold mb-1">สมาชิกของฉัน</h1>
        <p className="text-muted-foreground">รายละเอียดแพ็คเกจสมาชิกของคุณ</p>
      </div>

      {loading ? (
        <div className="gym-card p-8 text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : !membership ? (
        <div className="gym-card p-8 text-center">
          <AlertCircle size={48} className="text-muted-foreground mx-auto mb-4" />
          <h3 className="font-display text-2xl font-bold mb-2">ยังไม่มีสมาชิก</h3>
          <p className="text-muted-foreground">ติดต่อแอดมินเพื่อสมัครแพ็คเกจสมาชิก</p>
        </div>
      ) : (
        <>
          <div className="gym-card p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-muted-foreground text-sm mb-1">แพ็คเกจปัจจุบัน</p>
                <h2 className="font-display text-3xl font-bold text-primary">{membership.membership_plans?.name}</h2>
                <p className="text-muted-foreground mt-1">{membership.membership_plans?.description}</p>
              </div>
              <span className={membership.status === "active" ? "badge-active" : "badge-expired"}>
                {membership.status === "active" ? "Active" : membership.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="bg-secondary rounded-lg p-3">
                <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1"><Calendar size={12} /> วันเริ่มต้น</div>
                <p className="font-semibold text-sm">{new Date(membership.start_date).toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" })}</p>
              </div>
              <div className="bg-secondary rounded-lg p-3">
                <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1"><Calendar size={12} /> วันหมดอายุ</div>
                <p className="font-semibold text-sm">{new Date(membership.end_date).toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" })}</p>
              </div>
            </div>

            {membership.status === "active" && (
              <div className="mt-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">ระยะเวลาที่ใช้ไป</span>
                  <span className="font-semibold text-primary">{daysLeft} วันคงเหลือ</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}
          </div>

          {membership.membership_plans?.features && (
            <div className="gym-card p-6">
              <div className="flex items-center gap-2 mb-4">
                <CreditCard size={18} className="text-primary" />
                <h3 className="font-display text-xl font-bold">สิทธิ์ที่ได้รับ</h3>
              </div>
              <div className="space-y-2">
                {membership.membership_plans.features.map((f: string) => (
                  <div key={f} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-success/20 flex items-center justify-center shrink-0">
                      <Check size={12} className="text-success" />
                    </div>
                    <span className="text-sm">{f}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
