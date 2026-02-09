import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.jsx";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await login(form);
      navigate("/");
    } catch (err) {
      // error state already handled by hook
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-6 rounded-2xl border border-gray-200 bg-white p-8 text-[#1f2937] shadow-md shadow-[#0f172a0d]">
      <div>
        <h1 className="text-2xl font-semibold">Worklane Giriş</h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#ef4444]">
            {error}
          </p>
        )}
        <div className="space-y-1 text-xs font-semibold uppercase tracking-[0.3em] text-[#475569]">
          <label htmlFor="email">E-posta</label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, email: event.target.value }))
            }
            className="w-full rounded-xl border border-gray-200 bg-[#f8fafc] px-3 py-2 text-sm text-[#0f172a] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
          />
        </div>
        <div className="space-y-1 text-xs font-semibold uppercase tracking-[0.3em] text-[#475569]">
          <label htmlFor="password">Şifre</label>
          <input
            id="password"
            type="password"
            value={form.password}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, password: event.target.value }))
            }
            className="w-full rounded-xl border border-gray-200 bg-[#f8fafc] px-3 py-2 text-sm text-[#0f172a] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0f172a] px-4 py-3 text-sm font-semibold uppercase tracking-[0.4em] text-white transition-colors hover:bg-[#1f2937] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6]"
        >
          {loading ? "Giriş yapılıyor…" : "Giriş Yap"}
        </button>
      </form>
    </div>
  );
}

export default Login;
