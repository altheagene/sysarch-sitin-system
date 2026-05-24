import AdminNavbar from "~/components/adminNavbar";
import { useEffect, useRef, useState } from "react";
import SearchModal from "~/components/searchModal";
import AdminSearchBar from "~/components/adminSearchbar";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import SERVER from "../../config";

type UserInfo = {
  first_name: string;
  middle_name: string;
  last_name: string;
  email: string;
  address: string;
  id_num: string | number;
  course: string;
  level: string | number;
  photo_path?: string;
  sessions?: number;
};

type DashboardStats = {
  purpose: string;
  total: number;
};

type DashboardTotals = {
  num_of_students: number;
  active_sitins: number;
  total_sitins: number;
};

type DashboardData = {
  totals: DashboardTotals;
  stats: DashboardStats[];
};

type Announcement = {
  id: number | string;
  title: string;
  body: string;
  created_at: string;
};

export default function UserUI() {
  const server = import.meta.env.REACT_APP_SERVER;
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [dashboardData, setDashboardData] = useState<DashboardData>({
  totals: {
    num_of_students: 0,
    active_sitins: 0,
    total_sitins: 0,
  },
  stats: [],
});

  const titleRef = useRef<HTMLInputElement | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);

  
  const COLORS = ["#6B46C1", "#10B981", "#F59E0B", "#EF4444", "#06B6D4"];

  
  const topPurpose = dashboardData.stats.length > 0
    ? [...dashboardData.stats].sort((a, b) => b.total - a.total)[0].purpose
    : null;

  useEffect(() => {
      fetch(`${SERVER}/getaccinfo`, {
        method: "POST",
        credentials: "include"
      })
        .then(res => res.json())
        .then(data => setUserInfo(data));

      fetch(`${SERVER}/api/sitin-purpose-stats`, {
        credentials: "include"
      })
        .then(res => res.json())
        .then(data => {
          setDashboardData({
            totals: data.totals || {},
            stats: data.stats || []
          });
        });

      fetch(`${SERVER}/api/announcements`, {
        credentials: "include"
      })
        .then(res => res.json())
        .then(data => setAnnouncements(data.announcements));

  }, []);

  async function submitAnnouncement() {
      const title = titleRef.current?.value || "";
      const body = bodyRef.current?.value || "";

      if (!title.trim()) {
        alert("Please add title!");
        return;
      }

      if (!body.trim()) {
        alert("Please add body!");
        return;
      }

      try {
        const response = await fetch(`${SERVER}/api/admin/announcement`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            title,
            body
          })
        });

        const data = await response.json();

        if (response.ok) {
          alert("Announcement posted");

         if (titleRef.current) {
          titleRef.current.value = "";
        }

        if (bodyRef.current) {
          bodyRef.current.value = "";
        }

          fetch(`${SERVER}/api/announcements`, {
            credentials: "include"
          })
            .then(res => res.json())
            .then(data => setAnnouncements(data.announcements));
        } else {
          alert(data.message || "Failed");
        }
      } catch (err) {
        alert("Error posting announcement");
      }
  }

  return (
    <div className="main-div dm-font bg-page transition-colors duration-300">      
      <AdminNavbar chosen="home" />
      {showModal && <SearchModal show={showModal} close={() => setShowModal(false)} />}

      <div className="w-full">
        <AdminSearchBar openModal={() => setShowModal(true)} />

        <div className="bg-page h-[calc(100vh-60px)] p-[2rem] overflow-auto">
          <p className="font-semibold text-2xl mb-[1rem] text-primary">Admin Dashboard</p>

          {/* FLEX CONTAINER */}
          <div className="flex flex-wrap gap-6">

            {/* STATISTICS CARD */}
            <div className="bg-card rounded-[20px] border border-default p-6 w-full flex-1 min-w-[320px]">

              {/* Card header */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-lg font-semibold text-primary">Statistics</p>
                  <p className="text-[0.78rem] text-gray-400 mt-0.5">Live overview of laboratory usage</p>
                </div>
                <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 text-[0.7rem] font-bold px-2.5 py-1 rounded-full border border-emerald-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live
                </span>
              </div>

              {/* Stat tiles */}
              <div className="flex gap-4 flex-wrap mb-6">

                {/* Registered Students */}
                <div className="bg-surface flex-1 min-w-[140px] relative overflow-hidden rounded-2xl border border-default p-5">
                  <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-[#6B46C1] opacity-10 blur-xl" />
                  <div className="w-9 h-9 rounded-xl bg-[#6B46C1]/10 flex items-center justify-center mb-3">

                    <span className="text-[#6B46C1] bi bi-people"></span>
                  </div>
                  <p className="text-3xl font-bold text-primary leading-none mb-1">
                    {dashboardData.totals.num_of_students}
                  </p>
                  <p className="text-[0.78rem] text-gray-400 font-medium">Registered Students</p>
                </div>

                {/* Active Sit-Ins */}
                <div className="bg-surface flex-1 min-w-[140px] relative overflow-hidden rounded-2xl border border-default p-5">
                  <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-[#10B981] opacity-10 blur-xl" />
                  <div className="w-9 h-9 rounded-xl bg-[#10B981]/10 flex items-center justify-center mb-3">


                    <span className="bi bi-clock text-[#10B981]"></span>
                  </div>
                  <p className="text-3xl font-bold text-primary leading-none mb-1">
                    {dashboardData.totals.active_sitins}
                  </p>
                  <p className="text-[0.78rem] text-gray-400 font-medium">Active Sit-Ins</p>
                  <span className="inline-block mt-2 text-[0.65rem] font-bold px-2 py-0.5 rounded-full bg-[#10B981]/10 text-[#10B981]">
                    Right now
                  </span>
                </div>

                {/* Total Sit-Ins */}
                <div className="bg-surface flex-1 min-w-[140px] relative overflow-hidden rounded-2xl border border-default p-5">
                  <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-[#F59E0B] opacity-10 blur-xl" />
                  <div className="w-9 h-9 rounded-xl bg-[#F59E0B]/10 flex items-center justify-center mb-3">
                    <span className="bi bi-file-text text-[#F59E0B]"></span>
                  </div>
                  <p className="text-3xl font-bold text-primary leading-none mb-1">
                    {dashboardData.totals.total_sitins}
                  </p>
                  <p className="text-[0.78rem] text-gray-400 font-medium">Total Sit-Ins</p>
                  {topPurpose && (
                    <span className="inline-block mt-2 text-[0.65rem] font-bold px-2 py-0.5 rounded-full bg-[#F59E0B]/10 text-[#F59E0B]">
                      Top: {topPurpose}
                    </span>
                  )}
                </div>

              </div>

              {/* Divider */}
              <div className="h-px bg-surface mb-5" />

              {/* Chart label */}
              <div className="flex items-center justify-between mb-1">
                <p className="text-[0.78rem] font-semibold text-gray-400 uppercase tracking-wide">
                  Sit-Ins by Purpose
                </p>
                <p className="text-[0.75rem] text-gray-300">{dashboardData.stats.length} categories</p>
              </div>

              {/* Pie chart */}
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={dashboardData.stats}
                    dataKey="total"
                    nameKey="purpose"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={3}
                    label={({ percent = 0 }) =>
                      percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ""
                    }
                    labelLine={false}
                  >
                    {dashboardData.stats.map((entry, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} stroke="white" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "white",
                      border: "1px solid #e5e7eb6f",
                      borderRadius: "12px",
                      boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                      fontSize: "0.82rem",
                      padding: "8px 14px"
                    }}
                    itemStyle={{ color: "#6B46C1", fontWeight: 600 }}
                    labelStyle={{ color: "#1A1033", fontWeight: 600 }}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: "0.75rem", paddingTop: "10px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* ANNOUNCEMENTS */}
            <div className="bg-card rounded-[20px] border border-default p-6 w-full flex-1 flex flex-col gap-[1rem]">
              <div className="bg-card rounded-[20px] border border-default p-6 w-full flex-1">
                <p className="text-xl font-semibold mb-2 flex items-center gap-2 text-primary">
                  <span className="bi bi-megaphone"></span>
                  Post Announcement
                </p>
                <p className="text-sm opacity-70 mb-4 text-secondary">
                  Announcements will be visible to all students on their dashboard.
                </p>

                <div className="flex flex-col gap-3">
                  <input className="log-reg-input" placeholder="Announcement Title" ref={titleRef} />
                  <textarea
                    ref={bodyRef}
                    className="log-reg-input h-[120px] resize-none"
                    placeholder="Write your announcement here..."
                  />
                  <div className="flex justify-end">
                    <button onClick={() => submitAnnouncement()} className="bg-[#2D1B69] text-white px-5 py-2 rounded-lg">
                      Post Announcement
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex-1 flex flex-col gap-[1rem]">
                {announcements.map((item) => (
                    <div
                        key={item.id}
                        className="bg-surface border border-default rounded-[15px] p-[1rem] hover-surface transition"
                    >
                        <div className="flex justify-between items-start">
                            <p className="font-semibold text-[1rem] text-primary">
                                {item.title}
                            </p>

                            <p className="text-[0.75rem] text-secondary opacity-50">
                                {new Date(item.created_at).toLocaleString()}
                            </p>
                        </div>

                        <p className="text-sm text-secondary opacity-80 mt-2 leading-relaxed">
                            {item.body}
                        </p>
                    </div>
                ))}
              </div>
              
            </div>
            

          </div>
        </div>
      </div>
    </div>
  );
}