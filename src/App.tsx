import { useState, useEffect } from "react";
import { LoginScreen } from "./components/LoginScreen";
import { Chatbot } from "./components/Chatbot";
import { SignupScreen } from "./components/SignupScreen";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { AptitudeAssessment } from "./components/AptitudeAssessment";
import { AspirationsForm } from "./components/AspirationsForm";
import { SkillsExperienceForm } from "./components/SkillsExperienceForm";
import { ResultsPage } from "./components/ResultsPage";
import { AdminDashboard } from "./components/AdminDashboard";
import {
  serverUrl,
  getAuthHeaders,
  trackInteraction,
  saveAssessmentProgress,
  saveAssessmentResults,
} from "./lib/supabaseClient";

type Step =
  | "login"
  | "signup"
  | "welcome"
  | "aptitude"
  | "aspirations"
  | "skills"
  | "results"
  | "admin";

interface UserProfile {
  aptitudes: Record<string, number>;
  interests: string[];
  values: string[];
  goals: string;
  timeframe: string;
  education: string;
  experience: string;
  skills: string[];
  certifications: string;
}

interface UserAuth {
  id: string;
  name: string;
  email: string;
  accessToken: string;
  sessionId?: string;
}

export default function App() {
  const [currentStep, setCurrentStep] = useState<Step>("login");
  const [userAuth, setUserAuth] = useState<UserAuth | null>(null);
  const [userProfile, setUserProfile] = useState<Partial<UserProfile>>({});

  // ✅ Load user from localStorage on app start
  useEffect(() => {
    const savedUser = localStorage.getItem("career_user");
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUserAuth(parsedUser);
      setCurrentStep("welcome");
    }
  }, []);

  const handleLogin = (user: {
    id: string;
    email: string;
    name: string;
    accessToken: string;
    sessionId: string;
  }) => {
    setUserAuth(user);
    localStorage.setItem("career_user", JSON.stringify(user)); // ✅ persist login
    setCurrentStep("welcome");
  };

  const handleSignup = (user: { id: string; email: string; name: string }) => {
    setUserAuth({ ...user, accessToken: "", sessionId: "" });
    setCurrentStep("login");
  };

  const handleLogout = async () => {
    if (userAuth?.accessToken && userAuth?.sessionId) {
      try {
        await fetch(`${serverUrl}/auth/signout`, {
          method: "POST",
          headers: getAuthHeaders(userAuth.accessToken),
          body: JSON.stringify({ sessionId: userAuth.sessionId }),
        });
      } catch (error) {
        console.error("Logout error:", error);
      }
    }

    localStorage.removeItem("career_user");
    setUserAuth(null);
    setUserProfile({});
    setCurrentStep("login");
  };

  const handleStart = () => {
    if (userAuth?.accessToken) {
      trackInteraction(userAuth.accessToken, "started_assessment", "welcome");
    }
    setCurrentStep("aptitude");
  };

  const handleAptitudeComplete = async (aptitudes: Record<string, number>) => {
    const updatedProfile = { ...userProfile, aptitudes };
    setUserProfile(updatedProfile);

    if (userAuth?.accessToken) {
      await saveAssessmentProgress(
        userAuth.accessToken,
        updatedProfile,
        "aptitude_completed"
      );
      await trackInteraction(
        userAuth.accessToken,
        "completed_step",
        "aptitude",
        { aptitudes }
      );
    }
    setCurrentStep("aspirations");
  };

  const handleAspirationsComplete = async (data: {
    interests: string[];
    values: string[];
    goals: string;
    timeframe: string;
  }) => {
    const updatedProfile = { ...userProfile, ...data };
    setUserProfile(updatedProfile);

    if (userAuth?.accessToken) {
      await saveAssessmentProgress(
        userAuth.accessToken,
        updatedProfile,
        "aspirations_completed"
      );
      await trackInteraction(
        userAuth.accessToken,
        "completed_step",
        "aspirations",
        data
      );
    }
    setCurrentStep("skills");
  };

  const handleSkillsComplete = async (data: {
    education: string;
    experience: string;
    skills: string[];
    certifications: string;
  }) => {
    const updatedProfile = { ...userProfile, ...data };
    setUserProfile(updatedProfile);

    if (userAuth?.accessToken) {
      await saveAssessmentProgress(
        userAuth.accessToken,
        updatedProfile,
        "skills_completed"
      );
      await trackInteraction(
        userAuth.accessToken,
        "completed_step",
        "skills",
        data
      );
    }
    setCurrentStep("results");
  };

  const handleRestart = async () => {
    if (userAuth?.accessToken) {
      await trackInteraction(
        userAuth.accessToken,
        "restarted_assessment",
        "welcome"
      );
    }
    setUserProfile({});
    setCurrentStep("welcome");
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* 🧠 Secret Admin Button - Triple click top-left corner */}
      <button
        onClick={(e) => {
          if (e.detail === 3) setCurrentStep("admin");
        }}
        className="fixed top-2 left-2 w-8 h-8 opacity-0 hover:opacity-10 transition-opacity z-50"
        title="Triple-click for admin"
      >
        📊
      </button>

      {/* 🔹 Main App Flow */}
      {currentStep === "admin" && <AdminDashboard />}
      {currentStep === "login" && (
        <LoginScreen
          onLogin={handleLogin}
          onSwitchToSignup={() => setCurrentStep("signup")}
        />
      )}
      {currentStep === "signup" && (
        <SignupScreen
          onSignup={handleSignup}
          onSwitchToLogin={() => setCurrentStep("login")}
        />
      )}
      {currentStep === "welcome" && (
        <WelcomeScreen
          onStart={handleStart}
          onLogout={handleLogout}
          userName={userAuth?.name}
        />
      )}
      {currentStep === "aptitude" && (
        <div className="p-6 pt-12">
          <AptitudeAssessment
            onComplete={handleAptitudeComplete}
            onBack={() => setCurrentStep("welcome")}
          />
        </div>
      )}
      {currentStep === "aspirations" && (
        <div className="p-6 pt-12">
          <AspirationsForm
            onComplete={handleAspirationsComplete}
            onBack={() => setCurrentStep("aptitude")}
          />
        </div>
      )}
      {currentStep === "skills" && (
        <div className="p-6 pt-12">
          <SkillsExperienceForm
            onComplete={handleSkillsComplete}
            onBack={() => setCurrentStep("aspirations")}
          />
        </div>
      )}
      {currentStep === "results" && (
        <ResultsPage
          userProfile={userProfile as UserProfile}
          onRestart={handleRestart}
          accessToken={userAuth?.accessToken}
        />
      )}

      {/* 🤖 Chatbot always visible at top-right */}
      <div className="fixed top-4 right-4 z-50">
        <Chatbot />
      </div>
    </div>
  );
}
