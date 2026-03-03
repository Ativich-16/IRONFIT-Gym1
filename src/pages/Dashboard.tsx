import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Users, CreditCard, LogIn, TrendingUp, Clock, CheckCircle } from "lucide-react";

interface Stats {
  totalMembers: number;
  activeMembers: number;
  todayCheckins: number;
  revenue: number;
}

function StatCard({ icon: Icon, label, value, color }: {
  icon: any; label: string; value: string | number; color: string;
}) {
  return (
    <div className="gym-card p-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-muted-foreground text-sm font-medium mb-1">{label}</p>
          <p className="stat-number">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState<Stats>({ totalMembers: 0, activeMembers: 0, todayCheckins: 0, revenue: 0 });
  const [recentCheckins, setRecentCheckins] = useState<any[]>([]);
  const [myMembership, setMyMembership] = useState<any>(null);

  useEffect(() => {
    if (isAdmin) {
      fetchAdminStats();
    } else {
      fetchMyData();
    }
    fetchRecentCheckins();
  }, [isAdmin, user]);

  const fetchAdminStats = async () => {
    const [{ count: total }, { count: active }, { data: checkins }] = await Promise.all([
      supabase.from("members").select("*", { count: "exact", head: true }),
      supabase.from("members").select("*", { count: "exact", head: true }).eq("status", "active"),
      supabase.from("check_ins").select("*").gte("check_in_time", new Date().toISOString().split("T")[0]),
    ]);

    const { data: plans } = await supabase.from("members").select("plan_id, membership_plans(price)").eq("status", "active");
    const revenue = plans?.reduce((sum: number, m: any) => sum + (m.membership_plans?.price || 0), 0) || 0;

    setStats({
      totalMembers: total || 0,
      activeMembers: active || 0,
      todayCheckins: checkins?.length || 0,
      revenue,
    });
  };

  const fetchMyData = async () => {
    if (!user) return;
    const today = new Date().toISOString().split("T")[0];
    const { data } = await supabase
      .from("members")
      .select("*, membership_plans(*)")
      .eq("user_id", user.id)
      .eq("status", "active")
      .maybeSingle();
    setMyMembership(data);

    const { count } = await supabase
      .from("check_ins")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("check_in_time", today);
    setStats(prev => ({ ...prev, todayCheckins: count || 0 }));
  };

  const fetchRecentCheckins = async () => {
    if (!user) return;
    const query = supabase
      .from("check_ins")
      .select("*, profiles:user_id(name, email)")
      .order("check_in_time", { ascending: false })
      .limit(5);

    if (!isAdmin) query.eq("user_id", user.id);
    const { data } = await query;
    setRecentCheckins(data || []);
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "อรุณสวัสดิ์";
    if (h < 18) return "สวัสดีตอนบ่าย";
    return "สวัสดีตอนเย็น";
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-4xl font-bold mb-1">{greeting()} 👋</h1>
        <p className="text-muted-foreground">
          {isAdmin ? "ภาพรวมระบบ IRONFIT วันนี้" : `ยินดีต้อนรับกลับมา, ${user?.email}`}
        </p>
      </div>

      {/* Stats */}
      {isAdmin ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard icon={Users} label="สมาชิกทั้งหมด" value={stats.totalMembers} color="bg-primary/20 text-primary" />
          <StatCard icon={CheckCircle} label="สมาชิก Active" value={stats.activeMembers} color="bg-success/20 text-success" />
          <StatCard icon={LogIn} label="เช็คอินวันนี้" value={stats.todayCheckins} color="bg-blue-500/20 text-blue-400" />
          <StatCard icon={TrendingUp} label="รายรับ (บาท)" value={`฿${stats.revenue.toLocaleString()}`} color="bg-warning/20 text-warning" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="gym-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <CreditCard size={20} className="text-primary" />
              <h3 className="font-semibold">แพ็คเกจของฉัน</h3>
            </div>
            {myMembership ? (
              <>
                <p className="font-display text-2xl font-bold text-primary">{myMembership.membership_plans?.name}</p>
                <p className="text-muted-foreground text-sm mt-1">หมดอายุ: {new Date(myMembership.end_date).toLocaleDateString("th-TH")}</p>
                <span className="badge-active mt-3 inline-block">Active</span>
              </>
            ) : (
              <p className="text-muted-foreground">ยังไม่มีแพ็คเกจ</p>
            )}
          </div>
          <StatCard icon={LogIn} label="เช็คอินวันนี้" value={stats.todayCheckins} color="bg-primary/20 text-primary" />
        </div>
      )}

      {/* Recent Check-ins */}
      <div className="gym-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Clock size={18} className="text-primary" />
          <h2 className="font-display text-xl font-bold">การเช็คอินล่าสุด</h2>
        </div>
        {recentCheckins.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-6">ยังไม่มีการเช็คอิน</p>
        ) : (
          <div className="space-y-3">
            {recentCheckins.map((ci) => (
              <div key={ci.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
                    {(ci.profiles?.name || ci.profiles?.email || "?")[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{ci.profiles?.name || ci.profiles?.email || "Unknown"}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(ci.check_in_time).toLocaleString("th-TH")}
                    </p>
                  </div>
                </div>
                {ci.check_out_time ? (
                  <span className="text-xs text-muted-foreground">ออกแล้ว</span>
                ) : (
                  <span className="badge-active">กำลังใช้งาน</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
