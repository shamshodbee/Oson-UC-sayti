"use client";
import { useEffect, useState } from "react";
import { X, CheckCircle2, ShieldCheck, Crown, AlertCircle } from "lucide-react";
import { PACKAGES, Pkg, fmt } from "./data";

type Props = { open: boolean; onClose: () => void; initialPkg: Pkg | null };
type Errors = Partial<Record<"password" | "email" | "pubgId" | "form", string>>;

export default function OrderModal({ open, onClose, initialPkg }: Props) {
  const [pkg, setPkg] = useState<Pkg | null>(initialPkg);
  const [changing, setChanging] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pubgId, setPubgId] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    if (open) {
      setPkg(initialPkg);
      setChanging(false);
      setServerError("");
    }
  }, [open, initialPkg]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const errors: Errors = {};
  if (!email.trim()) errors.email = "Email manzilingizni kiriting";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
    errors.email = "Email manzili noto'g'ri formatda";
  }
  if (password.trim().length < 4) {
    errors.password = "Parol kamida 4 ta belgidan iborat bo'lishi kerak";
  }
  if (pubgId && !/^\d{6,12}$/.test(pubgId)) {
    errors.pubgId = "PUBG ID faqat raqamlardan iborat (6-12 ta raqam)";
  }
  if (pkg && !pubgId) {
    errors.pubgId = "UC buyurtma qilish uchun PUBG Mobile ID majburiy";
  }

  const show = (k: keyof Errors) => touched[k] && errors[k];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true, pubgId: true });
    if (Object.keys(errors).length) return;
    setLoading(true);
    setServerError("");
    const id = `#FUC-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password: password.trim(),
          pubgId,
          selectedPackage: pkg ? `${fmt(pkg.uc)} UC` : null,
          orderId: id,
        }),
      });
      if (!res.ok) throw new Error();
      setOrderId(id);
    } catch {
      setServerError("Yuborishda xatolik yuz berdi. Iltimos, qayta urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setOrderId(null);
    setEmail("");
    setPassword("");
    setPubgId("");
    setTouched({});
    onClose();
  };

  const field = (err?: string | false) =>
    `w-full rounded-xl bg-obsidian border px-4 py-3 text-sm outline-none placeholder:text-slate-600 focus:border-neon focus:ring-2 focus:ring-neon/20 ${
      err ? "border-red-500/70" : "border-line"
    }`;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm"
          onMouseDown={(e) => e.target === e.currentTarget && reset()}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            className="glass relative w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-line shadow-[0_0_60px_-15px_rgba(245,158,11,.35)] p-6"
          >
            <button
              onClick={reset}
              aria-label="Yopish"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-line"
            >
              <X size={20} />
            </button>

            {orderId ? (
              <div className="text-center py-6">
                <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full bg-gold/15 ring-8 ring-gold/10">
                  <CheckCircle2 className="text-gold" size={44} />
                </div>
                <h3 className="font-display text-3xl font-bold text-white">
                  Muvaffaqiyatli yuborildi!
                </h3>
                <div className="mx-auto my-5 inline-block rounded-xl border border-gold/40 bg-gold/10 px-5 py-2 font-display text-2xl font-bold tracking-wider text-gold">
                  {orderId}
                </div>
                <p className="text-sm text-slate-400">
                  Tez orada ko&apos;rsatilgan Gmail manzilingizga xabar yuboramiz.
                </p>
                <button
                  onClick={reset}
                  className="mt-6 w-full rounded-xl bg-gradient-to-r from-gold to-ember py-3 font-bold text-obsidian"
                >
                  Yopish
                </button>
              </div>
            ) : (
              <form onSubmit={submit} method="post" noValidate>
                <h2
                  id="modal-title"
                  className="font-display text-2xl font-bold text-white pr-8"
                >
                  Ro&apos;yxatdan o&apos;tish va Buyurtma
                </h2>

                {pkg && !changing && (
                  <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-gold/40 bg-gold/10 p-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-gold to-ember text-obsidian">
                        <Crown size={20} />
                      </span>
                      <div>
                        <div className="font-display text-xl font-bold leading-none text-white">
                          {fmt(pkg.uc)} UC
                        </div>
                        <div className="text-xs text-gold">
                          {fmt(pkg.price)} so&apos;m
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setChanging(true)}
                        className="rounded-lg border border-line px-2.5 py-1.5 hover:border-neon hover:text-neon"
                      >
                        O&apos;zgartirish
                      </button>
                      <button
                        type="button"
                        onClick={() => setPkg(null)}
                        className="rounded-lg border border-line px-2.5 py-1.5 hover:border-red-500 hover:text-red-400"
                      >
                        Olib tashlash
                      </button>
                    </div>
                  </div>
                )}

                {changing && (
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {PACKAGES.map((p) => (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => {
                          setPkg(p);
                          setChanging(false);
                        }}
                        className={`rounded-lg border py-2 text-sm font-semibold hover:border-neon ${
                          pkg?.id === p.id
                            ? "border-gold text-gold"
                            : "border-line"
                        }`}
                      >
                        {fmt(p.uc)}
                      </button>
                    ))}
                  </div>
                )}

                {!pkg && !changing && (
                  <button
                    type="button"
                    onClick={() => setChanging(true)}
                    className="mt-4 w-full rounded-xl border border-dashed border-line py-2.5 text-sm text-slate-400 hover:border-gold hover:text-gold"
                  >
                    UC paketini tanlash (ixtiyoriy)
                  </button>
                )}

                <div className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1.5 block text-sm font-medium"
                    >
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                      placeholder="example@gmail.com"
                      className={field(show("email"))}
                    />
                    {show("email") && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-red-400">
                        <AlertCircle size={12} />
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="password"
                      className="mb-1.5 block text-sm font-medium"
                    >
                      Paroli
                    </label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onBlur={() =>
                        setTouched((t) => ({ ...t, password: true }))
                      }
                      placeholder="********"
                      className={field(show("password"))}
                    />
                    {show("password") && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-red-400">
                        <AlertCircle size={12} />
                        {errors.password}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="pubg"
                      className="mb-1.5 block text-sm font-medium"
                    >
                      PUBG ID{" "}
                      {!pkg && (
                        <span className="text-slate-500">(ixtiyoriy)</span>
                      )}
                    </label>
                    <input
                      id="pubg"
                      name="pubg-id"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={pubgId}
                      onChange={(e) =>
                        setPubgId(e.target.value.replace(/\D/g, ""))
                      }
                      onBlur={() => setTouched((t) => ({ ...t, pubgId: true }))}
                      placeholder="Masalan, 5123456789"
                      className={field(show("pubgId"))}
                    />
                    {show("pubgId") && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-red-400">
                        <AlertCircle size={12} />
                        {errors.pubgId}
                      </p>
                    )}
                  </div>
                </div>

                <p className="mt-4 flex gap-2 text-xs leading-relaxed text-slate-500">
                  <ShieldCheck size={16} className="mt-0.5 shrink-0 text-neon" />
                  Ma&apos;lumotlaringiz faqat siz bilan Gmail orqali
                  bog&apos;lanish va buyurtmani yetkazish uchun ishlatiladi.
                </p>
                {serverError && (
                  <p className="mt-3 rounded-lg bg-red-500/10 p-2.5 text-sm text-red-400">
                    {serverError}
                  </p>
                )}

                <button
                  disabled={loading}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold to-ember py-3.5 font-bold text-obsidian shadow-lg shadow-ember/20 hover:brightness-110 disabled:opacity-70"
                >
                  {loading ? "Yuborilmoqda..." : "Tasdiqlash va Yuborish"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}