import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { LogIn, LogOut, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CheckInPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeCheckin, setActiveCheckin] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMembership, setHasMembership] = useState(false);

  useEffect(() => { if (user) fetchData(); }, [user]);

  const fetchData = async () => {
    if (!user) return;
    const today = new Date().toISOString().split("T")[0];

    const [{ data: active }, { data: hist }, { data: membership }] = await Promise.all([
      supabase.from("check_ins").select("*").eq("user_id", user.id).is("check_out_time", null).maybeSingle(),
      supabase.from("check_ins").select("*").eq("user_id", user.id).order("check_in_time", { ascending: false }).limit(10),
      supabase.from("members").select("*").eq("user_id", user.id).eq("status", "active").maybeSingle(),
    ]);

    setActiveCheckin(active);
    setHistory(hist || []);
    setHasMembership(!!membership);
  };

  const handleCheckIn = async () => {
    if (!user || !hasMembership) return;
    setLoading(true);
    const { error } = await supabase.from("check_ins").insert({ user_id: user.id });
    if (error) {
      toast({ title: "เกิดข้อผิดพลาด", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "เช็คอินสำเร็จ! 💪", description: "ขอให้ออกกำลังกายสนุก" });
      fetchData();
    }
    setLoading(false);
  };

  const handleCheckOut = async () => {
    if (!activeCheckin) return;
    setLoading(true);
    const { error } = await supabase
      .from("check_ins")
      .update({ check_out_time: new Date().toISOString() })
      .eq("id", activeCheckin.id);
    if (error) {
      toast({ title: "เกิดข้อผิดพลาด", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "เช็คเอาท์สำเร็จ!", description: "ขอบคุณที่มาออกกำลังกาย 🙏" });
      fetchData();
    }
    setLoading(false);
  };

  const duration = activeCheckin
    ? Math.round((Date.now() - new Date(activeCheckin.check_in_time).getTime()) / 60000)
    : 0;

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold mb-1">เช็คอิน / เช็คเอาท์</h1>
        <p className="text-muted-foreground">บันทึกการเข้าใช้งาน Gym</p>
      </div>

      {!hasMembership ? (
        <div className="gym-card p-8 text-center">
          <AlertCircle size={48} className="text-warning mx-auto mb-4" />
          <h3 className="font-display text-2xl font-bold mb-2">ไม่มีสมาชิกที่ Active</h3>
          <p className="text-muted-foreground">กรุณาสมัครแพ็คเกจสมาชิกก่อนเช็คอิน</p>
        </div>
      ) : (
        <div className="gym-card p-8 text-center">
          {activeCheckin ? (
            <>
              <div className="w-24 h-24 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-4 animate-pulse-glow">
                <CheckCircle size={40} className="text-success" />
              </div>
              <h3 className="font-display text-3xl font-bold mb-1">กำลังออกกำลังกาย</h3>
              <p className="text-muted-foreground mb-2">เช็คอินเมื่อ: {new Date(activeCheckin.check_in_time).toLocaleTimeString("th-TH")}</p>
              <p className="font-display text-4xl font-bold text-primary mb-6">{duration} นาที</p>
              <Button onClick={handleCheckOut} disabled={loading} size="lg"
                className="bg-destructive hover:bg-destructive/90 text-destructive-foreground px-10">
                <LogOut size={18} className="mr-2" />
                เช็คเอาท์
              </Button>
            </>
          ) : (
            <>
              <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <LogIn size={40} className="text-primary" />
              </div>
              <h3 className="font-display text-3xl font-bold mb-2">พร้อมออกกำลังกาย?</h3>
              <p className="text-muted-foreground mb-6">กดเช็คอินเพื่อเริ่มบันทึกการออกกำลังกาย</p>
              <Button onClick={handleCheckIn} disabled={loading} size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-10">
                <LogIn size={18} className="mr-2" />
                เช็คอิน
              </Button>
            </>
          )}
        </div>
      )}

      {/* History */}
      <div className="gym-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Clock size={18} className="text-primary" />
          <h2 className="font-display text-xl font-bold">ประวัติการเช็คอิน</h2>
        </div>
        {history.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-4">ยังไม่มีประวัติ</p>
        ) : (
          <div className="space-y-3">
            {history.map((ci) => {
              const dur = ci.check_out_time
                ? Math.round((new Date(ci.check_out_time).getTime() - new Date(ci.check_in_time).getTime()) / 60000)
                : null;
              return (
                <div key={ci.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{new Date(ci.check_in_time).toLocaleDateString("th-TH", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
                    <p className="text-xs text-muted-foreground">เข้า {new Date(ci.check_in_time).toLocaleTimeString("th-TH")}
                      {ci.check_out_time && ` · ออก ${new Date(ci.check_out_time).toLocaleTimeString("th-TH")}`}
                    </p>
                  </div>
                  {dur !== null ? (
                    <span className="text-sm font-semibold text-primary">{dur} นาที</span>
                  ) : (
                    <span className="badge-active">ใช้งานอยู่</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
