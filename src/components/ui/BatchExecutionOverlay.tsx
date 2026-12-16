import React, { useState } from 'react';
import { UploadCloud, Play, X, FileSpreadsheet, CheckCircle } from 'lucide-react';

export const BatchExecutionOverlay: React.FC<{ onClose: () => void; templateName: string }> = ({ onClose, templateName }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleRun = () => {
    setIsExecuting(true);
    let current = 0;
    const interval = setInterval(() => {
      current += 10;
      setProgress(current);
      if (current >= 100) {
        clearInterval(interval);
        setTimeout(onClose, 1000);
      }
    }, 200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center">
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 w-full max-w-lg shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-400" /> Batch Execution
          </h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300"><X className="w-5 h-5" /></button>
        </div>

        <div className="mb-6">
          <p className="text-sm text-slate-400 mb-4">
            Upload a CSV file to run <strong className="text-slate-200">{templateName || 'the current template'}</strong> iteratively. The CSV headers must match the template variables exactly.
          </p>

          {!file ? (
            <div className="border-2 border-dashed border-slate-700 rounded-lg p-8 text-center hover:border-indigo-500 transition-colors cursor-pointer relative">
              <input type="file" accept=".csv" onChange={handleUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              <UploadCloud className="w-8 h-8 text-slate-500 mx-auto mb-2" />
              <div className="text-sm font-bold text-slate-300">Click to upload or drag CSV here</div>
              <div className="text-xs text-slate-500 mt-1">Maximum 500 rows per batch</div>
            </div>
          ) : (
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-indigo-900/30 p-2 rounded text-indigo-400">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-200">{file.name}</div>
                  <div className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB • Ready for execution</div>
                </div>
              </div>
              <button onClick={() => setFile(null)} className="text-slate-500 hover:text-red-400"><X className="w-4 h-4" /></button>
            </div>
          )}
        </div>

        {isExecuting && (
          <div className="mb-6">
            <div className="flex justify-between text-xs font-bold mb-2">
              <span className="text-slate-400">Processing Batch...</span>
              <span className="text-indigo-400">{progress}%</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 transition-all duration-200 ease-out" style={{ width: `${progress}%` }}></div>
            </div>
            {progress === 100 && (
              <div className="text-emerald-400 text-xs font-bold mt-2 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Batch completed successfully. Generating report...
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button onClick={onClose} disabled={isExecuting} className="px-4 py-2 text-sm font-bold text-slate-400 hover:text-slate-200">Cancel</button>
          <button 
            onClick={handleRun}
            disabled={!file || isExecuting}
            className={`px-4 py-2 rounded-md text-sm font-bold flex items-center gap-2 transition-colors ${!file || isExecuting ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}`}
          >
            <Play className="w-4 h-4" /> Run Batch
          </button>
        </div>
      </div>
    </div>
  );
};
