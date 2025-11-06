"use client";

import { useState } from "react";

const defaultChannels = [
  "https://www.youtube.com/@Top5News4",
  "https://www.youtube.com/@TazaHalaat"
];

export default function Page() {
  const [channels, setChannels] = useState(defaultChannels);
  const [videoUrl, setVideoUrl] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [generated, setGenerated] = useState(null);
  const [error, setError] = useState("");

  const analyzeChannels = async () => {
    try {
      setError("");
      setGenerated(null);
      setAnalyzing(true);
      const params = new URLSearchParams();
      params.set("channels", channels.filter(Boolean).join(","));
      const res = await fetch(`/api/analyze?${params.toString()}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to analyze");
      setAnalysis(data);
    } catch (e) {
      setError(e.message || String(e));
    } finally {
      setAnalyzing(false);
    }
  };

  const generateSeo = async () => {
    try {
      setError("");
      setGenerated(null);
      const res = await fetch(`/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channels, videoUrl })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate");
      setGenerated(data);
    } catch (e) {
      setError(e.message || String(e));
    }
  };

  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); alert("Copied"); } catch {}
  };

  return (
    <div>
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>YouTube SEO Generator</h1>
      <p style={{ opacity: 0.8, marginTop: 0 }}>Analyze channels and auto-generate SEO for your video.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16, marginTop: 24 }}>
        <div style={{ background: '#12172b', border: '1px solid #1d2442', borderRadius: 12, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Channels to emulate</h3>
          {channels.map((c, i) => (
            <input key={i} value={c} onChange={(e)=>{
              const next=[...channels]; next[i]=e.target.value; setChannels(next);
            }} placeholder={`Channel URL ${i+1} (https://www.youtube.com/@handle)`} style={{ width: '100%', marginBottom: 8, padding: 10, borderRadius: 8, border: '1px solid #273058', background: '#0f1323', color: 'white' }} />
          ))}
          <button onClick={()=>setChannels([...channels, ""]) } style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #2f3966', background: '#172042', color: 'white', cursor: 'pointer' }}>+ Add Channel</button>
          <div style={{ marginTop: 16 }}>
            <button disabled={analyzing} onClick={analyzeChannels} style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid #3a4680', background: analyzing? '#253160' : '#2a3770', color: 'white', cursor: 'pointer' }}>{analyzing? 'Analyzing?' : 'Analyze Channels'}</button>
          </div>
        </div>

        <div style={{ background: '#12172b', border: '1px solid #1d2442', borderRadius: 12, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Target video</h3>
          <input value={videoUrl} onChange={(e)=>setVideoUrl(e.target.value)} placeholder="Paste YouTube video URL here" style={{ width: '100%', marginBottom: 8, padding: 10, borderRadius: 8, border: '1px solid #273058', background: '#0f1323', color: 'white' }} />
          <button onClick={generateSeo} style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid #3a4680', background: '#245137', color: 'white', cursor: 'pointer' }}>Generate SEO</button>
        </div>
      </div>

      {error && (
        <div style={{ marginTop: 16, color: '#ff7b7b' }}>{error}</div>
      )}

      {analysis && (
        <div style={{ marginTop: 24, background: '#12172b', border: '1px solid #1d2442', borderRadius: 12, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Channel style summary</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <strong>Title patterns</strong>
              <ul>
                {analysis.titleInsights.commonPatterns.slice(0,6).map((p,i)=> <li key={i} style={{ opacity: 0.9 }}>{p}</li>)}
              </ul>
            </div>
            <div>
              <strong>Frequent tags/keywords</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                {analysis.topKeywords.slice(0,16).map((k,i)=> (
                  <span key={i} style={{ background: '#1b2447', padding: '4px 8px', borderRadius: 999 }}>{k}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {generated && (
        <div style={{ marginTop: 24, background: '#12172b', border: '1px solid #1d2442', borderRadius: 12, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Suggested SEO</h3>
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <strong>Title</strong>
              <button onClick={()=>copy(generated.title)} style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid #2f3966', background: '#172042', color: 'white', cursor: 'pointer' }}>Copy</button>
            </div>
            <div style={{ marginTop: 6, fontSize: 18 }}>{generated.title}</div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <strong>Description</strong>
              <button onClick={()=>copy(generated.description)} style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid #2f3966', background: '#172042', color: 'white', cursor: 'pointer' }}>Copy</button>
            </div>
            <pre style={{ marginTop: 6, whiteSpace: 'pre-wrap', background: '#0f1323', padding: 12, borderRadius: 8, border: '1px solid #273058' }}>{generated.description}</pre>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <strong>Hashtags</strong>
              <button onClick={()=>copy(generated.hashtags.join(' '))} style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid #2f3966', background: '#172042', color: 'white', cursor: 'pointer' }}>Copy</button>
            </div>
            <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {generated.hashtags.map((h,i)=>(<span key={i} style={{ background: '#1b2447', padding: '4px 8px', borderRadius: 999 }}>{h}</span>))}
            </div>
          </div>
        </div>
      )}

      <div style={{ opacity: 0.6, marginTop: 24, fontSize: 12 }}>
        Note: This tool scrapes public metadata. Results vary if channels/videos restrict data.
      </div>
    </div>
  );
}
