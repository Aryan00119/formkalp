'use client';

import React, { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export default function AccountModals() {
  const { isAuthOpen, authMode, closeAuth, loginUser, signupUser } = useStore();

  const [mode, setMode] = useState<'login' | 'signup'>(authMode);
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  useEffect(() => {
    setMode(authMode);
  }, [authMode, isAuthOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isAuthOpen) {
        closeAuth();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAuthOpen, closeAuth]);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    if (mode === 'signup') {
      signupUser(nameInput.trim() || 'FormKalp Collector', emailInput.trim(), phoneInput.trim());
    } else {
      loginUser(emailInput.trim());
    }
    setPasswordInput('');
  };

  if (!isAuthOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[3150] bg-[#051F20]/60 backdrop-blur-md flex items-center justify-center p-4"
      onClick={closeAuth}
      role="dialog"
      aria-modal="true"
      aria-label="Account Authentication"
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white border border-[#8EB69B]/50 shadow-2xl overflow-hidden text-[#051F20]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DAF1DE] text-[#163832] text-[10px] font-semibold uppercase tracking-widest mb-2">
                <Sparkles size={11} />
                FormKalp Account
              </div>
              <h2 className="text-2xl font-semibold text-[#051F20]">
                {mode === 'login' ? 'Welcome back' : 'Create your account'}
              </h2>
              <p className="text-xs text-[#235347] mt-1">
                {mode === 'login'
                  ? 'Sign in to track orders, manage addresses, and view your wishlist.'
                  : 'Join FormKalp to save favorites, addresses, and track custom fabrications.'}
              </p>
            </div>
            <button
              type="button"
              onClick={closeAuth}
              aria-label="Close authentication modal"
              className="w-9 h-9 rounded-xl bg-[#F7FBF8] hover:bg-[#DAF1DE] flex items-center justify-center text-[#051F20] transition shrink-0"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F4FAF6] border border-[#DAF1DE]">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2 rounded-lg text-xs font-semibold transition ${
                mode === 'login' ? 'bg-[#051F20] text-white' : 'text-[#235347]'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`py-2 rounded-lg text-xs font-semibold transition ${
                mode === 'signup' ? 'bg-[#051F20] text-white' : 'text-[#235347]'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#235347] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Aryan Nair"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/50 text-sm focus:outline-none focus:border-[#163832]"
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#235347] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="aryan@formkalp.com"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/50 text-sm focus:outline-none focus:border-[#163832]"
              />
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#235347] mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="+91 98110 24501"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/50 text-sm focus:outline-none focus:border-[#163832]"
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#235347] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/50 text-sm focus:outline-none focus:border-[#163832]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-sm font-semibold transition"
            >
              {mode === 'login' ? 'Sign In →' : 'Create Account →'}
            </button>
          </form>

          <div className="pt-3 border-t border-[#DAF1DE] text-center">
            <button
              type="button"
              onClick={() => loginUser('aryan@formkalp.com', 'Aryan Nair')}
              className="text-xs font-semibold text-[#163832] hover:text-[#051F20] underline underline-offset-4"
            >
              Quick Demo Sign In (Aryan Nair)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
