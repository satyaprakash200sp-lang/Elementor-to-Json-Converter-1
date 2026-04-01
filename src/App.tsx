import React, { useState, useEffect, useCallback, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { convertHtmlToElementor } from './lib/converter';
import { convertWithAI } from './lib/ai-converter';
import { Play, Copy, Download, Save, Sparkles, Moon, Sun, Settings, Check, AlertCircle, FileJson, Code2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [htmlInput, setHtmlInput] = useState('<div class="hero" style="background-color: #f0f0f0; padding: 50px; text-align: center;">\n  <h1 style="color: #333; font-size: 36px;">Welcome to Elementor</h1>\n  <p style="color: #666;">This is a converted section.</p>\n  <a href="#" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Learn More</a>\n</div>');
  const [cssInput, setCssInput] = useState('/* Add external CSS here */\n.hero {\n  border-radius: 10px;\n}');
  const [jsonOutput, setJsonOutput] = useState('{\n  "message": "Waiting for conversion..."\n}');
  const [isConverting, setIsConverting] = useState(false);
  const [isAiMode, setIsAiMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [theme, setTheme] = useState<'vs-dark' | 'light'>('vs-dark');
  const [activeTab, setActiveTab] = useState<'html' | 'css'>('html');
  const [error, setError] = useState<string | null>(null);

  const [version, setVersion] = useState('0.4');
  const [isDragging, setIsDragging] = useState(false);
  const [savedConversions, setSavedConversions] = useState<any[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('elementor-conversions');
    if (saved) {
      try {
        setSavedConversions(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const [isMinified, setIsMinified] = useState(false);

  const handleConvert = useCallback(async () => {
    setIsConverting(true);
    setError(null);
    try {
      if (isAiMode) {
        const result = await convertWithAI(htmlInput, cssInput);
        result.version = version;
        setJsonOutput(JSON.stringify(result, null, isMinified ? 0 : 2));
      } else {
        const result = convertHtmlToElementor(htmlInput, cssInput);
        result.version = version;
        setJsonOutput(JSON.stringify(result, null, isMinified ? 0 : 2));
      }
    } catch (err: any) {
      setError(err.message || 'Conversion failed');
      setJsonOutput(JSON.stringify({ error: err.message || 'Conversion failed' }, null, isMinified ? 0 : 2));
    } finally {
      setIsConverting(false);
    }
  }, [htmlInput, cssInput, isAiMode, version, isMinified]);

  // Re-format JSON when minify toggle changes
  useEffect(() => {
    try {
      const parsed = JSON.parse(jsonOutput);
      setJsonOutput(JSON.stringify(parsed, null, isMinified ? 0 : 2));
    } catch (e) {
      // Ignore parse errors if output is not valid JSON
    }
  }, [isMinified]);

  // Debounced auto-convert for basic mode
  useEffect(() => {
    if (isAiMode) return; // Don't auto-convert in AI mode to save tokens
    
    const timer = setTimeout(() => {
      handleConvert();
    }, 800);
    
    return () => clearTimeout(timer);
  }, [htmlInput, cssInput, isAiMode, handleConvert]);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonOutput], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'elementor-template.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'vs-dark' ? 'light' : 'vs-dark');
    document.documentElement.classList.toggle('dark');
  };

  const handleSave = () => {
    const newSaved = [{ id: Date.now(), html: htmlInput, css: cssInput, json: jsonOutput }, ...savedConversions].slice(0, 10);
    setSavedConversions(newSaved);
    localStorage.setItem('elementor-conversions', JSON.stringify(newSaved));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'text/html' || file.name.endsWith('.html'))) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setHtmlInput(event.target.result as string);
          setActiveTab('html');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  return (
    <div className={cn(
      "min-h-screen flex flex-col font-sans transition-colors duration-200",
      theme === 'vs-dark' ? "bg-[#0B0F19] text-gray-100" : "bg-gray-50 text-gray-900"
    )}>
      {/* Header */}
      <header className={cn(
        "flex flex-col md:flex-row items-start md:items-center justify-between px-4 md:px-6 py-4 border-b gap-4 md:gap-0",
        theme === 'vs-dark' ? "border-gray-800 bg-[#0B0F19]" : "border-gray-200 bg-white"
      )}>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-violet-600 flex items-center justify-center shadow-lg shadow-pink-500/20 shrink-0">
            <FileJson className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-base sm:text-lg font-semibold tracking-tight flex items-center gap-2 truncate">
              <span className="truncate">Elementor JSON Converter</span>
              <span className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 text-[10px] font-bold uppercase tracking-wider border border-green-500/20 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                System Active
              </span>
            </h1>
            <p className="text-[10px] sm:text-xs text-gray-400 font-medium tracking-wide uppercase mt-0.5 truncate">AI-Powered Conversion Tool</p>
          </div>
        </div>

        <div className="flex items-center justify-between w-full md:w-auto gap-2 sm:gap-4 overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
          <div className="flex items-center gap-1 sm:gap-2 bg-black/20 rounded-full p-1 border border-white/5 shrink-0">
            <button
              onClick={() => setIsAiMode(false)}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-full transition-all",
                !isAiMode 
                  ? "bg-gray-800 text-white shadow-sm" 
                  : "text-gray-400 hover:text-gray-200"
              )}
            >
              Basic
            </button>
            <button
              onClick={() => setIsAiMode(true)}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-full transition-all flex items-center gap-1.5",
                isAiMode 
                  ? "bg-gradient-to-r from-pink-500 to-violet-600 text-white shadow-sm" 
                  : "text-gray-400 hover:text-gray-200"
              )}
            >
              <Sparkles className="w-3.5 h-3.5" />
              AI Enhance
            </button>
          </div>

          <div className="h-6 w-px bg-gray-700 mx-1 sm:mx-2 shrink-0"></div>

          <div className="relative group shrink-0">
            <button className="p-2 rounded-lg hover:bg-gray-800 transition-colors text-gray-400 hover:text-gray-200 flex items-center gap-2 text-sm font-medium">
              <Save className="w-4 h-4" />
              <span className="hidden sm:inline">Recent</span>
            </button>
            <div className={cn(
              "absolute right-0 mt-2 w-64 border rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50",
              theme === 'vs-dark' ? "bg-[#161822] border-gray-800" : "bg-white border-gray-200"
            )}>
              <div className={cn("p-3 border-b", theme === 'vs-dark' ? "border-gray-800" : "border-gray-100")}>
                <h3 className={cn("text-sm font-semibold", theme === 'vs-dark' ? "text-gray-200" : "text-gray-800")}>Recent Conversions</h3>
              </div>
              <div className="max-h-64 overflow-y-auto p-2">
                {savedConversions.length === 0 ? (
                  <div className="p-4 text-center text-sm text-gray-500">No recent conversions</div>
                ) : (
                  savedConversions.map((saved, idx) => (
                    <button
                      key={saved.id}
                      onClick={() => {
                        setHtmlInput(saved.html);
                        setCssInput(saved.css);
                        setJsonOutput(saved.json);
                      }}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-lg transition-colors text-sm flex flex-col gap-1",
                        theme === 'vs-dark' ? "hover:bg-gray-800 text-gray-300" : "hover:bg-gray-100 text-gray-700"
                      )}
                    >
                      <span className="font-medium truncate">{saved.html.substring(0, 30)}...</span>
                      <span className="text-xs text-gray-500">{new Date(saved.id).toLocaleString()}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-gray-800 transition-colors text-gray-400 hover:text-gray-200 shrink-0">
            {theme === 'vs-dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden p-2 sm:p-4 gap-2 sm:gap-4">
        
        {/* Left Panel: Input */}
        <div 
          className={cn(
            "flex-1 flex flex-col rounded-xl overflow-hidden border shadow-sm relative transition-colors min-h-[300px] lg:min-h-0",
            theme === 'vs-dark' ? "border-gray-800 bg-[#1A1F2E]" : "border-gray-200 bg-white",
            isDragging && (theme === 'vs-dark' ? "border-pink-500 bg-pink-500/5" : "border-pink-500 bg-pink-50")
          )}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          {isDragging && (
            <div className="absolute inset-0 z-20 flex items-center justify-center backdrop-blur-sm pointer-events-none">
              <div className="bg-[#6366F1] text-white px-6 py-3 rounded-full font-medium shadow-xl flex items-center gap-2">
                <FileJson className="w-5 h-5" />
                Drop HTML file to load
              </div>
            </div>
          )}
          <div className="flex items-center justify-between px-4 py-3 border-b border-inherit">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-300">
                <Code2 className="w-4 h-4" />
                Input HTML/CSS
              </div>
              <div className="h-4 w-px bg-gray-700"></div>
              <button 
                onClick={() => setActiveTab('html')}
                className={cn(
                  "text-xs font-medium transition-colors",
                  activeTab === 'html' 
                    ? "text-indigo-400" 
                    : "text-gray-500 hover:text-gray-300"
                )}
              >
                HTML
              </button>
              <button 
                onClick={() => setActiveTab('css')}
                className={cn(
                  "text-xs font-medium transition-colors",
                  activeTab === 'css' 
                    ? "text-indigo-400" 
                    : "text-gray-500 hover:text-gray-300"
                )}
              >
                CSS
              </button>
            </div>
            <span className="text-[10px] font-bold tracking-wider text-gray-500">SOURCE</span>
          </div>
          <div className="flex-1 relative">
            {activeTab === 'html' ? (
              <Editor
                height="100%"
                defaultLanguage="html"
                theme={theme}
                value={htmlInput}
                onChange={(val) => setHtmlInput(val || '')}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  fontFamily: "'JetBrains Mono', monospace",
                  padding: { top: 16 },
                  scrollBeyondLastLine: false,
                  smoothScrolling: true,
                  cursorBlinking: "smooth",
                  cursorSmoothCaretAnimation: "on",
                  formatOnPaste: true,
                }}
              />
            ) : (
              <Editor
                height="100%"
                defaultLanguage="css"
                theme={theme}
                value={cssInput}
                onChange={(val) => setCssInput(val || '')}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  fontFamily: "'JetBrains Mono', monospace",
                  padding: { top: 16 },
                  scrollBeyondLastLine: false,
                  smoothScrolling: true,
                  cursorBlinking: "smooth",
                  cursorSmoothCaretAnimation: "on",
                  formatOnPaste: true,
                }}
              />
            )}
          </div>
        </div>

        {/* Convert Button Area */}
        {/* Right Panel: Output */}
        <div className={cn(
          "flex-1 flex flex-col rounded-xl overflow-hidden border shadow-sm min-h-[300px] lg:min-h-0",
          theme === 'vs-dark' ? "border-gray-800 bg-[#1A1F2E]" : "border-gray-200 bg-white"
        )}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-4 py-3 border-b border-inherit gap-3 sm:gap-0">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-300">
              <FileJson className="w-4 h-4" />
              Elementor JSON
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2 w-full sm:w-auto">
              {error && (
                <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-red-400 bg-red-400/10 px-2 py-1 rounded-md mr-1 sm:mr-2 truncate max-w-[150px] sm:max-w-none">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{error}</span>
                </div>
              )}
              <select
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className={cn(
                  "text-[10px] sm:text-xs font-medium bg-transparent border-none focus:ring-0 cursor-pointer outline-none mr-2",
                  theme === 'vs-dark' ? "text-gray-500 hover:text-gray-300" : "text-gray-500 hover:text-gray-700"
                )}
              >
                <option value="0.4">v0.4</option>
                <option value="0.3">v0.3</option>
              </select>
              <button
                onClick={handleSave}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors",
                  theme === 'vs-dark' ? "bg-[#2A3040] hover:bg-[#3A4050] text-gray-300" : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                )}
              >
                <Save className="w-3.5 h-3.5" /> Save
              </button>
              <button
                onClick={handleDownload}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors",
                  theme === 'vs-dark' ? "bg-[#2A3040] hover:bg-[#3A4050] text-gray-300" : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                )}
              >
                <Download className="w-3.5 h-3.5" /> Download
              </button>
              <button
                onClick={handleCopy}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors",
                  theme === 'vs-dark' ? "bg-[#2A3040] hover:bg-[#3A4050] text-gray-300" : "bg-gray-100 hover:bg-gray-200 text-gray-700",
                  copied && "text-green-400"
                )}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy JSON
              </button>
              <span className="text-[10px] font-bold tracking-wider text-indigo-400 ml-2">OUTPUT</span>
            </div>
          </div>
          <div className="flex-1 relative">
            {isConverting && (
              <div className="absolute inset-0 z-10 bg-black/20 backdrop-blur-sm flex items-center justify-center">
                <div className="bg-[#161822] border border-gray-800 rounded-xl p-6 shadow-2xl flex flex-col items-center gap-4">
                  <div className="w-8 h-8 border-2 border-pink-500/30 border-t-pink-500 rounded-full animate-spin" />
                  <p className="text-sm font-medium text-gray-300">AI is analyzing and converting...</p>
                </div>
              </div>
            )}
            <Editor
              height="100%"
              defaultLanguage="json"
              theme={theme}
              value={jsonOutput}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: "'JetBrains Mono', monospace",
                padding: { top: 16 },
                scrollBeyondLastLine: false,
                readOnly: true,
                smoothScrolling: true,
                wordWrap: "on",
              }}
            />
          </div>
        </div>

      </main>

      {/* Bottom Bar */}
      <div className={cn(
        "flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 py-3 border-t gap-3 sm:gap-0 shrink-0",
        theme === 'vs-dark' ? "border-gray-800 bg-[#0B0F19]" : "border-gray-200 bg-white"
      )}>
        <span className="text-xs text-gray-500 font-medium">Output is importable via Elementor Template Library</span>
        <button
          onClick={handleConvert}
          disabled={isConverting}
          className="flex items-center justify-center gap-2 px-6 py-2.5 bg-[#6366F1] hover:bg-[#4F46E5] text-white text-sm font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
        >
          {isConverting ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Play className="w-4 h-4" />
          )}
          Convert Code {isAiMode ? '(AI Mode)' : ''}
        </button>
      </div>
    </div>
  );
}
