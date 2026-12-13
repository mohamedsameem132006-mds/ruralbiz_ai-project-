import React, { useState } from "react";
import { User, Mail, Phone, MapPin, Building, Globe2, Save, ShieldCheck } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { useLocation } from "../../context/LocationContext";
import { TAMIL_NADU_DISTRICTS } from "../../data/tamilNaduLocations";

export const Profile = () => {
  const { userProfile, currentUser, updateProfileData } = useAuth();
  const { selectedLocation, setDistrict, setTaluk, currentTaluks } = useLocation();

  const [formData, setFormData] = useState({
    fullName: userProfile?.fullName || currentUser?.displayName || "Rural Entrepreneur",
    phone: userProfile?.phone || "",
    district: selectedLocation.districtName || "Coimbatore",
    taluk: selectedLocation.taluk || "Pollachi",
    village: selectedLocation.village || "",
    state: "Tamil Nadu",
  });

  const [saved, setSaved] = useState(false);

  const handleDistrictChange = (e) => {
    const distName = e.target.value;
    const distObj = TAMIL_NADU_DISTRICTS.find((d) => d.name === distName);
    if (distObj) {
      setDistrict(distObj.id);
      setFormData({
        ...formData,
        district: distObj.name,
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfileData(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          My Profile & Enterprise Location
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your enterprise jurisdiction across Tamil Nadu to synchronize subsidy recommendations.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
        <div className="flex items-center space-x-4 border-b border-slate-100 dark:border-slate-800 pb-6">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 dark:bg-emerald-600 text-emerald-400 dark:text-white font-black text-2xl flex items-center justify-center shadow-md">
            {(formData.fullName || "E").charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{formData.fullName || "Rural Entrepreneur"}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{currentUser?.email || "entrepreneur@ruralbiz.ai"}</p>
            <span className="inline-flex items-center space-x-1.5 mt-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified Entrepreneur Account</span>
            </span>
          </div>
        </div>

        {saved && (
          <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-xl text-xs font-semibold">
            Profile & jurisdiction successfully updated!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full py-2.5 px-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={currentUser?.email || ""}
                className="w-full py-2.5 px-3.5 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-500 dark:text-slate-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="e.g. 9876543210"
                className="w-full py-2.5 px-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">State</label>
              <input
                type="text"
                disabled
                value={formData.state}
                className="w-full py-2.5 px-3.5 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-slate-300"
              />
            </div>

            {/* District Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                District (All 38 Districts)
              </label>
              <select
                value={formData.district}
                onChange={handleDistrictChange}
                className="w-full py-2.5 px-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {TAMIL_NADU_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.zone} TN)
                  </option>
                ))}
              </select>
            </div>

            {/* Taluk Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Taluk / Block</label>
              <select
                value={formData.taluk}
                onChange={(e) => {
                  setFormData({ ...formData, taluk: e.target.value });
                  setTaluk(e.target.value);
                }}
                className="w-full py-2.5 px-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {currentTaluks.map((t) => (
                  <option key={t} value={t}>
                    {t} Taluk
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Village / Gram Panchayat / Industrial Estate
              </label>
              <input
                type="text"
                value={formData.village}
                onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                placeholder="e.g. Local Gram Panchayat / SIDCO estate"
                className="w-full py-2.5 px-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all flex items-center space-x-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Profile & Location</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
