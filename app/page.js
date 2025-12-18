"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Users,
  Mail,
  RefreshCw,
  Database,
  TrendingUp,
  Eye,
  EyeOff,
  Clock,
  CheckCircle,
  Circle,
  Ticket,
  Award,
} from "lucide-react";

export default function AdminDashboard() {
  const router = useRouter();
  const [data, setData] = useState({
    contacts: [],
    users: [],
    projects: [],
    statistics: [],
  });
  const [activeTab, setActiveTab] = useState("contacts");
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  // Function to fetch all data
  const fetchAllData = async () => {
    const token = sessionStorage.getItem("crm_token");

    if (!token) {
      router.push("/login");
      return;
    }

    setRefreshing(true);

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      const [contactsRes, usersRes, projectsRes, statsRes] = await Promise.all([
        fetch("/api/contacts", { method: "GET", headers }),
        fetch("/api/users", { method: "GET", headers }),
        fetch("/api/projects", { method: "GET", headers }),
        fetch("/api/statistics", { method: "GET", headers }),
      ]);

      if (!contactsRes.ok || !usersRes.ok || !projectsRes.ok || !statsRes.ok) {
        if (
          contactsRes.status === 401 ||
          usersRes.status === 401 ||
          projectsRes.status === 401 ||
          statsRes.status === 401
        ) {
          sessionStorage.removeItem("crm_token");
          router.push("/login");
          return;
        }
      }

      const contacts = await contactsRes.json();
      const users = await usersRes.json();
      const projects = await projectsRes.json();
      const statistics = await statsRes.json();

      console.log("Fetched data:", { contacts, users, projects, statistics });

      setData({ contacts, users, projects, statistics });
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch data:", err);
      setLoading(false);
    } finally {
      setRefreshing(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchAllData();
  }, [router]);

  const handleLogout = () => {
    sessionStorage.removeItem("crm_token");
    router.push("/login");
  };

  const toggleContactSeen = async (contactId) => {
    console.log("Toggling contact with ID:", contactId);

    if (!contactId) {
      console.error("Contact ID is undefined!");
      return;
    }

    const token = sessionStorage.getItem("crm_token");
    const contact = data.contacts.find((c) => c.id === contactId);

    console.log("Found contact:", contact);

    if (!contact) {
      console.error("Contact not found in data");
      return;
    }

    try {
      console.log(`Making PATCH request to: /api/contacts/${contactId}`);

      const response = await fetch(`/api/contacts/${contactId}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ seen: !contact.seen }),
      });

      console.log("Response status:", response.status);

      if (response.ok) {
        const updatedContact = await response.json();
        console.log("Updated contact:", updatedContact);

        setData((prev) => ({
          ...prev,
          contacts: prev.contacts.map((c) =>
            c.id === contactId ? { ...c, seen: !c.seen } : c
          ),
        }));
      } else {
        const error = await response.json();
        console.error("Failed to update contact:", error);
      }
    } catch (err) {
      console.error("Failed to update contact:", err);
    }
  };

  const markAllAsSeen = async () => {
    const token = sessionStorage.getItem("crm_token");
    const unseenContacts = data.contacts.filter((c) => !c.seen);

    try {
      await Promise.all(
        unseenContacts.map((contact) =>
          fetch(`/api/contacts/${contact.id}`, {
            method: "PATCH",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ seen: true }),
          })
        )
      );

      setData((prev) => ({
        ...prev,
        contacts: prev.contacts.map((c) => ({ ...c, seen: true })),
      }));
    } catch (err) {
      console.error("Failed to mark all as seen:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-white text-xl">Loading dashboard...</div>
      </div>
    );
  }

  const tabs = [
    { id: "contacts", label: "Contact Forms", icon: Mail },
    { id: "users", label: "Users", icon: Users },
    { id: "projects", label: "Projects", icon: Database },
    { id: "statistics", label: "Statistics", icon: TrendingUp },
  ];

  const filteredContacts = data.contacts.filter((contact) => {
    if (filter === "seen") return contact.seen;
    if (filter === "unseen") return !contact.seen;
    return true;
  });

  const unseenCount = data.contacts.filter((c) => !c.seen).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="bg-slate-900/50 backdrop-blur-xl border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
            </div>
            <div className="flex gap-3">
              <button
                onClick={fetchAllData}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex gap-2 border-b border-slate-800">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 font-medium transition-all relative ${
                  activeTab === tab.id
                    ? "text-blue-400"
                    : "text-slate-400 hover:text-slate-300"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.id === "contacts" && unseenCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {unseenCount}
                  </span>
                )}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "contacts" && (
          <div className="space-y-4">
            {/* Filter Bar */}
            <div className="flex items-center justify-between bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-xl p-4">
              <div className="flex gap-2">
                <button
                  onClick={() => setFilter("all")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    filter === "all"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  All ({data.contacts.length})
                </button>
                <button
                  onClick={() => setFilter("unseen")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    filter === "unseen"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  Unseen ({unseenCount})
                </button>
                <button
                  onClick={() => setFilter("seen")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    filter === "seen"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  Seen ({data.contacts.length - unseenCount})
                </button>
              </div>
              {unseenCount > 0 && (
                <button
                  onClick={markAllAsSeen}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                >
                  <CheckCircle className="w-4 h-4" />
                  Mark All as Seen
                </button>
              )}
            </div>

            {/* Contact Cards */}
            <div className="grid gap-4">
              {filteredContacts.length === 0 ? (
                <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-xl p-12 text-center">
                  <Mail className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-slate-400 mb-2">
                    No contacts found
                  </h3>
                  <p className="text-slate-500">
                    {filter === "unseen" &&
                      "All contacts have been marked as seen"}
                    {filter === "seen" &&
                      "No contacts have been marked as seen yet"}
                    {filter === "all" && "No contact forms submitted yet"}
                  </p>
                </div>
              ) : (
                filteredContacts.map((contact, index) => (
                  <div
                    key={contact.id || index}
                    className={`bg-slate-900/50 backdrop-blur-xl border rounded-xl p-6 transition-all hover:shadow-xl hover:shadow-blue-500/10 ${
                      contact.seen
                        ? "border-slate-800 opacity-75"
                        : "border-blue-500/30 shadow-lg shadow-blue-500/10"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            contact.seen ? "bg-slate-800" : "bg-blue-600"
                          }`}
                        >
                          <Mail className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-white">
                            {contact.name}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            {contact.seen ? (
                              <span className="flex items-center gap-1 text-sm text-slate-400">
                                <CheckCircle className="w-4 h-4" />
                                Seen
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-sm text-blue-400">
                                <Circle className="w-4 h-4 fill-blue-400" />
                                New
                              </span>
                            )}
                            {contact.date && (
                              <>
                                <span className="text-slate-600">•</span>
                                <span className="flex items-center gap-1 text-sm text-slate-400">
                                  <Clock className="w-3 h-3" />
                                  {new Date(contact.date).toLocaleDateString()}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleContactSeen(contact.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                          contact.seen
                            ? "bg-slate-800 hover:bg-slate-700 text-slate-300"
                            : "bg-blue-600 hover:bg-blue-700 text-white"
                        }`}
                      >
                        {contact.seen ? (
                          <>
                            <EyeOff className="w-4 h-4" />
                            Mark Unseen
                          </>
                        ) : (
                          <>
                            <Eye className="w-4 h-4" />
                            Mark as Seen
                          </>
                        )}
                      </button>
                    </div>

                    <div className="space-y-3">
                      {contact.topic && (
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-400">📋</span>
                          </div>
                          <div>
                            <p className="text-sm text-slate-500">Topic</p>
                            <p className="text-white capitalize">
                              {contact.topic}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
                          <Mail className="w-4 h-4 text-blue-400" />
                        </div>
                        <div>
                          <p className="text-sm text-slate-500">Email</p>
                          <a className="text-white hover:text-blue-400 transition-colors">
                            {contact.email}
                          </a>
                        </div>
                      </div>

                      {contact.phone && (
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-400">📱</span>
                          </div>
                          <div>
                            <p className="text-sm text-slate-500">Phone</p>
                            <a
                              href={`tel:${contact.phone}`}
                              className="text-white hover:text-blue-400 transition-colors"
                            >
                              {contact.phone}
                            </a>
                          </div>
                        </div>
                      )}

                      {contact.message && (
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-400">💬</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-sm text-slate-500 mb-1">
                              Message
                            </p>
                            <p className="text-white leading-relaxed bg-slate-800/50 rounded-lg p-3">
                              {contact.message}
                            </p>
                          </div>
                        </div>
                      )}

                      {contact.company && (
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-400">🏢</span>
                          </div>
                          <div>
                            <p className="text-sm text-slate-500">Company</p>
                            <p className="text-white">{contact.company}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "users" && (
          <div>
            <h2 className="text-3xl font-semibold mb-6">
              Users ({data.users.length})
            </h2>

            <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
              <table className="w-full border-collapse">
                <thead className="bg-slate-800">
                  <tr>
                    <th className="p-4 text-left font-semibold">Name</th>
                    <th className="p-4 text-left font-semibold">Email</th>
                    <th className="p-4 text-left font-semibold">Access</th>
                    <th className="p-4 text-left font-semibold">Onboarding</th>
                    <th className="p-4 text-left font-semibold">Projects</th>
                    <th className="p-4 text-left font-semibold">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {data.users.map((user) => (
                    <tr key={user._id} className="border-t border-slate-800">
                      <td className="p-4 font-medium">{user.name}</td>
                      <td className="p-4 text-slate-400">{user.email}</td>
                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-md text-sm font-semibold ${
                            user.hasAccess ? "bg-green-600" : "bg-red-600"
                          }`}
                        >
                          {user.hasAccess ? "Active" : "No Access"}
                        </span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-md text-sm font-semibold ${
                            user.onboardingCompleted
                              ? "bg-green-600"
                              : "bg-amber-600"
                          }`}
                        >
                          {user.onboardingCompleted ? "Complete" : "Pending"}
                        </span>
                      </td>
                      <td className="p-4">
                        {user.accessibleProjects?.length || 0}
                      </td>
                      <td className="p-4 text-slate-400">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "projects" && (
          <div className="space-y-4">
            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Projects</h2>
                <span className="text-slate-400 text-sm">
                  {data.projects?.length || 0} total projects
                </span>
              </div>

              {Array.isArray(data.projects) && data.projects.length > 0 ? (
                <div className="grid gap-6">
                  {data.projects.map((project, index) => (
                    <div
                      key={project.id || project._id || index}
                      className="bg-slate-800/50 rounded-xl p-6 hover:bg-slate-800 transition-all border border-slate-700 hover:border-blue-500/50"
                    >
                      {/* Project Header */}
                      <div className="flex items-start justify-between mb-6">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-white mb-2">
                            {project.websiteUrl || "Untitled Project"}
                          </h3>
                          {project.description && (
                            <p className="text-slate-400 mb-2">
                              {project.description}
                            </p>
                          )}
                          <div className="flex items-center gap-3 mt-2">
                            {project.setupVerified && (
                              <span className="flex items-center gap-1 text-xs text-green-400 bg-green-900/30 px-2 py-1 rounded">
                                <CheckCircle className="w-3 h-3" />
                                Setup Verified
                              </span>
                            )}
                            {project.teamMembersCompleted && (
                              <span className="flex items-center gap-1 text-xs text-blue-400 bg-blue-900/30 px-2 py-1 rounded">
                                <Users className="w-3 h-3" />
                                Team Complete
                              </span>
                            )}
                          </div>
                        </div>
                        {project.status && (
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium ${
                              project.status === "active"
                                ? "bg-green-600 text-white"
                                : project.status === "completed"
                                ? "bg-blue-600 text-white"
                                : project.status === "pending"
                                ? "bg-yellow-600 text-white"
                                : "bg-slate-600 text-white"
                            }`}
                          >
                            {project.status}
                          </span>
                        )}
                      </div>

                      {/* Project Details Grid */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Website URL */}
                        {project.websiteUrl && (
                          <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center flex-shrink-0">
                              <span className="text-blue-400">🌐</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-slate-500 mb-1">
                                Website URL
                              </p>
                              <a
                                href={project.websiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-400 hover:text-blue-300 transition-colors break-all"
                              >
                                {project.websiteUrl}
                              </a>
                            </div>
                          </div>
                        )}

                        {/* Embed Token */}
                        {project.embedToken && (
                          <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center flex-shrink-0">
                              <span className="text-blue-400">🔑</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-slate-500 mb-1">
                                Embed Token
                              </p>
                              <div className="flex items-center gap-2">
                                <code className="text-xs text-green-400 bg-slate-900 px-2 py-1 rounded font-mono break-all flex-1">
                                  {project.embedToken}
                                </code>
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(
                                      project.embedToken
                                    );
                                    alert("Token copied to clipboard!");
                                  }}
                                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded transition-colors whitespace-nowrap"
                                >
                                  Copy
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Settings Section */}
                      {project.settings && (
                        <div className="mt-6">
                          <div className="flex items-center gap-2 mb-4">
                            <span className="text-blue-400">⚙️</span>
                            <h4 className="text-lg font-semibold text-white">
                              Settings
                            </h4>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 bg-slate-900/50 rounded-lg p-4">
                            {/* Time Spent Settings */}
                            {project.settings.timeSpentEnabled !==
                              undefined && (
                              <div className="space-y-2">
                                <p className="text-xs text-slate-500 uppercase tracking-wider">
                                  Time Tracking
                                </p>
                                <div className="flex items-center gap-2">
                                  <div
                                    className={`w-2 h-2 rounded-full ${
                                      project.settings.timeSpentEnabled
                                        ? "bg-green-500"
                                        : "bg-red-500"
                                    }`}
                                  />
                                  <span className="text-white text-sm">
                                    {project.settings.timeSpentEnabled
                                      ? "Enabled"
                                      : "Disabled"}
                                  </span>
                                </div>
                                {project.settings.timeSpentSeconds !==
                                  undefined && (
                                  <p className="text-slate-400 text-sm">
                                    {project.settings.timeSpentSeconds}s
                                    threshold
                                  </p>
                                )}
                              </div>
                            )}

                            {/* Exit Intent */}
                            {project.settings.exitIntentEnabled !==
                              undefined && (
                              <div className="space-y-2">
                                <p className="text-xs text-slate-500 uppercase tracking-wider">
                                  Exit Intent
                                </p>
                                <div className="flex items-center gap-2">
                                  <div
                                    className={`w-2 h-2 rounded-full ${
                                      project.settings.exitIntentEnabled
                                        ? "bg-green-500"
                                        : "bg-red-500"
                                    }`}
                                  />
                                  <span className="text-white text-sm">
                                    {project.settings.exitIntentEnabled
                                      ? "Enabled"
                                      : "Disabled"}
                                  </span>
                                </div>
                              </div>
                            )}

                            {/* Discount Settings */}
                            {(project.settings.discountType ||
                              project.settings.discountValue) && (
                              <div className="space-y-2">
                                <p className="text-xs text-slate-500 uppercase tracking-wider">
                                  Discount
                                </p>
                                <p className="text-white text-sm">
                                  {project.settings.discountType === "fixed"
                                    ? "$"
                                    : ""}
                                  {project.settings.discountValue}
                                  {project.settings.discountType ===
                                  "percentage"
                                    ? "%"
                                    : ""}{" "}
                                  {project.settings.discountType}
                                </p>
                              </div>
                            )}

                            {/* Coupon Code */}
                            {project.settings.couponCode && (
                              <div className="space-y-2">
                                <p className="text-xs text-slate-500 uppercase tracking-wider">
                                  Coupon Code
                                </p>
                                <div className="flex items-center gap-2">
                                  <code className="text-sm text-yellow-400 bg-slate-800 px-2 py-1 rounded font-mono">
                                    {project.settings.couponCode}
                                  </code>
                                  <button
                                    onClick={() => {
                                      navigator.clipboard.writeText(
                                        project.settings.couponCode
                                      );
                                      alert("Coupon code copied!");
                                    }}
                                    className="text-blue-400 hover:text-blue-300 text-xs"
                                  >
                                    Copy
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* Coupon Expiry */}
                            {project.settings.couponExpiryDays !==
                              undefined && (
                              <div className="space-y-2">
                                <p className="text-xs text-slate-500 uppercase tracking-wider">
                                  Coupon Expiry
                                </p>
                                <p className="text-white text-sm">
                                  {project.settings.couponExpiryDays} days
                                </p>
                              </div>
                            )}

                            {/* Timezone */}
                            {project.settings.timezone && (
                              <div className="space-y-2">
                                <p className="text-xs text-slate-500 uppercase tracking-wider">
                                  Timezone
                                </p>
                                <p className="text-white text-sm">
                                  {project.settings.timezone}
                                </p>
                              </div>
                            )}

                            {/* Excluded Referrers */}
                            {project.settings.excludedReferrersMode && (
                              <div className="space-y-2 col-span-full">
                                <p className="text-xs text-slate-500 uppercase tracking-wider">
                                  Referrer Filter
                                </p>
                                <div className="flex items-center gap-2">
                                  <span className="text-white text-sm capitalize">
                                    {project.settings.excludedReferrersMode}
                                  </span>
                                  {project.settings.excludedReferrers &&
                                    project.settings.excludedReferrers.length >
                                      0 && (
                                      <span className="text-slate-400 text-sm">
                                        (
                                        {
                                          project.settings.excludedReferrers
                                            .length
                                        }{" "}
                                        referrers)
                                      </span>
                                    )}
                                </div>
                                {project.settings.excludedReferrers &&
                                  project.settings.excludedReferrers.length >
                                    0 && (
                                    <div className="flex flex-wrap gap-2 mt-2">
                                      {project.settings.excludedReferrers.map(
                                        (ref, i) => (
                                          <span
                                            key={i}
                                            className="px-2 py-1 bg-slate-800 text-slate-300 text-xs rounded"
                                          >
                                            {ref}
                                          </span>
                                        )
                                      )}
                                    </div>
                                  )}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Team Members Section */}
                      {project.members && project.members.length > 0 && (
                        <div className="mt-6">
                          <div className="flex items-center gap-2 mb-4">
                            <Users className="w-5 h-5 text-blue-400" />
                            <h4 className="text-lg font-semibold text-white">
                              Team Members
                            </h4>
                            <span className="text-slate-500 text-sm">
                              ({project.members.length})
                            </span>
                          </div>

                          <div className="space-y-2">
                            {project.members.map((member, i) => (
                              <div
                                key={i}
                                className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                                    <Users className="w-4 h-4 text-white" />
                                  </div>
                                  <div>
                                    {member.userName && (
                                      <p className="text-white font-medium text-sm">
                                        {member.userName}
                                      </p>
                                    )}
                                    {member.userEmail && (
                                      <p className="text-slate-400 text-xs">
                                        {member.userEmail}
                                      </p>
                                    )}
                                    {!member.userName && !member.userEmail && (
                                      <p className="text-slate-400 text-sm">
                                        User ID: {member.userId}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <span
                                    className={`px-2 py-1 rounded text-xs font-medium ${
                                      member.role === "owner"
                                        ? "bg-purple-600 text-white"
                                        : member.role === "admin"
                                        ? "bg-blue-600 text-white"
                                        : "bg-slate-600 text-white"
                                    }`}
                                  >
                                    {member.role}
                                  </span>
                                  {member.addedAt && (
                                    <p className="text-slate-500 text-xs mt-1">
                                      Added{" "}
                                      {new Date(
                                        member.addedAt
                                      ).toLocaleDateString()}
                                    </p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Created/Updated timestamps */}
                      <div className="flex items-center gap-4 mt-6 pt-4 border-t border-slate-700 text-xs text-slate-500">
                        {project.createdAt && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Created:{" "}
                            {new Date(project.createdAt).toLocaleDateString()}
                          </span>
                        )}
                        {project.updatedAt && (
                          <span>
                            Updated:{" "}
                            {new Date(project.updatedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Database className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">No projects found</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "statistics" && (
          <div>
            <h2 className="text-3xl font-semibold mb-6">Statistics Overview</h2>

            {data.statistics.length === 0 ? (
              <div className="bg-slate-900 rounded-xl p-12 text-center border border-slate-800">
                <TrendingUp size={48} className="mx-auto mb-4 text-slate-600" />
                <p className="text-slate-400 text-lg">
                  No statistics available yet
                </p>
              </div>
            ) : (
              <div>
                {data.statistics.map((stat) => {
                  const activeCoupons =
                    stat.coupons?.filter((c) => !c.isUsed).length || 0;
                  const usedCoupons =
                    stat.coupons?.filter((c) => c.isUsed).length || 0;
                  const conversionRate =
                    stat.totalGameViews > 0
                      ? (
                          (stat.totalGameCompletions / stat.totalGameViews) *
                          100
                        ).toFixed(1)
                      : 0;

                  return (
                    <div key={stat._id} className="mb-8">
                      <h3 className="text-xl font-semibold mb-4 text-slate-400">
                        {stat.projectId?.websiteUrl || "Project Statistics"}
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
                          <div className="flex items-center gap-3 mb-2">
                            <Eye size={24} className="text-blue-600" />
                            <h3 className="text-sm text-slate-400 font-medium">
                              Total Page Views
                            </h3>
                          </div>
                          <p className="text-3xl font-bold">
                            {stat.totalPageViews?.toLocaleString() || 0}
                          </p>
                        </div>

                        <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
                          <div className="flex items-center gap-3 mb-2">
                            <Users size={24} className="text-green-600" />
                            <h3 className="text-sm text-slate-400 font-medium">
                              Total Game Views
                            </h3>
                          </div>
                          <p className="text-3xl font-bold">
                            {stat.totalGameViews?.toLocaleString() || 0}
                          </p>
                        </div>

                        <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
                          <div className="flex items-center gap-3 mb-2">
                            <Award size={24} className="text-amber-600" />
                            <h3 className="text-sm text-slate-400 font-medium">
                              Game Completions
                            </h3>
                          </div>
                          <p className="text-3xl font-bold">
                            {stat.totalGameCompletions?.toLocaleString() || 0}
                          </p>
                          <p className="text-sm text-slate-500">
                            {conversionRate}% conversion
                          </p>
                        </div>

                        <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
                          <div className="flex items-center gap-3 mb-2">
                            <Ticket size={24} className="text-pink-600" />
                            <h3 className="text-sm text-slate-400 font-medium">
                              Active Coupons
                            </h3>
                          </div>
                          <p className="text-3xl font-bold">{activeCoupons}</p>
                          <p className="text-sm text-slate-500">
                            {usedCoupons} used
                          </p>
                        </div>
                      </div>

                      {stat.dailyStats && stat.dailyStats.length > 0 && (
                        <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
                          <h3 className="text-lg font-semibold mb-4">
                            Daily Trend (Last 7 Days)
                          </h3>
                          <ResponsiveContainer width="100%" height={300}>
                            <LineChart
                              data={stat.dailyStats.slice(0, 7).reverse()}
                            >
                              <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#334155"
                              />
                              <XAxis
                                dataKey="date"
                                stroke="#94a3b8"
                                tickFormatter={(date) =>
                                  new Date(date).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                  })
                                }
                              />
                              <YAxis stroke="#94a3b8" />
                              <Tooltip
                                contentStyle={{
                                  background: "#1e293b",
                                  border: "1px solid #334155",
                                  borderRadius: "0.5rem",
                                }}
                              />
                              <Legend />
                              <Line
                                type="monotone"
                                dataKey="pageViews"
                                stroke="#3b82f6"
                                strokeWidth={2}
                                name="Page Views"
                              />
                              <Line
                                type="monotone"
                                dataKey="gameViews"
                                stroke="#10b981"
                                strokeWidth={2}
                                name="Game Views"
                              />
                              <Line
                                type="monotone"
                                dataKey="gameCompletions"
                                stroke="#f59e0b"
                                strokeWidth={2}
                                name="Completions"
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
