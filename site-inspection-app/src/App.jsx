import React, { useState, useRef, useEffect } from "react";
import {
  Building2, Camera, Check, X, FileText, Mail, Printer,
  MapPin, User, ChevronRight, ChevronLeft, Plus, Trash2,
  AlertTriangle, ShieldCheck, Zap, Droplets, Layers, ClipboardList,
  FolderOpen, Loader2, ArrowLeft
} from "lucide-react";

const C = {
  ink: "#14213D",
  inkHover: "#1C2D52",
  paper: "#F2F4F3",
  bg: "#EEF1EE",
  amber: "#FFB627",
  amberHover: "#FFC44D",
  rust: "#E4572E",
  rustBg: "#FBE8E2",
  moss: "#2D9D78",
  mossBg: "#E5F5EE",
  slate: "#6B7580",
  muted: "#9CA8B8",
  border: "#E2E6E2",
  borderStrong: "#D8DDD9",
  white: "#FFFFFF",
};

const CATEGORY_ICONS = {
  Structural: Layers,
  Electrical: Zap,
  Plumbing: Droplets,
  Safety: ShieldCheck,
};

const DEFAULT_CATEGORIES = [
  { id: "structural", name: "Structural", notes: "", status: "unchecked", photos: [] },
  { id: "electrical", name: "Electrical", notes: "", status: "unchecked", photos: [] },
  { id: "plumbing", name: "Plumbing", notes: "", status: "unchecked", photos: [] },
  { id: "safety", name: "Safety", notes: "", status: "unchecked", photos: [] },
];

function genReportId() {
  const d = new Date();
  const y = d.getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `INS-${y}-${rand}`;
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [step, setStep] = useState("details");
  const [companyName, setCompanyName] = useState("");
  const [logo, setLogo] = useState(null);
  const [inspectorName, setInspectorName] = useState("");
  const [clientName, setClientName] = useState("");
  const [siteAddress, setSiteAddress] = useState("");
  const [inspectionType, setInspectionType] = useState("General Inspection");
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [reportId, setReportId] = useState(genReportId());
  const [customCatName, setCustomCatName] = useState("");
  const [savedReports, setSavedReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [ready, setReady] = useState(false);
  const logoInputRef = useRef(null);
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  useEffect(() => {
    (async () => {
      try {
        const result = await window.storage.get("draft");
        if (result?.value) {
          const d = JSON.parse(result.value);
          setCompanyName(d.companyName || "");
          setLogo(d.logo || null);
          setInspectorName(d.inspectorName || "");
          setClientName(d.clientName || "");
          setSiteAddress(d.siteAddress || "");
          setInspectionType(d.inspectionType || "General Inspection");
          setCategories(d.categories || DEFAULT_CATEGORIES);
          if (d.reportId) setReportId(d.reportId);
          if (d.step) setStep(d.step);
        }
      } catch (e) {
        // no draft yet
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const draft = { companyName, logo, inspectorName, clientName, siteAddress, inspectionType, categories, reportId, step };
    window.storage.set("draft", JSON.stringify(draft)).catch(() => {});
  }, [ready, companyName, logo, inspectorName, clientName, siteAddress, inspectionType, categories, reportId, step]);

  const loadSavedReports = async () => {
    setLoadingReports(true);
    try {
      const list = await window.storage.list("report:");
      const items = await Promise.all(
        (list?.keys || []).map(async (k) => {
          try {
            const r = await window.storage.get(k);
            return r?.value ? JSON.parse(r.value) : null;
          } catch {
            return null;
          }
        })
      );
      setSavedReports(items.filter(Boolean).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0)));
    } catch (e) {
      setSavedReports([]);
    } finally {
      setLoadingReports(false);
    }
  };

  const saveCompletedReport = async () => {
    const data = { companyName, logo, inspectorName, clientName, siteAddress, inspectionType, categories, reportId, today, savedAt: Date.now() };
    try {
      await window.storage.set(`report:${reportId}`, JSON.stringify(data));
    } catch (e) {}
  };

  const startNewReport = async () => {
    try {
      await window.storage.delete("draft");
    } catch (e) {}
    setCompanyName("");
    setLogo(null);
    setInspectorName("");
    setClientName("");
    setSiteAddress("");
    setInspectionType("General Inspection");
    setCategories(DEFAULT_CATEGORIES);
    setReportId(genReportId());
    setStep("details");
  };

  const openSavedReport = (r) => {
    setCompanyName(r.companyName || "");
    setLogo(r.logo || null);
    setInspectorName(r.inspectorName || "");
    setClientName(r.clientName || "");
    setSiteAddress(r.siteAddress || "");
    setInspectionType(r.inspectionType || "General Inspection");
    setCategories(r.categories || DEFAULT_CATEGORIES);
    setReportId(r.reportId || genReportId());
    setStep("report");
  };

  const updateCategory = (id, patch) => {
    setCategories((cats) => cats.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handlePhotoUpload = async (id, files) => {
    const urls = await Promise.all(Array.from(files).map(fileToDataUrl));
    updateCategory(id, { photos: [...categories.find((c) => c.id === id).photos, ...urls] });
  };

  const removePhoto = (id, idx) => {
    const cat = categories.find((c) => c.id === id);
    updateCategory(id, { photos: cat.photos.filter((_, i) => i !== idx) });
  };

  const handleLogoUpload = async (file) => {
    if (!file) return;
    const url = await fileToDataUrl(file);
    setLogo(url);
  };

  const addCustomCategory = () => {
    if (!customCatName.trim()) return;
    setCategories((cats) => [
      ...cats,
      { id: `custom-${Date.now()}`, name: customCatName.trim(), notes: "", status: "unchecked", photos: [] },
    ]);
    setCustomCatName("");
  };

  const removeCategory = (id) => setCategories((cats) => cats.filter((c) => c.id !== id));

  const issueCount = categories.filter((c) => c.status === "issue").length;
  const passCount = categories.filter((c) => c.status === "pass").length;

  const emailBody = encodeURIComponent(
    `Inspection Report ${reportId}\nSite: ${siteAddress}\nDate: ${today}\n\n` +
    categories.map((c) => `${c.name}: ${c.status === "issue" ? "ISSUE FOUND" : c.status === "pass" ? "Pass" : "Not checked"}${c.notes ? " — " + c.notes : ""}`).join("\n")
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
        .font-display { font-family: 'Space Grotesk', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        .blueprint-grid {
          background-image: linear-gradient(rgba(242,244,243,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(242,244,243,0.06) 1px, transparent 1px);
          background-size: 24px 24px;
        }
        .si-input {
          width: 100%; border: 1px solid ${C.borderStrong}; border-radius: 8px;
          padding: 10px 12px; font-size: 14px; outline: none; background: ${C.white};
          transition: box-shadow .15s, border-color .15s;
        }
        .si-input:focus { border-color: ${C.amber}; box-shadow: 0 0 0 3px rgba(255,182,39,0.35); }
        .si-btn-primary {
          background: ${C.ink}; color: ${C.white}; border-radius: 8px; padding: 12px; font-weight: 500;
          display: flex; align-items: center; justify-content: center; gap: 8px; border: none; cursor: pointer;
          transition: background .15s;
        }
        .si-btn-primary:hover { background: ${C.inkHover}; }
        .si-btn-amber {
          background: ${C.amber}; color: ${C.ink}; border-radius: 8px; padding: 12px; font-weight: 500;
          display: flex; align-items: center; justify-content: center; gap: 8px; border: none; cursor: pointer;
          transition: background .15s;
        }
        .si-btn-amber:hover { background: ${C.amberHover}; }
        .si-btn-outline {
          background: transparent; color: ${C.ink}; border-radius: 8px; padding: 12px; font-weight: 500;
          display: flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid ${C.borderStrong}; cursor: pointer;
          transition: background .15s;
        }
        .si-btn-outline:hover { background: ${C.paper}; }
        .si-card { background: ${C.white}; border-radius: 16px; border: 1px solid ${C.border}; box-shadow: 0 1px 2px rgba(20,33,61,0.04); }
        .si-photo-drop { border: 2px dashed ${C.borderStrong}; border-radius: 10px; transition: border-color .15s; }
        .si-photo-drop:hover { border-color: ${C.amber}; }
        .si-pill-btn { border-radius: 8px; padding: 8px; font-size: 14px; font-weight: 500; border: 1px solid ${C.borderStrong};
          display: flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; background: ${C.white}; color: ${C.slate};
          transition: all .15s; }
        @media print {
          .no-print { display: none !important; }
          .print-area { box-shadow: none !important; border: none !important; }
          body { background: white !important; }
        }
      `}</style>

      {/* Header */}
      <header className="no-print" style={{ background: C.ink, color: C.paper, position: "relative", overflow: "hidden" }}>
        <div className="blueprint-grid" style={{ position: "absolute", inset: 0 }} />
        <div style={{ position: "relative", maxWidth: 672, margin: "0 auto", padding: "24px 20px" }}>
          <div className="font-mono" style={{ display: "flex", alignItems: "center", gap: 8, color: C.amber, fontSize: 12, textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>
            <ClipboardList size={14} />
            Field Report Tool
          </div>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
            <div>
              <h1 className="font-display" style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.2, margin: 0 }}>Site Inspection</h1>
              <p className="font-mono" style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>{reportId} · {today}</p>
            </div>
            {step !== "reports" && (
              <button
                onClick={() => { setStep("reports"); loadSavedReports(); }}
                className="font-mono"
                style={{
                  display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.paper,
                  border: `1px solid #3A4A6B`, borderRadius: 8, padding: "8px 12px", background: "transparent",
                  cursor: "pointer", flexShrink: 0,
                }}
              >
                <FolderOpen size={14} /> My reports
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Step indicator */}
      {step !== "reports" && (
        <div className="no-print font-mono" style={{ maxWidth: 672, margin: "0 auto", padding: "20px 20px 0", display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
          {["details", "checklist", "report"].map((s, i) => (
            <React.Fragment key={s}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, color: step === s ? C.ink : C.muted, fontWeight: step === s ? 600 : 400 }}>
                <div style={{
                  width: 20, height: 20, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                  border: `1px solid ${step === s ? C.amber : C.muted}`, background: step === s ? C.amber : "transparent", color: step === s ? C.ink : C.muted,
                }}>{i + 1}</div>
                <span style={{ textTransform: "capitalize" }}>{s}</span>
              </div>
              {i < 2 && <div style={{ flex: 1, height: 1, background: C.border }} />}
            </React.Fragment>
          ))}
        </div>
      )}

      <main style={{ maxWidth: 672, margin: "0 auto", padding: "24px 20px" }}>
        {/* Saved reports */}
        {step === "reports" && (
          <div>
            <button
              onClick={() => setStep("details")}
              style={{ display: "flex", alignItems: "center", gap: 6, color: C.slate, fontSize: 14, fontWeight: 500, marginBottom: 16, background: "none", border: "none", cursor: "pointer", padding: 0 }}
            >
              <ArrowLeft size={16} /> Back
            </button>

            {loadingReports ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "64px 0", color: C.muted }}>
                <Loader2 size={20} className="animate-spin" style={{ marginRight: 8 }} /> Loading reports…
              </div>
            ) : savedReports.length === 0 ? (
              <div className="si-card" style={{ padding: 32, textAlign: "center" }}>
                <FolderOpen size={28} style={{ margin: "0 auto 12px", color: C.borderStrong, display: "block" }} />
                <p style={{ color: C.slate, fontSize: 14 }}>No saved reports yet. Complete a checklist and generate a report to see it here.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {savedReports.map((r) => {
                  const issues = (r.categories || []).filter((c) => c.status === "issue").length;
                  return (
                    <button
                      key={r.reportId}
                      onClick={() => openSavedReport(r)}
                      className="si-card"
                      style={{ textAlign: "left", padding: 16, display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", width: "100%" }}
                    >
                      <div>
                        <div className="font-display" style={{ fontWeight: 600, color: C.ink, fontSize: 14 }}>{r.siteAddress || r.companyName || r.reportId}</div>
                        <div className="font-mono" style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{r.reportId} · {r.today}</div>
                      </div>
                      {issues > 0 ? (
                        <span className="font-mono" style={{ fontSize: 12, padding: "2px 8px", borderRadius: 999, background: C.rustBg, color: C.rust, flexShrink: 0 }}>{issues} issue{issues > 1 ? "s" : ""}</span>
                      ) : (
                        <span className="font-mono" style={{ fontSize: 12, padding: "2px 8px", borderRadius: 999, background: C.mossBg, color: C.moss, flexShrink: 0 }}>Clear</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <button onClick={startNewReport} className="si-btn-primary" style={{ width: "100%", marginTop: 16 }}>
              <Plus size={18} /> Start new report
            </button>
          </div>
        )}

        {/* STEP 1: Details */}
        {step === "details" && (
          <div className="si-card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label className="font-mono" style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5, color: C.slate, marginBottom: 8, display: "block" }}>Company logo (optional)</label>
              <button
                onClick={() => logoInputRef.current?.click()}
                className="si-photo-drop"
                style={{ width: 64, height: 64, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", background: "none", cursor: "pointer" }}
              >
                {logo ? <img src={logo} alt="Logo" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Camera size={20} color={C.muted} />}
              </button>
              <input ref={logoInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleLogoUpload(e.target.files[0])} />
            </div>

            <Field label="Company / inspector business name" icon={Building2} value={companyName} onChange={setCompanyName} placeholder="e.g. Hartley Site Inspections" />
            <Field label="Inspector name" icon={User} value={inspectorName} onChange={setInspectorName} placeholder="Your name" />
            <Field label="Client name" icon={User} value={clientName} onChange={setClientName} placeholder="Who is this report for?" />
            <Field label="Site address" icon={MapPin} value={siteAddress} onChange={setSiteAddress} placeholder="123 Job Site Rd" />

            <div>
              <label className="font-mono" style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5, color: C.slate, marginBottom: 8, display: "block" }}>Inspection type</label>
              <select value={inspectionType} onChange={(e) => setInspectionType(e.target.value)} className="si-input">
                <option>General Inspection</option>
                <option>Pre-Purchase Inspection</option>
                <option>Safety Compliance</option>
                <option>Snagging / Handover</option>
                <option>Maintenance Check</option>
              </select>
            </div>

            <button onClick={() => setStep("checklist")} className="si-btn-primary">
              Start checklist <ChevronRight size={18} />
            </button>
          </div>
        )}

        {/* STEP 2: Checklist */}
        {step === "checklist" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.name] || Layers;
              return (
                <div key={cat.id} className="si-card" style={{ padding: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                    <div className="font-display" style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600, color: C.ink }}>
                      <Icon size={18} color={C.slate} />
                      {cat.name}
                    </div>
                    {cat.id.startsWith("custom-") && (
                      <button onClick={() => removeCategory(cat.id)} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted }}>
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                    <button
                      onClick={() => updateCategory(cat.id, { status: "pass" })}
                      className="si-pill-btn"
                      style={{ flex: 1, background: cat.status === "pass" ? C.moss : C.white, color: cat.status === "pass" ? C.white : C.slate, borderColor: cat.status === "pass" ? C.moss : C.borderStrong }}
                    >
                      <Check size={16} /> Pass
                    </button>
                    <button
                      onClick={() => updateCategory(cat.id, { status: "issue" })}
                      className="si-pill-btn"
                      style={{ flex: 1, background: cat.status === "issue" ? C.rust : C.white, color: cat.status === "issue" ? C.white : C.slate, borderColor: cat.status === "issue" ? C.rust : C.borderStrong }}
                    >
                      <AlertTriangle size={16} /> Issue found
                    </button>
                  </div>

                  <textarea
                    value={cat.notes}
                    onChange={(e) => updateCategory(cat.id, { notes: e.target.value })}
                    placeholder="Add notes..."
                    rows={2}
                    className="si-input"
                    style={{ marginBottom: 12, resize: "none" }}
                  />

                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {cat.photos.map((p, i) => (
                      <div key={i} style={{ position: "relative", width: 64, height: 64, borderRadius: 8, overflow: "hidden" }}>
                        <img src={p} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        <button
                          onClick={() => removePhoto(cat.id, i)}
                          style={{ position: "absolute", top: 2, right: 2, background: "rgba(0,0,0,0.6)", borderRadius: 999, padding: 2, border: "none", cursor: "pointer", display: "flex" }}
                        >
                          <X size={12} color="#fff" />
                        </button>
                      </div>
                    ))}
                    <label className="si-photo-drop" style={{ width: 64, height: 64, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                      <Camera size={18} color={C.muted} />
                      <input type="file" accept="image/*" capture="environment" multiple style={{ display: "none" }} onChange={(e) => handlePhotoUpload(cat.id, e.target.files)} />
                    </label>
                  </div>
                </div>
              );
            })}

            <div className="si-card" style={{ padding: 16, display: "flex", gap: 8 }}>
              <input
                value={customCatName}
                onChange={(e) => setCustomCatName(e.target.value)}
                placeholder="Add custom check item..."
                className="si-input"
              />
              <button onClick={addCustomCategory} style={{ background: C.paper, border: `1px solid ${C.borderStrong}`, borderRadius: 8, padding: "0 12px", cursor: "pointer", display: "flex", alignItems: "center" }}>
                <Plus size={16} color={C.ink} />
              </button>
            </div>

            <div style={{ display: "flex", gap: 12, paddingTop: 8 }}>
              <button onClick={() => setStep("details")} style={{ display: "flex", alignItems: "center", gap: 6, color: C.slate, padding: "10px 16px", fontSize: 14, fontWeight: 500, background: "none", border: "none", cursor: "pointer" }}>
                <ChevronLeft size={16} /> Back
              </button>
              <button
                onClick={() => { saveCompletedReport(); setStep("report"); }}
                className="si-btn-primary"
                style={{ flex: 1 }}
              >
                Generate report <FileText size={18} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Report */}
        {step === "report" && (
          <div>
            <div className="print-area si-card" style={{ padding: "28px 24px" }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", borderBottom: `1px solid ${C.border}`, paddingBottom: 20, marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  {logo && <img src={logo} alt="" style={{ width: 48, height: 48, borderRadius: 10, objectFit: "cover" }} />}
                  <div>
                    <div className="font-display" style={{ fontWeight: 700, fontSize: 18, color: C.ink }}>{companyName || "Site Inspection Report"}</div>
                    <div style={{ fontSize: 12, color: C.slate }}>{inspectionType}</div>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="font-mono" style={{ fontSize: 12, color: C.muted }}>{reportId}</div>
                  <div className="font-mono" style={{ fontSize: 12, color: C.muted }}>{today}</div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24, fontSize: 14 }}>
                <div>
                  <div className="font-mono" style={{ fontSize: 11, textTransform: "uppercase", color: C.muted, marginBottom: 2 }}>Client</div>
                  <div style={{ color: C.ink }}>{clientName || "—"}</div>
                </div>
                <div>
                  <div className="font-mono" style={{ fontSize: 11, textTransform: "uppercase", color: C.muted, marginBottom: 2 }}>Inspector</div>
                  <div style={{ color: C.ink }}>{inspectorName || "—"}</div>
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <div className="font-mono" style={{ fontSize: 11, textTransform: "uppercase", color: C.muted, marginBottom: 2 }}>Site address</div>
                  <div style={{ color: C.ink }}>{siteAddress || "—"}</div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
                <div style={{ flex: 1, background: C.paper, borderRadius: 10, padding: 12, textAlign: "center" }}>
                  <div className="font-display" style={{ fontWeight: 700, fontSize: 24, color: C.moss }}>{passCount}</div>
                  <div style={{ fontSize: 12, color: C.slate }}>Passed</div>
                </div>
                <div style={{ flex: 1, background: C.paper, borderRadius: 10, padding: 12, textAlign: "center" }}>
                  <div className="font-display" style={{ fontWeight: 700, fontSize: 24, color: C.rust }}>{issueCount}</div>
                  <div style={{ fontSize: 12, color: C.slate }}>Issues found</div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {categories.map((cat) => (
                  <div key={cat.id} style={{ borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                      <div className="font-display" style={{ fontWeight: 600, color: C.ink }}>{cat.name}</div>
                      <span className="font-mono" style={{
                        fontSize: 11, padding: "2px 8px", borderRadius: 999,
                        background: cat.status === "pass" ? C.mossBg : cat.status === "issue" ? C.rustBg : C.paper,
                        color: cat.status === "pass" ? C.moss : cat.status === "issue" ? C.rust : C.muted,
                      }}>
                        {cat.status === "pass" ? "PASS" : cat.status === "issue" ? "ISSUE" : "NOT CHECKED"}
                      </span>
                    </div>
                    {cat.notes && <p style={{ fontSize: 14, color: "#4A5560", marginBottom: 8 }}>{cat.notes}</p>}
                    {cat.photos.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        {cat.photos.map((p, i) => (
                          <img key={i} src={p} alt="" style={{ width: 80, height: 80, borderRadius: 8, objectFit: "cover" }} />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 32, paddingTop: 16, borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div className="font-mono" style={{ fontSize: 10, color: C.muted }}>Generated with Site Inspection · {reportId}</div>
                <div className="font-mono" style={{ fontSize: 12, color: C.slate }}>Signed: {inspectorName || "—"}</div>
              </div>
            </div>

            <div className="no-print" style={{ display: "flex", gap: 12, paddingTop: 16 }}>
              <button onClick={() => setStep("checklist")} style={{ display: "flex", alignItems: "center", gap: 6, color: C.slate, padding: "10px 16px", fontSize: 14, fontWeight: 500, background: "none", border: "none", cursor: "pointer" }}>
                <ChevronLeft size={16} /> Back
              </button>
              <a
                href={`mailto:?subject=${encodeURIComponent("Inspection Report " + reportId)}&body=${emailBody}`}
                className="si-btn-outline"
                style={{ flex: 1, textDecoration: "none" }}
              >
                <Mail size={16} /> Email report
              </a>
              <button onClick={() => window.print()} className="si-btn-amber" style={{ flex: 1 }}>
                <Printer size={16} /> Save as PDF
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Field({ label, icon: Icon, value, onChange, placeholder }) {
  return (
    <div>
      <label className="font-mono" style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5, color: "#6B7580", marginBottom: 8, display: "block" }}>{label}</label>
      <div style={{ position: "relative" }}>
        <Icon size={16} color="#9CA8B8" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="si-input"
          style={{ paddingLeft: 36 }}
        />
      </div>
    </div>
  );
}
