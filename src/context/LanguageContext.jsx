import React, { createContext, useContext, useState, useEffect } from "react";

const LanguageContext = createContext(null);
const STORAGE_KEY = "ruralbiz_language";

export const translations = {
  en: {
    brandSubtitle: "Smart AI-Driven Rural Advisory",
    dashboard: "Dashboard",
    overview: "Overview",
    locationIntelligence: "Location Intelligence",
    advisor: "Business Advisor",
    marketAnalysis: "Market Analysis",
    financialPlanner: "Financial Planner",
    loanCalculator: "Loan Calculator",
    govtSchemes: "Government Schemes",
    myReports: "My Reports",
    profile: "My Profile",
    settings: "Settings",
    signOut: "Sign Out",
    welcome: "Welcome to RuralBiz AI",
    subWelcome: "Smart AI-Driven Hyper-Local Business Advisory for Tamil Nadu Rural Entrepreneurs",
    selectedLocation: "Selected District",
    quickActions: "Core Advisory Modules",
  },
  ta: {
    brandSubtitle: "கிராமப்புற தொழில் முனைவோர் ஆலோசகர்",
    dashboard: "முகப்பு கட்டுப்பாட்டு அறை",
    overview: "மேலோட்டம்",
    locationIntelligence: "இருப்பிட நுண்ணறிவு",
    advisor: "செயற்கை நுண்ணறிவு ஆலோசகர்",
    marketAnalysis: "சந்தை பகுப்பாய்வு",
    financialPlanner: "நிதி திட்டமிடுபவர்",
    loanCalculator: "கடன் தவணை கணக்கீடு",
    govtSchemes: "அரசு மானிய திட்டங்கள்",
    myReports: "எனது தொழில் அறிக்கைகள்",
    profile: "சுயவிவரம்",
    settings: "அமைப்புகள்",
    signOut: "வெளியேறு",
    welcome: "RuralBiz AI-க்கு நல்வரவு",
    subWelcome: "தமிழ்நாடு கிராமப்புற தொழில் முனைவோருக்கான அறிவார்ந்த வணிக வழிகாட்டி",
    selectedLocation: "தேர்ந்தெடுக்கப்பட்ட மாவட்டம்",
    quickActions: "முக்கிய வழிகாட்டி சேவைகள்",
  },
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      console.error(e);
    }
  }, [lang]);

  const toggleLanguage = () => {
    setLang((prev) => (prev === "en" ? "ta" : "en"));
  };

  const t = translations[lang] || translations.en;

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};

export default LanguageContext;
