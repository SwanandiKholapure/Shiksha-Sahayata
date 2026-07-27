import { useState, useEffect } from "react";
import { Folder, File, Code, Copy, Check, Download, RefreshCw, Layers, Sparkles } from "lucide-react";
import { JavaFile } from "../types";
import { apiFetch } from "../lib/api";

export default function JavaCodeCenter() {
  const [files, setFiles] = useState<JavaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<JavaFile | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchJavaCode = async () => {
      setLoading(true);
      try {
        const { data } = await apiFetch<JavaFile[]>("/api/java-code");
        setFiles(data);
        if (data.length > 0) {
          setSelectedFile(data[0]); // default select pom.xml
        }
      } catch (err) {
        console.error("Failed to load Java source code records.", err);
      } finally {
        setLoading(false);
      }
    };
    fetchJavaCode();
  }, []);

  const handleCopy = () => {
    if (!selectedFile) return;
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Automated download of individual file
  const handleDownloadFile = () => {
    if (!selectedFile) return;
    const element = document.createElement("a");
    const file = new Blob([selectedFile.content], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = selectedFile.name;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Download entire package instructions as a structural guide
  const handleDownloadAllGuide = () => {
    const combinedContent = files.map(f => `// ==========================================\n// FILE PATH: ${f.path}\n// ==========================================\n\n${f.content}\n\n`).join("\n");
    const element = document.createElement("a");
    const file = new Blob([combinedContent], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = "shiksha-sahayata-springboot-source.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <RefreshCw className="h-8 w-8 text-orange-500 animate-spin" />
        <p className="text-sm font-semibold text-slate-400">Loading Java Project files...</p>
      </div>
    );
  }

  return (
    <div className="bg-transparent min-h-screen py-12 text-slate-100 animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-3xl p-8 gap-6 shadow-xl">
          <div className="space-y-2">
            <span className="inline-flex items-center space-x-1 bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-widest">
              <Sparkles className="h-3 w-3" />
              <span>IntelliJ IDEA Project Ready</span>
            </span>
            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              Spring Boot Code Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              Explore and copy production-quality Java Spring Boot 3.x backend code, including Hibernate JPA entities, Spring Security 6 configurations, and Thymeleaf web pages.
            </p>
          </div>
          <button
            onClick={handleDownloadAllGuide}
            className="flex items-center justify-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-xl text-xs font-extrabold tracking-wide transition shrink-0 shadow-lg shadow-orange-500/10 cursor-pointer"
          >
            <Download className="h-4.5 w-4.5" />
            <span>Download All Project Sources</span>
          </button>
        </div>

        {/* Workspace Code Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Column: Explorer Directory Tree (4 Cols) */}
          <div className="lg:col-span-4 bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-3xl p-6 flex flex-col justify-between shadow-xl">
            <div className="space-y-6">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 pb-3 border-b border-slate-800/80 flex items-center gap-2">
                <Layers className="h-4.5 w-4.5 text-orange-500" />
                <span>Project File Tree</span>
              </h3>

              <div className="space-y-3 font-mono text-xs">
                {/* Simulated folder headers */}
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-slate-300 font-bold">
                    <Folder className="h-4 w-4 text-orange-500 fill-orange-500/30" />
                    <span>shiksha-sahayata-springboot</span>
                  </div>

                  <div className="pl-4 space-y-1.5 border-l border-slate-800">
                    {files.map((file) => (
                      <button
                        key={file.path}
                        onClick={() => setSelectedFile(file)}
                        className={`w-full text-left flex items-start space-x-2 py-1.5 px-2.5 rounded transition ${
                          selectedFile?.path === file.path
                            ? "bg-orange-500/15 border border-orange-500/30 text-orange-400 font-bold"
                            : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200 border border-transparent"
                        }`}
                      >
                        <File className="h-3.5 w-3.5 mt-0.5 text-orange-400/80 shrink-0" />
                        <span className="truncate text-[11px]">{file.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick deployment parameters block */}
            <div className="mt-8 pt-4 border-t border-slate-800/80 space-y-2 text-slate-400 text-[11px] leading-relaxed">
              <p className="font-bold text-slate-300">Quick Local Setup Guide:</p>
              <ol className="list-decimal pl-4 space-y-1 text-slate-400 font-medium">
                <li>Create local MySQL schema: <code className="text-orange-400 bg-slate-950 px-1 rounded font-mono">shiksha_sahayata_db</code></li>
                <li>Import pom.xml in IntelliJ IDEA or Eclipse.</li>
                <li>Run Spring Boot application to auto-generate tables!</li>
              </ol>
            </div>
          </div>

          {/* Right Column: Active Code viewer (8 Cols) */}
          <div className="lg:col-span-8 bg-slate-950/80 backdrop-blur-md border border-slate-850 rounded-3xl p-6 flex flex-col justify-between overflow-hidden relative shadow-2xl">
            
            <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-4">
              <div className="space-y-0.5">
                <span className="text-[10px] text-orange-400 uppercase tracking-widest font-mono font-bold">
                  {selectedFile?.category} Layer
                </span>
                <p className="font-mono text-xs text-white tracking-wide font-semibold">{selectedFile?.path}</p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={handleCopy}
                  className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-slate-300 hover:text-white transition inline-flex items-center space-x-1 text-xs cursor-pointer shadow-xs"
                  title="Copy Code"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-orange-400" />
                      <span className="text-[11px] text-orange-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span className="text-[11px]">Copy</span>
                    </>
                  )}
                </button>
                <button
                  onClick={handleDownloadFile}
                  className="p-2 bg-slate-900 hover:bg-orange-500 border border-slate-800 rounded-lg text-slate-300 hover:text-white transition inline-flex items-center space-x-1 text-xs cursor-pointer shadow-xs"
                  title="Download File"
                >
                  <Download className="h-4 w-4" />
                  <span className="text-[11px]">Download</span>
                </button>
              </div>
            </div>

            {/* Code view pane */}
            <div className="flex-1 overflow-auto max-h-[500px] bg-slate-950 font-mono text-xs text-slate-300 p-4 rounded-xl border border-slate-900 shadow-inner">
              <pre className="whitespace-pre-wrap select-text leading-relaxed">
                {selectedFile?.content}
              </pre>
            </div>

            {/* Quick statistics */}
            <div className="mt-4 pt-3 border-t border-slate-900 text-slate-500 text-[10px] text-right">
              Length: {selectedFile?.content.length} characters • UTF-8 Encoding
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
