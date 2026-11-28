import React, { useState } from "react";
import { X, Lock, Mail, User, ShieldCheck, AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: "signin" | "signup";
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = "signin",
}) => {
  const { signin, signup } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "signup") {
      if (!fullName.trim()) {
        setError("Full name is required.");
        return;
      }
      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      if (!termsAccepted) {
        setError("Please acknowledge the terms and privacy policy.");
        return;
      }

      setIsLoading(true);
      const res = await signup(fullName, email, password);
      setIsLoading(false);
      if (res.success) {
        onClose();
      } else {
        setError(res.error || "Registration failed.");
      }
    } else {
      if (!email.trim() || !password.trim()) {
        setError("Please enter your email and password.");
        return;
      }

      setIsLoading(true);
      const res = await signin(email, password);
      setIsLoading(false);
      if (res.success) {
        onClose();
      } else {
        setError(res.error || "Sign in failed.");
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-surface rounded-xl border border-border shadow-lg w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header Banner */}
        <div className="bg-surface-muted px-6 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary text-white flex items-center justify-center font-bold text-xs">
              TV
            </div>
            <div>
              <h2 className="text-sm font-bold text-text-primary">
                {mode === "signin" ? "Sign in to TalentVerity" : "Create Enterprise Account"}
              </h2>
              <p className="text-[11px] text-text-secondary">Intelligence grounded in evidence</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-surface text-text-muted hover:text-text-primary transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 border-b border-border text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`py-3 text-center transition-colors ${
              mode === "signin"
                ? "border-b-2 border-primary text-primary font-bold bg-selected/30"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`py-3 text-center transition-colors ${
              mode === "signup"
                ? "border-b-2 border-primary text-primary font-bold bg-selected/30"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-[#FDE8E8] border border-error/20 flex items-start gap-2.5 text-error text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {mode === "signup" && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-secondary" />
                <span>Full Name</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Jane Doe"
                required
                className="w-full px-3 py-2 bg-surface rounded-lg border border-border text-xs text-text-primary placeholder:text-text-muted focus:outline-hidden focus:border-secondary transition-colors"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-secondary" />
              <span>Email Address</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              required
              className="w-full px-3 py-2 bg-surface rounded-lg border border-border text-xs text-text-primary placeholder:text-text-muted focus:outline-hidden focus:border-secondary transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-secondary" />
              <span>Password</span>
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full px-3 py-2 bg-surface rounded-lg border border-border text-xs text-text-primary placeholder:text-text-muted focus:outline-hidden focus:border-secondary transition-colors"
            />
            {mode === "signup" && (
              <span className="text-[10px] text-text-muted">Must be at least 8 characters.</span>
            )}
          </div>

          {mode === "signup" && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-secondary" />
                <span>Confirm Password</span>
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-3 py-2 bg-surface rounded-lg border border-border text-xs text-text-primary placeholder:text-text-muted focus:outline-hidden focus:border-secondary transition-colors"
              />
            </div>
          )}

          {mode === "signup" && (
            <label className="flex items-start gap-2 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 rounded border-border text-primary focus:ring-0"
              />
              <span className="text-[11px] text-text-secondary leading-tight">
                I acknowledge the evidence-grounded terms of service and multi-tenant data privacy policy.
              </span>
            </label>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <span>{mode === "signin" ? "Sign In" : "Create Account"}</span>
            )}
          </button>
        </form>

        {/* Footer Security Guarantee */}
        <div className="bg-surface-muted/50 p-3 border-t border-border flex items-center justify-center gap-1.5 text-[11px] text-text-muted">
          <ShieldCheck className="w-3.5 h-3.5 text-success" />
          <span>Strict workspace tenant isolation & bcrypt hash encryption</span>
        </div>
      </div>
    </div>
  );
};
